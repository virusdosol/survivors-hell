// Castelo Carmesim: as salas, onde cada coisa fica e a física de lado (gravidade, pulo, plataformas).
// Nada aqui depende do Phaser: tools/testar_aventuras.mjs usa este mesmo arquivo para provar que o castelo tem fim.

export const TILE = 32,
  CW = 28, // colunas de uma célula do mapa
  CH = 16; // linhas de uma célula do mapa
// Tipos de célula: 0 ar, 1 sólido, 2 plataforma que se atravessa por baixo, 3 espinho, 4 grade (só em névoa).
export const FIS = { g: 1500, pulo: 575, pulo2: 520, vel: 185, dash: 750, dashT: 0.17, meia: 9, alto: 46, queda: 620 };

class Sala {
  constructor(id, nome, x, y, w, h, area, tema) {
    Object.assign(this, { id, nome, x, y, w, h, area, tema, cols: w * CW, lins: h * CH, saidas: [], objs: [], mons: [], moveis: [] });
    ((this.W = this.cols * TILE), (this.H = this.lins * TILE));
    this.g = Array.from({ length: this.lins }, (_, l) => Array.from({ length: this.cols }, (_, c) => (l < 2 || l >= this.lins - 2 || c < 1 || c >= this.cols - 1 ? 1 : 0)));
  }
  bloco(c, l, w, h, v = 1) {
    for (let j = l; j < l + h; j++) for (let i = c; i < c + w; i++) this.g[j]?.[i] !== undefined && (this.g[j][i] = v);
    return this;
  }
  plat(c, l, w) {
    return this.bloco(c, l, w, 1, 2);
  }
  fosso(c, w) {
    return this.bloco(c, this.lins - 2, w, 1, 0).bloco(c, this.lins - 1, w, 1, 3);
  }
  // Passagem: o, l (lados) ou n, s (teto e chão). `cel` é a célula do mapa em que ela fica; `trava` = porta que precisa de algo.
  saida(lado, cel = 0, trava = null) {
    let s = { lado, cel, trava };
    if (lado === `o` || lado === `l`) {
      let c = lado === `o` ? 0 : this.cols - 1,
        l = cel * CH + 10;
      this.bloco(c, l, 1, 4, 0);
      trava && this.obj(trava.tipo, lado === `o` ? 1 : this.cols - 2, l + 3, { ...trava, porta: 1, h: 4 });
    } else {
      let c = cel * CW + 12;
      lado === `n` ? this.bloco(c, 0, 4, 2, 0) : this.bloco(c, this.lins - 2, 4, 1, 2).bloco(c, this.lins - 1, 4, 1, 0);
    }
    this.saidas.push(s);
    return this;
  }
  obj(k, c, l, d = {}) {
    this.objs.push({ k, c, l, id: `${this.id}@${c},${l}`, ...d });
    return this;
  }
  mon(tipo, c, l = this.lins - 3, d = {}) {
    this.mons.push({ tipo, c, l, ...d });
    return this;
  }
  velas(...p) {
    for (let [c, l] of p) this.obj(`vela`, c, l);
    return this;
  }
  // Plataforma que anda de (c,l) até (c2,l2) e volta, em `t` segundos.
  movel(c, l, w, c2, l2, t) {
    this.moveis.push({ c, l, w, c2, l2, t });
    return this;
  }
}

const S = {};
const sala = (id, nome, x, y, w, h, area, tema) => (S[id] = new Sala(id, nome, x, y, w, h, area, tema));
const bau = (tem, d = {}) => ({ tem, ...d });

// ===== Ala da entrada =====
sala(`portao`, `Portão Carmesim`, 0, 3, 1, 1, 1, 0)
  .saida(`l`)
  .plat(11, 11, 5)
  .obj(`saida`, 3, 13)
  .obj(`santa`, 7, 13)
  .obj(`npc`, 14, 13, { npc: `moca` })
  .obj(`npc`, 5, 13, { npc: `chapeu` })
  .obj(`letreiro`, 10, 13, { txt: [`"Quem entra pela frente sai pelos fundos, em pedaços."`, `Espaço pula, e segurar pula mais alto. S e Espaço desce das plataformas. Shift desliza.`] })
  .velas([13, 10], [17, 13], [23, 13])
  .mon(`skeleton`, 19)
  .mon(`skeleton`, 24);
sala(`salao`, `Salão dos Candelabros`, 1, 3, 2, 1, 1, 0)
  .saida(`o`)
  .saida(`l`)
  .plat(8, 11, 5)
  .plat(15, 8, 7)
  .plat(26, 11, 4)
  .plat(33, 8, 7)
  .plat(44, 11, 5)
  .obj(`bau`, 18, 7, bau(`arma:faca`))
  .obj(`bau`, 36, 7, bau(`moedas:70`))
  .velas([10, 10], [15, 7], [21, 7], [6, 13], [27, 10], [33, 7], [39, 7], [46, 10], [51, 13])
  .mon(`skeleton`, 17)
  .mon(`bat`, 24, 5)
  .mon(`soldier`, 31)
  .mon(`bat`, 42, 5)
  .mon(`skeleton`, 47);
sala(`atrio`, `Átrio Partido`, 3, 2, 1, 2, 2, 0)
  .saida(`o`, 1)
  .saida(`l`, 1)
  .saida(`o`, 0)
  .saida(`l`, 0)
  .saida(`n`)
  .saida(`s`)
  .plat(4, 27, 5)
  .plat(17, 24, 6)
  .plat(10, 19, 6)
  .plat(7, 16, 3)
  .plat(18, 16, 3)
  .bloco(1, 14, 6, 2)
  .bloco(21, 14, 6, 2)
  .plat(8, 11, 4)
  .plat(16, 8, 4)
  .plat(11, 5, 5)
  .obj(`santa`, 22, 29)
  .obj(`letreiro`, 6, 29, { txt: `O átrio subiu com o castelo e as escadas ficaram para trás. Só alcança as alas de cima quem pula duas vezes.` })
  .velas([5, 26], [19, 23], [2, 13], [25, 13], [12, 18], [18, 7])
  .mon(`bat`, 14, 21)
  .mon(`bat`, 8, 6);
sala(`galeria`, `Galeria dos Retratos`, 4, 3, 2, 1, 2, 0)
  .saida(`o`)
  .saida(`l`, 0, { tipo: `grade`, flag: `galeria`, pede: `Uma alavanca levanta esta grade.` })
  .plat(9, 11, 5)
  .plat(16, 8, 5)
  .fosso(22, 4)
  .plat(28, 11, 4)
  .plat(34, 8, 5)
  .plat(41, 5, 5)
  .bloco(27, 2, 2, 5)
  .fosso(33, 4)
  .obj(`alavanca`, 43, 4, { flag: `galeria` })
  .bloco(47, 2, 7, 7)
  .bloco(49, 5, 4, 3, 0)
  .bloco(47, 5, 2, 3, 0)
  .obj(`falsa`, 47, 7, { h: 3 })
  .obj(`bau`, 51, 7, bau(`frag`))
  .velas([11, 10], [18, 7], [30, 10], [36, 7], [44, 4], [49, 13])
  .mon(`soldier`, 14)
  .mon(`flyingeye`, 25, 6)
  .mon(`soldier`, 30)
  .mon(`skeleton`, 41)
  .mon(`flyingeye`, 40, 9)
  .obj(`bau`, 17, 7, bau(`arma:machado`));
sala(`armas`, `Sala de Armas`, 6, 3, 1, 1, 2, 0).saida(`o`).saida(`l`).plat(4, 11, 4).plat(20, 11, 4).velas([5, 10], [22, 10]).obj(`chefe`, 19, 13, { chefe: `armadura` });
sala(`relicario`, `Relicário do Vento`, 7, 3, 1, 1, 2, 3)
  .saida(`o`)
  .saida(`n`)
  .plat(4, 9, 5)
  .plat(19, 9, 5)
  .plat(11, 5, 5)
  .obj(`dom`, 14, 13, { dom: `asas` })
  .velas([6, 8], [21, 8], [9, 13], [19, 13]);
sala(`ameia`, `Ameia dos Corvos`, 7, 2, 1, 1, 3, 1)
  .saida(`s`)
  .saida(`o`, 0, { tipo: `grade`, flag: `atalho`, pede: `A alavanca desta grade fica do outro lado.` })
  .plat(4, 11, 5)
  .plat(19, 11, 5)
  .plat(10, 7, 8)
  .obj(`bau`, 14, 6, bau(`poder:chicote`, { raro: 1 }))
  .obj(`alavanca`, 5, 13, { flag: `atalho` })
  .velas([21, 10], [24, 13])
  .mon(`bat`, 8, 5)
  .mon(`bat`, 20, 5)
  .mon(`goblin`, 21);

// ===== Capela =====
sala(`capela`, `Capela Profanada`, 1, 2, 2, 1, 3, 9)
  .saida(`l`)
  .saida(`o`, 0, { tipo: `falsa` })
  .plat(46, 11, 5)
  .plat(37, 8, 6)
  .plat(28, 11, 5)
  .plat(19, 8, 6)
  .plat(11, 11, 4)
  .plat(4, 7, 5)
  .obj(`bau`, 6, 13, bau(`poder:aguabenta`, { raro: 1 }))
  .obj(`bau`, 5, 6, bau(`arma:bento`))
  .velas([48, 10], [39, 7], [30, 10], [21, 7], [9, 13], [3, 13], [12, 10])
  .mon(`shooter`, 40)
  .mon(`skeleton`, 34)
  .mon(`shooter`, 21, 7)
  .mon(`skeleton`, 26)
  .mon(`soldier`, 14);
sala(`confissao`, `Confessionário Murado`, 0, 2, 1, 1, 3, 9)
  .saida(`l`)
  .plat(16, 11, 5)
  .plat(8, 8, 5)
  .obj(`bau`, 5, 13, bau(`frag`))
  .obj(`bau`, 10, 7, bau(`cargas:15`))
  .velas([18, 10], [12, 7])
  .mon(`mimic`, 13);

// ===== Biblioteca e relógio =====
sala(`biblioteca`, `Biblioteca Sem Fim`, 4, 2, 2, 1, 3, 3)
  .saida(`o`)
  .saida(`l`, 0, { tipo: `grade`, flag: `biblio`, pede: `Uma alavanca, no alto das estantes, levanta esta grade.` })
  .obj(`npc`, 5, 13, { npc: `bibliotecario` })
  .bloco(12, 11, 3, 3)
  .bloco(20, 8, 3, 6)
  .plat(16, 10, 3)
  .plat(25, 7, 4)
  .plat(32, 6, 3)
  .obj(`fragil`, 37, 6, { w: 3 })
  .obj(`fragil`, 42, 6, { w: 3 })
  .bloco(46, 6, 5, 1)
  .obj(`alavanca`, 49, 5, { flag: `biblio` })
  .bloco(33, 11, 3, 3)
  .bloco(42, 11, 3, 3)
  .plat(38, 9, 3)
  .obj(`bau`, 34, 10, bau(`xp:260`))
  .velas([13, 10], [21, 7], [33, 5], [47, 5], [43, 10], [51, 13])
  .mon(`flyingeye`, 18, 5)
  .mon(`shooter`, 27)
  .mon(`flyingeye`, 36, 4)
  .mon(`shooter`, 39)
  .mon(`goblin`, 47);
sala(`arquivo`, `Arquivo Queimado`, 6, 2, 1, 1, 3, 3)
  .saida(`o`)
  .saida(`l`, 0, { tipo: `grade`, flag: `atalho`, pede: `A alavanca desta grade fica do outro lado.` })
  .saida(`n`)
  .plat(4, 11, 5)
  .plat(17, 9, 5)
  .plat(11, 5, 5)
  .obj(`santa`, 22, 13)
  .velas([6, 10], [19, 8])
  .mon(`goblin`, 12)
  .mon(`flyingeye`, 8, 5);
sala(`torre`, `Torre do Relógio`, 6, 0, 1, 2, 4, 1)
  .saida(`s`)
  .saida(`o`, 0)
  .movel(3, 26, 4, 9, 26, 4)
  .plat(18, 24, 5)
  .plat(6, 21, 5)
  .movel(14, 21, 4, 14, 16, 4.5)
  .plat(21, 16, 5)
  .bloco(1, 14, 4, 1)
  .obj(`fragil`, 12, 13, { w: 3 })
  .plat(6, 11, 4)
  .bloco(1, 14, 5, 2)
  .obj(`pendulo`, 16, 2, { alt: 9, fase: 0 })
  .obj(`pendulo`, 11, 15, { alt: 7, fase: 1.4 })
  .obj(`bau`, 24, 15, bau(`moedas:160`))
  .plat(17, 8, 5)
  .plat(22, 5, 5)
  .obj(`bau`, 24, 4, bau(`frasco`))
  .velas([20, 23], [8, 20], [23, 15], [8, 10])
  .mon(`bat`, 10, 18)
  .mon(`flyingeye`, 20, 11)
  .mon(`bat`, 6, 6);
sala(`mostrador`, `Sala do Mostrador`, 5, 0, 1, 1, 4, 1).saida(`l`).saida(`o`).plat(4, 11, 4).plat(12, 8, 4).plat(20, 11, 4).velas([5, 10], [22, 10]).obj(`chefe`, 8, 13, { chefe: `relogio` });
sala(`carrilhao`, `Carrilhão Mudo`, 4, 0, 1, 1, 4, 1).saida(`l`).saida(`s`).plat(4, 11, 5).obj(`dom`, 6, 10, { dom: `nevoa` }).velas([9, 13], [20, 13]).obj(`letreiro`, 21, 13, { txt: `Lá embaixo, as grades não impedem o que não tem corpo. Deslize contra elas.` });
sala(`pacto`, `Câmara do Pacto`, 4, 1, 1, 1, 4, 10)
  .saida(`n`)
  .saida(`o`)
  .bloco(8, 2, 1, 8)
  .bloco(8, 10, 1, 4, 4)
  .plat(17, 11, 4)
  .plat(19, 8, 4)
  .plat(12, 5, 5)
  .obj(`bau`, 4, 13, bau(`passiva:pacto`, { raro: 1 }))
  .velas([10, 13], [19, 10], [24, 13])
  .mon(`shooter`, 21);

// ===== Subterrâneo =====
sala(`poco`, `Fundo do Poço`, 3, 4, 1, 1, 4, 2)
  .saida(`n`)
  .saida(`o`)
  .saida(`l`)
  .bloco(6, 2, 1, 8)
  .bloco(6, 10, 1, 4, 4)
  .bloco(21, 2, 1, 8)
  .bloco(21, 10, 1, 4, 4)
  .plat(9, 11, 4)
  .plat(15, 8, 4)
  .plat(11, 5, 5)
  .obj(`npc`, 13, 13, { npc: `ferreiro` })
  .obj(`santa`, 18, 13)
  .obj(`letreiro`, 9, 13, { txt: `A oeste, os mortos. A leste, o sangue deles.` })
  .velas([10, 10], [17, 7]);
sala(`catacumbas`, `Catacumbas`, 1, 4, 2, 1, 5, 8)
  .saida(`l`)
  .saida(`o`)
  .saida(`s`, 0)
  .bloco(44, 11, 3, 3)
  .plat(36, 9, 6)
  .fosso(36, 6)
  .bloco(28, 10, 5, 4)
  .plat(20, 8, 5)
  .bloco(6, 11, 3, 3)
  .obj(`fragil`, 12, 13, { w: 4 })
  .obj(`caixao`, 25, 13)
  .obj(`caixao`, 48, 13)
  .obj(`bau`, 30, 9, bau(`moedas:220`))
  .obj(`bau`, 22, 7, bau(`drop:3`))
  .velas([45, 10], [38, 8], [23, 7], [7, 10], [3, 13])
  .mon(`skeleton`, 46)
  .mon(`rat`, 40, 8)
  .mon(`slime`, 23)
  .mon(`rat`, 21)
  .mon(`skeleton`, 30, 9)
  .mon(`slime`, 10);
sala(`cripta`, `Cripta do Ancião`, 0, 4, 1, 1, 5, 8).saida(`l`).plat(4, 11, 4).plat(12, 8, 4).plat(20, 11, 4).velas([5, 10], [22, 10]).obj(`chefe`, 7, 7, { chefe: `morcego` });
sala(`ossuario`, `Ossuário`, 1, 5, 1, 1, 5, 8)
  .saida(`n`)
  .plat(18, 11, 5)
  .plat(7, 8, 5)
  .plat(11, 5, 5)
  .obj(`bau`, 4, 13, bau(`drop:4`))
  .obj(`bau`, 24, 13, bau(`frag`))
  .velas([20, 10], [9, 7])
  .mon(`skeleton`, 8, 13, { forte: 1 })
  .mon(`skeleton`, 20);
sala(`rio`, `Rio de Sangue`, 4, 4, 2, 1, 5, 7)
  .saida(`o`)
  .saida(`l`)
  .fosso(8, 40)
  .movel(9, 12, 4, 16, 12, 5)
  .plat(21, 11, 3)
  .movel(26, 10, 4, 33, 10, 4.6)
  .plat(37, 9, 3)
  .movel(41, 11, 4, 44, 11, 3.6)
  .plat(20, 7, 4)
  .bloco(29, 5, 4, 1)
  .plat(26, 7, 2)
  .obj(`bau`, 30, 4, bau(`bolsa:1`))
  .velas([4, 13], [22, 10], [38, 8], [50, 13], [21, 6])
  .mon(`bat`, 15, 6)
  .mon(`flyingeye`, 26, 4)
  .mon(`bat`, 34, 6)
  .mon(`flyingeye`, 43, 6)
  .mon(`soldier`, 50);
sala(`tesouro`, `Tesouro Afogado`, 6, 4, 1, 1, 5, 7)
  .saida(`o`)
  .plat(5, 11, 4)
  .plat(12, 8, 5)
  .plat(20, 11, 4)
  .obj(`bau`, 14, 7, bau(`arma:cruz`))
  .obj(`bau`, 23, 13, bau(`frasco`))
  .obj(`bau`, 19, 13, bau(`drop:4`))
  .velas([6, 10], [21, 10])
  .mon(`mimic`, 12)
  .mon(`mimic`, 16);

// ===== Subida ao trono =====
sala(`mirante`, `Mirante da Lua`, 3, 1, 1, 1, 5, 10)
  .saida(`s`)
  .saida(`o`, 0, { tipo: `porta`, flag: `trono`, pede: `Fechada com sangue. O Ancião da cripta guarda a chave.` })
  .saida(`l`)
  .bloco(21, 2, 1, 8)
  .bloco(21, 10, 1, 4, 4)
  .plat(5, 11, 5)
  .plat(10, 8, 6)
  .obj(`santa`, 18, 13)
  .obj(`bau`, 12, 7, bau(`moedas:200`))
  .velas([7, 10], [24, 13])
  .mon(`bat`, 9, 5);
sala(`ponte`, `Ponte Quebrada`, 1, 1, 2, 1, 6, 10)
  .saida(`l`)
  .saida(`o`)
  .fosso(7, 40)
  .plat(43, 13, 3)
  .obj(`fragil`, 38, 12, { w: 3 })
  .obj(`fragil`, 33, 11, { w: 3 })
  .bloco(27, 11, 4, 1)
  .movel(22, 11, 3, 22, 7, 4)
  .bloco(16, 7, 4, 1)
  .obj(`fragil`, 12, 9, { w: 2 })
  .plat(8, 12, 3)
  .obj(`bau`, 18, 6, bau(`frag`))
  .velas([28, 10], [16, 6], [50, 13], [4, 13])
  .mon(`flyingeye`, 40, 6)
  .mon(`soldier`, 29, 10)
  .mon(`bat`, 24, 4)
  .mon(`flyingeye`, 12, 5)
  .mon(`shooter`, 3);
sala(`escada`, `Escadaria do Conde`, 0, 1, 1, 1, 6, 10)
  .saida(`l`)
  .saida(`n`)
  .plat(19, 9, 5)
  .plat(5, 9, 5)
  .plat(11, 5, 5)
  .obj(`pendulo`, 14, 2, { alt: 7, fase: 0 })
  .velas([21, 8], [7, 8])
  .mon(`soldier`, 9, 13, { forte: 1 })
  .mon(`bat`, 20, 5);
sala(`antecamara`, `Antecâmara`, 0, 0, 1, 1, 6, 10)
  .saida(`s`)
  .saida(`l`)
  .plat(4, 11, 4)
  .obj(`santa`, 20, 13)
  .obj(`bau`, 5, 10, bau(`frasco`))
  .obj(`letreiro`, 24, 13, { txt: `"Sente-se. A noite é longa e eu já jantei." — o Conde` })
  .velas([6, 10], [9, 13]);
sala(`trono`, `Trono Carmesim`, 1, 0, 2, 1, 6, 10)
  .saida(`o`)
  .plat(12, 11, 5)
  .plat(24, 9, 6)
  .plat(38, 11, 5)
  .velas([8, 13], [14, 10], [27, 8], [40, 10], [48, 13])
  .obj(`trono`, 52, 13)
  .obj(`chefe`, 44, 13, { chefe: `conde` });

export const SALAS = S;
const OPOSTO = { n: `s`, s: `n`, o: `l`, l: `o` };
// Liga cada passagem à sala que ocupa a célula vizinha.
for (let s of Object.values(S))
  for (let e of s.saidas) {
    let v = e.lado === `o` || e.lado === `l`,
      gx = v ? s.x + (e.lado === `o` ? -1 : s.w) : s.x + e.cel,
      gy = v ? s.y + e.cel : s.y + (e.lado === `n` ? -1 : s.h),
      p = Object.values(S).find((q) => gx >= q.x && gx < q.x + q.w && gy >= q.y && gy < q.y + q.h);
    ((e.para = p?.id), (e.la = v ? gy - (p?.y ?? 0) : gx - (p?.x ?? 0)), (e.volta = OPOSTO[e.lado]));
  }

// ===== Física =====
// Grade de colisão do momento: `estado(obj)` diz se o objeto ainda barra.
export function montaGrade(s, estado) {
  let g = s.g.map((l) => [...l]);
  for (let o of s.objs) {
    if ((o.porta || o.k === `falsa`) && estado(o)) for (let i = 0; i < (o.h ?? 1); i++) g[o.l - i][o.c] = 1;
    if (o.k === `fragil` && estado(o)) for (let i = 0; i < o.w; i++) g[o.l][o.c + i] = 2;
  }
  return g;
}
const em = (g, c, l) => (l < 0 ? 0 : (g[Math.min(l, g.length - 1)]?.[c] ?? (c < 0 || c >= g[0].length ? 0 : 1)));
// Posição de uma plataforma móvel no tempo `t`.
export function movelEm(m, t) {
  let k = 0.5 - 0.5 * Math.cos((t / m.t) * Math.PI);
  return { x: (m.c + (m.c2 - m.c) * k) * TILE, y: (m.l + (m.l2 - m.l) * k) * TILE, w: m.w * TILE };
}
// Anda `dx` e depois `dy`. `o` = {x, y (pés), meia, alto}. Devolve o que tocou.
export function empurra(o, dx, dy, g, { desce = !1, nevoa = !1, moveis = null } = {}) {
  let r = { lado: 0, chao: !1, teto: !1, movel: null },
    { meia, alto } = o,
    barra = (v) => v === 1 || (v === 4 && !nevoa),
    n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 14));
  for (let i = 0; i < n; i++) {
    let x = o.x + dx / n,
      bx = x + Math.sign(dx) * meia,
      c = Math.floor(bx / TILE);
    if (dx) {
      let bate = !1;
      for (let l = Math.floor((o.y - alto + 1) / TILE); l <= Math.floor((o.y - 1) / TILE); l++) barra(em(g, c, l)) && (bate = !0);
      bate ? ((r.lado = Math.sign(dx)), (o.x = dx > 0 ? c * TILE - meia - 0.01 : (c + 1) * TILE + meia + 0.01), (dx = 0)) : (o.x = x);
    }
    let y = o.y + dy / n,
      c0 = Math.floor((o.x - meia + 1) / TILE),
      c1 = Math.floor((o.x + meia - 1) / TILE);
    if (dy >= 0) {
      let l = Math.floor(y / TILE),
        topo = l * TILE,
        para = !1;
      for (let q = c0; q <= c1; q++) {
        let v = em(g, q, l);
        (barra(v) || (v === 2 && !desce && o.y <= topo + 1)) && (para = !0);
      }
      for (let m of moveis ?? []) if (!desce && o.x > m.x - meia && o.x < m.x + m.w + meia && o.y <= m.y + 6 && y >= m.y - 1) ((topo = m.y), (para = !0), (r.movel = m));
      para ? ((o.y = topo), (r.chao = !0), (dy = 0)) : (o.y = y);
    } else {
      let l = Math.floor((y - alto) / TILE),
        bate = !1;
      for (let q = c0; q <= c1; q++) barra(em(g, q, l)) && (bate = !0);
      bate ? ((o.y = (l + 1) * TILE + alto + 0.01), (r.teto = !0), (dy = 0)) : (o.y = y);
    }
  }
  return r;
}
export const celula = (g, x, y) => em(g, Math.floor(x / TILE), Math.floor(y / TILE));
// Um passo do herói. `i` = {x, pula (segurando), pulou (apertou agora), desce, dash}; `dons` = {asas, nevoa}.
export function passoHeroi(p, i, dt, g, dons, moveis = null, vel = FIS.vel) {
  p.coiote = p.chao ? 0.09 : Math.max(0, (p.coiote ?? 0) - dt);
  p.guardaPulo = i.pulou ? 0.12 : Math.max(0, (p.guardaPulo ?? 0) - dt);
  let r = { pulou: 0 };
  if (p.desliza > 0) {
    p.desliza -= dt;
    let t = empurra(p, p.dirDash * FIS.dash * dt, 0, g, { nevoa: dons.nevoa, moveis });
    // não termina o deslize dentro de uma grade
    dons.nevoa && t.lado === 0 && [-1, 0, 1].some((k) => celula(g, p.x + k * p.meia, p.y - 20) === 4) && (p.desliza = Math.max(p.desliza, 0.02));
    p.vy = 0;
    p.chao = empurra(p, 0, 1, g, { moveis }).chao;
    return r;
  }
  if (p.guardaPulo > 0 && !i.desce) {
    if (p.coiote > 0) ((p.vy = -FIS.pulo), (p.coiote = p.guardaPulo = 0), (p.chao = !1), (r.pulou = 1));
    else if (dons.asas && !p.pulo2) ((p.vy = -FIS.pulo2), (p.pulo2 = !0), (p.guardaPulo = 0), (r.pulou = 2));
  }
  // soltar cedo encurta o pulo
  !i.pula && p.vy < -200 && !p.quique && (p.vy = -200);
  p.vy = Math.min(FIS.queda, p.vy + FIS.g * dt);
  p.vy > 0 && (p.quique = !1);
  i.desce && i.pulou && p.chao && ((p.atravessa = 0.16), (p.guardaPulo = 0));
  p.atravessa = Math.max(0, (p.atravessa ?? 0) - dt);
  let t = empurra(p, i.x * vel * dt, p.vy * dt, g, { desce: p.atravessa > 0, moveis });
  t.teto && (p.vy = 0);
  p.chao = t.chao;
  p.movel = t.movel;
  p.lado = t.lado;
  t.chao && ((p.vy = 0), (p.pulo2 = !1));
  return r;
}
// Por qual passagem o herói acabou de sair, e onde ele aparece do outro lado.
export function passagem(s, p) {
  for (let e of s.saidas) {
    if (e.lado === `o` ? p.x > 8 : e.lado === `l` ? p.x < s.W - 8 : e.lado === `n` ? p.y > 62 : p.y < s.H + 4) continue;
    let v = e.lado === `o` || e.lado === `l`,
      cel = v ? Math.floor((p.y - 1) / (CH * TILE)) : Math.floor(p.x / (CW * TILE));
    if (cel !== e.cel) continue;
    let q = S[e.para];
    return {
      para: e.para,
      de: e.volta,
      x: v ? (e.lado === `o` ? q.W - 22 : 22) : p.x + (e.la - e.cel) * CW * TILE,
      y: v ? p.y + (e.la - e.cel) * CH * TILE : e.lado === `n` ? (q.lins - 2) * TILE : 70,
    };
  }
  return null;
}
