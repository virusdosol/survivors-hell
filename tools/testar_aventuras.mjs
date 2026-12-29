// Prova que o Vale das Runas pode ser terminado: explora casa a casa só com o que já foi achado, e lista o que ficou inalcançável.
// Uso: node tools/testar_aventuras.mjs (SO=vale ou SO=castelo faz só um; dá para rodar os dois ao mesmo tempo)
import { montaMapa, abertura, COLS, LINS } from "../src/game/vale-mapa.js";

const T = montaMapa();
const f = {}, chaves = {}, tem = {};
let erros = 0;
const erro = (m) => (erros++, console.log(`ERRO: ${m}`));
const achados = new Set(), vistas = new Set();
const passa = (t, c, l, dir) => {
  const k = t.g[l]?.[c];
  if (k === undefined) return false;
  const id = `${t.id}@${c},${l}`;
  if (f[`fim:${id}`]) return true;
  if (`#~`.includes(k) || `TuhHtw`.includes(k)) return false;
  if (k === `O`) return !!tem.botas;
  if (k === `=`) return !!f.mare;
  if (k === `%`) return !f.mare;
  if (k === `[`) return !f.cor;
  if (k === `]`) return !!f.cor;
  if (k === `R` || k === `X`) return !!tem.bomba;
  if (k === `^`) return !!tem.chama;
  if (k === `B`) return !!f[`abre:${t.id}`];
  if (k === `V`) return false;
  const it = t.itens[k];
  if (it && (it.bau || it.npc || it.letreiro || it.fonte || it.alavanca || it.lapide)) return false;
  return true;
};
const porta = (t, lado) => {
  const s = t.saidas[lado];
  if (!s.tipo || f[s.flag]) return true;
  const m = t.mapa;
  if (s.tipo === `L`) return chaves[m] > 0 ? (chaves[m]--, (f[s.flag] = 1), true) : false;
  if (s.tipo === `G`) return !!f[`chefe:${m}`];
  if (s.tipo === `R` || s.tipo === `X`) return !!tem.bomba;
  if (s.tipo === `^`) return !!tem.chama;
  return false;
};
// Dá para levar cada pedra em linha reta até uma placa livre?
const pedras = (t, alc) => {
  const b = [], p = [];
  t.g.forEach((r, l) => r.forEach((k, c) => (k === `B` ? b.push([c, l]) : k === `_` && p.push([c, l]))));
  return p.every(([pc, pl]) => b.some(([c, l]) => {
    if (l !== pl && c !== pc) return false;
    const dx = Math.sign(pc - c), dy = Math.sign(pl - l);
    for (let x = c + dx, y = l + dy; x !== pc || y !== pl; x += dx, y += dy) if (!`.,"_`.includes(t.g[y][x])) return false;
    return alc.has(`${c - dx},${l - dy}`);
  }));
};
let volta = {};
function explora() {
  let mudou = false;
  const fila = [[`vale:2,3`, 9, 6]], feito = new Set();
  const marca = (k) => f[k] || ((f[k] = 1), (mudou = true));
  while (fila.length) {
    const [id, c0, l0] = fila.pop(), t = T[id];
    // o começo pode cair em cima de um objeto: procura a casa livre mais perto
    let ini = null;
    for (let r = 0; r < 6 && !ini; r++) for (let l = l0 - r; l <= l0 + r; l++) for (let c = c0 - r; c <= c0 + r; c++) if (!ini && c > 0 && l > 0 && c < COLS - 1 && l < LINS - 1 && passa(t, c, l)) ini = [c, l];
    if (!ini) { erro(`${id}: entrada bloqueada`); continue; }
    const chave = `${id}|${ini}`;
    if (feito.has(chave)) continue;
    vistas.add(id);
    const alc = new Set([`${ini}`]), q = [ini];
    while (q.length) {
      const [c, l] = q.pop();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const n = `${c + dx},${l + dy}`;
        // as botas passam um buraco de cada vez e só em linha reta; aqui basta saber que há chão depois
        if (!alc.has(n) && c + dx > 0 && l + dy > 0 && c + dx < COLS - 1 && l + dy < LINS - 1 && passa(t, c + dx, l + dy)) (alc.add(n), q.push([c + dx, l + dy]));
      }
    }
    for (const n of alc) feito.add(`${id}|${n}`);
    const perto = (c, l) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([x, y]) => alc.has(`${c + x},${l + y}`)) || alc.has(`${c},${l}`);
    // enigma da tela
    if (t.abre && !f[`abre:${id}`]) {
      const todos = (k) => t.g.every((r, l) => r.every((x, c) => x !== k || perto(c, l)));
      const ok = { limpa: () => true, placas: () => pedras(t, alc), tochas: () => tem.chama && todos(`t`), alavancas: () => todos(`V`) }[t.abre]();
      ok && marca(`abre:${id}`);
    }
    t.g.forEach((r, l) => r.forEach((k, c) => {
      const it = t.itens[k];
      if (!it || !perto(c, l)) return;
      const n = `${id}@${c},${l}`;
      if (it.bau && !f[`bau:${n}`] && (!it.surge || f[`abre:${id}`])) {
        marca(`bau:${n}`); achados.add(n);
        const [a, b] = it.bau.split(`:`);
        if (a === `chave`) chaves[t.mapa] = (chaves[t.mapa] ?? 0) + 1;
        if (a === `chavechefe`) f[`chefe:${t.mapa}`] = 1;
        if (a === `ferramenta`) tem[b] = 1;
      }
      if (it.desce && (!it.sob || tem.bomba)) fila.push([it.desce, 9, 8]);
      if (it.templo && (!it.runas || (f.runa0 && f.runa1 && f.runa2))) fila.push([it.templo, 9, 8]);
      if (it.alavanca) f[`alc:${it.alavanca}`] = 1;
    }));
    if (t.chefe) ({ raiz: () => marca(`runa0`), mare: () => marca(`runa1`), brasa: () => marca(`runa2`), sant: () => marca(`fim`) })[t.chefe]();
    for (const [lado, s] of Object.entries(t.saidas)) {
      if (s.para === `sobe`) continue;
      const a = abertura(lado, t.mapa === `vale`), d = { n: [0, 1], s: [0, -1], o: [1, 0], l: [-1, 0] }[lado];
      if (!a.some(([c, l]) => alc.has(`${c + d[0]},${l + d[1]}`))) continue;
      if (!porta(t, lado)) continue;
      const [c, l] = a[a.length >> 1];
      fila.push([s.para, lado === `l` ? 1 : lado === `o` ? COLS - 2 : c, lado === `s` ? 1 : lado === `n` ? LINS - 2 : l]);
    }
  }
  return mudou;
}
// as alavancas gerais (maré e cor) valem nos dois estados depois de alcançadas
for (let i = 0; i < 60; i++) {
  let m = explora();
  for (const k of [`mare`, `cor`]) if (f[`alc:${k}`]) (f[k] = f[k] ? 0 : 1, (m = explora() || m));
  if (f[`alc:mare`] && f[`alc:cor`]) (f.mare = f.mare ? 0 : 1);
  if (!m && i > 8) break;
}
f.fim || erro(`não dá para chegar ao fim`);
for (const t of Object.values(T)) {
  vistas.has(t.id) || erro(`tela inalcançável: ${t.id} ${t.nome}`);
  t.g.forEach((r, l) => r.forEach((k, c) => t.itens[k]?.bau && !achados.has(`${t.id}@${c},${l}`) && erro(`baú inalcançável: ${t.id} ${t.itens[k].bau}`)));
}
const falta = Object.entries(chaves).filter(([, n]) => n < 0);
falta.length && erro(`faltam chaves: ${falta}`);
console.log(`Vale: ${vistas.size}/${Object.keys(T).length} telas, ${achados.size} baús, chaves que sobram ${JSON.stringify(chaves)}`);
process.exitCode = erros ? 1 : 0;

// ===== Castelo Carmesim: o herói de verdade (mesma física do jogo) pula de cada lugar em que dá para parar =====
{
  const { SALAS, montaGrade, passoHeroi, passagem, movelEm, FIS, TILE, CW, CH } = await import("../src/game/castelo-mapa.js");
  const f = {}, dons = {}, vistas = new Set(), pegos = new Set();
  let falhas = 0;
  const ruim = (m) => (falhas++, console.log(`ERRO: ${m}`));
  for (const s of Object.values(SALAS)) for (const e of s.saidas) {
    if (!e.para) ruim(`${s.id}: passagem ${e.lado} não leva a lugar nenhum`);
    else if (!SALAS[e.para].saidas.some((q) => q.lado === e.volta && q.cel === e.la)) ruim(`${s.id} → ${e.para}: falta a passagem de volta`);
  }
  // ações: direção, quando repetir o pulo e quando deslizar
  const acoes = [];
  for (const d of [-1, 0, 1]) for (const p2 of [0, 0.3, 0.42]) for (const ds of [0, 0.05, 0.35, 0.6]) for (const vira of [0, 0.3]) if (d || (!ds && !vira)) acoes.push({ d, p2, ds, vira, pulo: 1 });
  for (const d of [-1, 1]) acoes.push({ d, pulo: 0 }, { d, pulo: 0, ds: 0.05 });
  acoes.push({ d: 0, pulo: 0, desce: 1 });
  // dentro d'água: boiar ou afundar para um lado, braçada, sair pulando
  const molhadas = [];
  for (const d of [-1, 0, 1]) molhadas.push({ d, pulo: 1, agua: 1 }, { d, pulo: 1, p2: 0.32, agua: 1 }, { d, pulo: 0, agua: 1 }, { d, pulo: 0, mergulha: 1, agua: 1 });
  const chave = (id, p) => (p.nada ? `${id}|a${Math.round(p.x / 28)}|${Math.round(p.y / 28)}` : `${id}|${Math.round(p.x / 16)}|${Math.round(p.y / 8)}`);
  const PARTES = { cerbero: `presa`, lobo: `garra`, olho: `olho`, alquimista: `anel`, naiade: `coracao` };
  const barra = (o) => (o.k === `fragil` ? true : o.k === `porta` ? (o.flag === `partes` ? !Object.values(PARTES).every((p) => f[p]) : !f.chave) : o.k === `falsa` ? false : !f[`alav:${o.flag}`]);
  const ligada = (a) => !a.flag || !!f[a.flag] !== !!a.seca;
  const grupos = {};
  for (const s of Object.values(SALAS)) for (const o of s.objs) if (o.grupo) (grupos[o.grupo] ??= new Set()).add(o.id);
  for (const s of Object.values(SALAS)) for (const o of s.objs) if (o.k === `grade` && ![...Object.values(SALAS)].some((q) => q.objs.some((x) => (x.k === `alavanca` && x.flag === o.flag) || x.grupo === o.flag))) ruim(`${s.id}: nada abre a grade ${o.flag}`);
  function anda() {
    const ini = SALAS.portao, fila = [{ id: `portao`, x: 7 * TILE, y: 14 * TILE }], feito = new Set();
    let mudou = false;
    while (fila.length) {
      const n = fila.pop(), k = chave(n.id, n);
      if (feito.has(k)) continue;
      feito.add(k);
      const s = SALAS[n.id], g = montaGrade(s, barra, ligada);
      vistas.add(n.id);
      for (const o of s.objs) {
        const ox = (o.c + 0.5) * TILE, oy = (o.l + 1) * TILE;
        if (Math.abs(ox - n.x) > 60 || Math.abs(oy - n.y) > 40) continue;
        if (o.k === `bau`) pegos.add(o.id);
        if (o.k === `dom` && !dons[o.dom]) (dons[o.dom] = 1, (mudou = true));
        if (o.k === `coisa`) pegos.add(o.id);
        if (o.k === `comporta`) f.alcMare = 1;
        if (o.grupo && !f[`alav:${o.grupo}`]) (grupos[o.grupo].delete(o.id), grupos[o.grupo].size || ((f[`alav:${o.grupo}`] = 1), (mudou = true)));
        if (o.k === `alavanca` && !f[`alav:${o.flag}`]) (f[`alav:${o.flag}`] = 1, (mudou = true));
      }
      const c = s.objs.find((o) => o.k === `chefe`);
      if (c?.chefe === `morcego` && !f.chave) (f.chave = 1, (mudou = true));
      if (c?.chefe === `sapa` && !dons.escama) (dons.escama = 1, (mudou = true));
      if (PARTES[c?.chefe] && !f[PARTES[c.chefe]]) (f[PARTES[c.chefe]] = 1, (mudou = true));
      if (c?.chefe === `conde`) f.fim = 1;
      // plataformas móveis: testa a partida em 5 momentos do trajeto
      for (const fase of s.moveis.length ? [0, 0.25, 0.5, 0.75, 1] : [0]) for (const a of n.nada ? molhadas : acoes) {
        const p = { x: n.x, y: n.y, vy: 0, chao: !n.nada, meia: FIS.meia, alto: FIS.alto, desliza: 0 };
        let t = 0, pulou2 = false, deslizou = false, saiu = false;
        const t0 = fase * (s.moveis[0]?.t ?? 0), mv = () => s.moveis.map((m) => movelEm(m, t0 * (m.t / (s.moveis[0].t || 1)) + t));
        if (n.movel !== undefined) { const m = mv()[n.movel]; p.x = m.x + m.w / 2; p.y = m.y; }
        while (t < 1.5) {
          const i = { x: a.vira && t > a.vira ? -a.d : a.d, pula: true, pulou: t === 0 && !!(a.pulo || a.desce), desce: (!!a.desce && t < 0.1) || !!a.mergulha };
          if (a.p2 && !pulou2 && t >= a.p2) (pulou2 = true, (i.pulou = true));
          if (a.ds && !deslizou && t >= a.ds) (deslizou = true, (p.desliza = FIS.dashT), (p.dirDash = i.x || 1));
          passoHeroi(p, i, 1 / 60, g, dons, mv());
          t += 1 / 60;
          const q = passagem(s, p);
          if (q) { (liga[n.id] ??= new Set()).add(q.para); fila.push({ id: q.para, x: q.x, y: q.y }); saiu = true; break; }
          if (p.y > s.H - 40 && g[s.lins - 1][Math.floor(p.x / TILE)] === 3) { saiu = true; break; }
          if (p.chao && t > 0.12 && !a.agua) break;
          if (p.nada && t > (a.agua ? 0.55 : 0.2)) break;
          if (!a.pulo && !a.desce && p.chao && t > 0.2) break;
        }
        if (!saiu && p.nada) fila.push({ id: n.id, x: p.x, y: p.y, nada: 1 });
        else if (!saiu && p.chao) fila.push({ id: n.id, x: p.x, y: p.y, movel: p.movel ? mv().findIndex((m) => Math.abs(m.y - p.y) < 6 && p.x > m.x - 12 && p.x < m.x + m.w + 12) : undefined });
      }
    }
    return mudou;
  }
  let liga = {}, etapa = 0;
  if (process.env.SO !== `vale`) do {
    liga = {};
    var mais = anda();
    // a comporta vale nos dois estados depois de alcançada
    if (f.alcMare) ((f.mare = f.mare ? 0 : 1), (mais = anda() || mais));
    // de toda sala alcançada tem de haver caminho de volta ao portão, senão o jogador fica preso
    for (const id of Object.keys(liga)) {
      const v = new Set([id]), q = [id];
      while (q.length) for (const n of liga[q.pop()] ?? []) v.has(n) || (v.add(n), q.push(n));
      v.has(`portao`) || ruim(`preso em ${id} na etapa ${etapa}`);
    }
    process.env.V && console.log(`etapa ${etapa}: ${vistas.size} salas (${[...vistas].slice(-6)}) dons ${Object.keys(dons)} chave ${!!f.chave}`);
    etapa++;
  } while (mais);
  if (process.env.SO !== `vale`) f.fim || ruim(`não dá para chegar ao trono`);
  if (process.env.SO !== `vale`) for (const s of Object.values(SALAS)) {
    vistas.has(s.id) || ruim(`sala inalcançável: ${s.id} ${s.nome}`);
    for (const o of s.objs) if ((o.k === `bau` || o.k === `coisa`) && !pegos.has(o.id)) ruim(`baú inalcançável: ${s.nome} ${o.tem ?? o.coisa}`);
  }
  console.log(`Castelo: ${vistas.size}/${Object.keys(SALAS).length} salas, ${pegos.size} baús, dons ${Object.keys(dons)}`);
  if (falhas) process.exitCode = 1;
}
