// Castelo Carmesim: as salas, onde cada coisa fica e a física de lado (gravidade, pulo, plataformas).
// Nada aqui depende do Phaser: tools/testar_aventuras.mjs usa este mesmo arquivo para provar que o castelo tem fim.

export const TILE = 32,
  CW = 28, // colunas de uma célula do mapa
  CH = 16; // linhas de uma célula do mapa
// Tipos de célula: 0 ar, 1 sólido, 2 plataforma que se atravessa por baixo, 3 espinho, 4 grade (só em névoa).
// A água não ocupa a grade: fica em `grade.agua`, uma região por célula (ver `montaGrade` e `passoHeroi`).
export const FIS = { bracada: 330, tona: 40, g: 1500, pulo: 575, pulo2: 520, vel: 185, dash: 750, dashT: 0.17, meia: 9, alto: 46, queda: 620 };

class Sala {
  constructor(id, nome, x, y, w, h, area, tema) {
    Object.assign(this, { id, nome, x, y, w, h, area, tema, cols: w * CW, lins: h * CH, saidas: [], objs: [], mons: [], moveis: [], aguas: [] });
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
  // Água de (c,l) com `w`x`h` células. `flag`: só existe com a comporta aberta (ou, com `seca`, só com ela fechada).
  // `vx`/`vy` = correnteza.
  agua(c, l, w, h, d = {}) {
    this.aguas.push({ c, l, w, h, vx: 0, vy: 0, ...d });
    return this;
  }
  // Poça rasa cavada no chão: molha as canelas.
  poca(c, w, d) {
    return this.bloco(c, this.lins - 2, w, 1, 0).agua(c, this.lins - 2, w, 1, d);
  }
  // Ala do castelo (nome, cor e tijolo), quando não é a da dificuldade; e o fundo próprio da sala.
  estilo(ala, fundo = null) {
    ((this.ala = ala), (this.fundo = fundo));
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
  .mon(`sentinela`, 19)
  .mon(`sentinela`, 24);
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
  .obj(`lustre`, 25, 13, { alto: 7 })
  .obj(`lustre`, 42, 13, { alto: 6 })
  .obj(`barril`, 12, 13)
  .obj(`barril`, 30, 13)
  .obj(`passa`, 36, 13, { para: `emparedada`, limiar: 1 })
  .mon(`sentinela`, 17)
  .mon(`corvo`, 24, 5)
  .mon(`ogro`, 31)
  .mon(`corvo`, 42, 5)
  .mon(`sentinela`, 47);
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
  .mon(`corvo`, 14, 21)
  .mon(`corvo`, 8, 6);
sala(`galeria`, `Galeria dos Retratos`, 4, 3, 2, 1, 2, 0)
  .saida(`o`)
  .saida(`l`, 0, { tipo: `grade`, flag: `galeria`, pede: `Um lampião aceso levanta esta grade.` })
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
  .obj(`lustre`, 13, 13, { alto: 6 })
  .obj(`caixote`, 6, 13)
  .mon(`ogro`, 14)
  .mon(`olho`, 25, 6)
  .mon(`ogro`, 30)
  .mon(`sentinela`, 41)
  .mon(`olho`, 40, 9)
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
  .saida(`o`, 0, { tipo: `grade`, flag: `atalho`, pede: `O lampião desta grade fica do outro lado.` })
  .saida(`l`)
  .saida(`n`)
  .plat(4, 11, 5)
  .plat(19, 11, 5)
  .plat(10, 7, 8)
  .plat(4, 4, 6)
  .obj(`bau`, 14, 6, bau(`poder:chicote`, { raro: 1 }))
  .obj(`alavanca`, 5, 13, { flag: `atalho` })
  .velas([21, 10], [24, 13])
  .mon(`corvo`, 8, 5)
  .mon(`corvo`, 20, 5)
  .mon(`lobisomem`, 21);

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
  .obj(`lustre`, 33, 13, { alto: 6 })
  .obj(`ossos`, 24, 13)
  .mon(`algoz`, 48)
  .mon(`encapuzado`, 40)
  .mon(`sentinela`, 34)
  .mon(`encapuzado`, 21, 7)
  .mon(`sentinela`, 26)
  .mon(`ogro`, 14);
sala(`confissao`, `Confessionário Murado`, 0, 2, 1, 1, 3, 9)
  .saida(`l`)
  .plat(16, 11, 5)
  .plat(8, 8, 5)
  .obj(`bau`, 5, 13, bau(`frag`))
  .obj(`bau`, 10, 7, bau(`cargas:15`))
  .velas([18, 10], [12, 7])
  .mon(`avarento`, 13);

// ===== Biblioteca e relógio =====
sala(`biblioteca`, `Biblioteca Sem Fim`, 4, 2, 2, 1, 3, 3)
  .saida(`o`)
  .saida(`l`, 0, { tipo: `grade`, flag: `biblio`, pede: `Um lampião, no alto das estantes, levanta esta grade.` })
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
  .mon(`olho`, 18, 5)
  .mon(`encapuzado`, 27)
  .mon(`olho`, 36, 4)
  .mon(`encapuzado`, 39)
  .mon(`lobisomem`, 47);
sala(`arquivo`, `Arquivo Queimado`, 6, 2, 1, 1, 3, 3)
  .saida(`o`)
  .saida(`l`, 0, { tipo: `grade`, flag: `atalho`, pede: `O lampião desta grade fica do outro lado.` })
  .saida(`n`)
  .plat(4, 11, 5)
  .plat(17, 9, 5)
  .plat(11, 5, 5)
  .obj(`santa`, 22, 13)
  .velas([6, 10], [19, 8])
  .mon(`lobisomem`, 12)
  .mon(`olho`, 8, 5);
sala(`torre`, `Torre do Relógio`, 6, 0, 1, 2, 4, 1)
  .saida(`s`)
  .saida(`o`, 0)
  .saida(`l`, 0)
  .saida(`o`, 1)
  .plat(24, 14, 3)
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
  .mon(`gargula`, 22, 15)
  .mon(`corvo`, 10, 18)
  .mon(`olho`, 20, 11)
  .mon(`corvo`, 6, 6);
sala(`mostrador`, `Sala do Mostrador`, 5, 0, 1, 1, 4, 1).saida(`l`).saida(`o`).plat(4, 11, 4).plat(12, 8, 4).plat(20, 11, 4).velas([5, 10], [22, 10]).obj(`chefe`, 8, 13, { chefe: `relogio` });
sala(`carrilhao`, `Carrilhão Mudo`, 4, 0, 1, 1, 4, 1).saida(`l`).saida(`s`).saida(`o`, 0, { tipo: `falsa` }).plat(4, 11, 5).obj(`dom`, 6, 10, { dom: `nevoa` }).velas([9, 13], [20, 13]).obj(`letreiro`, 21, 13, { txt: `Lá embaixo, as grades não impedem o que não tem corpo. Deslize contra elas.` });
sala(`pacto`, `Câmara do Pacto`, 4, 1, 1, 1, 4, 10)
  .saida(`n`)
  .saida(`o`)
  .saida(`l`)
  .bloco(8, 2, 1, 8)
  .bloco(8, 10, 1, 4, 4)
  .plat(17, 11, 4)
  .plat(19, 8, 4)
  .plat(12, 5, 5)
  .obj(`bau`, 4, 13, bau(`passiva:pacto`, { raro: 1 }))
  .velas([10, 13], [19, 10], [24, 13])
  .mon(`encapuzado`, 21);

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
  .obj(`ossos`, 34, 13)
  .obj(`ossos`, 16, 13)
  .mon(`algoz`, 25)
  .mon(`sentinela`, 46)
  .mon(`cao`, 40, 8)
  .mon(`sapo`, 23)
  .mon(`cao`, 21)
  .mon(`sentinela`, 30, 9)
  .mon(`sapo`, 10);
sala(`cripta`, `Cripta do Ancião`, 0, 4, 1, 1, 5, 8).saida(`l`).plat(4, 11, 4).plat(12, 8, 4).plat(20, 11, 4).velas([5, 10], [22, 10]).obj(`chefe`, 7, 7, { chefe: `morcego` });
sala(`ossuario`, `Ossuário`, 1, 5, 1, 1, 5, 8)
  .saida(`n`)
  .saida(`l`)
  .saida(`o`, 0, { tipo: `grade`, flag: `ossos`, pede: `Do outro lado há água batendo. O lampião desta grade fica lá.` })
  .plat(18, 11, 5)
  .plat(7, 8, 5)
  .plat(11, 5, 5)
  .obj(`bau`, 4, 13, bau(`drop:4`))
  .obj(`bau`, 24, 13, bau(`frag`))
  .velas([20, 10], [9, 7])
  .obj(`ossos`, 14, 13)
  .mon(`sentinela`, 8, 13, { forte: 1 })
  .mon(`sentinela`, 20);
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
  .mon(`corvo`, 15, 6)
  .mon(`olho`, 26, 4)
  .mon(`corvo`, 34, 6)
  .mon(`olho`, 43, 6)
  .mon(`ogro`, 50);
sala(`tesouro`, `Tesouro Afogado`, 6, 4, 1, 1, 5, 7)
  .saida(`o`)
  .saida(`l`)
  .plat(5, 11, 4)
  .plat(12, 8, 5)
  .plat(20, 11, 4)
  .obj(`bau`, 14, 7, bau(`arma:cruz`))
  .obj(`bau`, 23, 13, bau(`frasco`))
  .obj(`bau`, 19, 13, bau(`drop:4`))
  .velas([6, 10], [21, 10])
  .mon(`avarento`, 12)
  .mon(`avarento`, 16);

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
  .mon(`corvo`, 9, 5);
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
  .mon(`olho`, 40, 6)
  .mon(`gargula`, 49)
  .mon(`ogro`, 29, 10)
  .mon(`filhote`, 24, 4)
  .mon(`olho`, 12, 5)
  .mon(`encapuzado`, 3);
sala(`escada`, `Escadaria do Conde`, 0, 1, 1, 1, 6, 10)
  .saida(`l`)
  .saida(`n`)
  .plat(19, 9, 5)
  .plat(5, 9, 5)
  .plat(11, 5, 5)
  .obj(`pendulo`, 14, 2, { alt: 7, fase: 0 })
  .velas([21, 8], [7, 8])
  .mon(`ogro`, 9, 13, { forte: 1 })
  .mon(`gargula`, 23, 8)
  .mon(`corvo`, 20, 5);
sala(`antecamara`, `Antecâmara`, 0, 0, 1, 1, 6, 10)
  .saida(`s`)
  .saida(`l`, 0, { tipo: `porta`, flag: `partes`, partes: 5, pede: `Cinco nichos vazios em volta da fechadura: uma presa, uma garra, um olho, um anel e um coração. O Conde espalhou o próprio corpo para não morrer inteiro.` })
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

// ===== Jardins e mausoléu =====
sala(`jardim`, `Jardins de Inverno`, 8, 2, 2, 1, 3)
  .estilo(8, `jardim`)
  .saida(`o`)
  .saida(`l`)
  .saida(`s`, 0)
  .saida(`n`, 1)
  .obj(`npc`, 5, 13, { npc: `jardineira` })
  .obj(`letreiro`, 9, 13, { txt: `Aqui se plantava rosa. Depois se plantou gente. A estufa fica embaixo; os caçadores, em cima.` })
  .plat(17, 11, 4)
  .plat(22, 8, 5)
  .poca(21, 9)
  .plat(33, 11, 4)
  .plat(38, 8, 4)
  .plat(41, 5, 4)
  .obj(`barril`, 19, 13)
  .obj(`caixote`, 47, 13)
  .obj(`bau`, 24, 7, bau(`moedas:140`))
  .velas([18, 10], [35, 10], [39, 7], [51, 13])
  .mon(`cao`, 17)
  .mon(`corvo`, 25, 4)
  .mon(`lobisomem`, 32)
  .mon(`gargula`, 39, 7)
  .mon(`cao`, 48);
sala(`estufa`, `Estufa Morta`, 8, 3, 1, 1, 4)
  .estilo(8, `estufa`)
  .saida(`n`)
  .saida(`l`, 0, { tipo: `grade`, flag: `estufa`, pede: `Três anjos guardam esta grade. A caveira perto do poço diz para onde eles olham.` })
  .plat(4, 11, 4)
  .plat(18, 9, 4)
  .plat(11, 5, 5)
  .obj(`santa`, 3, 13)
  .obj(`anjo`, 8, 13, { grupo: `estufa`, olha: 1, ini: -1 })
  .obj(`anjo`, 14, 13, { grupo: `estufa`, olha: -1, ini: 1 })
  .obj(`anjo`, 20, 13, { grupo: `estufa`, olha: -1, ini: 1 })
  .obj(`letreiro`, 11, 13, { txt: [`"O anjo do meio olha para o poente, por onde o sol fugiu."`, `"Os outros dois não tiram os olhos dele."`] })
  .obj(`bau`, 19, 8, bau(`cargas:10`))
  .velas([5, 10], [24, 13])
  .mon(`sapo`, 17);
sala(`canil`, `Canil do Inferno`, 9, 3, 1, 1, 4).estilo(8, `estufa`).saida(`o`).saida(`s`).plat(4, 11, 4).plat(20, 11, 4).velas([5, 10], [22, 10]).obj(`ossos`, 24, 13).obj(`chefe`, 19, 13, { chefe: `cerbero` });
sala(`coliseu`, `Coliseu da Lua`, 10, 2, 1, 1, 4).estilo(8, `jardim`).saida(`o`).plat(4, 10, 4).plat(12, 7, 4).plat(20, 10, 4).velas([5, 9], [22, 9], [14, 6]).obj(`chefe`, 19, 13, { chefe: `lobo` });
sala(`mausoleu`, `Mausoléu dos Caçadores`, 9, 1, 1, 1, 4)
  .estilo(8, `vitral`)
  .saida(`s`)
  .saida(`n`)
  .bloco(20, 6, 1, 4)
  .bloco(20, 6, 7, 1)
  .obj(`grade`, 20, 13, { flag: `mausoleu`, porta: 1, h: 4, pede: `Quatro lampiões, um para cada caçador. O nome deles está na caveira.` })
  .plat(3, 11, 4)
  .plat(9, 8, 4)
  .plat(3, 5, 4)
  .plat(11, 4, 5)
  .obj(`lume`, 4, 10, { grupo: `mausoleu`, n: 2 })
  .obj(`lume`, 10, 7, { grupo: `mausoleu`, n: 3 })
  .obj(`lume`, 4, 4, { grupo: `mausoleu`, n: 4 })
  .obj(`lume`, 9, 13, { grupo: `mausoleu`, n: 1 })
  .obj(`letreiro`, 18, 13, { txt: [`"Aqui jazem quatro. Acenda por eles na ordem em que subiram: o primeiro nunca saiu do chão."`, `Golpeie os lampiões para acender. Errar a ordem apaga todos.`] })
  .obj(`bau`, 24, 13, bau(`arma:biblia`, { raro: 1 }))
  .obj(`coisa`, 2, 13, { coisa: `insignia` })
  .velas([25, 5])
  .mon(`espectro`, 15, 6);
sala(`varanda`, `Parapeito da Lua`, 9, 0, 1, 1, 4)
  .estilo(8, `noite`)
  .saida(`o`)
  .saida(`s`)
  .plat(17, 11, 4)
  .plat(21, 7, 5)
  .obj(`bau`, 24, 6, bau(`frag`))
  .obj(`coisa`, 24, 13, { coisa: `lencol` })
  .velas([19, 10], [6, 13])
  .mon(`gargula`, 8)
  .mon(`corvo`, 18, 5);

// ===== Observatório e relógio =====
sala(`observatorio`, `Observatório`, 7, 0, 1, 1, 4)
  .estilo(10, `noite`)
  .saida(`o`)
  .saida(`l`)
  .saida(`s`)
  .plat(4, 11, 4)
  .plat(18, 11, 4)
  .plat(10, 8, 7)
  .obj(`santa`, 5, 13)
  .obj(`letreiro`, 20, 13, { txt: `"A lente mostrava as estrelas. Um dia uma delas piscou de volta."` })
  .obj(`bau`, 13, 7, bau(`xp:320`))
  .velas([6, 10], [24, 13])
  .mon(`olho`, 17, 5)
  .mon(`encapuzado`, 22);
sala(`cupula`, `Cúpula do Olho`, 8, 0, 1, 1, 5).estilo(10, `noite`).saida(`o`).saida(`l`).plat(4, 11, 4).plat(12, 9, 4).plat(20, 11, 4).velas([5, 10], [22, 10]).obj(`chefe`, 14, 7, { chefe: `olho` });
sala(`passadico`, `Passadiço do Vento`, 7, 1, 1, 1, 4)
  .estilo(10, `nuvens`)
  .saida(`n`)
  .saida(`s`)
  .plat(3, 11, 5)
  .plat(19, 9, 5)
  .plat(4, 7, 4)
  .plat(11, 4, 5)
  .obj(`bau`, 5, 6, bau(`moedas:180`))
  .obj(`pendulo`, 17, 2, { alt: 6, fase: 0.7 })
  .velas([21, 8], [24, 13])
  .mon(`filhote`, 20, 5)
  .mon(`corvo`, 8, 4);
sala(`mecanismo`, `Coração do Relógio`, 5, 1, 1, 1, 4)
  .estilo(4)
  .saida(`o`)
  .saida(`l`)
  .movel(6, 11, 3, 6, 6, 3.4)
  .movel(17, 5, 3, 17, 11, 3.4)
  .plat(10, 8, 6)
  .plat(2, 6, 3)
  .bloco(21, 2, 1, 1)
  .bloco(21, 7, 6, 1)
  .obj(`grade`, 21, 6, { flag: `horas`, porta: 1, h: 4, pede: `Quatro luzes, quatro quartos de hora.` })
  .obj(`lume`, 9, 13, { grupo: `horas`, n: 1 })
  .obj(`lume`, 12, 7, { grupo: `horas`, n: 3 })
  .obj(`lume`, 19, 13, { grupo: `horas`, n: 2 })
  .obj(`lume`, 3, 5, { grupo: `horas`, n: 4 })
  .obj(`letreiro`, 4, 13, { txt: [`"O primeiro quarto bate no chão, do lado de onde vem o pacto. O segundo responde, no chão, do lado da torre."`, `"O terceiro bate no meio. O último, no canto mais alto."`] })
  .obj(`bau`, 24, 6, bau(`arma:relogio`, { raro: 1 }))
  .velas([14, 13], [24, 13])
  .mon(`sentinela`, 23)
  .mon(`olho`, 15, 4);
sala(`espelho`, `Sala dos Espelhos`, 3, 0, 1, 1, 5).estilo(6, `vitral`).saida(`l`).plat(4, 11, 4).plat(20, 11, 4).velas([5, 10], [22, 10]).obj(`espelho`, 4, 13).obj(`chefe`, 9, 13, { chefe: `duplo` });

// ===== Laboratório =====
sala(`laboratorio`, `Laboratório Verde`, 7, 4, 2, 1, 5)
  .estilo(9, `nobre`)
  .saida(`o`)
  .saida(`l`, 0, { tipo: `grade`, flag: `lab`, pede: `Três lampiões de vidro. A receita está na caveira.` })
  .saida(`s`, 0)
  .obj(`santa`, 4, 13)
  .obj(`npc`, 8, 13, { npc: `boticario` })
  .plat(18, 11, 4)
  .fosso(23, 7)
  .plat(24, 10, 4)
  .plat(31, 8, 4)
  .fosso(38, 6)
  .plat(38, 10, 5)
  .obj(`lume`, 26, 9, { grupo: `lab`, n: 1 })
  .obj(`lume`, 40, 9, { grupo: `lab`, n: 3 })
  .obj(`lume`, 32, 7, { grupo: `lab`, n: 2 })
  .obj(`letreiro`, 20, 13, { txt: `"Um terço do que fica sobre o primeiro ácido. Um terço do que está mais alto. Um terço do que fica sobre o segundo. Nessa ordem, ou recomece."` })
  .obj(`barril`, 46, 13)
  .obj(`caixote`, 34, 13)
  .obj(`bau`, 19, 10, bau(`moedas:240`))
  .velas([33, 7], [48, 13], [21, 10])
  .mon(`encapuzado`, 35)
  .mon(`algoz`, 47)
  .mon(`sapo`, 33);
sala(`destilaria`, `Destilaria`, 9, 4, 1, 1, 5)
  .estilo(9, `nobre`)
  .saida(`n`)
  .saida(`o`)
  .saida(`l`)
  .plat(4, 10, 4)
  .plat(11, 7, 5)
  .plat(17, 4, 4)
  .plat(11, 4, 5)
  .poca(9, 8)
  .obj(`bau`, 19, 3, bau(`frasco`))
  .obj(`barril`, 4, 13)
  .obj(`barril`, 21, 13)
  .obj(`caixote`, 23, 13)
  .velas([5, 9], [13, 6], [24, 13])
  .mon(`encapuzado`, 19)
  .mon(`sapo`, 12);
sala(`athanor`, `Athanor`, 10, 4, 1, 1, 5).estilo(9, `estufa`).saida(`o`).plat(5, 11, 4).plat(19, 11, 4).plat(12, 8, 4).velas([6, 10], [21, 10]).obj(`chefe`, 19, 13, { chefe: `alquimista` });

// ===== Cisternas =====
sala(`aqueduto`, `Aqueduto Velho`, 2, 5, 2, 1, 5)
  .estilo(7, `agua`)
  .saida(`o`)
  .saida(`l`)
  .obj(`letreiro`, 5, 13, { txt: [`"A água do castelo não afoga: ela carrega."`, `Na água você boia. Pular da superfície tira você dela. Para mergulhar é preciso outra coisa.`] })
  .bloco(8, 12, 2, 2)
  .bloco(10, 10, 2, 4)
  .agua(12, 11, 12, 3)
  .bloco(24, 10, 3, 4)
  .agua(27, 11, 14, 3, { vx: -62 })
  .bloco(41, 10, 3, 4)
  .bloco(44, 12, 2, 2)
  .plat(16, 8, 4)
  .plat(30, 8, 3)
  .plat(36, 7, 3)
  .obj(`bau`, 18, 7, bau(`moedas:200`))
  .obj(`bau`, 37, 6, bau(`drop:4`))
  .velas([10, 9], [25, 9], [42, 9], [50, 13])
  .mon(`girino`, 17, 13)
  .mon(`girino`, 33, 13)
  .mon(`olho`, 28, 5)
  .mon(`sapo`, 49);
sala(`cisterna`, `Cisterna Funda`, 4, 5, 1, 2, 5)
  .estilo(7, `agua`)
  .saida(`o`, 0)
  .saida(`l`, 0)
  .saida(`o`, 1)
  .saida(`l`, 1)
  .bloco(1, 14, 5, 2)
  .bloco(22, 14, 5, 2)
  .plat(8, 14, 3)
  .plat(17, 14, 3)
  .plat(12, 12, 4)
  .plat(3, 18, 4)
  .plat(21, 18, 4)
  .bloco(1, 6, 4, 1)
  .bloco(23, 6, 4, 1)
  .agua(1, 20, 26, 10, { flag: `mare`, seca: 1 })
  .agua(1, 7, 26, 23, { flag: `mare` })
  .obj(`bau`, 2, 5, bau(`frag`))
  .obj(`bau`, 25, 5, bau(`moedas:260`))
  .obj(`letreiro`, 3, 13, { txt: `"A comporta fica a leste. O que está alto demais para as pernas não está alto demais para a água."` })
  .velas([4, 13], [24, 13], [13, 11])
  .mon(`girino`, 10, 28)
  .mon(`girino`, 18, 28)
  .mon(`olho`, 14, 8);
sala(`comportas`, `Casa das Comportas`, 5, 5, 1, 1, 5)
  .estilo(7, `agua`)
  .saida(`o`)
  .saida(`l`)
  .obj(`comporta`, 13, 13, { flag: `mare` })
  .obj(`santa`, 20, 13)
  .plat(9, 10, 9)
  .plat(4, 7, 4)
  .plat(20, 7, 4)
  .obj(`bau`, 5, 6, bau(`cargas:10`))
  .velas([10, 9], [17, 9], [21, 6])
  .mon(`sentinela`, 8)
  .mon(`sapo`, 23);
sala(`charco`, `Charco da Rainha`, 6, 5, 1, 1, 5).estilo(7, `agua`).saida(`o`).saida(`l`).agua(1, 12, 26, 2, { flag: `cheia` }).plat(4, 10, 4).plat(12, 8, 4).plat(20, 10, 4).velas([5, 9], [22, 9]).obj(`chefe`, 19, 13, { chefe: `sapa` });
sala(`esgoto`, `Esgoto do Boticário`, 7, 5, 1, 1, 5)
  .estilo(9, `agua`)
  .saida(`o`)
  .saida(`n`)
  .poca(6, 12, { cor: 0x7ac84a })
  .plat(18, 11, 4)
  .plat(8, 9, 5)
  .plat(17, 7, 4)
  .plat(11, 4, 5)
  .obj(`bau`, 24, 13, bau(`frag`))
  .obj(`ossos`, 21, 13)
  .velas([20, 10], [10, 8], [3, 13])
  .mon(`sapo`, 9)
  .mon(`sapo`, 15)
  .mon(`cao`, 22);
sala(`gruta`, `Gruta Submersa`, 2, 6, 2, 1, 5)
  .estilo(7, `agua`)
  .saida(`o`)
  .saida(`l`)
  .agua(1, 2, 54, 12)
  .agua(55, 10, 1, 4)
  .agua(0, 10, 1, 4)
  .bloco(46, 8, 3, 6)
  .bloco(38, 2, 3, 7)
  .bloco(29, 7, 3, 7)
  .bloco(20, 2, 3, 8)
  .bloco(12, 9, 3, 5)
  .bloco(32, 11, 6, 3)
  .bloco(6, 6, 6, 1)
  .obj(`bau`, 34, 10, bau(`drop:5`))
  .obj(`bau`, 8, 5, bau(`frasco`))
  .obj(`lume`, 43, 4, { grupo: `gruta`, n: 1 })
  .obj(`lume`, 25, 13, { grupo: `gruta`, n: 2 })
  .obj(`lume`, 17, 4, { grupo: `gruta`, n: 3 })
  .bloco(12, 2, 1, 5)
  .obj(`grade`, 6, 5, { flag: `gruta`, porta: 1, h: 4, pede: `Três luzes debaixo d'água, da entrada para o fundo.` })
  .mon(`girino`, 43, 12)
  .mon(`girino`, 26, 6)
  .mon(`girino`, 17, 10)
  .mon(`olho`, 34, 5);
sala(`barqueiro`, `Cais do Barqueiro`, 0, 6, 2, 1, 5)
  .estilo(7, `agua`)
  .saida(`l`)
  .saida(`n`, 0)
  .agua(55, 10, 1, 4)
  .agua(49, 10, 6, 4)
  .bloco(45, 10, 4, 4)
  .bloco(43, 12, 2, 2)
  .fosso(26, 14)
  .movel(36, 13, 4, 27, 13, 6)
  .obj(`npc`, 41, 13, { npc: `barqueiro` })
  .plat(11, 5, 5)
  .plat(6, 8, 4)
  .plat(3, 11, 4)
  .plat(18, 9, 5)
  .obj(`bau`, 21, 8, bau(`moedas:300`))
  .obj(`ossos`, 23, 13)
  .velas([46, 9], [20, 8], [4, 10], [24, 13])
  .mon(`espectro`, 31, 6)
  .mon(`algoz`, 17)
  .mon(`filhote`, 34, 5);
sala(`capelinha`, `Capela Submersa`, 0, 5, 1, 1, 5)
  .estilo(7, `vitral`)
  .saida(`s`)
  .saida(`l`)
  .poca(3, 6)
  .plat(3, 10, 5)
  .plat(18, 10, 5)
  .plat(10, 7, 7)
  .obj(`alavanca`, 24, 13, { flag: `ossos` })
  .obj(`santa`, 20, 13)
  .obj(`bau`, 13, 6, bau(`poder:fada`, { raro: 1 }))
  .obj(`coisa`, 4, 9, { coisa: `martelo` })
  .velas([19, 9], [10, 13])
  .mon(`espectro`, 13, 4);
sala(`abismo`, `Templo Afogado`, 5, 6, 2, 1, 6)
  .estilo(7, `agua`)
  .saida(`o`)
  .saida(`l`)
  .agua(1, 2, 26, 12)
  .agua(0, 10, 1, 4)
  .agua(27, 9, 14, 5, { vx: -70 })
  .agua(41, 2, 14, 12)
  .agua(55, 10, 1, 4)
  .bloco(27, 2, 14, 7)
  .bloco(8, 8, 3, 6)
  .bloco(17, 2, 3, 7)
  .bloco(46, 2, 3, 6)
  .bloco(33, 12, 3, 2)
  .obj(`santa`, 51, 13)
  .obj(`bau`, 22, 13, bau(`cargas:15`))
  .obj(`bau`, 43, 13, bau(`drop:5`))
  .obj(`ossos`, 14, 13)
  .velas([5, 13], [24, 13])
  .mon(`girino`, 13, 5)
  .mon(`girino`, 23, 6)
  .mon(`girino`, 43, 5)
  .mon(`espectro`, 36, 10);
sala(`fonte`, `Leito da Náiade`, 7, 6, 1, 1, 6).estilo(7, `agua`).saida(`o`).agua(0, 10, 1, 4).agua(1, 5, 26, 9).plat(4, 9, 4).plat(20, 9, 4).plat(12, 7, 4).obj(`chefe`, 19, 10, { chefe: `naiade` });

// ===== Ala Emparedada: só na missão da 3ª classe (limiar.js). Fica fora do resto do mapa e se entra por `passa`; não pede dom nenhum =====
sala(`emparedada`, `Vestíbulo de Cal`, 8, 5, 1, 1, 3, 10)
  .estilo(4)
  .obj(`passa`, 4, 13, { para: `salao` })
  .saida(`l`)
  .plat(11, 11, 5)
  .obj(`santa`, 9, 13)
  .obj(`letreiro`, 14, 13, { txt: [`"Emparedaram a noiva com os convidados dentro. Ela não gritou. Ela esperou."`, `"Quem olha nos olhos dela fica para a festa."`] })
  .velas([12, 10], [22, 13])
  .mon(`encapuzado`, 20)
  .mon(`gargula`, 24);
sala(`veus`, `Corredor dos Véus`, 9, 5, 2, 1, 3, 10)
  .estilo(4)
  .saida(`o`)
  .saida(`s`, 1)
  .plat(7, 11, 5)
  .plat(15, 8, 5)
  .plat(23, 11, 5)
  .bloco(33, 2, 2, 8)
  .obj(`grade`, 33, 13, { flag: `veus`, h: 4, porta: 1, pede: `Quatro anjos seguram esta grade. A caveira no começo do corredor diz para onde eles olham.` })
  .obj(`letreiro`, 4, 13, { txt: [`"O primeiro anjo espera quem entra. O último vigia quem quer sair."`, `"Os dois do meio não se falam: um dá as costas para o outro."`] })
  .obj(`anjo`, 9, 10, { grupo: `veus`, olha: -1, ini: 1 })
  .obj(`anjo`, 17, 7, { grupo: `veus`, olha: -1, ini: 1 })
  .obj(`anjo`, 25, 10, { grupo: `veus`, olha: 1, ini: -1 })
  .obj(`anjo`, 30, 13, { grupo: `veus`, olha: 1, ini: -1 })
  .plat(46, 11, 5)
  .obj(`bau`, 48, 10, bau(`cargas:15`))
  .velas([13, 13], [21, 13], [37, 13], [50, 13])
  .mon(`gargula`, 14)
  .mon(`olho`, 22, 6)
  .mon(`encapuzado`, 27)
  .mon(`algoz`, 44);
sala(`sudarios`, `Sala dos Convidados`, 10, 6, 1, 1, 3, 10)
  .estilo(4)
  .saida(`n`)
  .saida(`o`, 0, { tipo: `grade`, flag: `sudarios`, pede: `A grade só sobe quando a sala fica em silêncio.` })
  .plat(4, 11, 5)
  .plat(11, 8, 6)
  .plat(19, 11, 5)
  .plat(12, 5, 5)
  .obj(`ossos`, 22, 13)
  .velas([5, 10], [21, 10], [14, 13])
  .mon(`ogro`, 8, 13, { forte: 1 })
  .mon(`algoz`, 20)
  .mon(`espectro`, 6, 6)
  .mon(`espectro`, 21, 6);
S.sudarios.limpa = `sudarios`; // a grade sobe quando não sobra ninguém
sala(`luto`, `Câmara do Luto`, 9, 6, 1, 1, 3, 10)
  .estilo(4)
  .saida(`l`)
  .saida(`o`, 0, { tipo: `grade`, flag: `luto`, pede: `Cinco velas de luto seguram esta grade. A caveira conta a ordem do enterro.` })
  .plat(3, 11, 4)
  .plat(9, 8, 4)
  .plat(16, 8, 4)
  .plat(21, 11, 4)
  .plat(12, 5, 5)
  .obj(`lume`, 14, 4, { grupo: `luto`, n: 1 })
  .obj(`lume`, 4, 10, { grupo: `luto`, n: 2 })
  .obj(`lume`, 23, 10, { grupo: `luto`, n: 3 })
  .obj(`lume`, 10, 7, { grupo: `luto`, n: 4 })
  .obj(`lume`, 18, 7, { grupo: `luto`, n: 5 })
  .obj(`letreiro`, 14, 13, { txt: [`"Primeiro a que está mais perto do céu. Depois as duas mais perto do chão; por último, as do meio."`, `"Em cada par, comece pelo poente, de onde ninguém volta."`] })
  .obj(`santa`, 20, 13)
  .velas([8, 13])
  .mon(`corvo`, 7, 6);
sala(`viuva`, `Altar da Viúva`, 8, 6, 1, 1, 3, 10).estilo(4).saida(`l`).plat(4, 11, 4).plat(20, 11, 4).velas([5, 10], [22, 10]).obj(`passa`, 3, 13, { para: `salao`, depois: `premio:viuva` }).obj(`chefe`, 10, 13, { chefe: `viuva` });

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
// `ligada(regiao)` diz se aquela água está lá agora; o resultado vai em `grade.agua`.
export function montaGrade(s, estado, ligada = (a) => !a.flag) {
  let g = s.g.map((l) => [...l]);
  g.agua = null;
  for (let a of s.aguas) {
    if (!ligada(a)) continue;
    g.agua ??= g.map((l) => l.map(() => null));
    for (let l = a.l; l < a.l + a.h; l++) for (let c = a.c; c < a.c + a.w; c++) g[l]?.[c] !== undefined && g[l][c] !== 1 && (g.agua[l][c] = a);
  }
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
export const molhado = (g, x, y) => g.agua?.[Math.floor(y / TILE)]?.[Math.floor(x / TILE)] ?? null;
// Altura da tona na coluna de `x`, subindo a partir de `y`.
export function tona(g, x, y) {
  let c = Math.floor(x / TILE),
    l = Math.floor(y / TILE);
  while (l > 0 && g.agua?.[l - 1]?.[c]) l--;
  return l * TILE;
}
// Na água o corpo boia com a cabeça de fora. Com a Escama, S mergulha e cada pulo é uma braçada.
function nada(p, i, dt, g, dons, moveis, vel, a) {
  let r = { pulou: 0 },
    fundo = p.y - tona(g, p.x, p.y - 22),
    naTona = fundo < FIS.tona + 14;
  ((p.pulo2 = !1), (p.quique = !1));
  if (p.guardaPulo > 0 && !i.desce) {
    if (naTona || p.chao) ((p.vy = -FIS.pulo * (naTona ? 0.95 : 0.75)), (p.guardaPulo = 0), (r.pulou = 1));
    else if (dons.escama) ((p.vy = -FIS.bracada), (p.guardaPulo = 0), (r.pulou = 3));
  } else {
    let boia = !dons.escama || (fundo < 62 && !i.desce),
      alvo = boia ? (fundo > FIS.tona + 2 ? -Math.min(190, (fundo - FIS.tona) * 7) : 45) : i.desce ? 215 : 40;
    p.vy += (alvo - p.vy) * Math.min(1, (boia ? 9 : 3.4) * dt);
  }
  let t = empurra(p, (i.x * vel * 0.74 + a.vx) * dt, (p.vy + a.vy) * dt, g, { desce: !!i.desce, moveis });
  t.teto && (p.vy = 0);
  ((p.chao = t.chao), (p.movel = t.movel), (p.lado = t.lado), (p.coiote = 0));
  t.chao && p.vy > 0 && (p.vy = 0);
  return r;
}
// Um passo do herói. `i` = {x, pula (segurando), pulou (apertou agora), desce, dash}; `dons` = {asas, nevoa, escama}.
export function passoHeroi(p, i, dt, g, dons, moveis = null, vel = FIS.vel) {
  p.coiote = p.chao ? 0.09 : Math.max(0, (p.coiote ?? 0) - dt);
  p.guardaPulo = i.pulou ? 0.12 : Math.max(0, (p.guardaPulo ?? 0) - dt);
  let r = { pulou: 0 },
    a = molhado(g, p.x, p.y - 22);
  p.nada = !!a;
  if (p.desliza > 0) {
    p.desliza -= dt;
    let t = empurra(p, p.dirDash * FIS.dash * (a ? 0.6 : 1) * dt, 0, g, { nevoa: dons.nevoa, moveis });
    // não termina o deslize dentro de uma grade
    dons.nevoa && t.lado === 0 && [-1, 0, 1].some((k) => celula(g, p.x + k * p.meia, p.y - 20) === 4) && (p.desliza = Math.max(p.desliza, 0.02));
    p.vy = 0;
    p.chao = empurra(p, 0, 1, g, { moveis }).chao;
    return r;
  }
  if (a) return nada(p, i, dt, g, dons, moveis, vel, a);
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
