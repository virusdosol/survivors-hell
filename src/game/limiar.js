// O Limiar: a missão da 3ª classe. Só começa depois de renascer e passa pelos quatro mapas.
// Aqui ficam os dados, o andamento (`prova`, no perfil) e as duas lutas próprias dela, que rodam dentro do `dm`:
//   `vigilia` (Expedição): repetir, no meio dos inimigos, a ordem em que as piras piscam; depois, o Arauto.
//   `sombra` (labirinto): os guardas do Limiar e a sombra do que o herói foi, que só apanha com as três brasas acesas.
// As partes do Vale e do Castelo são telas e salas próprias, em vale-terras.js (`virado:`) e castelo-mapa.js (da `emparedada` à `viuva`).
import { NIVEL_GRAU } from "./classes.js";

const TAU = Math.PI * 2;
// Cada 3ª classe tem o seu título e a sua fala; o caminho é o mesmo, com outra ordem de piras no labirinto.
export const PROVAS = {
  royal: { titulo: `A Prova da Sela`, fala: `Um cavalo de guerra não obedece a quem hesita. Volte com a sua sombra debaixo das patas.` },
  marshal: { titulo: `A Prova do Estandarte`, fala: `Quem carrega o estandarte carrega todos os outros. Comece carregando quem você já foi.` },
  executioner: { titulo: `A Prova do Silêncio`, fala: `O Algoz chega, cumpre e some. Há um último nome na lista, e é o seu.` },
  deathlord: { titulo: `A Prova do Trono Vazio`, fala: `Os mortos só seguem quem já morreu uma vez. Você morreu. Agora mande.` },
  archdruid: { titulo: `A Prova da Semente`, fala: `Uma semente só vira floresta depois que a casca se parte. A sua ainda anda por aí.` },
  archmage: { titulo: `A Prova dos Elementos`, fala: `Fogo, gelo e trovão já o conhecem. Falta a escuridão que você deixou para trás.` },
  sharpshooter: { titulo: `A Prova do Vento`, fala: `Uma flecha não volta. Você voltou. Mostre que ainda sabe para onde está indo.` },
  swordmaster: { titulo: `A Prova do Espelho`, fala: `Só existe um adversário que conhece todos os seus golpes. Ele está esperando, de espada na mão.` },
};
export const BRASAS = {
  expedicao: { nome: `Brasa da Batalha`, cor: 0xff8a3a, ico: [`sword`, 3] },
  vale: { nome: `Brasa das Runas`, cor: 0x8fe05a, ico: [`glyph`, 9] },
  castelo: { nome: `Brasa de Sangue`, cor: 0xff4a6a, ico: [`glyph`, 8] },
};
const NBRASA = Object.keys(BRASAS);
// As piras do labirinto. `ordemPiras` diz em que ordem acendem; os versos, um em cada brasa, só deixam uma resposta.
export const PIRAS = [
  { nome: `Pira da Espada`, curto: `a Espada`, cor: 0xbfd0e8 },
  { nome: `Pira da Folha`, curto: `a Folha`, cor: 0x8fe05a },
  { nome: `Pira do Sangue`, curto: `o Sangue`, cor: 0xff4a5a },
  { nome: `Pira do Véu`, curto: `o Véu`, cor: 0xb48cff },
];
const ORDENS = { royal: [2, 0, 1, 3], marshal: [1, 3, 0, 2], executioner: [3, 2, 1, 0], deathlord: [0, 3, 2, 1], archdruid: [2, 1, 3, 0], archmage: [3, 0, 2, 1], sharpshooter: [1, 0, 2, 3], swordmaster: [0, 2, 3, 1] };
export const ordemPiras = (classe) => ORDENS[classe] ?? ORDENS.royal;
export function versos(classe) {
  let [a, b, c, d] = ordemPiras(classe).map((i) => PIRAS[i].curto),
    M = (s) => s[0].toUpperCase() + s.slice(1);
  return { expedicao: `${M(b)} acende logo depois d${a}.`, vale: `${M(d)} espera todas as outras.`, castelo: `${M(c)} nunca acende antes d${a}.` };
}

// ===== Andamento =====
export const provaNova = (classe) => ({ classe, acordou: 0, expedicao: 0, vale: 0, castelo: 0, piras: 0, sombra: 0 });
export const brasasDe = (v) => NBRASA.filter((k) => v?.[k]).length;
export const provaFeita = (v) => !!v?.sombra;
// Em que pé está: `acordar` → `brasas` (os três mundos, em qualquer ordem) → `piras` → `sombra` → `pronta`.
export const etapaDa = (v) => (!v ? null : v.sombra ? `pronta` : !v.acordou ? `acordar` : brasasDe(v) < 3 ? `brasas` : v.piras < 4 ? `piras` : `sombra`);
export const abertaEm = (v, k) => etapaDa(v) === `brasas` && !v[k];
export function passosDaProva(v) {
  let e = etapaDa(v),
    l = (id, onde, nome, txt, feito, agora) => ({ id, onde, nome, txt, feito: !!feito, agora: !!agora });
  return [
    l(`acordar`, `Labirinto`, `O Calado`, `Alguém de capuz não sai de um beco do labirinto. Fale com ele.`, v.acordou, e === `acordar`),
    l(`expedicao`, `Expedição`, `A Vigília`, `No portal da expedição, escolha a Vigília: repita a ordem das piras e vença o Arauto das Cinzas.`, v.expedicao, e === `brasas`),
    l(`vale`, `Vale das Runas`, `O Bosque Virado`, `O arco sem luz, ao lado da Nascente, agora abre. Atravesse o bosque e vença o Cervo Oco.`, v.vale, e === `brasas`),
    l(`castelo`, `Castelo Carmesim`, `A Ala Emparedada`, `A porta tapada do Salão dos Candelabros agora abre. Atravesse a ala e vença a Viúva de Pedra.`, v.castelo, e === `brasas`),
    l(`piras`, `Labirinto`, `As quatro piras`, `Acenda as piras mortas do labirinto na ordem que as brasas contam. O Calado repete os versos.`, v.piras >= 4, e === `piras`),
    l(`sombra`, `Labirinto`, `Quem você foi`, `Volte ao Calado e enfrente a sua sombra.`, v.sombra, e === `sombra`),
    l(`mestra`, `Cidade`, `A 3ª classe`, `Volte à Mestra das Classes no nível ${NIVEL_GRAU[3]}.`, !1, e === `pronta`),
  ];
}
// Uma linha para o HUD.
export function resumoDa(v) {
  let e = etapaDa(v);
  return e === `brasas` ? `Brasas: ${brasasDe(v)} de 3` : e === `piras` ? `Piras: ${v.piras} de 4` : { acordar: `Ache o Calado no labirinto`, sombra: `Volte ao Calado`, pronta: `Volte à Mestra` }[e];
}
// O que o Calado diz. Antes da missão ele não diz nada, e o jogo só descreve.
export function falaDoCalado(p) {
  let v = p.prova,
    e = etapaDa(v);
  if (!e) return p.renascido ? [`Ele levanta um pouco o rosto, como quem reconhece um cheiro. Não diz nada.`] : [`Alguém de capuz, parado no fim do beco, olhando para nada.`, `Não respira alto, não se vira, não responde.`];
  if (e === `acordar`) return [`O capuz se vira pela primeira vez.`, `"Você morreu e voltou. Quem volta deixa alguém para trás: aqui, no escuro, andando em círculos."`, `"Só com fogo se passa por ela. Três mundos guardam uma brasa cada um. Traga as três e eu abro o Limiar."`];
  let l = versos(v.classe),
    tem = NBRASA.filter((k) => v[k]).map((k) => `${BRASAS[k].nome}: “${l[k]}”`);
  if (e === `brasas`) return [brasasDe(v) ? `"${brasasDe(v) === 1 ? `Uma` : `Duas`}. Cada brasa sussurra um verso. Guarde."` : `"Sem as brasas eu sou só um homem num beco."`, ...tem];
  if (e === `piras`) return [`"As três. Agora escute: há quatro piras mortas neste labirinto, e elas só aceitam uma ordem."`, ...tem, v.piras ? `Piras acesas: ${v.piras} de 4.` : `"Errou uma, apagam todas."`];
  if (e === `sombra`) return [`"Ouviu? Os passos pararam. Ela sabe que você vem."`, `"No escuro ninguém fere uma sombra. Acenda as três brasas lá dentro e ela terá corpo."`];
  return [`"Agora só há um de você. Suba. A Mestra espera."`, `Ele puxa o capuz e, pela primeira vez, senta.`];
}

// ===== As lutas próprias =====
// `tema` é o cenário da arena (os dos portões) e `cor` a do anel dela.
export const RITOS = {
  vigilia: { nome: `Vigília das Quatro Piras`, tema: 7, cor: 0xff8a3a, chefe: { n: 41, nome: `Arauto das Cinzas`, skin: `encapuzado`, tinta: 0xffb070, servo: `demon`, seg: 80, alvo: 0.21 } },
  sombra: { nome: `O Limiar`, tema: 3, cor: 0xb48cff, chefe: { n: 42, nome: `Quem Você Foi`, skin: `soldier`, tinta: 0x5a4a88, servo: `skeleton`, seg: 88, alvo: 0.22 } },
};
export const defRito = (tipo) => ({ id: `rito-${tipo}`, rito: tipo, name: RITOS[tipo].nome, portal: RITOS[tipo].tema, requiredWave: 60, palette: { accent: RITOS[tipo].cor, glow: 0xffe9c0 } });
const RP = 330, // distância das piras ao centro
  ALCANCE = 62, // o herói acende a pira de dentro deste círculo
  SEQ = [3, 4, 5]; // tamanho da ordem em cada rodada da vigília

// Dano que o herói faz por segundo só com a arma. As lutas da missão seguem a força de quem chega, seja qual for o equipamento.
const forca = (s) => (s.hitPower * (1 + s.mods.critChance * (s.mods.critMult - 1))) / Math.max(0.12, s.weapon.cooldown * s.mods.cooldownMult);
export function iniciaRito(s, def) {
  let v = def.rito === `vigilia`,
    n = v ? 4 : 3;
  s.rito = {
    tipo: def.rito,
    fase: v ? `mostra` : `guardas`,
    t: v ? 2.4 : 1.2,
    n: 0, // rodada da vigília, ou leva de guardas
    seq: [],
    feito: 0, // quantas piras da ordem já foram acertadas
    pisca: -1,
    parado: 0,
    solta: 1.5,
    giro: 0,
    escuro: !1,
    piras: Array.from({ length: n }, (_, i) => ({ g: -Math.PI / 2 + (i / n) * TAU, x: 0, y: 0, carga: 0, acesa: !1, brilho: 0, cor: v ? PIRAS[i].cor : BRASAS[NBRASA[i]].cor })),
  };
  poePiras(s.rito);
  s.player.x = 0;
  s.player.y = 40;
  s.push({ type: `rito`, nome: RITOS[def.rito].nome, txt: v ? `Veja a ordem em que as piras piscam e repita, parando dentro de cada uma.` : `Os guardas do Limiar vêm primeiro.` });
  v && novaOrdem(s);
}
function poePiras(r) {
  for (let q of r.piras) ((q.x = Math.cos(q.g + r.giro) * RP), (q.y = Math.sin(q.g + r.giro) * RP * 0.86));
}
function novaOrdem(s) {
  let r = s.rito;
  r.seq = [];
  // nunca a mesma pira duas vezes seguidas
  while (r.seq.length < SEQ[r.n]) {
    let k = Math.floor(s.rng.next() * 4);
    k !== r.seq.at(-1) && r.seq.push(k);
  }
  mostra(r);
}
function mostra(r, espera = 1.4) {
  ((r.fase = `mostra`), (r.t = espera), (r.pisca = -1), (r.feito = 0), (r.parado = 0));
  for (let q of r.piras) ((q.acesa = !1), (q.carga = 0));
}
// Inimigo comum da missão: `seg` = quantos segundos de golpe ele aguenta; `alvo` = parte da vida que o golpe dele tira.
function poeInimigo(s, arq, skin, seg, alvo, tinta = null, elite = null) {
  let g = s.rng.next() * TAU,
    d = 300 + s.rng.next() * 160,
    q = s.fit({ x: Math.cos(g) * d, y: Math.sin(g) * d }),
    base = s.baseIp[arq];
  if (Math.hypot(q.x - s.player.x, q.y - s.player.y) < 190) q = s.fit({ x: -q.x, y: -q.y });
  let m = s.placeEnemy(arq, q.x, q.y, { hpMultiplier: (forca(s) * seg) / base.hp, damageMultiplier: (s.maxHp * alvo) / s.mods.incomingDamageMult / base.damage, speedMultiplier: 1.35 });
  if (!m) return null;
  ((m.skin = skin), (m.tinta = tinta), (m.elite = elite), (m.trilha = 0), (m.horde = !0), (m.rito = !0));
  s.addEffect({ kind: `burst`, x: q.x, y: q.y, radius: 34, life: 0.3, color: s.portalBoss.palette.accent });
  return m;
}
const vivos = (s) => s.enemies.reduce((n, m) => n + (m.active && m.rito ? 1 : 0), 0);
function chamaChefe(s) {
  let c = RITOS[s.rito.tipo].chefe,
    base = s.baseIp.brute,
    b = s.placeEnemy(`brute`, 0, -180, { hpMultiplier: (forca(s) * c.seg) / base.hp, damageMultiplier: (s.maxHp * c.alvo) / s.mods.incomingDamageMult / base.damage, speedMultiplier: 1.9 });
  // a sombra tem o corpo do próprio herói (`corpoDaSombra`, que a cena prepara)
  s.setupBoss(b, c.n, c.nome, (s.rito.tipo === `sombra` && s.corpoDaSombra) || c.skin);
  ((b.tinta = c.tinta), (b.minionSkin = c.servo), (b.ai.marcas = [0.66, 0.33]));
  ((s.rito.fase = `chefe`), (s.rito.b = b), (s.rito.trevas = 0));
  s.push({ type: `boss-spawn`, wave: s.wave, name: b.bossName });
}
// O herói parado dentro de uma pira apagada a acende em `seg` segundos. Devolve a que acabou de acender.
function acende(s, e, seg) {
  let p = s.player,
    r = null;
  for (let q of s.rito.piras) {
    q.brilho = Math.max(0, q.brilho - e * 1.6);
    if (q.acesa) continue;
    let perto = Math.hypot(p.x - q.x, p.y - q.y) < ALCANCE;
    // na vigília a mesma pira pode voltar na ordem: é preciso sair dela antes
    if (!perto) ((q.carga = Math.max(0, q.carga - e * 1.5)), (q.presa = !1));
    else if (!q.presa && (q.carga += e / seg) >= 1) ((q.carga = 0), (q.presa = !0), (r = q));
  }
  return r;
}
export function tickRito(s, e) {
  let r = s.rito;
  if (!r || s.ended || s.won) return;
  r.tipo === `vigilia` ? tickVigilia(s, r, e) : tickSombra(s, r, e);
}
function tickVigilia(s, r, e) {
  if (r.fase === `chefe`) return void tickArauto(s, r, e);
  r.t -= e;
  if (r.fase === `mostra`) {
    for (let q of r.piras) q.brilho = Math.max(0, q.brilho - e * 1.6);
    if (r.t > 0) return;
    r.pisca++;
    if (r.pisca >= r.seq.length) return void ((r.fase = `acende`), (r.t = 0), s.push({ type: `notice`, text: `Agora você\nRodada ${r.n + 1} de ${SEQ.length}` }));
    ((r.piras[r.seq[r.pisca]].brilho = 1), (r.t = 0.85), s.push({ type: `rito-pira`, i: r.seq[r.pisca] }));
    return;
  }
  if (r.fase === `limpa`) {
    if (vivos(s) && r.t > 0) return;
    if (++r.n < SEQ.length) return void novaOrdem(s);
    for (let q of r.piras) q.acesa = !0;
    return void chamaChefe(s);
  }
  // acende: inimigos chegam enquanto o herói tenta lembrar
  if ((r.solta -= e) <= 0 && vivos(s) < 4 + 2 * r.n) {
    r.solta = 1.7 - 0.25 * r.n;
    let atira = s.rng.next() < 0.22;
    poeInimigo(s, atira ? `shooter` : `brute`, atira ? `demon` : [`skeleton`, `orc`, `blood`][Math.floor(s.rng.next() * 3)], 0.8, 0.07);
  }
  let q = acende(s, e, 0.75);
  if (q) {
    let i = r.piras.indexOf(q);
    if (i !== r.seq[r.feito]) {
      s.addHazard(null, { shape: `circle`, x: q.x, y: q.y, r: 120, t: 0.7, bruto: (s.maxHp * 0.1) / s.mods.incomingDamageMult, color: 0xff3b3b });
      s.push({ type: `notice`, text: `Ordem errada\nVeja de novo` });
      s.push({ type: `rito-erro` });
      return void mostra(r, 1.8);
    }
    ((q.brilho = 1), r.feito++, (r.parado = 0), s.push({ type: `rito-pira`, i }));
    if (r.feito < r.seq.length) return;
    ((r.fase = `limpa`), (r.t = 14));
    s.healPlayer(s.maxHp * 0.2);
    // fim da rodada: um guarda mais forte fecha a leva
    let m = poeInimigo(s, `brute`, `soldier`, 5 + r.n, 0.1, 0xffb070, [`veloz`, `blindado`, `explosivo`][r.n]);
    s.push({ type: `notice`, text: m ? `Rodada vencida\nUm guarda da vigília chegou` : `Rodada vencida` });
    return;
  }
  // quem se perdeu vê a ordem de novo
  (r.parado += e) > 11 && mostra(r, 0.6);
}
// O Arauto apaga uma pira de cada vez; enquanto houver alguma apagada, ele se cura.
function tickArauto(s, r, e) {
  let b = r.b,
    q = acende(s, e, 0.9);
  q && ((q.acesa = !0), (q.brilho = 1), s.push({ type: `rito-pira`, i: r.piras.indexOf(q) }), s.addEffect({ kind: `quake`, x: q.x, y: q.y, radius: 120, r0: 0, shape: `circle`, life: 0.4, color: q.cor }));
  if (!b?.active) return;
  let apagadas = r.piras.filter((x) => !x.acesa).length;
  if (apagadas) b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.006 * apagadas * e);
  if ((r.t -= e) > 0) return;
  r.t = 10 - 1.5 * b.ai.phase;
  let l = r.piras.filter((x) => x.acesa);
  if (!l.length) return;
  let x = l[Math.floor(s.rng.next() * l.length)];
  ((x.acesa = !1), (x.carga = 0), s.push({ type: `notice`, text: `O Arauto soprou uma pira\nApagada, ela o cura` }));
}
function tickSombra(s, r, e) {
  if (r.fase === `guardas`) {
    r.t -= e;
    if (r.t > 0 || vivos(s)) return;
    if (r.n >= 3) return void chamaChefe(s);
    r.n++;
    r.t = 0.8;
    s.push({ type: `notice`, text: `Guardas do Limiar\nLeva ${r.n} de 3` });
    for (let i = 0; i < 3 + r.n; i++) poeInimigo(s, i % 3 === 2 ? `shooter` : `brute`, i % 3 === 2 ? `flyingeye` : `skeleton`, 1.6, 0.08, 0x9a86d8);
    poeInimigo(s, `brute`, `soldier`, 5 + r.n, 0.11, 0x8a74c8, [`blindado`, `veloz`, `explosivo`][r.n - 1]);
    return;
  }
  let b = r.b;
  if (!b?.active) return;
  // as trevas fecham no começo e a cada troca de fase
  if (r.trevas <= b.ai.phase) {
    r.trevas = b.ai.phase + 1;
    ((r.escuro = !0), (r.parado = 0));
    for (let q of r.piras) ((q.acesa = !1), (q.carga = 0), (q.presa = !1));
    s.push({ type: `notice`, text: `As trevas se fecham\nAcenda as três brasas para ferir a sombra` });
  }
  // da segunda vez em diante as brasas andam em volta da arena
  r.trevas > 1 && ((r.giro += e * (r.trevas === 2 ? 0.16 : -0.24)), poePiras(r));
  if (!r.escuro) return;
  let q = acende(s, e, 0.8);
  // na última vez, brasa acesa há muito tempo volta a apagar
  if (r.trevas > 2) for (let x of r.piras) x.acesa && (x.resta -= e) <= 0 && ((x.acesa = !1), s.push({ type: `notice`, text: `Uma brasa se apagou` }));
  if (!q) return;
  ((q.acesa = !0), (q.brilho = 1), (q.resta = 13), s.push({ type: `rito-pira`, i: r.piras.indexOf(q) }));
  if (!r.piras.every((x) => x.acesa)) return;
  r.escuro = !1;
  s.hazards = s.hazards.filter((h) => h.src !== b);
  s.bossState(b, `rec`, 3.2);
  s.healPlayer(s.maxHp * 0.12);
  s.push({ type: `shake`, power: 0.012 });
  s.addEffect({ kind: `quake`, x: b.x, y: b.y, radius: 260, r0: 0, shape: `circle`, life: 0.6, color: 0xffe9c0 });
  s.push({ type: `notice`, text: `A sombra tem corpo\nAtaque!` });
}
// Quanto do dano passa.
export const defesaRito = (s, b) => (s.rito?.b === b && s.rito.escuro ? 0 : 1);

// Desenha piras, a ordem que falta e a escuridão. `d` é a cena, `g` a camada vetorial.
export function drawRito(d, g, { ch, lh, th }) {
  let s = d.sim,
    r = s.rito,
    now = d.time.now,
    f = Math.floor(now / 110);
  if (r.escuro) {
    let c = ch(0, 0),
      R = (s.arenaR + 20) * 2;
    g.fillStyle(0x07040f, 0.5).fillEllipse(c.sx, c.sy, R, R * th, 72);
    for (let q of r.piras) {
      let z = ch(q.x, q.y);
      g.fillStyle(q.cor, q.acesa ? 0.2 : 0.08).fillEllipse(z.sx, z.sy, 260, 260 * th, 40);
    }
  }
  r.piras.forEach((q, i) => {
    let z = ch(q.x, q.y),
      w = ALCANCE * 2,
      viva = q.acesa || q.brilho > 0;
    d.disco(z.sx, z.sy, w, w * th, q.cor, 0.1 + 0.25 * q.brilho);
    d.disco(z.sx, z.sy, w, w * th, q.cor, 0.45 + 0.5 * q.brilho, 3);
    if (q.carga > 0) {
      let pts = Array.from({ length: 25 }, (_, k) => {
        let a = -Math.PI / 2 + (k / 24) * TAU * Math.min(1, q.carga);
        return lh(z.sx + Math.cos(a) * (ALCANCE + 8), z.sy + Math.sin(a) * (ALCANCE + 8) * th);
      });
      g.lineStyle(7, 0xffffff, 0.95).strokePoints(pts, !1);
    }
    d.pira(i, z, viva, q.cor);
    if (viva) {
      let k = q.acesa ? 1 : q.brilho;
      d.disco(z.sx, z.sy - 30, 110, 110, q.cor, 0.16 * k);
      for (let j = 0; j < 3; j++) d.px(`brasa`, f + j, z.sx + (j - 1) * 9, z.sy - 44 - (j === 1 ? 10 : 0), z.sy + 1, 2, 0.95 * k, q.cor);
    }
  });
}
