// Árvore de classes, no molde do Ragnarok: todos nascem Noviços, viram uma das cinco primeiras classes, e cada uma abre caminhos
// (dois nas três que nascem abertas, um nas duas que as histórias liberam), com uma terceira classe no fim de cada um.
// Aqui ficam só os dados e as contas; o efeito das habilidades está em habilidades.js e a definição de cada classe, em `nr` (game.js).

import { leConta } from "./conta.js";

// Classe -> classe de onde ela vem. O Noviço é a base de todas, mas não entra no caminho de ninguém: quem evolui deixa as habilidades
// dele para trás e recebe os pontos de volta.
export const BASE = `novice`,
  MAE = {
  novice: null,
  vanguard: null, reaper: null, arcanist: null, archer: null, fencer: null,
  paladin: `vanguard`, templar: `vanguard`, hunter: `reaper`, necromancer: `reaper`, druid: `arcanist`, elementalist: `arcanist`, marksman: `archer`, duelist: `fencer`,
  royal: `paladin`, marshal: `templar`, executioner: `hunter`, deathlord: `necromancer`, archdruid: `druid`, archmage: `elementalist`, sharpshooter: `marksman`, swordmaster: `duelist`,
};
export const CLASSES = Object.keys(MAE),
  INICIAIS = CLASSES.filter((c) => !MAE[c] && c !== BASE);
// Do começo até a classe: [`vanguard`, `paladin`, `royal`].
export const caminhoDe = (c) => (c in MAE ? [...(MAE[c] ? caminhoDe(MAE[c]) : []), c] : []),
  raizDe = (c) => caminhoDe(c)[0] ?? c,
  grauDe = (c) => (c === BASE ? 0 : caminhoDe(c).length),
  filhasDe = (c) => (c === BASE ? INICIAIS : CLASSES.filter((x) => MAE[x] === c));
// Linhagens que começam trancadas, e a história que abre cada uma. As outras nascem abertas. Vale para a conta: terminar com um personagem abre para todos.
export const CHAVE_CLASSE = { archer: `vale`, fencer: `castelo` },
  LIBERA = Object.fromEntries(Object.entries(CHAVE_CLASSE).map(([c, k]) => [k, c])),
  // a classe trancada no caminho até `c`, se houver
  trancaDe = (c) => caminhoDe(c).find((x) => x in CHAVE_CLASSE) ?? null,
  // quem já passou por ela, ou passava antes de renascer, está dentro
  classeAberta = (p, c) => {
    let t = trancaDe(c),
      k = CHAVE_CLASSE[t];
    return !t || caminhoDe(p.classId).includes(t) || caminhoDe(p.linha).includes(t) || historiaFeita(p, k) || leConta().historias.includes(k);
  };
// Nível de personagem que cada grau pede: Noviço, 1ª, 2ª e 3ª classe. Do último em diante não há limite, e cada nível soma `ALEM`.
export const NIVEL_GRAU = [1, 25, 50, 75],
  ALEM = { damagePct: 1, maxHpPct: 1, defensePct: 0.5 },
  niveisAlem = (p) => Math.max(0, p.profileLevel - NIVEL_GRAU[3]),
  GRAUS = [`Classe base`, `1ª classe`, `2ª classe`, `3ª classe`];

// ===== Passivas =====
// `mods` = quanto cada nível soma (os nomes são os de `rr`, no game.js).
const d = (nome, ico, max, mods) => ({ nome, ico, max, mods });
export const PASSIVAS = {
  // Noviço
  pratica: d(`Prática`, [`glyph`, 0], 10, { damagePct: 3 }),
  // comuns a todas as classes iniciais
  vigor: d(`Vigor`, [`glyph`, 6], 5, { maxHpPct: 4 }),
  agil: d(`Pés Ligeiros`, [`glyph`, 3], 5, { dashCooldownReductionPct: 5, speedPct: 1 }),
  mente: d(`Concentração`, [`glyph`, 5], 5, { cooldownReductionPct: 3 }),
  // Vanguarda
  lamina: d(`Maestria com Espadas`, [`arvore`, 0], 10, { damagePct: 5 }),
  ritmo: d(`Ritmo de Combate`, [`arvore`, 1], 5, { attackSpeedPct: 5 }),
  couro: d(`Pele de Ferro`, [`arvore`, 2], 5, { defensePct: 4 }),
  haste: d(`Maestria com Lanças`, [`arvore`, 3], 5, { damagePct: 5 }),
  longa: d(`Haste Longa`, [`arvore`, 4], 5, { rangePct: 5 }),
  juramento: d(`Juramento`, [`arvore`, 5], 5, { maxHpPct: 3, defensePct: 3 }),
  zelo: d(`Zelo`, [`arvore`, 6], 5, { attackSpeedPct: 3, damagePct: 3 }),
  fe: d(`Fé Inabalável`, [`arvore`, 7], 5, { maxHpPct: 4, lifestealPct: 0.4 }),
  galopar: d(`Mestre de Montaria`, [`arvore`, 8], 5, { speedPct: 3, damagePct: 3 }),
  riste: d(`Lança em Riste`, [`arvore`, 9], 5, { critDamagePct: 7, critChancePct: 1 }),
  comando: d(`Comando`, [`arvore`, 10], 5, { damagePct: 4, attackSpeedPct: 2 }),
  placas: d(`Armadura Sagrada`, [`arvore`, 11], 5, { defensePct: 5, maxHpPct: 3 }),
  // Ceifador
  foice: d(`Maestria com Foices`, [`arvore`, 12], 10, { damagePct: 5 }),
  gume: d(`Gume Cruel`, [`arvore`, 13], 5, { critChancePct: 2 }),
  sede: d(`Sede de Sangue`, [`arvore`, 14], 5, { lifestealPct: 1.2 }),
  olho: d(`Olho de Caça`, [`arvore`, 15], 5, { critChancePct: 2, rangePct: 2 }),
  fatal: d(`Ponto Fraco`, [`arvore`, 16], 5, { critDamagePct: 8 }),
  frio: d(`Sangue-Frio`, [`arvore`, 17], 5, { attackSpeedPct: 4, critChancePct: 1 }),
  carrasco: d(`Mão do Carrasco`, [`arvore`, 18], 5, { critDamagePct: 8, damagePct: 2 }),
  leve: d(`Vulto`, [`arvore`, 34], 5, { speedPct: 2, dashCooldownReductionPct: 4, attackSpeedPct: 2 }),
  espectros: d(`Senhor dos Espectros`, [`arvore`, 19], 5, { ghostPct: 12 }),
  pacto: d(`Pacto Sombrio`, [`arvore`, 20], 5, { damagePct: 4, lifestealPct: 0.4 }),
  coroa: d(`Coroa dos Mortos`, [`arvore`, 21], 5, { ghostPct: 12, damagePct: 3 }),
  alem: d(`Além-Túmulo`, [`arvore`, 22], 5, { maxHpPct: 4, defensePct: 2 }),
  // Arcanista
  magia: d(`Maestria Arcana`, [`arvore`, 23], 10, { damagePct: 5 }),
  elementos: d(`Afinidade Elemental`, [`arvore`, 24], 5, { effectChancePct: 4 }),
  alcance: d(`Visão Distante`, [`arvore`, 25], 5, { rangePct: 4 }),
  seiva: d(`Seiva`, [`arvore`, 26], 5, { maxHpPct: 4, lifestealPct: 0.4 }),
  brotar: d(`Raízes Fundas`, [`arvore`, 27], 5, { damagePct: 4, effectChancePct: 1 }),
  mata: d(`Coração da Mata`, [`arvore`, 28], 5, { maxHpPct: 4, defensePct: 3 }),
  florir: d(`Florescer`, [`arvore`, 29], 5, { damagePct: 4, attackSpeedPct: 2 }),
  chamas: d(`Sangue Quente`, [`arvore`, 30], 5, { damagePct: 5 }),
  faisca: d(`Faísca`, [`arvore`, 31], 5, { attackSpeedPct: 3, effectChancePct: 2 }),
  saber: d(`Sabedoria Antiga`, [`arvore`, 32], 5, { cooldownReductionPct: 2, damagePct: 3 }),
  ruptura: d(`Ruptura`, [`arvore`, 33], 5, { critDamagePct: 7, critChancePct: 1 }),
  // Arqueiro
  arco: d(`Maestria com Arcos`, [`linhagem`, 7], 10, { damagePct: 5 }),
  tendao: d(`Corda Tensa`, [`linhagem`, 8], 5, { attackSpeedPct: 4 }),
  visada: d(`Visada`, [`linhagem`, 9], 5, { critChancePct: 1.5, rangePct: 2 }),
  penas: d(`Penas Retas`, [`linhagem`, 10], 5, { damagePct: 3, rangePct: 2 }),
  certeiro: d(`Tiro no Coração`, [`linhagem`, 11], 5, { critDamagePct: 8 }),
  vento: d(`Passo do Vento`, [`linhagem`, 12], 5, { speedPct: 3, dashCooldownReductionPct: 3, attackSpeedPct: 2 }),
  firme: d(`Mão que Não Treme`, [`linhagem`, 13], 5, { damagePct: 4, critChancePct: 1 }),
  // Esgrimista
  florete: d(`Maestria com Floretes`, [`linhagem`, 21], 10, { damagePct: 5 }),
  passada: d(`Passada`, [`linhagem`, 22], 5, { attackSpeedPct: 3, speedPct: 2 }),
  fino: d(`Golpe Fino`, [`linhagem`, 23], 5, { critChancePct: 2 }),
  elegancia: d(`Elegância`, [`linhagem`, 24], 5, { dashCooldownReductionPct: 4, critDamagePct: 6 }),
  sangria: d(`Sangria`, [`linhagem`, 25], 5, { damagePct: 3, lifestealPct: 0.5 }),
  viva: d(`Lâmina Viva`, [`linhagem`, 26], 5, { damagePct: 4, attackSpeedPct: 2 }),
  nobre: d(`Sangue Nobre`, [`linhagem`, 27], 5, { maxHpPct: 4, defensePct: 3 }),
};

// ===== Árvore =====
// Cada habilidade: [id, coluna, linha, requisito, nível do requisito, mestre do Vale que a ensina]. Ativa ou passiva se descobre pelo id.
// A primeira de cada classe vem de graça no nível 1 ao entrar nela. `herda` = habilidades da 2ª classe que a 3ª leva até o nível 10.
const COMUNS = [[`vigor`, 2, 0], [`agil`, 3, 0], [`mente`, 3, 1, `agil`, 2]];
export const ARVORE = {
  novice: { habs: [[`arremesso`, 0, 0], [`pratica`, 1, 0], ...COMUNS, [`clarao`, 0, 1, `arremesso`, 2], [`folego`, 2, 1, `vigor`, 2]] },
  vanguard: { habs: [[`vanguard_charge`, 0, 0], [`lamina`, 1, 0], ...COMUNS, [`muralha`, 0, 1, `vanguard_charge`, 2], [`ritmo`, 1, 1, `lamina`, 3], [`couro`, 2, 1, `vigor`, 2], [`grilhoes`, 0, 2, `muralha`, 2], [`aurora`, 1, 2, null, 0, `mestrelaminas`]] },
  reaper: { habs: [[`reaper_spectral_whirl`, 0, 0], [`foice`, 1, 0], ...COMUNS, [`ceifa`, 0, 1, `reaper_spectral_whirl`, 2], [`gume`, 1, 1, `foice`, 3], [`sede`, 2, 1, `vigor`, 2], [`safra`, 1, 2, null, 0, `mestrealmas`]] },
  arcanist: { habs: [[`arcanist_arcane_blast`, 0, 0], [`magia`, 1, 0], ...COMUNS, [`passo`, 0, 1, `arcanist_arcane_blast`, 2], [`elementos`, 1, 1, `magia`, 3], [`alcance`, 2, 1, `vigor`, 2], [`orbe`, 0, 2, `passo`, 2], [`prisma`, 1, 2, null, 0, `mestrearcano`]] },
  archer: { habs: [[`rajada`, 0, 0], [`arco`, 1, 0], ...COMUNS, [`recuo`, 0, 1, `rajada`, 2], [`tendao`, 1, 1, `arco`, 3], [`visada`, 2, 1, `vigor`, 2], [`prisma`, 1, 2, null, 0, `mestrearcano`]] },
  fencer: { habs: [[`estocada`, 0, 0], [`florete`, 1, 0], ...COMUNS, [`aparar`, 0, 1, `estocada`, 2], [`passada`, 1, 1, `florete`, 3], [`fino`, 2, 1, `vigor`, 2], [`aurora`, 1, 2, null, 0, `mestrelaminas`]] },
  paladin: { habs: [[`lancas`, 0, 0], [`bencao`, 1, 0], [`haste`, 2, 0], [`juramento`, 3, 0], [`tita`, 0, 1, `lancas`, 3], [`longa`, 2, 1, `haste`, 2]] },
  templar: { habs: [[`templar_ground`, 0, 0], [`martelos`, 1, 0], [`zelo`, 2, 0], [`fe`, 3, 0], [`voto`, 0, 1, `templar_ground`, 3]] },
  hunter: { habs: [[`hunter_barrage`, 0, 0], [`armadilhas`, 1, 0], [`olho`, 2, 0], [`frio`, 3, 0], [`sombra`, 0, 1, `hunter_barrage`, 3], [`fatal`, 2, 1, `olho`, 2]] },
  necromancer: { habs: [[`chamado`, 0, 0], [`ossos`, 1, 0], [`espectros`, 2, 0], [`pacto`, 3, 0], [`legiao`, 0, 1, `chamado`, 3]] },
  druid: { habs: [[`druid_roots`, 0, 0], [`vagens`, 1, 0], [`brotar`, 2, 0], [`seiva`, 3, 0], [`esporos`, 0, 1, `druid_roots`, 3]] },
  elementalist: { habs: [[`murofogo`, 0, 0], [`nevasca`, 1, 0], [`chamas`, 2, 0], [`faisca`, 3, 0], [`tempestade`, 0, 1, `murofogo`, 3]] },
  marksman: { habs: [[`perfurante`, 0, 0], [`chuvaflechas`, 1, 0], [`penas`, 2, 0], [`certeiro`, 3, 0], [`cacadoras`, 0, 1, `perfurante`, 3]] },
  duelist: { habs: [[`danca`, 0, 0], [`capa`, 1, 0], [`elegancia`, 2, 0], [`sangria`, 3, 0], [`desafio`, 0, 1, `danca`, 3]] },
  royal: { herda: [`lancas`, `tita`], habs: [[`paladin_charge`, 0, 0], [`empinar`, 1, 0], [`galopar`, 2, 0], [`riste`, 3, 0], [`rastro`, 0, 1, `paladin_charge`, 3], [`cavalaria`, 1, 1, `empinar`, 3]] },
  marshal: { herda: [`martelos`, `voto`], habs: [[`juizo`, 0, 0], [`estandarte`, 1, 0], [`comando`, 2, 0], [`placas`, 3, 0]] },
  executioner: { herda: [`hunter_barrage`, `sombra`], habs: [[`presa`, 0, 0], [`sentenca`, 1, 0], [`carrasco`, 2, 0], [`leve`, 3, 0]] },
  deathlord: { herda: [`chamado`, `legiao`], habs: [[`morte`, 0, 0], [`praga`, 1, 0], [`coroa`, 2, 0], [`alem`, 3, 0]] },
  archdruid: { herda: [`vagens`, `esporos`], habs: [[`casca`, 0, 0], [`selva`, 1, 0], [`florir`, 2, 0], [`mata`, 3, 0]] },
  archmage: { herda: [`nevasca`, `tempestade`], habs: [[`cometas`, 0, 0], [`colapso`, 1, 0], [`saber`, 2, 0], [`ruptura`, 3, 0]] },
  sharpshooter: { herda: [`perfurante`, `chuvaflechas`], habs: [[`aguia`, 0, 0], [`solar`, 1, 0], [`vento`, 2, 0], [`firme`, 3, 0]] },
  swordmaster: { herda: [`danca`, `desafio`], habs: [[`milcortes`, 0, 0], [`irmas`, 1, 0], [`viva`, 2, 0], [`nobre`, 3, 0]] },
};
for (let a of Object.values(ARVORE)) a.habs = a.habs.map(([id, col, lin, req, reqNv, mestre]) => ({ id, col, lin, req: req ?? null, reqNv: reqNv ?? 0, ...(mestre && { mestre }) }));

const MAX_ATIVA = 5,
  MAX_HERDADA = 10,
  // cada nível de uma ativa, além do primeiro
  FORCA_NIVEL = 0.12,
  RECARGA_NIVEL = 0.03;
export const potencia = (nv) => 1 + FORCA_NIVEL * Math.max(0, nv - 1),
  recarga = (nv) => 1 - RECARGA_NIVEL * Math.max(0, nv - 1);

// Todas as habilidades do caminho de uma classe, com a classe de origem.
export const habsDoCaminho = (c) => caminhoDe(c).flatMap((x) => ARVORE[x].habs.map((h) => ({ ...h, classe: x })));
// Nível máximo de `id` para quem é da classe `c`.
export function maxHab(c, id) {
  if (PASSIVAS[id]) return PASSIVAS[id].max;
  return caminhoDe(c).some((x) => ARVORE[x].herda?.includes(id)) ? MAX_HERDADA : MAX_ATIVA;
}
const gratis = (c, id) => (caminhoDe(c).some((x) => ARVORE[x].habs[0].id === id) ? 1 : 0);
// Nível de uma habilidade no perfil `p` (0 = não aprendida ou de outro caminho).
export function nivelHab(p, id) {
  if (!habsDoCaminho(p.classId).some((h) => h.id === id)) return 0;
  return Math.min(maxHab(p.classId, id), Math.max(gratis(p.classId, id), p.habil?.[id] ?? 0));
}
// ===== Pontos =====
// Um por nível, 2 no começo (o Noviço também), 3 ao virar 2ª classe, 5 ao virar 3ª, 3 por história terminada e 1 por mestre do Vale atendido.
const MESTRES = { mestrelaminas: `Mestre das Lâminas`, mestrealmas: `Mestre das Almas`, mestrearcano: `Mestre Arcano` };
// Linhagem que o mestre da classe `c` atende no Vale: as duas que as histórias abrem aprendem com um mestre das antigas.
export const mestreDe = (c) => ({ archer: `arcanist`, fencer: `vanguard` })[raizDe(c)] ?? raizDe(c);
const aprendeu = (p, m) => !!p.aventuras?.vale?.flags?.[`feita:${m}`];
export const pontosTotais = (p) => p.profileLevel + 1 + Object.keys(MESTRES).filter((m) => aprendeu(p, m)).length + [0, 0, 3, 8][grauDe(p.classId)] + 3 * [`vale`, `castelo`].filter((k) => historiaFeita(p, k)).length;
export const pontosGastos = (p) => habsDoCaminho(p.classId).reduce((n, h) => n + nivelHab(p, h.id) - gratis(p.classId, h.id), 0);
export const pontosLivres = (p) => pontosTotais(p) - pontosGastos(p);
export function historiaFeita(p, k) {
  let a = p.aventuras?.[k];
  return !!a && (a.ciclo > 1 || !!a.flags?.fim);
}
// Por que não dá para subir `id`, ou `null` se dá.
export function travaHab(p, id) {
  let h = habsDoCaminho(p.classId).find((x) => x.id === id);
  if (!h) return `Esta habilidade é de outra classe.`;
  if (nivelHab(p, id) >= maxHab(p.classId, id)) return `Nível máximo.`;
  if (h.mestre && !aprendeu(p, h.mestre)) return `O ${MESTRES[h.mestre]}, no Vale das Runas, ensina esta.`;
  if (h.req && nivelHab(p, h.req) < h.reqNv) return { req: h.req, nv: h.reqNv };
  return pontosLivres(p) < 1 ? `Sem pontos de habilidade.` : null;
}
// Bônus de todas as passivas aprendidas e dos níveis além do 75, somados em `m`.
export function somaPassivas(p, m) {
  for (let h of habsDoCaminho(p.classId)) {
    let n = PASSIVAS[h.id] ? nivelHab(p, h.id) : 0;
    if (n) for (let [k, v] of Object.entries(PASSIVAS[h.id].mods)) m[k] = (m[k] ?? 0) + v * n;
  }
  // depois do nível da 3ª classe, cada nível soma mais um pouco, sem limite
  for (let [k, v] of Object.entries(ALEM)) m[k] = (m[k] ?? 0) + v * niveisAlem(p);
  return m;
}
// Distribuição sugerida: gasta os pontos livres mantendo as ativas e o dano na frente. Devolve o novo `habil`.
export function distribui(p) {
  let q = { ...p, habil: { ...p.habil } },
    grau = caminhoDe(p.classId).length,
    peso = (h) => {
      let m = PASSIVAS[h.id]?.mods,
        n = nivelHab(q, h.id),
        novo = caminhoDe(p.classId).indexOf(h.classe) + 1 === grau ? 1.35 : 1;
      // abre o que ainda falta aprender: o requisito de uma ativa vale quase tanto quanto ela
      // com os encaixes cheios, ativa de classe anterior perde a vez
      let cheio = novo === 1 && habsDoCaminho(q.classId).filter((x) => !PASSIVAS[x.id] && nivelHab(q, x.id)).length >= (grau > 1 ? 3 : 2);
      if (!cheio && habsDoCaminho(q.classId).some((x) => x.req === h.id && n < x.reqNv && !PASSIVAS[x.id] && !nivelHab(q, x.id))) return 1.9 * novo;
      if (!m) return ((n ? 1.6 : cheio ? 0.5 : 3) * novo) / (1 + 0.4 * n) * (cheio && n ? 0.5 : 1);
      let v = (m.damagePct ?? 0) * 0.42 + (m.attackSpeedPct ?? 0) * 0.36 + (m.critChancePct ?? 0) * 0.5 + (m.critDamagePct ?? 0) * 0.2 + (m.ghostPct ?? 0) * 0.12 + (m.maxHpPct ?? 0) * 0.34 + (m.defensePct ?? 0) * 0.32 + (m.lifestealPct ?? 0) * 0.9 + (m.cooldownReductionPct ?? 0) * 0.36 + (m.effectChancePct ?? 0) * 0.28 + (m.rangePct ?? 0) * 0.28 + (m.speedPct ?? 0) * 0.3 + (m.dashCooldownReductionPct ?? 0) * 0.1;
      return (v * novo) / (1 + 0.16 * n);
    };
  for (let guarda = 0; guarda < 400 && pontosLivres(q) > 0; guarda++) {
    let l = habsDoCaminho(q.classId).filter((h) => travaHab(q, h.id) === null);
    if (!l.length) break;
    let h = l.reduce((a, b) => (peso(b) > peso(a) ? b : a));
    q.habil[h.id] = nivelHab(q, h.id) + 1;
  }
  return q.habil;
}
// Guarda só o que existe e, se o caminho gastou mais do que tem (save editado), devolve os pontos dele.
export function arrumaHabil(p) {
  let h = {};
  for (let c of CLASSES)
    for (let { id } of ARVORE[c].habs) {
      let n = Math.floor(p.habil?.[id] ?? 0);
      n > 0 && (h[id] = Math.min(PASSIVAS[id]?.max ?? MAX_HERDADA, n));
    }
  let q = { ...p, habil: h };
  if (pontosLivres(q) < 0) for (let { id } of habsDoCaminho(p.classId)) delete h[id];
  return h;
}

// ===== Evolução =====
// Que classes o personagem pode receber agora, e o que falta para cada uma: `conta` (classe trancada), `nivel`, `renascer` ou `prova` (a missão de limiar.js).
// Subir é só para a frente: ninguém troca uma classe por outra. Quem renasceu só volta pelo caminho que já tinha (`p.linha`), e a 3ª classe só existe para quem renasceu.
export const podeRenascer = (p) => !p.renascido && grauDe(p.classId) === 2 && p.profileLevel >= NIVEL_GRAU[3];
export function opcoes(p) {
  let g = grauDe(p.classId),
    via = p.renascido && p.linha ? caminhoDe(p.linha) : null;
  return filhasDe(p.classId)
    .filter((id) => !via || g >= 2 || via.includes(id))
    .map((id) => ({
      id,
      nivel: NIVEL_GRAU[g + 1],
      falta: !classeAberta(p, id) ? `conta` : g === 2 && !p.renascido ? `renascer` : g === 2 && !(p.prova?.classe === id && p.prova.sombra) ? `prova` : p.profileLevel < NIVEL_GRAU[g + 1] ? `nivel` : null,
    }));
}
