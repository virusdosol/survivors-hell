// O perfil (save): como nasce, como é lido e como é consertado.
// Regra: progresso nunca é jogado fora por causa de um campo ruim. `arrumaPerfil` troca só o que está estragado pelo valor
// de um perfil novo e mantém o resto. Só não há conserto para o que não é um perfil (JSON quebrado) e para versão futura.
import { BASE, CLASSES, grauDe, arrumaHabil } from "./classes.js";
// As versões 2 e 3 zeraram todos os jogos: save de versão menor não abre, nem por arquivo (ver `RECOMECOU`, no game.js).
export const VERSAO_SAVE = 3;
export const ALMAS_GUARDADAS = 200;
// Espaços da mochila. Save de quando eram 30 abre com os 60.
export const MOCHILA = 60;
const ALMAS_EQUIPADAS = 5,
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
    uid: ``, // identidade do personagem, para reconhecer uma cópia dele (conta.js)
    contaN: 0, // quantas vezes já guardou no banco da conta
    semConta: 0, // 1 numa cópia: ela joga e retira, mas não guarda no banco da conta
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
    habil: {}, // habilidade -> nível
    encaixes: [], // habilidades em Q, X e C
    prova: null, // missão da 3ª classe em andamento: ver `provaNova`, em limiar.js
    renascido: 0, // 1 depois de renascer; só se renasce uma vez
    linha: null, // 2ª classe que o herói era ao renascer: é a única que ele volta a seguir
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
function arrumaProva(v) {
  if (!objeto(v) || !CLASSES.includes(v.classe) || grauDe(v.classe) !== 3) return null;
  return { ...Object.fromEntries([`acordou`, `expedicao`, `vale`, `castelo`, `sombra`].map((k) => [k, v[k] ? 1 : 0])), classe: v.classe, piras: inteiro(v.piras, 0, 0, 4) };
}
// `classes` = ids das classes que existem.
export function arrumaPerfil(e, classes) {
  let novo = perfilNovo(),
    t = { ...novo, ...e },
    classe = classes.includes(t.classId) ? t.classId : novo.classId,
    portas = [...new Set(lista(t.unlockedBossPortals).filter((n) => Number.isInteger(n) && n >= 1 && n <= 10))].sort((a, b) => a - b),
    eq = objeto(t.equipment) ? t.equipment : {};
  let r = {
    ...t,
    ...arrumaProgresso(t),
    uid: typeof t.uid === `string` ? t.uid : ``,
    contaN: inteiro(t.contaN),
    semConta: t.semConta ? 1 : 0,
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
    renascido: inteiro(t.renascido, 0, 0, 1),
    linha: t.renascido && CLASSES.includes(t.linha) && grauDe(t.linha) === 2 ? t.linha : null,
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
  delete r.selo; // só valem no texto guardado
  delete r.de;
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
  if (!(e.saveVersion >= VERSAO_SAVE)) return { ok: !1, code: `old-version`, message: `ele é de antes do recomeço do jogo e não abre mais` };
  return { ok: !0, value: arrumaPerfil(e, classes) };
}
