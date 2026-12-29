// Prova de resistência, sem navegador: cada classe joga uma sessão longa (30 minutos de jogo), imortal, com escolhas e botões sorteados.
// Confere a cada segundo se os números continuam válidos, se ninguém sai da arena, se as listas não crescem sem fim e se o ponto salvo volta igual.
// Uso: node tools/testar_resistencia.js   (MIN=30 minutos por classe; as classes rodam em paralelo)
const { fork } = require('child_process'), os = require('os');
if (process.argv[2]) {
  const cls = process.argv[2], X = require('./carrega_jogo')(['dm', 'nr', 'tr', 'ii', 'ativasDe', 'novaAlma', 'retratoValido', 'arenaMask', 'maskOk', 'ea', 'sp', 'SOUL_TIPOS']);
  const mascara = X.arenaMask(false); X.poeMascara(mascara);
  let e0 = X.tr.indexOf(cls) * 7919 + 17, erros = 0;
  const R = () => { e0 = (Math.imul(e0, 1103515245) + 12345) >>> 0; return (e0 >>> 8) / 16777216; };
  const conf = (ok, m) => ok || (erros++ < 8 && console.log(`ERRO: ${cls}: ${m}`));
  const cfg = (extra) => ({ classId: cls, maxHp: 800, seed: 5, startWave: 1, souls: [], bonuses: { damageMult: 14, attackSpeedMult: 1.5 }, ...extra });
  const novo = (extra) => { const s = new X.dm(cfg(extra)); s.damagePlayer = () => !1; return s; };
  let sim = novo({ souls: [1, 5, 7].map((a) => X.novaAlma(3, a, a)) }), inp = {}, pior = 0, maior = {}, kb = 0, T0 = performance.now(), passos = 0, i2 = 0;
  const dt = 1 / 30, total = +(process.env.MIN || 30) * 60, habs = X.ativasDe(cls);
  for (let t = 0, k = 0; t < total && erros < 8; t += dt, k++) {
    if (sim.levelChoice) { const L = sim.levelChoice, q = R(); q < 0.1 ? sim.pulaEscolha() : q < 0.2 && sim.trocas ? sim.trocaOpcoes() : sim.chooseUpgrade(L[Math.floor(R() * L.length)]); continue; }
    if (k % 12 === 0) { const a = R() * 6.283; inp = { moveX: Math.cos(a), moveY: Math.sin(a), dash: R() < 0.3, ability: R() < 0.5, habX: R() < 0.5, habC: R() < 0.5, relic: R() < 0.3, pick: R() < 0.6, consume: R() < 0.2 }; }
    const a = performance.now(); sim.step(dt, inp); pior = Math.max(pior, performance.now() - a); passos++;
    if (k % 30 === 0) {
      const p = sim.player;
      for (const v of ['x', 'y', 'hp']) conf(Number.isFinite(p[v]), `herói com ${v}=${p[v]} aos ${t | 0}s`);
      conf(X.maskOk(mascara, p.x, p.y), `herói fora da arena aos ${t | 0}s: ${p.x | 0},${p.y | 0}`);
      for (const m of sim.enemies) if (m.active) { conf(Number.isFinite(m.x + m.y + m.hp), `${m.skin ?? m.archetype} inválido aos ${t | 0}s`); 
        // a multidão empurra um monstro para cima do muro por um instante; preso é quem não sai de lá
        m.forra = X.maskOk(mascara, m.x, m.y) ? 0 : (m.forra ?? 0) + 1;
        conf(m.forra < 15, `${m.skin ?? m.archetype} preso no muro aos ${t | 0}s: ${m.x | 0},${m.y | 0}`);
      }
      conf(sim.aliveEnemies === sim.enemies.filter((m) => m.active).length, `contagem de vivos errada aos ${t | 0}s`);
      conf(Object.values(sim.mods).every(Number.isFinite), `modificador inválido aos ${t | 0}s`);
      for (const [n, v] of Object.entries(sim)) Array.isArray(v) && (maior[n] = Math.max(maior[n] ?? 0, v.length));
    }
    // a cada 4 minutos: guarda, recarrega e troca as habilidades dos encaixes
    if (k % 7200 === 7199) {
      const r = JSON.parse(JSON.stringify(sim.retrato())), b = novo({ salvo: r, souls: sim.soulAllies.map((s) => s.soul), habs: [0, 1, 2].map((j) => habs[(i2 + j) % habs.length]).filter((h, j, l) => l.indexOf(h) === j) }), d = JSON.parse(JSON.stringify(b.retrato()));
      kb = Math.max(kb, JSON.stringify(r).length / 1024); i2++;
      conf(X.retratoValido(r), 'o retrato não seria aceito');
      for (const c of ['wave', 'runLevel', 'totalXp', 'runCoins', 'runKills', 'poderes', 'ups', 'allies', 'loot', 'corpses', 'ghostForce', 'temporaryUpgrades', 'elites']) conf(JSON.stringify(r[c]) === JSON.stringify(d[c]), `${c} não voltou igual depois de recarregar`);
      sim = b;
    }
  }
  const teto = { effects: 260, loot: 60, corpses: 400, allies: 400, hazards: 200, zonas: 120, drops: 5000, events: 50, soulDrops: 40, bonusChao: 60, whirls: 60, feixes: 40, lascas: 400, armas: 20 };
  for (const k in teto) conf((maior[k] ?? 0) <= teto[k], `${k} chegou a ${maior[k]}`);
  conf(kb < 200, `o ponto salvo tem ${kb | 0} KB`);
  console.log(`${cls.padEnd(13)} horda ${sim.wave}, nível ${sim.runLevel}, ${sim.runKills} abates · passo médio ${((performance.now() - T0) / passos).toFixed(2)} ms, pior ${pior.toFixed(0)} ms · save ${kb.toFixed(0)} KB · maiores listas: ${Object.entries(maior).filter(([k, v]) => v > 20 && !['enemies', 'projectiles'].includes(k)).map(([k, v]) => `${k} ${v}`).join(', ')}`);
  process.exitCode = erros ? 1 : 0;
} else {
  const fila = (process.env.CLASSES || 'vanguard,reaper,arcanist,paladin,templar,hunter,necromancer,druid,elementalist,royal,marshal,executioner,deathlord,archdruid,archmage').split(',');
  let ruim = 0, n = 0;
  const prox = () => { const c = fila.shift(); c && (n++, fork(__filename, [c]).on('exit', (k) => { k && ruim++; --n || fila.length ? 0 : (console.log(ruim ? `${ruim} classe(s) com erro` : 'OK: sessões longas terminam com números, listas e pontos salvos em ordem.'), (process.exitCode = ruim ? 1 : 0)); prox(); })); };
  for (let i = 0; i < Math.max(1, Math.min(4, os.cpus().length)); i++) prox();
}
