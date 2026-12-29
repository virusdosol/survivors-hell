// Joga ao acaso em cada tela do Vale e em cada sala do Castelo, com chefes, água, enigmas e monstros, e acusa erro, número inválido ou herói fora do mapa.
// Uso: node tools/testar_caos.js [vale|castelo]   (SEG=20 segundos por tela; sem argumento faz os dois ao mesmo tempo)
const { fork } = require('child_process');
if (!process.argv[2]) for (const q of ['vale', 'castelo']) fork(__filename, [q]).on('exit', (c) => c && (process.exitCode = 1));
else {
  const V = process.argv[2] === 'vale',
    abre = require('./carrega_jogo'),
    X = abre([V ? 'vale' : 'castelo', 'sf', 'd', 'u', 'perfilNovo'], { localStorage: abre.guarda() }),
    M = X[process.argv[2]],
    L = Object.values(V ? M.TELAS : M.SALAS),
    rng = (a) => () => (((a = (a * 1103515245 + 12345) & 0x7fffffff), a / 0x7fffffff)),
    SEG = +(process.env.SEG || 20),
    er = {};
  const opcoes = (classId) => {
    let o;
    const s = new X.sf({ store: new X.d({ ...X.perfilNovo(), gender: 'masculino', profileLevel: 40, classId }), bus: new X.u() });
    s.attachNavigator({ toCity: () => {}, toExpedition: () => {}, toAventura: (_, e) => (o = e) });
    s.startAventura(process.argv[2]);
    return o;
  };
  L.forEach((t, i) => {
    const R = rng(i * 77 + 5),
      cls = ['vanguard', 'arcanist', 'reaper'][i % 3];
    let onde = '';
    try {
      const sim = new (V ? M.ValeSim : M.CasteloSim)({ ...opcoes(cls), seed: i + 3 }, V ? M.VALE : M.CASTELO);
      sim.ouve = 0;
      const fala = () => { for (let k = 0; sim.fala && k < 80; k++) sim.fechaFala(); };
      for (const f of ['tem:asas', 'tem:nevoa', 'tem:escama', 'tem:bota', 'tem:bomba']) sim.s.flags[f] = 1;
      (sim.comeca(), fala(), sim.entra(t.id, V ? { x: 0, y: 200 } : { x: t.W / 2, y: 14 * 32 - 1 }));
      let inp = {};
      for (let q = 0; q < 60 * SEG; q++) {
        (fala(), (sim.player.hp = sim.maxHp), (sim.ended = !1));
        if (q % 14 === 0) inp = { moveX: Math.round(R() * 2 - 1), moveY: Math.round(R() * 2 - 1), ataca: R() < 0.7, pula: R() < 0.6 };
        sim.step(1 / 60, { ...inp, pulou: R() < 0.05, dash: R() < 0.02, ability: R() < 0.05, hab1: R() < 0.03, hab2: R() < 0.03, frasco: R() < 0.01, pick: R() < 0.04, arma: R() < 0.03 });
        onde = sim.sala?.id ?? sim.tela?.id;
        if (!Number.isFinite(sim.player.x + sim.player.y + sim.player.hp)) throw Error('herói com posição inválida');
        for (const m of sim.enemies) if (m.active && !Number.isFinite(m.x + m.y + m.hp)) throw Error('monstro inválido: ' + (m.bicho ?? m.archetype));
      }
    } catch (e) { const c = e.stack.split('\n').slice(0, 4).join(' |'); (er[c] ??= []).push(t.id + (onde && onde !== t.id ? '→' + onde : '')); }
  });
  const n = Object.keys(er).length;
  console.log(process.argv[2] + ': ' + L.length + ' telas, ' + (n ? n + ' erro(s)' : 'sem erros'));
  for (const [k, v] of Object.entries(er)) console.log(v.slice(0, 6).join(', '), '\n  ', k);
  process.exitCode = n ? 1 : 0;
}
