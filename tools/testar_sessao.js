// Prova, sem navegador, que o progresso não se perde: saves estragados, aparelho sem espaço, banco da conta e
// milhares de ações sorteadas (comprar, vender, equipar, guardar, lutar, pausar, recarregar, vencer portões), conferindo as contas a cada passo.
// Uso: node tools/testar_sessao.js   (RODADAS=40 e SEMENTE=1 mudam o sorteio)
const abre = require('./carrega_jogo'), ls = abre.guarda(), CH = 'cidade-2-5d:profile';
const X = abre(['sf', 'dm', 'ea', 'tr', 'nr', '_', 'd', 'u', 'g', 'leSlot', 'slotEstragado', 'sr', 'ii', 'ativasDe', 'nivelHab', 'pontosLivres', 'habsDoCaminho', 'CHAVE_CLASSE', 'LIBERA', 'classeAberta', 'juntaHistorias', 'textoSelado', 'seloCerto', 'carimbo', 'deCasa', 'semDobro', 'copiaSuspeita', 'semBancoDaConta', 'leConta', 'gravaConta', 'CONTA_ESPACOS', 'MOCHILA', 'opcoes', 'podeRenascer', 'ordemPiras', 'PIRAS', 'versos', 'etapaDa', 'RECOMECOU', 'raizDe', 'INICIAIS', 'grauDe', 'habsEquipadas', 'ALMAS_GUARDADAS', 'filhasDe', 'novaAlma', 'itemPrice', 'perfilNovo', 'lePerfil', 'retratoValido', 'sellValue', 'portaoEstado', 'serveNaClasse', 'armaDe'], { localStorage: ls });
let erros = 0;
const conf = (ok, m) => (ok || (erros++, erros < 25 && console.log('ERRO: ' + m)), ok);
const semente = +(process.env.SEMENTE || 1);
const sorte = (s) => () => { s = (s + 0x6d2b79f5) >>> 0; let e = Math.imul(s ^ (s >>> 15), s | 1); e ^= e + Math.imul(e ^ (e >>> 7), e | 61); return ((e ^ (e >>> 14)) >>> 0) / 4294967296; };
const copia = (o) => JSON.parse(JSON.stringify(o));
// uma sessão ligada ao save, como no jogo
function abreSessao(perfil, chave) {
  const save = new X._(X.g(), chave), bus = new X.u(), store = new X.d(perfil ?? save.load()), s = new X.sf({ store, bus, grava: (p) => !save.trava && save.save(p).ok });
  s.avisos = []; bus.on('ui:notification', (e) => s.avisos.push(e.message));
  s.attachNavigator({ toCity: () => (s.cena = null, s.enterCity()), toExpedition: (e) => (s.cena = e), toAventura: (id, e) => (s.cena = e) });
  store.subscribe((p) => save.save(p));
  s.save = save; s.recoverInterruptedRun(); s.ui$ = s.uiServices(); s.P = () => store.getProfile();
  return s;
}
// ao abrir, a mochila junta os itens nos primeiros lugares: a ordem muda, o conteúdo não
const semOrdem = (p) => ({ ...p, habil: Object.entries(p.habil).filter(([, v]) => v).map(String).sort(), inventory: p.inventory.filter(Boolean).map((i) => i.itemId + ':' + i.quantity).sort() });
// tudo o que o jogo e a conta têm juntos, item por item
const soma = (s) => { const c = {}, p = s.P(); for (const i of [...p.inventory, ...p.bankItems, ...Object.values(p.equipment), ...X.leConta().itens]) i && (c[i.itemId] = (c[i.itemId] ?? 0) + i.quantity); return JSON.stringify(Object.entries(c).sort()); };
const base = (o = {}) => ({ ...X.perfilNovo(), gender: 'masculino', ...o });

// ----- 1. Saves estragados: nada explode, e o que está bom fica
{
  const bom = base({ classId: 'reaper', profileLevel: 40, bankGold: 9000, bestWave: 120, attributes: { strength: 9, agility: 8, intellect: 0, vitality: 3 }, habil: { foice: 3 }, unlockedBossPortals: [1], bankItems: [{ itemId: 'relic-1', quantity: 1 }] });
  const lixo = [null, undefined, 'x', -5, 1.5, NaN, 1e400, [], {}, [null], [{}], [[]], { a: 1 }, true, [{ itemId: 5 }], [{ itemId: 'nada', quantity: 2 }]];
  for (const k of Object.keys(bom)) {
    if (k === 'saveVersion') continue;
    for (const v of lixo) {
      const q = copia(bom); q[k] = v; ls.m.clear(); ls.m.set(CH, X.textoSelado(q));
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
  ls.m.clear(); ls.m.set(CH, X.textoSelado(bom)); abreSessao();
  ls.m.set(CH, '{"profileLevel":40,'); conf(X.slotEstragado(1), 'o slot quebrado não foi percebido');
  let s = abreSessao(); conf(s.P().profileLevel === 40 && s.save.lastWarning, 'não voltou para a cópia'); conf(ls.m.get(CH + '#resgate') === '{"profileLevel":40,', 'o save quebrado não foi guardado');
  // versão futura: nunca é apagada em silêncio
  ls.m.clear(); const fut = JSON.stringify({ ...bom, saveVersion: 99 }); ls.m.set(CH, fut); s = abreSessao(); s.store.update((p) => ({ ...p, bankGold: 1 })); conf(ls.m.get(CH + '#resgate') === fut, 'o save de versão futura se perdeu');
  // aparelho cheio: o jogo ainda abre, e a gravação volta sozinha quando houver espaço
  ls.m.clear(); ls.m.set(CH, X.textoSelado(bom)); ls.cheio = true; s = abreSessao(); conf(s.P().profileLevel === 40, 'aparelho cheio escondeu o jogo salvo'); conf(!s.save.save(s.P()).ok, 'disse que salvou sem espaço');
  ls.cheio = false; conf(s.save.save(s.P()).ok, 'não voltou a salvar');
  conf(!X.lePerfil('{"a":1}', X.tr).ok && !X.lePerfil('[]', X.tr).ok && !X.lePerfil('null', X.tr).ok, 'aceitou um arquivo que não é save');
}
// ----- 2. Classes: subir, renascer e fazer a missão da 3ª
// Ninguém troca de classe, nem com as duas histórias terminadas: dá para subir só para as filhas da classe em que se está.
for (const de of X.tr) {
  ls.m.clear(); const s = abreSessao(base({ classId: de, profileLevel: 99, unspentAttributePoints: 98, aventuras: { vale: { v: 2, flags: { fim: 1 } }, castelo: { v: 2, flags: { fim: 1 } } } }));
  conf(!s.ui$.trocaClasse && !s.classes.troca, 'a troca de classe ainda existe');
  for (const para of X.tr) if (!X.filhasDe(de).includes(para)) conf(!s.ui$.evolui(para).ok && s.P().classId === de, `${de} virou ${para}`);
}
for (const raiz of X.tr.filter((c) => X.grauDe(c) === 1)) for (const seg of X.filhasDe(raiz)) {
  const ter = X.filhasDe(seg)[0], outra = X.filhasDe(raiz).find((c) => c !== seg), nivel = (n) => s.store.update((p) => ({ ...p, profileLevel: n, unspentAttributePoints: n - 1 }));
  ls.m.clear(); let s = abreSessao(base({ classId: raiz, profileLevel: 49, unspentAttributePoints: 48, bankGold: 777, aventuras: { vale: { v: 2, flags: { fim: 1 } }, castelo: { v: 2, flags: { fim: 1 } } } }));
  conf(!s.ui$.evolui(seg).ok && !s.ui$.renasce().ok, 'virou 2ª classe antes do nível 50, ou renasceu na 1ª'); nivel(50); conf(s.ui$.evolui(seg).ok && s.P().classId === seg, `não virou ${seg}`);
  nivel(74); conf(!s.ui$.renasce().ok, 'renasceu antes do 75'); nivel(75); conf(!s.ui$.evolui(ter).ok && !s.ui$.comecaProva(ter).ok, 'chegou à 3ª classe, ou à missão, sem renascer');
  const at = s.P().attributes, bolsa = JSON.stringify([s.P().equipment, s.P().inventory, s.P().bankItems]);
  conf(s.ui$.renasce().ok, 'não renasceu'); let p = s.P(); conf(p.classId === 'novice' && p.profileLevel === 1 && p.renascido === 1 && p.linha === seg && p.bankGold === 777 && p.unspentAttributePoints === 74 && JSON.stringify(p.attributes) === JSON.stringify(at) && JSON.stringify([p.equipment, p.inventory, p.bankItems]) === bolsa, `renascer de ${seg} tirou alguma coisa`);
  s = abreSessao(); nivel(25); for (const c of X.INICIAIS) c !== raiz && conf(!s.ui$.evolui(c).ok, `${seg} renasceu e virou ${c}`);
  conf(s.ui$.evolui(raiz).ok, `${seg} não voltou a ${raiz}`); nivel(50); conf(!s.ui$.evolui(outra).ok && s.ui$.evolui(seg).ok, `quem renasceu ${seg} pôde virar ${outra}`);
  conf(!s.ui$.renasce().ok && !X.podeRenascer({ ...s.P(), profileLevel: 99 }), 'renasceu duas vezes');
  // a missão: acordar o Calado, três brasas em qualquer ordem, as piras na ordem dos versos, a sombra
  conf(!s.comecaRito('vigilia').ok && !s.comecaRito('sombra').ok, 'a luta começou sem a missão'); conf(s.ui$.comecaProva(ter).ok, 'a missão não começou'); nivel(75); conf(!s.ui$.evolui(ter).ok, 'a missão não faz falta');
  s.ganhaBrasa('vale'); conf(!s.P().prova.vale, 'a brasa veio antes de acordar o Calado'); s.calado(); conf(s.P().prova.acordou === 1, 'o Calado não acordou');
  s.pira(X.ordemPiras(ter)[0]); conf(!s.P().prova.piras, 'a pira acendeu sem as brasas');
  s.startAventura('vale'); conf(s.cena.limiar?.aberto && s.cena.limiar.verso === X.versos(ter).vale, 'o Vale não abriu a parte dele'); s.cena.onSelo(); s.cena.onEnd?.({}); s = abreSessao(); conf(s.P().prova.vale === 1, 'a brasa do Vale se perdeu');
  s.startAventura('castelo'); s.cena.onSelo(); s = abreSessao(); conf(s.P().prova.castelo === 1, 'a brasa do Castelo se perdeu');
  conf(s.comecaRito('vigilia').ok && s.cena.boss.rito === 'vigilia', 'a Vigília não começou'); s.cena.onEnd({ reason: 'death' }); s.takePendingResult(); conf(!s.P().prova.expedicao, 'perder a Vigília deu a brasa');
  conf(s.comecaRito('vigilia').ok, 'não deixou tentar a Vigília de novo'); s.cena.onEnd({ reason: 'boss-victory' }); s.takePendingResult(); conf(s.P().prova.expedicao === 1 && !s.comecaRito('vigilia').ok && X.etapaDa(s.P().prova) === 'piras', 'a Vigília não deu a brasa');
  const ordem = X.ordemPiras(ter); s.pira(ordem[0]); s.pira(ordem[1]); conf(s.P().prova.piras === 2, 'piras certas não acenderam'); s.pira(ordem[3]); conf(s.P().prova.piras === 0, 'pira errada não apagou as outras'); for (const i of ordem) s.pira(i);
  conf(X.etapaDa(s.P().prova) === 'sombra' && s.comecaRito('sombra').ok, 'a sombra não veio'); s.cena.onEnd({ reason: 'boss-victory' }); s.takePendingResult(); conf(s.P().prova.sombra === 1, 'a sombra não caiu');
  s = abreSessao(); nivel(74); conf(!s.ui$.evolui(ter).ok, 'virou 3ª classe antes do nível 75'); nivel(75); conf(s.ui$.evolui(ter).ok && s.P().classId === ter && !s.P().prova, `não virou ${ter}`); s.ui$.refazHabil(true); conf(X.pontosLivres(s.P()) >= 0, 'gastou pontos que não tem');
  conf(!s.ui$.renasce().ok, 'a 3ª classe renasceu');
}
// Os três versos só deixam uma ordem de piras, em qualquer classe
for (const ter of X.tr.filter((c) => X.grauDe(c) === 3)) {
  const [a, b, c, d] = X.ordemPiras(ter), todas = []; const p = (l, r) => (r.length ? r.forEach((x) => p([...l, x], r.filter((y) => y !== x))) : todas.push(l)); p([], [0, 1, 2, 3]);
  // “b acende logo depois de a” · “d espera todas as outras” · “c nunca acende antes de a”
  const ok = todas.filter((l) => l.indexOf(b) === l.indexOf(a) + 1 && l[3] === d && l.indexOf(c) > l.indexOf(a)); conf(ok.length === 1 && ok[0].join() === [a, b, c, d].join(), `${ter}: os versos deixam ${ok.length} ordens`);
}
// Todo mundo recomeça: o save de antes não abre e some, uma vez só; as preferências do aparelho ficam
{
  ls.m.clear(); const velho = JSON.stringify({ ...base({ classId: 'reaper', profileLevel: 60 }), saveVersion: 2 }), conta = JSON.stringify({ v: 1, itens: [{ itemId: 'relic-1', quantity: 3 }], historias: ['vale', 'castelo'], usos: { x: 1 } }); ls.m.set('survivors:epoca', '2'); ls.m.set('survivors:conta', conta); for (const k of ['', '#copia', '#resgate', ':2', ':2#copia', ':10']) ls.m.set(CH + k, velho); ls.m.set('survivors:slot', '2'); ls.m.set('survivors:som', '0.4');
  conf(X.lePerfil(velho, X.tr).code === 'old-version', 'o save antigo ainda abre');
  const Y = abre(['RECOMECOU', 'sf', '_', 'd', 'u', 'g'], { localStorage: ls }); conf(Y.RECOMECOU && ![...ls.m.keys()].some((k) => k.startsWith(CH)), 'o save antigo ficou: ' + [...ls.m.keys()]); conf(!ls.m.has('survivors:conta') && !['archer', 'fencer'].some((c) => X.classeAberta(base(), c)), 'o banco da conta ou as classes liberadas ficaram'); ls.m.set('survivors:conta', conta); conf(!X.leConta().itens.length && !X.leConta().historias.length, 'valeu a conta de uma aba na versão antiga'); ls.m.delete('survivors:conta'); conf(ls.m.get('survivors:som') === '0.4', 'apagou as preferências do aparelho');
  const s = abreSessao(base({ profileLevel: 9 })); s.save.save(s.P()); const Z = abre(['RECOMECOU'], { localStorage: ls }); conf(!Z.RECOMECOU && abreSessao().P().profileLevel === 9, 'apagou o jogo novo');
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
    for (const k of ['helmet', 'armor', 'weapon-vanguard', 'weapon-reaper', 'weapon-arcanist', 'weapon-archer']) conf(s.inventory.getTotal(`asc-${n}-${k}`) === 1, `faltou asc-${n}-${k}`);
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
// ----- Noviço: nasce assim, usa qualquer arma, evolui no 25 sem perder atributos, e só renasce na 2ª classe
{
  for (const c of X.INICIAIS) {
    ls.m.clear(); X.gravaConta({ itens: [], historias: ['vale', 'castelo'] }); const s = abreSessao(base()); conf(s.P().classId === 'novice' && s.P().equipment.weapon, 'não nasceu Noviço com uma arma'); 
    s.store.update((p) => ({ ...p, profileLevel: 24, attributes: { strength: 10, agility: 5, intellect: 5, vitality: 3 } })); conf(!s.ui$.evolui(c).ok, 'virou 1ª classe antes do nível 25');
    const arma = Object.values(X.ea).find((d) => d.classRestriction === X.armaDe(c) && d.id.startsWith('shop_')).id; s.inv(() => s.inventory.addItem(arma, 1)); conf(s.ui$.equip(arma).ok, 'o Noviço não usa ' + arma);
    s.ui$.refazHabil(true); s.store.update((p) => ({ ...p, profileLevel: 25, unspentAttributePoints: 1 })); conf(s.ui$.evolui(c).ok && s.P().classId === c, 'não virou ' + c);
    const p = s.P(); conf(p.equipment.weapon.itemId === arma, 'evoluir tirou a arma certa'); conf(p.attributes.strength === 10 && p.unspentAttributePoints === 1, 'evoluir mexeu nos atributos'); const comuns = ['vigor', 'agil', 'mente'].reduce((n, k) => n + (p.habil[k] ?? 0), 0); conf(X.pontosLivres(p) === 26 - comuns, 'os pontos do Noviço não voltaram: ' + X.pontosLivres(p));
  }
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
// ----- Banco da conta: o mesmo em todos os jogos salvos; mochila, banco, moedas e almas são de cada um
{
  ls.m.clear(); const C2 = CH + ':2', arma = 'boss-3-weapon-arcanist', junto = 'drop_armor_3';
  let a = abreSessao(base({ classId: 'vanguard', profileLevel: 30, bankGold: 500, bankItems: [{ itemId: arma, quantity: 1 }], soulBag: [X.novaAlma(3, 2, 7)] }));
  for (let i = 0; i < 40; i++) a.inv(() => a.inventory.addItem(junto, 1, 'loot')); a.save.save(a.P());
  let b = abreSessao(base({ classId: 'arcanist', profileLevel: 30 }), C2); b.save.save(b.P());
  conf(a.ui$.contaGuarda(arma, 1, 'bank').ok && a.ui$.contaGuarda(junto, 25).ok, 'não guardou no banco da conta'); conf(a.inventory.getTotal(arma) === 0 && a.inventory.getTotal(junto) === 15, 'o item ficou nos dois lugares');
  conf(b.ui$.contaItens().length === 2 && b.ui$.contaRetira(arma, 1).ok && b.ui$.contaRetira(junto, 5, 'bank').ok && b.ui$.equip(arma).ok, 'o outro jogo salvo não usou o item da conta'); conf(b.P().bankItems.find((i) => i.itemId === junto)?.quantity === 5, 'não passou para o banco do jogo');
  conf(!a.ui$.contaRetira(arma, 1).ok, 'o mesmo item saiu duas vezes'); conf(a.P().bankGold === 500 && !b.P().soulBag.some(Boolean) && b.P().bankGold === 0, 'moedas ou almas passaram de um jogo para outro');
  // o que foi guardado sobrevive a fechar o jogo na mesma hora, e a apagar o slot de onde veio
  a = abreSessao(); b = abreSessao(null, C2); conf(a.inventory.getTotal(junto) === 15 && b.P().equipment.weapon.itemId === arma && X.leConta().itens[0].quantity === 20, 'recarregar mudou a conta');
  for (const k of ['', '#copia']) ls.m.delete(CH + k); conf(b.ui$.contaRetira(junto, 20).ok && !X.leConta().itens.length, 'apagar um slot levou o banco da conta');
  // um único repetido não sai; aba antiga (save travado) não guarda nem retira; na luta também não
  X.gravaConta({ itens: [{ itemId: arma, quantity: 1 }, { itemId: 'item-de-versao-futura', quantity: 3 }], historias: [] }); conf(!b.ui$.contaRetira(arma, 1).ok && b.ui$.contaItens().length === 1, 'pegou um item único repetido'); conf(b.ui$.contaGuarda(junto, 1).ok && X.leConta().itens.some((i) => i.itemId === 'item-de-versao-futura'), 'jogou fora um item que não conhece');
  b.save.trava = true; const antes = soma(b); conf(!b.ui$.contaGuarda(junto, 1).ok && !b.ui$.contaRetira(junto, 1).ok && soma(b) === antes, 'a aba travada mexeu na conta'); b.save.trava = false; b.mode = 'expedition'; conf(!b.ui$.contaGuarda(junto, 1).ok && !b.ui$.contaRetira(junto, 1).ok, 'mexeu na conta no meio da luta'); b.mode = 'city';
  // cheio, estragado
  X.gravaConta({ itens: Array.from({ length: X.CONTA_ESPACOS }, () => ({ itemId: 'relic-1', quantity: 1 })), historias: [] }); conf(!b.ui$.contaGuarda(junto, 1).ok && b.inventory.getTotal(junto) > 0, 'passou do limite do banco da conta');
  for (const t of ['{"itens":[', '5', 'null', '[]', '{"v":2,"itens":7,"historias":"vale"}', '{"v":2,"itens":[null,{},{"itemId":"relic-1","quantity":-2}]}']) { ls.m.set('survivors:conta', t.startsWith('{"v"') ? X.textoSelado(JSON.parse(t)) : t); conf(!X.leConta().itens.length && b.ui$.contaGuarda(junto, 1).ok && b.ui$.contaRetira(junto, 1).ok, 'conta estragada travou o banco: ' + t); }
  ls.m.set('survivors:conta', '{"itens":['); b.ui$.contaGuarda(junto, 1); conf(ls.m.get('survivors:conta#resgate') === '{"itens":[', 'a conta estragada não foi guardada ao lado');
}
// ----- Cópias não duplicam itens pelo banco da conta
{
  ls.m.clear(); const id = 'drop_armor_3', C2 = CH + ':2'; let a = abreSessao(base({ bankItems: [{ itemId: id, quantity: 4 }] })); a.save.save(a.P()); const uid = a.P().uid, arq = copia(a.P());
  a = abreSessao(); conf(uid && a.P().uid === uid, 'o personagem mudou de identidade ao recarregar'); conf(X.copiaSuspeita(arq, []) === null, 'recusou uma cópia em dia'); conf(X.copiaSuspeita(arq, [a.P()]) === 'repetida', 'não viu o mesmo personagem em outro slot');
  let b = abreSessao(X.semBancoDaConta(a.P()), C2); b.save.save(b.P()); b = abreSessao(null, C2); conf(b.P().uid !== uid && !b.ui$.contaGuarda(id, 1, 'bank').ok && !X.leConta().itens.length, 'a cópia em outro slot guardou na conta');
  ls.cheio = true; a.ui$.contaGuarda(id, 1, 'bank'); ls.cheio = false; conf(a.P().contaN === 0 && X.copiaSuspeita(arq, []) === null, 'guardar sem espaço contou como uso');
  conf(a.ui$.contaGuarda(id, 1, 'bank').ok && b.ui$.contaRetira(id, 1).ok, 'o original não guardou, ou a cópia não retirou'); conf(X.copiaSuspeita(arq, []) === 'velha' && X.copiaSuspeita(copia(a.P()), []) === null, 'cópia de antes de guardar passou, ou a nova foi recusada');
  conf(X.copiaSuspeita({ ...arq, uid: '' }, []) === 'velha', 'arquivo sem identidade passou'); ls.m.clear(); conf(X.copiaSuspeita({ ...arq, uid: '' }, []) === null && X.copiaSuspeita(arq, []) === null, 'aparelho novo recusou a cópia');
  // save, conta ou cópia de segurança trocados fora do jogo
  const deposita = () => { ls.m.clear(); const o = abreSessao(base({ bankItems: [{ itemId: id, quantity: 4 }] })); o.save.save(o.P()); return o; };
  let d = deposita(), antes = ls.m.get(CH), dep = d.ui$.contaGuarda(id, 3, 'bank'); conf(dep.ok && JSON.parse(ls.m.get(CH + '#copia')).contaN === 1, 'a cópia de segurança ficou com o item já guardado');
  ls.m.set(CH, '{"classId":'); conf(abreSessao().inventory.getTotal(id) === 1, 'estragar o save devolveu o item guardado');
  ls.m.set(CH, antes); conf(X.semDobro(new X._(X.g()).load()).semConta === 1, 'voltar um save mais velho no aparelho não virou cópia');
  d = deposita(); ls.m.set(C2, ls.m.get(CH)); conf(X.semDobro(d.P()).semConta === 1, 'o mesmo jogo em dois slots não virou cópia'); ls.m.delete(C2); conf(!X.semDobro(d.P()).semConta, 'um jogo normal virou cópia');
  const rico = JSON.stringify({ ...JSON.parse(ls.m.get(CH)), bankGold: 1e9 }); ls.m.delete(CH + '#copia'); ls.m.set(CH, rico); conf(abreSessao().P().bankGold !== 1e9 && ls.m.get(CH + '#resgate') === rico, 'save editado no aparelho abriu');
  X.gravaConta({ itens: [{ itemId: id, quantity: 1 }], historias: [] }); ls.m.set('survivors:conta', ls.m.get('survivors:conta').replace('"quantity":1', '"quantity":9')); conf(!X.leConta().itens.length, 'conta editada valeu');
  // dois aparelhos: a mudança para um novo passa; a volta e o arquivo de outro momento, não
  const novo = () => ls.m.clear(), troca = (m) => { const v = new Map(ls.m); ls.m.clear(); for (const [k, x] of m) ls.m.set(k, x); return v; };
  deposita(); const c1 = X.carimbo(), A = troca([]); conf(X.deCasa(c1, true) && X.deCasa(c1), 'a mudança para um aparelho novo foi recusada'); conf(!X.deCasa({ ...c1, v: c1.v + 1 }) && !X.deCasa({ id: 'z', v: 0 }) && !X.deCasa(null), 'aceitou arquivo de outro momento ou de um terceiro aparelho');
  const c2 = X.carimbo(); troca(A); conf(!X.deCasa(c2) && X.deCasa(X.carimbo()), 'o item voltou em dobro ao aparelho de origem'); novo(); abreSessao(base({ bankItems: [{ itemId: id, quantity: 1 }] })).ui$.contaGuarda(id, 1, 'bank'); conf(!X.deCasa(c1), 'aparelho com banco da conta em uso aceitou arquivo de fora');
  // fechar à força depois de pegar um item do chão: ele não volta ao chão, e o largado não some
  novo(); const e = abreSessao(base({ bankItems: [] })), sim = { wave: 3, totalXp: 1, runCoins: 1, runKills: 1, ended: !1, loot: [{ id }], retrato() { return { ...JSON.parse(JSON.stringify(ret)), loot: [...this.loot] }; } }, ret = new X.dm({ classId: 'novice', maxHp: 100, seed: 1, startWave: 3, bonuses: {}, souls: [] }).retrato();
  X.poeSim(sim); e.startExpedition(3); e.saveCheckpoint({ snapshot: sim, retrato: sim.retrato() }); conf(e.P().pendingRun.retrato.loot.length === 1, 'o teste do chão não montou'); sim.loot = []; e.bus.emit('expedition:pickup', { itemId: id }); conf(e.inventory.getTotal(id) === 1 && !JSON.parse(ls.m.get(CH)).pendingRun.retrato.loot.length, 'o item pego continuou no chão do save'); X.poeSim(null);
  // selo do arquivo
  const sel = X.textoSelado(arq), mexe = (f) => { const o = JSON.parse(sel); f(o); return JSON.stringify(o, null, 2); }; conf(X.seloCerto(sel) && X.seloCerto(mexe(() => {})) && X.seloCerto(X.textoSelado(JSON.parse(sel))), 'recusou um arquivo intacto');
  for (const f of [(o) => o.bankGold++, (o) => o.contaN++, (o) => (o.uid = 'x'), (o) => o.bankItems.push({ itemId: id, quantity: 9 }), (o) => (o.selo = 'x'), (o) => delete o.selo]) conf(!X.seloCerto(mexe(f)), 'arquivo editado passou: ' + f);
}
// ----- Classes trancadas: o Vale abre o Arqueiro e o Castelo, o Esgrimista, para todos os jogos salvos. Tudo o que já existia nasce aberto.
{
  const NOVAS = ['archer', 'fencer'], novico = (o = {}) => abreSessao(base({ profileLevel: 25, unspentAttributePoints: 24, ...o }), CH + ':3');
  ls.m.clear(); for (const c of X.INICIAIS) conf(novico().ui$.evolui(c).ok === !NOVAS.includes(c), `${c}: aberta ou trancada errado no jogo novo`);
  for (const m of X.INICIAIS) for (const f of X.filhasDe(m)) conf(abreSessao(base({ classId: m, profileLevel: 50, unspentAttributePoints: 49 }), CH + ':3').ui$.evolui(f).ok, `${f}: a 2ª classe nasceu trancada`);
  for (const [k, c, outra] of [['vale', 'archer', 'fencer'], ['castelo', 'fencer', 'archer']]) {
    ls.m.clear();
    const v = abreSessao(base({ classId: 'paladin', profileLevel: 60 })); v.startAventura(k); v.guardaAventura(k, { v: 2, flags: { fim: 1 } }, { totalXp: 0, runCoins: 0, runKills: 0 }); const f = v.cena.onHistoria(); conf(f?.classes[0] === c && v.festaHistoria(k) === null, `a história não anunciou ${c}`); conf(v.P().classId === 'paladin' && !v.ui$.evolui(c).ok, 'quem já tem classe trocou');
    for (const q of ['', '#copia']) ls.m.delete(CH + q); conf(novico().ui$.evolui(c).ok && !novico().ui$.evolui(outra).ok, `terminar ${k} não abriu só ${c} nos outros jogos`);
    // quem terminou antes desta versão: a conta aprende ao abrir o jogo
    ls.m.clear(); ls.m.set(CH + ':7', X.textoSelado(base({ classId: 'vanguard', profileLevel: 30, aventuras: { [k]: { v: 2, flags: { fim: 1 } } } }))); X.juntaHistorias(); conf(X.leConta().historias.join() === k, 'a história de outro slot não contou');
    // quem termina a história aproveita na hora, mesmo sem a conta gravar; e quem renasce volta ao caminho dele
    ls.m.clear(); conf(X.classeAberta(base({ aventuras: { [k]: { ciclo: 2 } } }), c), 'quem terminou a história não aproveitou'); conf(novico({ renascido: 1, linha: X.filhasDe(c)[0] }).ui$.evolui(c).ok, 'quem renasceu ficou trancado fora da própria classe');
    // a linhagem nova vai até o fim, com a arma inicial dela
    const n = abreSessao(base({ profileLevel: 50, unspentAttributePoints: 49, aventuras: { [k]: { ciclo: 2 } } })); conf(n.ui$.evolui(c).ok && n.ui$.evolui(X.filhasDe(c)[0]).ok, `${c} não sobe`); conf(!n.P().equipment.weapon || X.serveNaClasse(X.ea[n.P().equipment.weapon.itemId], c), `${c} ficou com arma de outra linhagem`);
  }
  conf(X.serveNaClasse(X.ea['boss-3-weapon-vanguard'], 'swordmaster') && !X.serveNaClasse(X.ea['boss-3-weapon-vanguard'], 'archer') && X.serveNaClasse(X.ea['boss-3-weapon-archer'], 'sharpshooter'), 'arma na linhagem errada');
  // portão fechado com as três armas antigas não se abre de novo por causa do arco
  const antigo = ['helmet', 'armor', 'relic', 'weapon:vanguard', 'weapon:reaper', 'weapon:arcanist'].map((x) => `boss-1:${x}`); conf(X.portaoEstado(base({ unlockedBossPortals: [1], claimedBossRewards: antigo }), 1) === 'fechado', 'o arco reabriu um portão fechado');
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
  conf(p.inventory.length === X.MOCHILA && X.MOCHILA === 60 && p.soulBag.length === X.ALMAS_GUARDADAS && p.soulEquipped.length === 5, `${onde}: tamanho das bolsas`);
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
    contaPoe: () => { const de = um(['bag', 'bank']), l = s.P()[de === 'bag' ? 'inventory' : 'bankItems'].filter(Boolean); if (!l.length) return; const i = um(l), q = 1 + n(i.quantity), a = soma(s), r = s.ui$.contaGuarda(i.itemId, q, de); conf(soma(s) === a, 'guardar na conta mudou o total de itens'); s.mode === 'city' && conf(r.ok, 'não guardou na conta: ' + r.message); },
    contaTira: () => { const l = s.ui$.contaItens(); if (!l.length) return; const i = um(l), a = soma(s); s.ui$.contaRetira(i.itemId, 1 + n(i.quantity), um(['bag', 'bank'])); conf(soma(s) === a, 'retirar da conta mudou o total de itens'); },
    contaCheia: () => { const l = s.P().inventory.filter(Boolean), c = s.ui$.contaItens(), a = soma(s); ls.cheio = true; l.length && conf(!s.ui$.contaGuarda(um(l).itemId, 1).ok, 'guardou sem espaço no aparelho'); c.length && conf(!s.ui$.contaRetira(um(c).itemId, 1).ok, 'retirou sem espaço no aparelho'); ls.cheio = false; conf(soma(s) === a, 'aparelho cheio mudou o total de itens'); s.gravaJa(); },
    renasce: () => { const n = s.P().profileLevel, pode = X.podeRenascer(s.P()) && !s.P().pendingRun, de = s.P().classId, r = s.ui$.renasce(); conf(r.ok === !!pode, 'renascer: a regra discorda'); r.ok && ((vidas += n - 1), conf(s.P().linha === de, 'renascer esqueceu o caminho')); },
    prova: () => { const o = X.opcoes(s.P())[0]; o && s.ui$.comecaProva(o.id); },
    calado: () => { s.calado(); },
    pira: () => { s.pira(n(4)); },
    brasa: () => s.ganhaBrasa(um(['expedicao', 'vale', 'castelo'])),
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
