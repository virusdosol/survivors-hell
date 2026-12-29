// Entra em cada sala do Vale por cada passagem, no navegador, e confere se o herói nasce solto:
// o chão que ele alcança tem de ser pelo menos metade do chão livre da sala (ou um enigma, com a volta aberta). Depois anda de verdade, pelo teclado.
// Uso: node tools/testar_entradas_vale.js   (CHROMIUM=/caminho usa outro navegador; V=1 lista as falhas todas; PARTE=2/4 testa só um quarto das passagens)
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path');
const [PARTE, PARTES] = (process.env.PARTE ?? '1/1').split('/').map(Number), PORTA = 8126 + PARTE, RAIZ = path.join(__dirname, '..');
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(PORTA)], { cwd: RAIZ, stdio: 'ignore' });
  let erros = 0;
  const conf = (ok, m) => ok || (erros++, console.log('ERRO: ' + m));
  const nav = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
  try {
    await espera(900);
    const pg = await nav.newPage({ viewport: { width: 1100, height: 700 } });
    pg.on('pageerror', (e) => conf(false, 'página: ' + e.message));
    await pg.goto(`http://localhost:${PORTA}/dev.html?debug=1`);
    pg.setDefaultTimeout(15000);
    for (const t of ['Jogar', 'Masculino', 'Ceifador']) await pg.click('text=' + t);
    await pg.waitForFunction(() => window.__game?.scene?.isActive('CityScene'));
    await espera(600);
    await pg.evaluate(() => window.__survivors.session.startAventura('vale'));
    await pg.waitForFunction(() => window.__game.scene.getScene('vale')?.sim?.tela, null);
    await espera(600);

    for (const modo of ['abertas', 'trancadas', 'limpas']) {
      const r = await pg.evaluate(([modo, PARTE, PARTES]) => {
        const s = window.__game.scene.getScene('vale').sim, out = [];
        let nP = 0;
        window.__flags0 ??= JSON.parse(JSON.stringify(s.s.flags));
        const poe = () => {
          for (const k in s.s.flags) delete s.s.flags[k];
          Object.assign(s.s.flags, window.__flags0, { intro: 1 });
          s.mortos = {};
          if (modo !== 'trancadas') for (const t of Object.values(s.telas)) for (const p of Object.values(t.saidas)) p.flag && (s.s.flags[p.flag] = 1);
          if (modo === 'limpas') for (const t of Object.values(s.telas)) t.chefe && ((s.s.flags['chefe-caiu:' + t.chefe] = 1), (s.s.flags['premio:' + t.chefe] = 1));
        };
        let sai = false;
        const anda = () => {
          sai = false;
          const N = 8, I = s.tela.cols * 4, J = s.tela.lins * 5, w = 2 * I + 1, h = 2 * J + 1, p = s.player, chao = new Uint8Array(w * h);
          let n = 0;
          for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) s.livre((i - I) * N, (j - J) * N) && ((chao[j * w + i] = 1), n++);
          let ini = -1;
          for (let i = Math.floor(p.x / N); i <= Math.ceil(p.x / N); i++) for (let j = Math.floor(p.y / N); j <= Math.ceil(p.y / N); j++) ini < 0 && chao[(j + J) * w + i + I] && (ini = (j + J) * w + i + I);
          if (ini < 0) return 0;
          const fila = [ini];
          let viu = 1;
          chao[ini] = 2;
          while (fila.length) {
            const q = fila.pop(), i = q % w, j = (q - i) / w;
            if (!i || !j || i === w - 1 || j === h - 1) sai = true;
            for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (i + a >= 0 && i + a < w && j + b >= 0 && j + b < h && chao[q + a + b * w] === 1) ((chao[q + a + b * w] = 2), viu++, fila.push(q + a + b * w));
          }
          return viu / n;
        };
        for (const id in s.telas) for (const lado in s.telas[id].saidas) {
          if (nP++ % PARTES !== PARTE - 1) continue;
          const sd = s.telas[id].saidas[lado], larga = s.telas[id].mapa === 'vale';
          // cada célula da abertura, porque o herói pode sair por qualquer ponto dela
          const pts = lado === 'o' || lado === 'l' ? (larga ? [-80, 0, 80] : [0]) : larga ? [-96, -32, 32, 96] : [-32, 32];
          for (const q of pts) {
            poe();
            s.entra(id, { x: 0, y: 0 }, { corte: true });
            s.lutando = false;
            const p = s.player, MX = s.tela.cols * 32, MY = s.tela.lins * 40;
            p.x = lado === 'o' ? -MX + 4 : lado === 'l' ? MX - 4 : q;
            p.y = lado === 'n' ? -MY + 4 : lado === 's' ? MY - 4 : q;
            s.saiu();
            const luta = s.lutando, solto = s.livre(p.x, p.y);
            let k = anda(), saida = sai;
            // Enigma (vão, maré, grade de cor, pedra, espinho) divide a sala de propósito: vale se a volta estiver
            // aberta e se, sem ele, o herói alcançar a sala.
            if (k < 0.5 && saida && solto) {
              const g = s.grade;
              ((s.grade = {}), (s.liquido = () => false));
              s.refazMascara(); k = anda(); s.grade = g; delete s.liquido; s.refazMascara();
            }
            out.push({ de: id, lado, q, para: s.tela.id, sobe: sd.para === 'sobe', x: Math.round(p.x), y: Math.round(p.y), dentro: Math.abs(p.x) < s.tela.cols * 32 && Math.abs(p.y) < s.tela.lins * 40, livre: solto, k: +k.toFixed(2), luta });
          }
        }
        poe();
        return out;
      }, [modo, PARTE, PARTES]);
      const ruins = r.filter((x) => !(x.livre && x.dentro && x.k >= 0.5));
      console.log(`passagens ${modo}: ${r.length - ruins.length} de ${r.length} entradas soltas`);
      for (const x of process.env.V ? ruins : ruins.slice(0, 12)) console.log('  ', JSON.stringify(x));
      erros += ruins.length;
    }

    // Ao vivo: atravessa a passagem com o jogo rodando e segura cada direção no teclado.
    await pg.evaluate(() => { const s = window.__game.scene.getScene('vale').sim; while (s.fala) s.fechaFala(); });
    await espera(500);
    const casos = await pg.evaluate(() => {
      const s = window.__game.scene.getScene('vale').sim, T = s.telas, tipos = {};
      for (const id in T) for (const lado in T[id].saidas) {
        const d = T[T[id].saidas[lado].para];
        if (!d) continue;
        const tipo = `${d.mapa} ${d.chefe ? 'chefe' : d.tranca ? 'trancada' : 'comum'} ${lado}`;
        tipos[tipo] ??= { tipo, id, lado };
      }
      return Object.values(tipos);
    });
    let soltos = 0;
    for (const c of casos.filter((_, i) => i % PARTES === PARTE - 1)) {
      await pg.evaluate(({ id, lado }) => {
        const s = window.__game.scene.getScene('vale').sim, p = s.player;
        for (const t of Object.values(s.telas)) for (const q of Object.values(t.saidas)) q.flag && (s.s.flags[q.flag] = 1);
        s.mortos = {};
        s.entra(id, { x: 0, y: 0 }, { corte: true });
        s.lutando = false;
        s.limpaCampo();
        const MX = s.tela.cols * 32 - 4, MY = s.tela.lins * 40 - 4;
        p.x = lado === 'o' ? -MX : lado === 'l' ? MX : 32;
        p.y = lado === 'n' ? -MY : lado === 's' ? MY : 0;
        s.saiu();
        p.hp = s.maxHp;
      }, c);
      // espera a cena desenhar e soltar o herói (a primeira sala demora para carregar)
      await pg.waitForFunction(() => { const s = window.__game.scene.getScene('vale').sim; while (s.fala) s.fechaFala(); return !(s.para > 0); }).catch(() => {});
      let passo = 0;
      const pos = () => pg.evaluate(() => { const s = window.__game.scene.getScene('vale').sim; while (s.fala) s.fechaFala(); s.player.hp = s.maxHp; return [s.player.x, s.player.y, s.tela.id]; });
      for (const t of ['w', 's', 'a', 'd']) {
        const a = await pos();
        await pg.keyboard.down(t);
        await espera(200);
        await pg.keyboard.up(t);
        const b = await pos();
        passo = Math.max(passo, a[2] !== b[2] ? 99 : Math.hypot(a[0] - b[0], a[1] - b[1]));
        if (passo > 20) break;
      }
      passo > 20 ? soltos++ : conf(false, `ao vivo, ${c.tipo} (${c.id} por ${c.lado}): andou só ${passo.toFixed(1)}`);
    }
    console.log(`ao vivo: o herói andou em ${soltos} de ${casos.filter((_, i) => i % PARTES === PARTE - 1).length} tipos de entrada`);
  } catch (e) {
    conf(false, e.stack);
  } finally {
    await nav.close();
    srv.kill();
  }
  console.log(erros ? `${erros} erro(s)` : 'tudo certo');
  process.exit(erros ? 1 : 0);
})();
