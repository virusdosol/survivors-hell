// Passa por todas as telas do jogo em vários tamanhos e acusa: elemento fora da tela, botão coberto, texto cortado, letra miúda e botão pequeno para o dedo.
// Uso: node tools/testar_telas.js            (TELA=celular,pc escolhe os tamanhos; FOTOS=/pasta guarda uma foto de cada tela)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..'), TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
const TAM = { pc: [1280, 720], hd: [1920, 1080], quadrado: [1024, 768], celular: [844, 390, 1], pequeno: [640, 320, 1], empe: [390, 844, 1] };
const PERFIL = {
  saveVersion: 3, renascido: 1, linha: 'templar', gender: 'feminino', classId: 'templar', prova: { classe: 'marshal', acordou: 1, expedicao: 1, vale: 0, castelo: 1, piras: 0, sombra: 0 }, habil: { templar_ground: 3, voto: 2, martelos: 3, lamina: 5, zelo: 2 }, encaixes: ['templar_ground', 'martelos', 'voto'], profileLevel: 58, profileXp: 1200, unspentAttributePoints: 14, attributes: { strength: 13, agility: 0, intellect: 0, vitality: 10 }, bankGold: 1234567, bestWave: 214, lifetimeKills: 90211, unlockedBossPortals: [1, 2], claimedBossRewards: ['boss-1:helmet', 'boss-1:armor', 'boss-1:relic'], nome: 'Dona Lança do Norte',
  inventory: ['boss-1-helmet', 'shop_acc_ring_4', 'drop_armor_3', 'drop_weapon_reaper_2', 'drop_acc_amulet_5', 'drop_armor_1', 'shop_relic_orbe_6'].map((itemId, i) => ({ itemId, quantity: i === 5 ? 7 : 1 })),
  bankItems: ['relic-1', 'boss-1-armor', 'shop_weapon_vanguard_7', 'drop_helmet_4', 'drop_acc_book_2', 'shop_armor_couraca_5'].map((itemId) => ({ itemId, quantity: 1 })),
  equipment: { weapon: { itemId: 'shop_weapon_vanguard_8', quantity: 1 }, helmet: { itemId: 'shop_helmet_elmo_7', quantity: 1 }, armor: { itemId: 'shop_armor_armadura_6', quantity: 1 }, relic: { itemId: 'shop_relic_relicario_5', quantity: 1 }, acc1: null, acc2: null, acc3: null },
  soulBag: [1, 2, 3, 4, 5, 6, 7].map((a) => ({ id: 's' + a, rarity: ['common', 'uncommon', 'rare', 'epic', 'common', 'common', 'legendary'][a - 1], aspecto: a })), soulEquipped: [{ id: 'e1', rarity: 'rare', aspecto: 8 }, { id: 'e2', rarity: 'epic', aspecto: 2 }, null, null, null],
};
// Roda dentro da página: devolve a lista de problemas do que está à vista.
const examina = (toque) => {
  const ruins = [], W = innerWidth, H = innerHeight, nome = (e) => `<${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? '.' + e.className.trim().replace(/\s+/g, '.') : ''}> ${(e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 34).replace(/\n/g, ' / ')}`;
  const topo = [...document.querySelectorAll('.creditos-painel:not([hidden]),.pergunta,.panel-backdrop,#title-screen:not(.out),.menu-run,.av-menu')].at(-1) ?? document.body;
  const rolavel = (e) => { for (let p = e.parentElement; p; p = p.parentElement) { const c = getComputedStyle(p); if (/auto|scroll/.test(c.overflowY + c.overflowX) && (p.scrollHeight > p.clientHeight + 1 || p.scrollWidth > p.clientWidth + 1)) return p; } return null; };
  for (const e of topo.querySelectorAll('*')) {
    const c = getComputedStyle(e), r = e.getBoundingClientRect();
    if (!r.width || !r.height || c.visibility === 'hidden' || +c.opacity === 0 || !e.checkVisibility?.({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    if (e.closest('.arte,#title-screen .fundo,.brasas,.toast-stack,.faixa,.joy-area,.contador-ms')) continue;
    const texto = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()), botao = e.matches('button,[role=button],a,input,.slot:not(.slot-empty)'), rol = rolavel(e);
    if ((texto || botao) && !rol && (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1) && e.className !== 'arte') ruins.push(`fora da tela (${[r.left, r.top, r.right, r.bottom].map(Math.round)}): ${nome(e)}`);
    if (texto && e.clientWidth && c.overflowX === 'hidden' && e.scrollWidth > e.clientWidth + 2 && c.textOverflow !== 'ellipsis') ruins.push(`texto cortado: ${nome(e)}`);
    if (texto && parseFloat(c.fontSize) < (toque ? 10 : 11)) ruins.push(`letra de ${parseFloat(c.fontSize)}px: ${nome(e)}`);
    // contraste do texto contra o fundo sólido mais próximo (só onde existe um)
    if (texto && !e.closest('button:disabled,.locked,.off,i.cheio')) { const cor = (t) => (t.match(/[\d.]+/g) ?? []).map(Number), lum = (a) => { const f = a.slice(0, 3).map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; }; let fundo = null, op = 1; for (let p = e; p && !fundo; p = p.parentElement) { const b = cor(getComputedStyle(p).backgroundColor); (b[3] ?? 1) > 0.85 && b.length && (fundo = b); fundo || (op *= +getComputedStyle(p).opacity); } if (fundo) { const t = cor(c.color), a = (t[3] ?? 1) * op, m = t.slice(0, 3).map((v, i) => v * a + fundo[i] * (1 - a)), [x, y] = [lum(m), lum(fundo)].sort((a, b) => b - a), k = (x + 0.05) / (y + 0.05); k < 4 && ruins.push(`contraste ${k.toFixed(1)}: ${nome(e)}`); } }
    if (e.matches('.tabs button.active,.tabs .active')) { const p = rol && rol.getBoundingClientRect(); p && (r.left < p.left - 2 || r.right > p.right + 2) && ruins.push(`aba ativa escondida: ${nome(e)}`); }
    if (botao && toque && !e.disabled && !e.closest('.slot .slot') && (r.width < 32 || r.height < 30)) ruins.push(`pequeno para o dedo (${Math.round(r.width)}×${Math.round(r.height)}): ${nome(e)}`);
    if (e.matches('button:not(:disabled),[role=button]') && !rol) { const q = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2); if (q && r.left >= 0 && r.bottom <= H && !e.contains(q) && !q.contains(e)) ruins.push(`coberto por ${nome(q)}: ${nome(e)}`); }
  }
  // página inteira rolando para o lado é sempre defeito
  if (document.documentElement.scrollWidth > W + 1) ruins.push(`a página é mais larga que a tela: ${document.documentElement.scrollWidth}`);
  return [...new Set(ruins)];
};
(async () => {
  const { textoSelado } = await import('../src/game/conta.js'); // o jogo só abre save com o selo dele
  const srv = http.createServer((a, r) => { const f = path.join(RAIZ, decodeURIComponent(a.url.split('?')[0])); fs.readFile(f, (e, d) => (e ? (r.writeHead(404), r.end()) : (r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }), r.end(d)))); });
  await new Promise((r) => srv.listen(0, r));
  let total = 0, telas = 0;
  const roda = async (id) => {
    const [w, h, toque] = TAM[id], nav = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
    const url = `http://localhost:${srv.address().port}/dev.html?debug=1${toque ? '&celular=1' : ''}`, erros = [];
    const c = await nav.newContext({ viewport: { width: w, height: h }, hasTouch: !!toque, isMobile: !!toque }), pg = await c.newPage(); pg.setDefaultTimeout(20000);
    pg.on('pageerror', (e) => erros.push(e.message));
    const ve = async (tela, espera = 220) => {
      await pg.waitForTimeout(espera); telas++;
      if (process.env.FOTOS) await pg.screenshot({ path: path.join(process.env.FOTOS, `${id}-${tela}.jpg`), type: 'jpeg', quality: 82 });
      const r = await pg.evaluate(examina, !!toque); total += r.length;
      for (const x of r.slice(0, 8)) console.log(`${id} · ${tela}: ${x}`); r.length > 8 && console.log(`${id} · ${tela}: e mais ${r.length - 8}`);
    };
    const S = '__survivors.session', cena = (k) => pg.waitForFunction((k) => window.__game?.scene?.isActive(k), k), sim = (k) => `__game.scene.getScene('${k}').sim`, clica = (s) => pg.evaluate((s) => { const e = [...document.querySelectorAll('button')].filter((b) => b.checkVisibility() && b.textContent.trim().startsWith(s)).at(-1); if (!e) throw Error('sem botão ' + s); e.click(); }, s), fecha = () => pg.evaluate(() => [...document.querySelectorAll('.panel-close')].reverse().forEach((b) => b.click()));
    try {
      await pg.goto(url); await pg.waitForSelector('.start'); await ve('entrada', 500);
      await clica('Créditos'); await ve('creditos'); await clica('Voltar');
      await clica('Jogar'); await ve('genero', 700); await clica('Feminino');
      await pg.evaluate((p) => { localStorage.setItem('cidade-2-5d:profile', p); __survivors ?? 0; }, textoSelado(PERFIL)).catch(() => 0);
      await pg.evaluate((p) => { localStorage.setItem('cidade-2-5d:profile', p); sessionStorage.setItem('survivors:direto', '1'); }, textoSelado(PERFIL)); await pg.reload(); await cena('CityScene'); await ve('cidade', 900);
      await pg.evaluate(`${S}.ui.showTrainer()`); await ve('treinador-habilidades'); await pg.evaluate(() => document.querySelector('.ha-abas button').click()); await ve('treinador-1a-classe'); await clica('Atributos'); await ve('treinador-atributos'); await clica('Redistribuir'); await ve('confirmar'); await clica('Cancelar'); await fecha();
      await pg.evaluate(`${S}.ui.showMestra()`); await ve('mestra'); await pg.evaluate(() => [...document.querySelectorAll('.mc-carta')].find((b) => b.textContent.includes('Marechal')).click()); await ve('mestra-prova'); await clica('NoviçoRenascer'); await ve('mestra-renascer'); await fecha();
      await pg.evaluate(`${S}.ui.showInventory()`); const abas = await pg.evaluate(() => [...document.querySelectorAll('.panel .tabs')][0] ? [...document.querySelectorAll('.panel .tabs')[0].querySelectorAll('button')].map((b) => b.textContent) : []); for (const a of abas) { await pg.evaluate((a) => [...document.querySelectorAll('.panel .tabs button')].find((b) => b.textContent === a).click(), a); await ve('inventario-' + a.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')); }
      if (toque) { await pg.evaluate((a) => [...document.querySelectorAll('.panel .tabs button')].find((b) => b.textContent === a).click(), abas[0]); await pg.locator('.panel .slot:not(.slot-empty)').first().tap(); await ve('ficha-item'); await pg.evaluate(() => document.getElementById('ctx-menu')?.remove()); } else { await pg.locator('.panel .slot:not(.slot-empty)').first().hover(); await ve('dica-item'); }
      await fecha();
      await pg.evaluate((t) => localStorage.setItem('survivors:conta', t), textoSelado({ v: 2, historias: [], itens: [{ itemId: 'boss-2-weapon-arcanist', quantity: 1 }, { itemId: 'drop_weapon_reaper_4', quantity: 12 }] })); await pg.evaluate(`${S}.ui.showBank()`); await clica('Todos os jogos'); await ve('bank-conta'); await fecha();
      for (const m of ['Bank', 'Shop', 'Tecela']) { await pg.evaluate(`${S}.ui.show${m}()`); const ab = await pg.evaluate(() => [...(document.querySelector('.panel .tabs')?.querySelectorAll('button') ?? [])].map((b) => b.textContent)); for (const a of ab.length ? ab : ['']) { a && (await pg.evaluate((a) => [...document.querySelectorAll('.panel .tabs button')].find((b) => b.textContent === a).click(), a)); await ve(`${m.toLowerCase()}-${a.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')}`); } await fecha(); }
      await pg.evaluate(() => document.querySelector('.so-icone[title^="Config"]').click()); await ve('configuracoes'); await clica('Jogos salvos'); await ve('jogos-salvos'); await fecha();
      await pg.evaluate(`${S}.vaiPara('labirinto')`); await pg.waitForTimeout(300); await cena('CityScene'); await ve('labirinto', 700);
      await pg.evaluate(`${S}.calado()`); await ve('calado', 350); await fecha(); await pg.evaluate(`${S}.ui.showVigilia(()=>0,()=>0)`); await ve('vigilia-escolha'); await fecha();
      await pg.evaluate(`${S}.mudaProva({expedicao:0})`); await pg.evaluate(`${S}.comecaRito('vigilia')`); await cena('expedition'); await ve('vigilia', 3500); await pg.evaluate(`{const s=${sim('expedition')};s.end('death')}`); await ve('vigilia-morte', 500); await clica('Voltar'); await cena('CityScene'); await ve('vigilia-derrota', 500); await clica('Continuar');
      await pg.evaluate(`${S}.mudaProva({expedicao:1,vale:1,castelo:1,piras:4})`); await pg.evaluate(`${S}.comecaRito('sombra')`); await cena('expedition'); await ve('sombra', 2500); await pg.evaluate(`{const s=${sim('expedition')};s.end('death')}`); await pg.waitForTimeout(500); await clica('Voltar'); await cena('CityScene'); await pg.waitForTimeout(500); await clica('Continuar'); await pg.evaluate(`${S}.mudaProva({vale:0,castelo:0,piras:0})`);
      await pg.evaluate(`${S}.startExpedition(20)`); await cena('expedition'); await pg.waitForTimeout(1500);
      await pg.evaluate(`{const s=${sim('expedition')};s.mods.incomingDamageMult=0;s.poderes={laminas:3,raio:2,gelo:6,meteoro:1,veneno:4};s.boons.furia=9;s.boons.ouro=6;s.runCoins=45210;s.runKills=3120;s.loot.push({id:'drop_armor_3',x:s.player.x+20,y:s.player.y,w:99})}`); await ve('expedicao', 700);
      await pg.evaluate(`{const s=${sim('expedition')};s.pendingLevelUps=1;s.openLevelChoice()}`); await ve('nivel', 500); await pg.evaluate(`{const s=${sim('expedition')};s.levelChoice&&s.pulaEscolha();s.paused=true}`); await ve('pausa', 400); await clica('Encerrar'); await ve('encerrar'); await clica('Cancelar');
      await pg.evaluate(`{const s=${sim('expedition')};s.paused=false;s.wave=21;s.spawnHordeBoss(21)}`); await ve('chefe-horda', 1500);
      await pg.evaluate(`{const s=${sim('expedition')};s.end('death')}`); await ve('morte', 500); await clica('Voltar'); await cena('CityScene'); await pg.waitForTimeout(300);
      await pg.evaluate(`${S}.startBoss(2)`); await cena('expedition'); await ve('portao', 1800); await pg.evaluate(`{const s=${sim('expedition')};s.killEnemy(s.boss)}`); await cena('CityScene'); await ve('vitoria', 700); await clica('Continuar');
      for (const av of ['vale', 'castelo']) {
        await pg.evaluate(`${S}.startAventura('${av}')`); await cena(av); await ve(av + '-fala', 900);
        await pg.evaluate(`{const s=${sim(av)};for(let i=0;i<60&&s.fala;i++)s.fechaFala();s.addXp(900);s.mods.incomingDamageMult=0;${av === 'vale' ? "s.da('dom:centelha');for(let i=0;i<60&&s.fala;i++)s.fechaFala()" : ''}}`); await ve(av, 700);
        for (const aba of av === 'vale' ? ['mapa', 'habs', 'missoes'] : ['mapa', 'habs']) { await pg.evaluate(`__game.scene.getScene('${av}').abreMapa('${aba}')`); await ve(`${av}-${aba}`, 300); await pg.evaluate(`__game.scene.getScene('${av}').fechaMapa()`); }
        await pg.evaluate(`{const s=${sim(av)};s.paused=true}`); await ve(av + '-pausa', 350); await pg.evaluate(`{const s=${sim(av)};s.paused=false;s.end('death')}`); await ve(av + '-morte', 400);
        await pg.evaluate(`__game.scene.getScene('${av}').irCidade(true)`); await cena('CityScene'); await pg.waitForTimeout(250);
      }
    } catch (e) { total++; console.log(`${id}: parou: ${e.message.split('\n')[0]}`); if (process.env.FOTOS) await pg.screenshot({ path: path.join(process.env.FOTOS, `${id}-PAROU.png`) }); }
    for (const e of new Set(erros)) { total++; console.log(`${id}: erro na página: ${e}`); }
    await nav.close();
  };
  const fila = (process.env.TELA || Object.keys(TAM).join()).split(',');
  await Promise.all(Array.from({ length: 4 }, async () => { while (fila.length) await roda(fila.shift()); }));
  srv.close();
  console.log(total ? `${total} problema(s) em ${telas} telas` : `OK: ${telas} telas conferidas, nada fora do lugar.`); process.exitCode = total ? 1 : 0;
})();
