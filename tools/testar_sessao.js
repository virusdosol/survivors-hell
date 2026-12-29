// Prova, sem navegador, que o progresso não se perde: saves estragados, aparelho sem espaço, troca de classe com a mochila cheia e
// milhares de ações sorteadas (comprar, vender, equipar, guardar, lutar, pausar, recarregar, vencer portões), conferindo as contas a cada passo.
// Uso: node tools/testar_sessao.js   (RODADAS=40 e SEMENTE=1 mudam o sorteio)
const abre = require('./carrega_jogo'), ls = abre.guarda(), CH = 'cidade-2-5d:profile';
const X = abre(['sf', 'dm', 'ea', 'tr', 'nr', '_', 'd', 'u', 'g', 'leSlot', 'slotEstragado', 'sr', 'ii', 'ativasDe', 'nivelHab', 'pontosLivres', 'habsDoCaminho', 'trocasLivres', 'opcoes', 'raizDe', 'INICIAIS', 'grauDe', 'habsEquipadas', 'ALMAS_GUARDADAS', 'filhasDe', 'novaAlma', 'itemPrice', 'perfilNovo', 'lePerfil', 'retratoValido', 'sellValue', 'portaoEstado', 'serveNaClasse'], { localStorage: ls });
let erros = 0;
const conf = (ok, m) => (ok || (erros++, erros < 25 && console.log('ERRO: ' + m)), ok);
const semente = +(process.env.SEMENTE || 1);
const sorte = (s) => () => { s = (s + 0x6d2b79f5) >>> 0; let e = Math.imul(s ^ (s >>> 15), s | 1); e ^= e + Math.imul(e ^ (e >>> 7), e | 61); return ((e ^ (e >>> 14)) >>> 0) / 4294967296; };
const copia = (o) => JSON.parse(JSON.stringify(o));
// uma sessão ligada ao save, como no jogo
function abreSessao(perfil) {
  const save = new X._(X.g()), bus = new X.u(), store = new X.d(perfil ?? save.load()), s = new X.sf({ store, bus });
  s.avisos = []; bus.on('ui:notification', (e) => s.avisos.push(e.message));
  s.attachNavigator({ toCity: () => (s.cena = null, s.enterCity()), toExpedition: (e) => (s.cena = e), toAventura: (id, e) => (s.cena = e) });
  store.subscribe((p) => save.save(p));
  s.save = save; s.recoverInterruptedRun(); s.ui$ = s.uiServices(); s.P = () => store.getProfile();
  return s;
}
// ao abrir, a mochila junta os itens nos primeiros lugares: a ordem muda, o conteúdo não
const semOrdem = (p) => ({ ...p, habil: Object.entries(p.habil).filter(([, v]) => v).map(String).sort(), inventory: p.inventory.filter(Boolean).map((i) => i.itemId + ':' + i.quantity).sort() });
const base = (o = {}) => ({ ...X.perfilNovo(), gender: 'masculino', ...o });

// ----- 1. Saves estragados: nada explode, e o que está bom fica
{
  const bom = base({ classId: 'reaper', profileLevel: 40, bankGold: 9000, bestWave: 120, attributes: { strength: 9, agility: 8, intellect: 0, vitality: 3 }, habil: { foice: 3 }, unlockedBossPortals: [1], bankItems: [{ itemId: 'relic-1', quantity: 1 }] });
  const lixo = [null, undefined, 'x', -5, 1.5, NaN, 1e400, [], {}, [null], [{}], [[]], { a: 1 }, true, [{ itemId: 5 }], [{ itemId: 'nada', quantity: 2 }]];
  for (const k of Object.keys(bom)) {
    if (k === 'saveVersion') continue;
    for (const v of lixo) {
      const q = copia(bom); q[k] = v; ls.m.clear(); ls.m.set(CH, JSON.stringify(q));
      try {
        const s = abreSessao(); s.currentStats(); s.runLoadout(); s.ui$.getProfile();
        const p = s.P();
        for (const m of ['profileLevel', 'bankGold', 'bestWave', 'classId']) m !== k && conf(p[m] === bom[m], `campo ${k}=${JSON.stringify(v)} estragou ${m}`);
        !['habil', 'classId', 'profileLevel'].includes(k) && conf(p.habil.foice === 3, `campo ${k}=${JSON.stringify(v)} apagou as habilidades`);
        k !== 'bankItems' && k !== 'inventory' && k !== 'equipment' && conf(s.inventory.getTotal('relic-1') === 1, `campo ${k} sumiu com a relíquia`);
        k === 'gender' || conf(p.gender === 'masculino', `campo ${k} apagou o gênero`);
      } catch (e) { conf(false, `campo ${k}=${JSON.stringify(v)} derruba o jogo: ${e.message}`); }
    }
  }
  // texto quebrado: volta para a cópia da última abertura e guarda o original
  ls.m.clear(); ls.m.set(CH, JSON.stringify(bom)); abreSessao();
  ls.m.set(CH, '{"profileLevel":40,'); conf(X.slotEstragado(1), 'o slot quebrado não foi percebido');
  let s = abreSessao(); conf(s.P().profileLevel === 40 && s.save.lastWarning, 'não voltou para a cópia'); conf(ls.m.get(CH + '#resgate') === '{"profileLevel":40,', 'o save quebrado não foi guardado');
  // versão futura: nunca é apagada em silêncio
  ls.m.clear(); const fut = JSON.stringify({ ...bom, saveVersion: 9 }); ls.m.set(CH, fut); s = abreSessao(); s.store.update((p) => ({ ...p, bankGold: 1 })); conf(ls.m.get(CH + '#resgate') === fut, 'o save de versão futura se perdeu');
  // aparelho cheio: o jogo ainda abre, e a gravação volta sozinha quando houver espaço
  ls.m.clear(); ls.m.set(CH, JSON.stringify(bom)); ls.cheio = true; s = abreSessao(); conf(s.P().profileLevel === 40, 'aparelho cheio escondeu o jogo salvo'); conf(!s.save.save(s.P()).ok, 'disse que salvou sem espaço');
  ls.cheio = false; conf(s.save.save(s.P()).ok, 'não voltou a salvar');
  conf(!X.lePerfil('{"a":1}', X.tr).ok && !X.lePerfil('[]', X.tr).ok && !X.lePerfil('null', X.tr).ok, 'aceitou um arquivo que não é save');
}
// ----- 2. Classes: subir, trocar com a mochila cheia e converter o save antigo
for (const de of X.tr) for (const para of X.tr) {
  if (de === para || X.grauDe(de) !== X.grauDe(para)) continue;
  ls.m.clear(); const s = abreSessao(base({ classId: de, profileLevel: 40, unspentAttributePoints: 39, livre: 1 }));
  for (const d of Object.values(X.ea).filter((d) => d.slot && !d.unique && d.slot !== 'weapon').slice(0, 30)) s.inv(() => s.inventory.addItem(d.id, 1));
  const pode = X.trocasLivres(s.P()).includes(para), r = s.ui$.trocaClasse(para), p = s.P();
  conf(r.ok === pode, `${de} → ${para}: a tela e a regra discordam`);
  r.ok && conf(p.classId === para && p.equipment.weapon && X.serveNaClasse(X.ea[p.equipment.weapon.itemId], para) && X.pontosLivres(p) >= 0, `${de} → ${para} com a mochila cheia: ${JSON.stringify(p.equipment.weapon)}`);
  r.ok && conf(!s.P().livre && !X.trocasLivres(s.P()).length, 'a troca livre valeu duas vezes');
}
for (const raiz of X.tr.filter((c) => X.grauDe(c) === 1)) for (const seg of X.filhasDe(raiz)) {
  const ter = X.filhasDe(seg)[0]; ls.m.clear(); const s = abreSessao(base({ classId: raiz, profileLevel: 49, unspentAttributePoints: 48 }));
  conf(!s.ui$.evolui(seg).ok, 'virou 2ª classe antes do nível 50'); s.store.update((p) => ({ ...p, profileLevel: 50, unspentAttributePoints: 49 }));
  conf(s.ui$.evolui(seg).ok && s.P().classId === seg, `não virou ${seg}`); conf(!s.ui$.evolui(ter).ok && !s.ui$.comecaProva(ter).ok, 'prova antes do nível 75');
  s.store.update((p) => ({ ...p, profileLevel: 75, unspentAttributePoints: 74 })); conf(s.ui$.comecaProva(ter).ok && !s.ui$.evolui(ter).ok, 'a prova não começou, ou não faz falta');
  for (const k of ['horda', 'vale', 'castelo']) { conf(!s.ui$.evolui(ter).ok, 'virou 3ª classe sem os três selos'); s.ganhaSelo(k); }
  conf(s.ui$.evolui(ter).ok && s.P().classId === ter && !s.P().prova, `não virou ${ter}`); s.ui$.refazHabil(true); conf(X.pontosLivres(s.P()) === 0, `${ter}: a sugestão não gastou tudo`);
}
{
  ls.m.clear(); ls.m.set(CH, JSON.stringify({ saveVersion: 1, gender: 'masculino', classId: 'reaper', profileLevel: 4, bankGold: 100, attributes: { strength: 3 }, classesLivres: ['templar'], habsClasse: { reaper: ['almas'] }, inventory: [{ itemId: 'material_class_ticket', quantity: 2 }], bankItems: [{ itemId: 'material_class_ticket', quantity: 1 }], classProgress: { paladin: { profileLevel: 22, profileXp: 5, unspentAttributePoints: 1, attributes: { strength: 20 } } } }));
  const p = abreSessao().P(); conf(p.profileLevel === 22 && p.bankGold === 460 && p.unspentAttributePoints === 21 && p.livre === 3 && p.veterano === 22 && p.aviso === 'novico' && !p.classesLivres && !p.classProgress && !p.inventory.some(Boolean), 'o save antigo foi convertido errado: ' + JSON.stringify([p.profileLevel, p.bankGold, p.unspentAttributePoints, p.livre]));
}
// ----- Labirinto: duas lutas fecham o portão; com os dez fechados, todos voltam para a terceira, que dá as peças divinas
{
  ls.m.clear(); let s = abreSessao(base({ classId: 'reaper', profileLevel: 90, bestWave: 1000 })); s.syncPortals();
  const luta = (n) => { const r = s.startBoss(n); if (!r.ok) return null; const asc = !!s.cena.boss.asc; s.cena.onEnd({ reason: 'boss-victory' }); const p = s.pending; s.takePendingResult(); return { asc, p }; };
  for (let v = 0; v < 2; v++) for (let n = 1; n <= 10; n++) {
    conf(X.portaoEstado(s.P(), n) === ['primeira', 'segunda'][v], `portão ${n}: ${X.portaoEstado(s.P(), n)} na volta ${v + 1}`);
    conf(luta(n)?.asc === false, `a volta ${v + 1} do portão ${n} não devia ser ascendida`);
    v && n < 10 && conf(X.portaoEstado(s.P(), n) === 'fechado' && !s.startBoss(n).ok, `portão ${n} não fechou depois de duas vitórias`);
  }
  s = abreSessao(); // recarregar não muda nada
  for (let n = 1; n <= 10; n++) {
    conf(X.portaoEstado(s.P(), n) === 'terceira', `portão ${n} não se abriu de novo`);
    const g = s.P().bankGold, r = luta(n); conf(r?.asc && s.P().bankGold > g, `terceira luta ${n} falhou`);
    for (const k of ['helmet', 'armor', 'weapon-vanguard', 'weapon-reaper', 'weapon-arcanist']) conf(s.inventory.getTotal(`asc-${n}-${k}`) === 1, `faltou asc-${n}-${k}`);
    conf(X.portaoEstado(s.P(), n) === 'vencido' && !s.startBoss(n).ok, `portão ${n} não acabou depois da terceira`);
    const [a, b] = [X.ea[`asc-${n}-weapon-reaper`], X.ea[`boss-${n}-weapon-reaper`]]; conf(a.rarity === 'divine' && a.stats.str > b.stats.str && a.mods.damagePct !== undefined === (b.mods.damagePct !== undefined), `peça divina ${n} não é melhor`);
  }
  s = abreSessao(); conf(s.inventory.getTotal('asc-10-armor') === 1, 'a peça divina não sobrevive a recarregar');
}
// ----- As dez mecânicas da terceira luta: nenhuma trava a luta, e todo chefe pode cair
for (let n = 1; n <= 10; n++) {
  const sim = new X.dm({ classId: 'marshal', maxHp: 900, bonuses: {}, seed: n, boss: { ...X.ii[n - 1], asc: true } }), viu = new Set();
  sim.mods.incomingDamageMult = 0;
  for (let i = 0; i < 20 * 150 && !sim.ended; i++) {
    const b = sim.boss;
    if (b) { const z = b.asc; z.olho && viu.add(5); z.pocos.length && viu.add(9); z.aneis.length && viu.add(10); z.eco > 0 && viu.add(3); z.estacao === 3 && viu.add(6); z.monte > 0 && viu.add(8); n === 1 && viu.add(1); sim.hazards.some((h) => h.mare) && viu.add(2); sim.enemies.some((m) => m.active && m.fixo === 'cristal') && viu.add(4); sim.hazards.filter((h) => h.shape === 'cone' && !h.x && !h.y).length > 3 && viu.add(7); }
    sim.step(1 / 20, { moveX: Math.cos(i / 30), moveY: Math.sin(i / 30) });
    if (i > 900) for (const m of sim.enemies) m.active && sim.damageEnemy(m, m.maxHp * 0.02, sim.player.x, sim.player.y);
    conf(Number.isFinite(sim.player.x + sim.player.hp + (sim.boss?.hp ?? 0)), `terceira luta ${n}: conta quebrada`);
  }
  conf(viu.has(n), `a mecânica do chefe ${n} não apareceu`); conf(sim.endReason === 'boss-victory', `o chefe ${n} não cai na terceira luta: ${sim.endReason}`);
}
// ----- Noviço: nasce assim, usa qualquer arma, evolui no 25 sem perder atributos, e o orbe faz renascer
{
  for (const c of X.INICIAIS) {
    ls.m.clear(); const s = abreSessao(base()); conf(s.P().classId === 'novice' && s.P().equipment.weapon, 'não nasceu Noviço com uma arma'); conf(!s.P().aviso && !s.P().livre, 'jogo novo avisado como antigo');
    s.store.update((p) => ({ ...p, profileLevel: 24, attributes: { strength: 10, agility: 5, intellect: 5, vitality: 3 } })); conf(!s.ui$.evolui(c).ok, 'virou 1ª classe antes do nível 25');
    const arma = Object.values(X.ea).find((d) => d.classRestriction === c && d.id.startsWith('shop_')).id; s.inv(() => s.inventory.addItem(arma, 1)); conf(s.ui$.equip(arma).ok, 'o Noviço não usa ' + arma);
    s.ui$.refazHabil(true); s.store.update((p) => ({ ...p, profileLevel: 25, unspentAttributePoints: 1 })); conf(s.ui$.evolui(c).ok && s.P().classId === c, 'não virou ' + c);
    const p = s.P(); conf(p.equipment.weapon.itemId === arma, 'evoluir tirou a arma certa'); conf(p.attributes.strength === 10 && p.unspentAttributePoints === 1, 'evoluir mexeu nos atributos'); const comuns = ['vigor', 'agil', 'mente'].reduce((n, k) => n + (p.habil[k] ?? 0), 0); conf(X.pontosLivres(p) === 26 - comuns, 'os pontos do Noviço não voltaram: ' + X.pontosLivres(p)); conf(!X.trocasLivres(p).length, 'jogo novo trocou de graça');
    conf(!s.ui$.renasce().ok, 'renasceu sem orbe'); s.inv(() => s.inventory.addItem('orbe_renascimento', 1)); s.inv(() => s.inventory.addItem('orbe_renascimento', 1)); s.ui$.moveToBank('orbe_renascimento', 1);
    const ouro = p.bankGold, itens = s.P().inventory.filter(Boolean).length;
    for (const n of [1, 0]) {
      const usa = s.P().equipment.weapon.itemId;
      conf(s.ui$.renasce().ok && s.P().classId === 'novice' && s.P().profileLevel === 1 && s.ui$.orbes() === n, 'renascer falhou, ou não gastou um orbe'); conf(s.P().attributes.strength === 10 && s.P().unspentAttributePoints === 1 && s.P().bankGold === ouro && s.P().equipment.weapon.itemId === usa, 'renascer tirou alguma coisa');
      conf(X.pontosLivres(s.P()) >= 0 && X.pontosLivres(s.P()) <= 2 && !s.ui$.renasce().ok, 'pontos errados depois de renascer: ' + X.pontosLivres(s.P())); s.store.update((p) => ({ ...p, profileLevel: 25 })); conf(s.ui$.evolui(X.INICIAIS.find((x) => x !== c)).ok, 'não escolheu outra classe'); conf(s.P().attributes.strength === 10, 'escolher outra linhagem depois de renascer devolveu os atributos');
    }
    conf(s.P().renascido === 2, 'não contou os renascimentos');
  }
  // quem já tinha passado do nível antigo: evolui já, e tem três trocas para voltar atrás na 1ª e na 2ª
  const velho = base({ classId: 'vanguard', profileLevel: 12 }); for (const k of ['novico', 'veterano', 'livre']) delete velho[k];
  ls.m.clear(); ls.m.set(CH, JSON.stringify(velho)); let s = abreSessao(); conf(s.P().livre === 3 && s.aviso() && !s.aviso(), 'o save de antes do Noviço não ganhou as trocas ou o aviso'); conf(X.trocasLivres(s.P()).join() === 'reaper,arcanist', 'a 1ª classe continua travada');
  conf(s.ui$.trocaClasse('reaper').ok && s.P().livre === 2, 'não trocou a 1ª classe'); conf(s.ui$.evolui('hunter').ok, 'perdeu o direito à 2ª classe'); conf(s.ui$.trocaClasse('necromancer').ok && s.P().livre === 1 && s.ui$.trocaClasse('paladin').ok && s.P().livre === 0, 'a 2ª classe continua travada'); conf(!s.ui$.trocaClasse('hunter').ok, 'trocou mais de três vezes'); conf(!s.ui$.comecaProva('royal').ok, 'nível 12 começou a prova');
  s = abreSessao(); conf(s.P().livre === 0 && s.P().veterano === 12 && s.P().classId === 'paladin', 'o save perdeu as trocas usadas');
  // níveis sem fim: cada um soma dano e vida
  const at = (n) => { ls.m.clear(); return abreSessao(base({ classId: 'royal', profileLevel: n })).currentStats(); }; conf(at(200).maxHp > at(75).maxHp * 1.5 && at(200).bonuses.damageMult > at(75).bonuses.damageMult * 1.5, 'nível alto não soma nada');
}
// ----- Itens iguais ficam numa pilha só, na mochila e no banco
{
  ls.m.clear(); const s = abreSessao(base()), id = 'drop_armor_3'; for (let i = 0; i < 40; i++) conf(s.inv(() => s.inventory.addItem(id, 1, 'loot')).ok, 'não coube na pilha');
  const l = s.P().inventory.filter((x) => x?.itemId === id); conf(l.length === 1 && l[0].quantity === 40, 'peças iguais em células separadas');
  conf(s.ui$.equip(id).ok && s.inventory.getTotal(id) === 39 && s.P().equipment.armor.quantity === 1, 'equipar levou a pilha inteira'); s.ui$.moveToBank(id, 39); conf(s.P().bankItems.filter((x) => x.itemId === id).length === 1, 'pilha partida no banco');
  s.ui$.sell(id, 10, 'bank'); conf(s.inventory.getTotal(id) === 29, 'vendeu a quantidade errada');
  ls.m.clear(); const v = abreSessao(base({ inventory: Array.from({ length: 30 }, () => ({ itemId: id, quantity: 1 })), bankItems: Array.from({ length: 80 }, () => ({ itemId: id, quantity: 1 })) })); conf(v.P().inventory.filter(Boolean).length === 1 && v.inventory.getTotal(id) === 110, 'o save antigo não juntou os iguais');
}
// ----- 3. Ações sorteadas
const NOMES = Object.keys(X.ea);
function confere(s, onde, ant) {
  const p = s.P(), todos = [...p.inventory, ...p.bankItems, ...Object.values(p.equipment)].filter(Boolean), conta = {};
  for (const i of todos) { conta[i.itemId] = (conta[i.itemId] ?? 0) + i.quantity; conf(X.ea[i.itemId] && Number.isInteger(i.quantity) && i.quantity > 0, `${onde}: item inválido ${JSON.stringify(i)}`); }
  for (const k in conta) X.ea[k].unique && conf(conta[k] === 1, `${onde}: ${k} repetido`);
  for (const [k, i] of Object.entries(p.equipment)) i && conf(X.serveNaClasse(X.ea[i.itemId], p.classId), `${onde}: ${p.classId} usando ${i.itemId}`);
  for (const k of ['bankGold', 'walletGold', 'profileXp', 'unspentAttributePoints', 'bestWave', 'lifetimeKills']) conf(Number.isSafeInteger(p[k]) && p[k] >= 0, `${onde}: ${k}=${p[k]}`);
  conf(p.profileLevel - 1 + vidas === p.unspentAttributePoints + Object.values(p.attributes).reduce((a, b) => a + b, 0), `${onde}: pontos de atributo não batem com o nível`);
  conf(X.pontosLivres(p) >= 0, `${onde}: gastou mais pontos de habilidade do que tem`); conf(X.habsEquipadas(p).every((h) => !h || X.nivelHab(p, h) > 0), `${onde}: habilidade não aprendida no encaixe`);
  const st = s.currentStats(); conf(Number.isFinite(st.maxHp) && Object.values(st.bonuses).every(Number.isFinite), `${onde}: atributos inválidos`);
  conf(p.inventory.length === 30 && p.soulBag.length === X.ALMAS_GUARDADAS && p.soulEquipped.length === 5, `${onde}: tamanho das bolsas`);
  const salvo = X.lePerfil(ls.m.get(CH) ?? 'null', X.tr); salvo.ok && conf(JSON.stringify({ ...semOrdem(salvo.value), salvoEm: 0 }) === JSON.stringify({ ...semOrdem(X.lePerfil(JSON.stringify(p), X.tr).value), salvoEm: 0 }), `${onde}: o save não é igual ao jogo`);
  return conta;
}
const passos = {};
// níveis ganhos nas vidas anteriores: os pontos de atributo deles continuam com o personagem
var vidas = 0;
for (let rod = 0; rod < +(process.env.RODADAS || 30); rod++) {
  const R = sorte(semente * 1000 + rod), n = (k) => Math.floor(R() * k), um = (l) => l[n(l.length)];
  ls.m.clear(); let s = abreSessao(base({ classId: um(['novice', ...X.INICIAIS]), bankGold: 50000, lifetimeKills: 1 })), sim = null;
  s.progression.addProfileXp(0); vidas = 0;
  const acoes = {
    compra: () => s.ui$.buy(um(X.sr).itemId),
    vende: () => { const v = [...s.P().inventory, ...s.P().bankItems].filter(Boolean); if (!v.length) return; const i = um(v), banco = s.P().bankItems.includes(i), g = s.P().bankGold, r = s.ui$.sell(i.itemId, 1, banco ? 'bank' : 'pocket'); r.ok && conf(s.P().bankGold - g === X.sellValue(i.itemId), 'venda pagou errado'); r.ok || conf(s.P().bankGold === g, 'venda recusada mexeu no ouro'); },
    acha: () => s.inv(() => s.inventory.addItem(um(NOMES), 1, 'loot')),
    equipa: () => { const l = [...s.P().inventory, ...s.P().bankItems].filter(Boolean); l.length && s.ui$.equip(um(l).itemId, um(['acc1', 'acc2', 'acc3', undefined])); },
    tira: () => s.ui$.unequip(um(['helmet', 'armor', 'weapon', 'relic', 'acc1', 'acc2', 'acc3'])),
    guarda: () => { const l = s.P().inventory.filter(Boolean); l.length && s.ui$.moveToBank(um(l).itemId, 1); },
    pega: () => { const l = s.P().bankItems; l.length && s.ui$.moveFromBank(um(l).itemId, 1); },
    xp: () => s.prog(() => s.progression.addProfileXp(n(4000))),
    atributo: () => s.ui$.allocateAttribute(um(['strength', 'agility', 'intellect', 'vitality']), 1 + n(10)),
    redistribui: () => s.ui$.resetAttributes(),
    evolui: () => { const p = s.P(), o = X.opcoes(p)[0], pausada = !!p.pendingRun; if (!o) return; const r = s.ui$.evolui(um(X.opcoes(p)).id); pausada && conf(!r.ok, 'mudou de classe com a expedição pausada'); },
    troca: () => { const l = X.trocasLivres(s.P()), pausada = !!s.P().pendingRun; const r = s.ui$.trocaClasse(um(l.length ? l : X.tr)); (pausada || !l.length) && conf(!r.ok, 'trocou de classe sem poder'); },
    renasce: () => { const n = s.P().profileLevel, orbe = s.ui$.orbes(), pode = orbe && s.P().classId !== 'novice' && !s.P().pendingRun, r = s.ui$.renasce(); conf(r.ok === !!pode, 'renascer: a regra discorda'); r.ok && ((vidas += n - 1), conf(s.ui$.orbes() === orbe - 1, 'renascer não gastou o orbe')); },
    prova: () => { const o = X.opcoes(s.P())[0]; o && s.ui$.comecaProva(o.id); },
    selo: () => s.ganhaSelo(um(['horda', 'vale', 'castelo'])),
    historia: () => s.store.update((p) => ({ ...p, aventuras: { ...p.aventuras, [um(['vale', 'castelo'])]: { v: 2, flags: { fim: 1 } } } })),
    aprende: () => { const h = um(X.habsDoCaminho(s.P().classId)), a = X.nivelHab(s.P(), h.id), r = s.ui$.aprende(h.id); conf(X.nivelHab(s.P(), h.id) === a + (r.ok ? 1 : 0), 'subir habilidade errou o nível'); },
    refaz: () => { s.ui$.refazHabil(R() < 0.5); },
    habilidade: () => { const l = X.ativasDe(s.P().classId), h = um(l), r = s.ui$.equipaHab(h, n(3)); r.ok && conf(X.habsEquipadas(s.P()).includes(h), 'encaixe de habilidade errado'); },
    alma: () => s.bankSouls([X.novaAlma(1 + n(5), 1 + n(9), n(1e9))]),
    almaPoe: () => s.ui$.equipSoul(n(12)),
    almaTira: () => s.ui$.unequipSoul(n(5)),
    almaVende: () => s.ui$.sellSoul(n(30)),
    funde: () => { const i = s.P().soulBag.map((a, i) => a && i).filter((i) => i !== null && i !== false), nv = {}; for (const k of i) (nv[s.P().soulBag[k].rarity] ??= []).push(k); const t = Object.values(nv).find((l) => l.length > 2); if (t) { const a = s.P().soulBag.filter(Boolean).length, r = s.ui$.fuseSouls(t.slice(0, 3)); r.ok && conf(s.P().soulBag.filter(Boolean).length === a - 2, 'fusão perdeu almas'); } },
    // expedição de verdade: joga um pouco, soma ganhos, pausa, recarrega ou termina
    expedicao: () => {
      if (s.mode !== 'city') return;
      const r = s.P().pendingRun ? s.retomaExpedicao() : s.startExpedition(1 + n(30));
      if (!conf(r.ok, 'expedição não abriu: ' + r.message)) return;
      const e = s.cena; sim = e.sim ?? new X.dm({ ...e, seed: n(1e9) }); if (e.sim) { sim.paused = false; sim.setBase(e); sim.setSouls(e.souls); }
      const antes = { g: s.P().bankGold, x: s.P().pendingRun?.bancado ?? { xp: 0, coins: 0, kills: 0 }, k: s.P().lifetimeKills };
      sim.mods.incomingDamageMult = 0;
      for (let i = 0; i < 90; i++) { sim.levelChoice && sim.chooseUpgrade(sim.levelChoice[0]); sim.step(1 / 20, { moveX: R() - 0.5, moveY: R() - 0.5, ability: R() < 0.1, habX: R() < 0.1, habC: R() < 0.1 }); }
      sim.runCoins += n(500); sim.runKills += n(50); sim.totalXp += n(900);
      const fim = um(['pausa', 'morre', 'recarrega']), snap = { wave: sim.wave, totalXp: sim.totalXp, runCoins: sim.runCoins, runKills: sim.runKills };
      if (fim === 'pausa') s.suspendExpedition(sim);
      else if (fim === 'morre') s.finishExpedition({ ...snap, reason: 'death' });
      else { s.bus.emit('run:checkpoint', { wave: sim.wave, snapshot: snap, retrato: sim.retrato() }); conf(X.retratoValido(copia(sim.retrato())), 'o jogo recusaria o próprio retrato'); s = abreSessao(); conf(!!s.P().pendingRun, 'a expedição se perdeu ao recarregar'); }
      conf(s.P().bankGold - antes.g === sim.runCoins - antes.x.coins, `${fim}: moedas pagas ${s.P().bankGold - antes.g}, devidas ${sim.runCoins - antes.x.coins}`);
      conf(s.P().lifetimeKills - antes.k === sim.runKills - antes.x.kills, `${fim}: abates errados`);
    },
    encerra: () => s.mode === 'city' && s.encerraExpedicao(),
    portao: () => {
      if (s.mode !== 'city') return;
      const b = um(X.ii); s.store.update((p) => ({ ...p, bestWave: Math.max(p.bestWave, b.requiredWave) })); s.syncPortals();
      const e0 = X.portaoEstado(s.P(), b.portal), r = s.startBoss(b.portal);
      if (e0 === 'fechado' || e0 === 'vencido') return void conf(!r.ok, 'portão fechado abriu');
      if (!conf(r.ok, 'portão não abriu: ' + r.message)) return;
      const g = s.P().bankGold, venceu = R() < 0.8, pend = JSON.stringify(s.P().pendingRun); s.cena.onEnd({ reason: venceu ? 'boss-victory' : 'death' });
      conf(venceu === s.P().bankGold > g, 'ouro do portão errado'); venceu && conf(X.portaoEstado(s.P(), b.portal) !== e0, `portão ${b.portal} não avançou de ${e0}: ${JSON.stringify(s.pending)}`); conf(JSON.stringify(s.P().pendingRun) === pend, 'o portão mexeu na expedição pausada');
      s.takePendingResult();
    },
    recarrega: () => { if (s.mode !== 'city') return; const a = semOrdem(copia(s.P())); s = abreSessao(); const d = semOrdem(copia(s.P())); for (const k of ['inventory', 'bankItems', 'equipment', 'bankGold', 'profileLevel', 'profileXp', 'attributes', 'soulBag', 'soulEquipped', 'claimedBossRewards', 'habil', 'encaixes', 'prova', 'livre', 'festas', 'bestWave']) conf(JSON.stringify(a[k]) === JSON.stringify(d[k]), `recarregar mudou ${k}`); },
  };
  const nomes = Object.keys(acoes);
  let ult = '';
  for (let i = 0; i < 260 && erros < 25; i++) {
    const a = um(nomes); passos[a] = (passos[a] ?? 0) + 1;
    try { acoes[a](); } catch (e) { conf(false, `rodada ${rod}, ${a}: ${e.stack.split('\n').slice(0, 3).join(' ')}`); break; }
    ult = `rodada ${rod} passo ${i} ${a}`; confere(s, ult);
  }
}
console.log(erros ? `${erros} erro(s)` : `OK: saves estragados não derrubam o jogo nem apagam progresso, e ${Object.values(passos).reduce((a, b) => a + b, 0)} ações sorteadas fecham as contas.`);
process.exitCode = erros ? 1 : 0;
