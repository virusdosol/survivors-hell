// O perfil (save): como nasce, como é lido e como é consertado.
// Regra: progresso nunca é jogado fora por causa de um campo ruim. `arrumaPerfil` troca só o que está estragado pelo valor
// de um perfil novo e mantém o resto. Só não há conserto para o que não é um perfil (JSON quebrado) e para versão futura.
import { BASE, CLASSES, raizDe, arrumaHabil } from "./classes.js";
export const VERSAO_SAVE = 1;
export const ALMAS_GUARDADAS = 200;
const MOCHILA = 30,
  ALMAS_EQUIPADAS = 5,
  PRECO_TICKET = 120, // o que valia vender um
  ATRIBUTOS = [`strength`, `agility`, `intellect`, `vitality`],
  ESPACOS = [`helmet`, `armor`, `weapon`, `relic`, `acc1`, `acc2`, `acc3`],
  vazios = (n) => Array.from({ length: n }, () => null),
  objeto = (e) => typeof e === `object` && e !== null && !Array.isArray(e),
  lista = (e) => (Array.isArray(e) ? e : []);

export function perfilNovo() {
  return {
    saveVersion: VERSAO_SAVE,
    nome: ``, // nome que o jogador deu a este jogo salvo
    salvoEm: 0,
    profileLevel: 1,
    profileXp: 0,
    unspentAttributePoints: 0,
    unspentSkillPoints: 0,
    attributes: { strength: 0, agility: 0, intellect: 0, vitality: 0 },
    classId: BASE,
    inventory: vazios(MOCHILA),
    bankGold: 0,
    walletGold: 0,
    bankItems: [],
    soulBag: vazios(ALMAS_GUARDADAS),
    soulEquipped: vazios(ALMAS_EQUIPADAS),
    equipment: { helmet: null, armor: null, weapon: null, relic: null, acc1: null, acc2: null, acc3: null },
    arvore: 1, // o save já é da árvore de classes; sem isto, passa por `converte`
    habil: {}, // habilidade -> nível
    encaixes: [], // habilidades em Q, X e C
    prova: null, // Prova de Ascensão em andamento: { classe, horda, vale, castelo }
    novico: 1, // o save já é da época do Noviço; sem isto, passa por `veterano`
    veterano: 0, // nível que o personagem tinha antes do Noviço: garante a evolução nos níveis antigos (10 e 30)
    renascido: 0, // quantas vezes renasceu
    livre: 0, // quantas vezes ainda pode trocar de classe sem ter terminado história nenhuma
    festas: [], // histórias cuja festa de classe nova já apareceu
    unlockedBossPortals: [],
    claimedBossRewards: [],
    bestWave: 0,
    lifetimeKills: 0,
    bankedRunIds: [],
    pendingRun: null,
    descobertas: [], // poderes e passivas da expedição achados nas aventuras
    aventuras: {}, // progresso do Vale e do Castelo
  };
}
// Inteiro dentro dos limites; o que não for número vira `padrao`.
const inteiro = (v, padrao = 0, min = 0, max = Number.MAX_SAFE_INTEGER) => (typeof v === `number` && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.floor(v))) : padrao);
const textos = (l) => [...new Set(lista(l).filter((x) => typeof x === `string`))];
// Nível, XP, pontos e atributos.
function arrumaProgresso(e) {
  return {
    profileLevel: inteiro(e.profileLevel, 1, 1, 9999),
    profileXp: inteiro(e.profileXp),
    unspentAttributePoints: inteiro(e.unspentAttributePoints),
    unspentSkillPoints: inteiro(e.unspentSkillPoints),
    attributes: Object.fromEntries(ATRIBUTOS.map((k) => [k, inteiro(e.attributes?.[k], 0, 0, 9999)])),
  };
}
// Lista de almas com tamanho fixo. O que sobrar de uma lista grande demais entra nos lugares vagos.
function arrumaAlmas(l, n) {
  let r = vazios(n),
    sobra = [];
  lista(l).forEach((s, i) => objeto(s) && (i < n ? (r[i] = s) : sobra.push(s)));
  for (let s of sobra) {
    let i = r.indexOf(null);
    i >= 0 && (r[i] = s);
  }
  return r;
}
// Dá para continuar a expedição deste retrato? Um retrato estragado travaria o portal.
export function retratoValido(r) {
  return (
    objeto(r) &&
    r.v === 1 &&
    [`temporaryUpgrades`, `drops`, `loot`, `soulDrops`, `corpses`, `bonusChao`, `allies`, `bossOrder`, `inimigos`].every((k) => Array.isArray(r[k])) &&
    [`ups`, `poderes`, `boons`, `player`].every((k) => objeto(r[k])) &&
    [r.wave, r.waveElapsed, r.runLevel, r.runXp, r.totalXp, r.runCoins, r.runKills, r.player.x, r.player.y, r.player.hp].every((v) => typeof v === `number` && Number.isFinite(v)) &&
    r.wave >= 1 &&
    r.player.hp > 0
  );
}
function arrumaExpedicao(r) {
  if (!objeto(r) || typeof r.runId !== `string`) return null;
  let n = (k) => inteiro(r[k]),
    b = objeto(r.bancado) ? r.bancado : {};
  return {
    ...r,
    wave: inteiro(r.wave, 1, 1), bestWave: n(`bestWave`), totalXp: n(`totalXp`), runCoins: n(`runCoins`), runKills: n(`runKills`),
    bancado: { xp: inteiro(b.xp), coins: inteiro(b.coins), kills: inteiro(b.kills), n: inteiro(b.n) },
  };
}
// Saves de antes da árvore tinham um nível por classe e tickets de troca. Fica o nível mais alto, os atributos voltam se eram de outra
// linhagem, os tickets viram moedas e o jogador ganha uma troca de classe livre.
function converte(t) {
  let outras = Object.entries(objeto(t.classProgress) ? t.classProgress : {}).filter(([k, v]) => CLASSES.includes(k) && objeto(v)),
    r = { ...t },
    dono = t.classId;
  for (let [k, v] of outras) if (inteiro(v.profileLevel, 1) > inteiro(r.profileLevel, 1) || (v.profileLevel === r.profileLevel && inteiro(v.profileXp) > inteiro(r.profileXp))) (Object.assign(r, arrumaProgresso(v)), (dono = k));
  if (raizDe(dono) !== raizDe(t.classId)) ((r.unspentAttributePoints += ATRIBUTOS.reduce((n, k) => n + r.attributes[k], 0)), (r.attributes = {}));
  let n = 0,
    ticket = (x) => objeto(x) && x.itemId === `material_class_ticket` && ((n += inteiro(x.quantity, 1)), !0);
  r.inventory = Array.isArray(t.inventory) ? t.inventory.map((x) => (ticket(x) ? null : x)) : t.inventory;
  r.bankItems = lista(t.bankItems).filter((x) => !ticket(x));
  r.bankGold = inteiro(t.bankGold) + n * PRECO_TICKET;
  // quem está começando não tem do que ser avisado
  return inteiro(r.profileLevel, 1) > 1 ? { ...r, livre: 1, aviso: `arvore` } : r;
}
// Saves de antes do Noviço ficam com a classe que tinham, ganham três trocas livres (a 1ª e a 2ª classe não davam volta) e continuam
// podendo evoluir nos níveis antigos, se já tinham passado deles.
function veterano(t) {
  let n = inteiro(t.profileLevel, 1, 1, 9999);
  return { ...t, novico: 1, veterano: n, livre: 3, ...(n > 1 && { aviso: `novico` }) };
}
function arrumaProva(v) {
  return objeto(v) && CLASSES.includes(v.classe) ? { classe: v.classe, horda: v.horda ? 1 : 0, vale: v.vale ? 1 : 0, castelo: v.castelo ? 1 : 0 } : null;
}
// `classes` = ids das classes que existem.
export function arrumaPerfil(e, classes) {
  let novo = perfilNovo(),
    v = e.arvore ? e : converte(e),
    t = { ...novo, ...(e.novico ? v : veterano(v)), arvore: 1 },
    classe = classes.includes(t.classId) ? t.classId : novo.classId,
    portas = [...new Set(lista(t.unlockedBossPortals).filter((n) => Number.isInteger(n) && n >= 1 && n <= 10))].sort((a, b) => a - b),
    eq = objeto(t.equipment) ? t.equipment : {};
  let r = {
    ...t,
    ...arrumaProgresso(t),
    saveVersion: VERSAO_SAVE,
    nome: typeof t.nome === `string` ? t.nome.slice(0, 18) : ``,
    salvoEm: inteiro(t.salvoEm),
    classId: classe,
    // ids e quantidades dos itens são conferidos pelo inventário (`il`)
    inventory: Array.isArray(t.inventory) ? t.inventory : novo.inventory,
    bankItems: lista(t.bankItems),
    equipment: Object.fromEntries(ESPACOS.map((k) => [k, objeto(eq[k]) && typeof eq[k].itemId === `string` ? eq[k] : null])),
    bankGold: inteiro(t.bankGold),
    walletGold: inteiro(t.walletGold),
    soulBag: arrumaAlmas(t.soulBag, ALMAS_GUARDADAS),
    soulEquipped: arrumaAlmas(t.soulEquipped, ALMAS_EQUIPADAS),
    encaixes: lista(t.encaixes).slice(0, 3).map((x) => (typeof x === `string` ? x : null)),
    prova: arrumaProva(t.prova),
    novico: 1,
    veterano: inteiro(t.veterano, 0, 0, 9999),
    renascido: inteiro(t.renascido),
    livre: inteiro(+t.livre, 0, 0, 9),
    festas: textos(t.festas),
    unlockedBossPortals: portas,
    claimedBossRewards: textos(t.claimedBossRewards),
    bestWave: inteiro(t.bestWave),
    lifetimeKills: inteiro(t.lifetimeKills),
    bankedRunIds: textos(t.bankedRunIds).slice(-50),
    pendingRun: arrumaExpedicao(t.pendingRun),
    descobertas: textos(t.descobertas),
    aventuras: objeto(t.aventuras) ? Object.fromEntries(Object.entries(t.aventuras).filter(([, v]) => objeto(v))) : {},
  };
  r.habil = arrumaHabil({ ...r, habil: objeto(t.habil) ? t.habil : {} });
  for (let k of [`habsClasse`, `classesLivres`, `classProgress`, `unlockedSkills`]) delete r[k]; // da versão antiga
  if (typeof t.gender !== `string` || !/^[mf]/.test(t.gender)) delete r.gender;
  return r;
}
// Texto guardado → perfil pronto para usar, ou o motivo de não dar.
export function lePerfil(texto, classes) {
  let e;
  try {
    e = JSON.parse(texto);
  } catch {
    return { ok: !1, code: `parse`, message: `o arquivo está quebrado` };
  }
  if (!objeto(e)) return { ok: !1, code: `not-object`, message: `não é um jogo salvo` };
  if (typeof e.saveVersion === `number` && e.saveVersion > VERSAO_SAVE) return { ok: !1, code: `future-version`, message: `ele é de uma versão mais nova do jogo` };
  // sem nada que só um perfil tem, não é um jogo salvo
  if (![`profileLevel`, `inventory`, `classId`].some((k) => k in e)) return { ok: !1, code: `invalid`, message: `não é um jogo salvo` };
  return { ok: !0, value: arrumaPerfil(e, classes) };
}
