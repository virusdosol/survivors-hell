// Prova, no navegador, que o som liga só depois de um toque, que cada receita soa sem estourar, que uma horda cheia não acumula vozes,
// que "Mudo" cala tudo e que a escolha do volume fica guardada. Uso: node tools/testar_som.js
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..'), TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
(async () => {
  const srv = http.createServer((a, r) => { const f = path.join(RAIZ, decodeURIComponent(a.url.split('?')[0])); fs.readFile(f, (e, d) => (e ? (r.writeHead(404), r.end()) : (r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }), r.end(d)))); });
  await new Promise((r) => srv.listen(0, r));
  const nav = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), pg = await nav.newPage({ viewport: { width: 960, height: 540 } }), erros = [];
  let ruim = 0; const diz = (ok, t) => { ok || ruim++; console.log(`${ok ? 'ok  ' : 'ERRO'} ${t}`); };
  pg.on('pageerror', (e) => erros.push(e.message));
  // mede tudo o que chega à saída, sem mudar o jogo
  await pg.addInitScript(() => {
    const som = (window.__som = { criados: 0, vivos: 0, ctx: null }), AC = window.AudioContext, liga = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (d, ...a) {
      if (d !== this.context.destination || this.medidor) return liga.call(this, d, ...a);
      const m = this.context.createAnalyser();
      ((m.fftSize = 2048), (m.medidor = 1), (som.m = m), liga.call(m, d));
      return liga.call(this, m), d;
    };
    window.AudioContext = class extends AC { constructor(o) { super(o); som.ctx = this; } };
    for (const P of [OscillatorNode.prototype, AudioBufferSourceNode.prototype]) { const comeca = P.start; P.start = function (...a) { som.criados++; som.vivos++; this.addEventListener('ended', () => som.vivos--); return comeca.apply(this, a); }; }
  });
  const pico = () => pg.evaluate(async () => { const m = window.__som.m, b = new Float32Array(2048); let p = 0; for (let i = 0; i < 14; i++) { m.getFloatTimeDomainData(b); for (const v of b) p = Math.max(p, Math.abs(v)); await new Promise((r) => setTimeout(r, 30)); } return p; });
  const base = `http://localhost:${srv.address().port}`, sim = "__game.scene.getScene('expedition').sim";
  await pg.goto(base + '/dev.html?debug=1'); await pg.waitForSelector('.start');
  diz(await pg.evaluate(() => !window.__som.ctx), 'nenhum som é ligado antes do primeiro toque');
  await pg.mouse.click(20, 20); await pg.waitForTimeout(150);
  await pg.waitForFunction(() => window.__som.ctx?.state === 'running').then(() => diz(true, 'o som liga no primeiro toque'), () => diz(false, 'o som liga no primeiro toque'));
  // cada receita, pelo próprio módulo servido ao navegador (o ctx dele é outro; por isso o clique abaixo)
  const mudas = await pg.evaluate(async () => { const m = await import('/src/game/som.js'), nomes = Object.keys(m.SONS), ruins = []; for (const n of nomes) for (const c of m.SONS[n].c) if (!(c.v > 0 && c.v <= 0.3 && c.t > 0 && c.t <= 1.2 && c.f.every((f) => f >= 40 && f <= 6000))) ruins.push(n); m.preparaSom(); window.dispatchEvent(new Event('pointerdown')); await new Promise((r) => setTimeout(r, 200)); for (const n of nomes) { await new Promise((r) => setTimeout(r, 60)); try { let ok = m.toca(n); if (!ok) { await new Promise((r) => setTimeout(r, 1500)); ok = m.toca(n); } ok || ruins.push(n + ' não tocou'); } catch (e) { ruins.push(n + ' ' + e.message); } } return ruins; });
  diz(!mudas.length, `todas as receitas tocam (${mudas.join(', ') || 'sem falha'})`);
  await pg.evaluate(() => { __survivors.session.startExpedition(20); }).catch(() => 0);
  if (!(await pg.evaluate(() => !!window.__game))) { await pg.evaluate(async () => { const { textoSelado } = await import('/src/game/conta.js'); localStorage.setItem('cidade-2-5d:profile', textoSelado({ saveVersion: 3, gender: 'feminino', classId: 'arcanist', habil: { magia: 10, elementos: 5, alcance: 5, vigor: 5 }, attributes: { intellect: 29 }, profileLevel: 30, inventory: [], bestWave: 60 })); sessionStorage.setItem('survivors:direto', '1'); }); await pg.reload(); await pg.waitForFunction(() => window.__game?.scene.isActive('CityScene')); await pg.evaluate(() => __survivors.session.startExpedition(20)); }
  await pg.waitForFunction(() => window.__game.scene.isActive('expedition')); await pg.mouse.click(400, 300);
  await pg.waitForFunction(() => window.__som.ctx?.state === 'running');
  await pg.evaluate(`{const s=${sim};s.mods.incomingDamageMult=0;s.poderes={laminas:3,raio:3,gelo:5};setInterval(()=>{s.levelChoice&&s.pulaEscolha()},100)}`);
  await pg.waitForTimeout(4000);
  const a = await pg.evaluate(() => ({ ...window.__som, ctx: 0, m: 0 })), p1 = await pico();
  diz(a.criados > 20, `a horda faz som (${a.criados} vozes em 4 s)`); diz(a.vivos <= 28, `vozes ao mesmo tempo dentro do limite (${a.vivos})`); diz(p1 > 0.002 && p1 < 0.98, `volume audível e sem estouro (pico ${p1.toFixed(2)})`);
  // "Mudo" nas configurações
  await pg.evaluate(`${sim}.paused=true`); await pg.waitForTimeout(400); await pg.getByRole('button', { name: 'Configurações' }).last().click();
  await pg.getByRole('group', { name: 'Volume dos sons' }).getByText('Mudo').click(); await pg.waitForTimeout(700);
  const c0 = await pg.evaluate(() => window.__som.criados); await pg.keyboard.press('Escape'); await pg.evaluate(`${sim}.paused=false`); await pg.waitForTimeout(1500);
  diz((await pg.evaluate(() => window.__som.criados)) === c0 && (await pico()) < 0.001, 'Mudo cala tudo');
  diz((await pg.evaluate(() => localStorage.getItem('survivors:som'))) === '0', 'o volume escolhido fica guardado');
  diz(!erros.length, `sem erro na página ${erros.join(' | ')}`);
  await nav.close(); srv.close(); process.exitCode = ruim ? 1 : 0;
})();
