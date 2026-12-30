import { TERRAS, LIGA_TERRAS } from "./vale-terras.js";

// Mapa do Vale das Runas: telas ligadas umas às outras. Só dados; as regras estão em vale.js. A primeira metade está aqui (telas de 18x11);
// a segunda, com telas de vários tamanhos, em vale-terras.js. `contorno()` tira o ar de caixa: come os cantos e as beiradas sem fechar caminho.
// Cada tela guarda o miolo (16x9). A borda e as passagens saem de LIGA. `tools/testar_aventuras.js` confere se dá para terminar.
//
// # parede   . chão   , caminho   ~ água ou lava   " mato (corta)   o arbusto (corta)   T árvore   R pedra (bomba)
// p vaso   B bloco que empurra   _ placa   ^ espinheiro (chama)   X parede rachada (bomba)   O buraco (botas)
// t tocha apagada   w tocha acesa   V alavanca   x lâmina   = piso só na maré baixa   % piso só na maré alta
// [ barreira azul   ] barreira vermelha (a alavanca de cor alterna)   u lápide   h coluna   H casa ou poço (o desenho vem de `casas`)
// casas: [quadro de vila-arte.js, coluna do meio, linha da base], contando o miolo a partir de 0
// Monstros: b morcego  c orc  d demônio  e olho  g goblin  k esqueleto  m cogumelo  n sangue  r rato  s limo  z soldado
// Algarismos apontam para `itens` da tela.
export const TELAS = {
  // ---------- Superfície (coluna,linha) ----------
  "vale:2,3": {
    nome: `Nascente`, clima: 0, area: 1,
    m: [
      `T.""...,,...""T.`,
      `..."...,,..."...`,
      `...1...,,...2...`,
      `.o.....,,.....o.`,
      `,,,,,,,,,,,,,,,,`,
      `.o.....,,.....o.`,
      `T..3...,,...5...`,
      `..""...,,.......`,
      `T.""...4....."T.`,
    ],
    itens: { 5: { templo: `virado:1,3`, limiar: 1, nome: `Arco sem luz` }, 1: { npc: `eremita` }, 2: { fonte: 1 }, 3: { letreiro: `Oeste: vila. Norte: campo das pedras. Leste: praia. Corte o mato: nem tudo que mora nele é ruim.` }, 4: { saida: 1 } },
  },
  "vale:1,3": {
    nome: `Vila dos Kobolds`, clima: 0, area: 1,
    m: [
      `TpHHHH.,,.HHHHpT`,
      `..HHHH.,,.HHHH..`,
      `..HHHH.,,.HHHH..`,
      `...1...,,...2...`,
      `,,,,,,,,,,,,,,,,`,
      `.""....,,..4.p..`,
      `."""HH.3....pp..`,
      `..""........5...`,
      `T....oo..oo....T`,
    ],
    casas: [[0, 3.5, 2], [1, 11.5, 2], [3, 4.5, 6]],
    itens: { 1: { npc: `mercador` }, 2: { npc: `cavaleiro` }, 3: { marco: `Vila` }, 4: { npc: `kira` }, 5: { npc: `pimcasa` } },
  },
  "vale:0,3": {
    nome: `Cemitério Velho`, clima: 0, area: 1,
    m: [
      `....u..,,..u...T`,
      `.u.....,,.....u.`,
      `...u...,,.k.u...`,
      `.......,,,......`,
      `.u..k...,,,,,,,,`,
      `......u.2.u.....`,
      `.u..1....k...u..`,
      `....."".....""..`,
      `T."".....u....T.`,
    ],
    itens: { 1: { lapide: `Aqui jaz quem guardava a luz. Empurre com respeito.`, desce: `gruta:1` }, 2: { npc: `coveiro` } },
  },
  "vale:0,2": {
    nome: `Bosque Fechado`, clima: 0, area: 1,
    m: [
      `T.T....,,....T.T`,
      `..."...,,..."...`,
      `.T"""..,,..g.T..`,
      `...""..,,.......`,
      `.g.....,,,,,,,,,`,
      `.......,,.......`,
      `.T.."..,,.s""T..`,
      `...""..,,..""...`,
      `T.T1...,,....T.T`,
    ],
    itens: { 1: { bau: `moedas:60` } },
  },
  "vale:0,1": {
    nome: `Porta do Templo da Raiz`, clima: 0, area: 1,
    m: [
      `#####......#####`,
      `####...1....####`,
      `##.....,,.....##`,
      `..h....,,....h..`,
      `.......,,,,,,,,,`,
      `..h....,,....h..`,
      `.s"....,,...."s.`,
      `..""...,,...""..`,
      `T.""...,,...""T.`,
    ],
    itens: { 1: { templo: `raiz:1,2`, nome: `Templo da Raiz` } },
  },
  "vale:1,2": {
    nome: `Mata das Vozes`, clima: 0, area: 1,
    m: [
      `T.""...,,....T.T`,
      `.""g...,,..""...`,
      `.......,,..""HH.`,
      `..oo...,,..2gHH.`,
      `,,,,,,,,,,,,,,,,`,
      `..oo...,,..s....`,
      `.......,,..."T..`,
      `.T"""..,,.....1.`,
      `T.""...,,....T.T`,
    ],
    casas: [[2, 13.5, 3]],
    itens: { 1: { letreiro: `Oeste: Templo da Raiz, depois do bosque. Dizem que as pedras do vale cedem com fogo e pólvora.` }, 2: { npc: `boticaria` } },
  },
  "vale:1,1": {
    nome: `Clareira dos Cogumelos`, clima: 0, area: 1,
    m: [
      `T..T...,,...T..T`,
      `...m...,,....m..`,
      `.""....,,...."".`,
      `.""....,,...."".`,
      `,,,,,,,,,...R...`,
      `..m....,,..RR1R.`,
      `....HH.,,...RR..`,
      `T.""HH2,,..m...T`,
      `..T....,,....T..`,
    ],
    casas: [[2, 4.5, 7]],
    itens: { 1: { bau: `frag` }, 2: { npc: `jardineiro` } },
  },
  "vale:1,0": {
    nome: `Mirante do Eco`, clima: 0, area: 2,
    m: [
      `################`,
      `###...####...###`,
      `#...1..##..k...#`,
      `...............#`,
      `........""".....`,
      `....k..""""..k..`,
      `..o......"....o.`,
      `T..o...,,...o2.T`,
      `..T....,,....T..`,
    ],
    itens: { 1: { npc: `eco` }, 2: { desce: `gruta:2`, sob: `R` } },
  },
  "vale:0,0": {
    nome: `Jardim Perdido`, clima: 0, area: 2,
    m: [
      `T.T""".1..""".T.`,
      `.""".......""".T`,
      `T"".........""..`,
      `.".....2......".`,
      `T...............`,
      `."............".`,
      `T""...g...g..""T`,
      `."""........""".`,
      `T.T"""....""".T.`,
    ],
    itens: { 1: { bau: `drop:4`, esp: 1 }, 2: { fonte: 1 } },
  },
  "vale:2,2": {
    nome: `Campo das Pedras`, clima: 0, area: 1,
    m: [
      `T.""...,,...""..`,
      `...""..,,..""..T`,
      `..h....,,....h..`,
      `...g...,,...g...`,
      `,,,,,,,1,,,,,,,,`,
      `.......,,.......`,
      `..h....,,....h..`,
      `...""..,,.s."...`,
      `T.""...,,...""T.`,
    ],
    itens: { 1: { marco: `Campo` } },
  },
  "vale:2,1": {
    nome: `Planalto Partido`, clima: 0, area: 2,
    m: [
      `####...,,...####`,
      `###....,,....###`,
      `OOOOOOOOOOOOOOOO`,
      `......z,,z......`,
      `..."...,,,,,,,,,`,
      `..""...,,...""..`,
      `T......,,......T`,
      `..R1R..,,..k.o..`,
      `T.RR...,,...oo.T`,
    ],
    itens: { 1: { bau: `bombas:5` } },
  },
  "vale:2,0": {
    nome: `Escadaria do Santuário`, clima: 0, area: 3,
    m: [
      `#####......#####`,
      `####...1....####`,
      `##.....,,.....##`,
      `.2h....,,....h..`,
      `.......,,.......`,
      `..h....,,....h..`,
      `.......,,.......`,
      `..""..z,,z..""..`,
      `###....,,....###`,
    ],
    itens: { 1: { templo: `sant:0,2`, nome: `Santuário`, runas: 3 }, 2: { marco: `Santuário` } },
  },
  "vale:3,3": {
    nome: `Praia dos Ossos`, clima: 3, area: 1,
    m: [
      `...s...,,.....o.`,
      `.T.....,,...o...`,
      `.......,,.......`,
      `....r..,,....r..`,
      `,,,,,,,,........`,
      `......1.....""..`,
      `..."".......r...`,
      `~~~~~......~~~~~`,
      `~~~~~~~~~~~~~~~~`,
    ],
    itens: { 1: { npc: `viking` } },
  },
  "vale:4,3": {
    nome: `Ilha do Náufrago`, clima: 3, area: 3,
    m: [
      `~~~~~~~~~~~~~~~~`,
      `~~~..........~~~`,
      `~~..""...k...~~~`,
      `OO...."".....1~~`,
      `OO..k........2~~`,
      `OO.....""....~~~`,
      `~~....k......~~~`,
      `~~~~.......~~~~~`,
      `~~~~~~~~~~~~~~~~`,
    ],
    itens: { 1: { bau: `drop:5`, esp: 1 }, 2: { bau: `frag` } },
  },
  "vale:3,2": {
    nome: `Brejo Fundo`, clima: 1, area: 2,
    m: [
      `T.~~...,,..~~~.T`,
      `.~~~...,,..~~~~.`,
      `.~~..s.,,...~~..`,
      `.......,,....e..`,
      `,,,,,,,,,,,,,,,,`,
      `....m..,,....1..`,
      `.~~~...,,..~~~..`,
      `~~~~~..,,.~~~~~.`,
      `T.~~...,,..~~~.T`,
    ],
    itens: { 1: { npc: `pim` } },
  },
  "vale:4,2": {
    nome: `Porta do Templo da Maré`, clima: 1, area: 2,
    m: [
      `~~~~~......~~~~~`,
      `~~~....1....~~~~`,
      `~~.....,,.....~~`,
      `...h...,,...h...`,
      `,,,,,,,,,.......`,
      `...h.......h....`,
      `~~...2....s..~~~`,
      `~~~~........~~~~`,
      `~~~~~~~~~~~~~~~~`,
    ],
    itens: { 1: { templo: `mare:1,2`, nome: `Templo da Maré` }, 2: { marco: `Maré` } },
  },
  "vale:3,1": {
    nome: `Terra Queimada`, clima: 2, area: 2,
    m: [
      `T......,,......T`,
      `..n....,,....n..`,
      `.......,,.......`,
      `..""...,,..""...`,
      `,,,,,,,,,,,,,,,,`,
      `..""...,,...HH..`,
      `....e..,,.2.HHn.`,
      `.T1....,,.....T.`,
      `T......,,......T`,
    ],
    casas: [[2, 12.5, 6]],
    itens: { 1: { letreiro: `Norte: Forja da Brasa. Os espinhos daqui só temem o fogo.` }, 2: { npc: `ferreiro` } },
  },
  "vale:4,1": {
    nome: `Pedreira`, clima: 2, area: 2,
    m: [
      `################`,
      `#..R....#....1.#`,
      `#.R.c...#......#`,
      `.......##.RR...#`,
      `........R.R....#`,
      `.....c..##..c..#`,
      `#.R.....#....3.#`,
      `#2.R....#RR....#`,
      `################`,
    ],
    itens: { 1: { bau: `bolsa`, esp: 1 }, 2: { desce: `gruta:3`, sob: `R` }, 3: { achado: `minerio` } },
  },
  "vale:3,0": {
    nome: `Garganta de Cinzas`, clima: 2, area: 3,
    m: [
      `################`,
      `##....n......###`,
      `#...~~~~......##`,
      `#..~~~~~~..d...#`,
      `#...~~~~........`,
      `#..........o...#`,
      `#.d....,,...oo.#`,
      `##.....,,.....##`,
      `####...,,...####`,
    ],
    itens: {},
  },
  "vale:4,0": {
    nome: `Porta da Forja da Brasa`, clima: 2, area: 3,
    m: [
      `#####......#####`,
      `####...1....####`,
      `##~~...,,...~~##`,
      `#~~~h..,,..h~~~#`,
      `,,,,,,,,,....2.#`,
      `#~~~h......h~~~#`,
      `##~~...n....~~##`,
      `###....""....###`,
      `################`,
    ],
    itens: { 1: { templo: `brasa:1,2`, nome: `Forja da Brasa` }, 2: { marco: `Forja` } },
  },

  // ---------- Grutas ----------
  "gruta:1": {
    nome: `Cripta do Zelador`, tema: 5, area: 2, sobe: 1, abre: `limpa`, tranca: 1,
    m: [
      `u..............u`,
      `..w..........w..`,
      `.......1........`,
      `...k........k...`,
      `................`,
      `......k..k......`,
      `..w..........w..`,
      `p..............p`,
      `pp............pp`,
    ],
    itens: { 1: { bau: `quest:lanterna`, surge: 1 } },
  },
  "gruta:2": {
    nome: `Gruta das Raízes`, tema: 6, area: 2, sobe: 1,
    m: [
      `################`,
      `##..1..##..2..##`,
      `##.....XX.....##`,
      `##..p..##..p..##`,
      `####..####XX####`,
      `##............##`,
      `##..s......s..##`,
      `##............##`,
      `####........####`,
    ],
    itens: { 1: { bau: `moedas:150` }, 2: { bau: `frag` } },
  },
  "gruta:3": {
    nome: `Mina Esquecida`, tema: 7, area: 3, sobe: 1, abre: `placas`,
    m: [
      `~~~~~~....~~~~~~`,
      `~~~~..1.....~~~~`,
      `~~..............`,
      `....B......_....`,
      `................`,
      `..._......B.....`,
      `................`,
      `~~..n......n..~~`,
      `~~~~........~~~~`,
    ],
    itens: { 1: { bau: `frasco`, surge: 1, esp: 1 } },
  },

  // ---------- Templo da Raiz ----------
  "raiz:1,2": {
    nome: `Átrio das Raízes`, tema: 6, area: 2, sobe: 1,
    m: [
      `w..............w`,
      `..h..........h..`,
      `................`,
      `....s......s....`,
      `................`,
      `......1.........`,
      `..h..........h..`,
      `p..............p`,
      `pp............pp`,
    ],
    itens: { 1: { letreiro: `Quem limpa a sala abre o caminho. Quem empurra a pedra também.` } },
  },
  "raiz:2,2": {
    nome: `Sala do Mato`, tema: 6, area: 2, abre: `limpa`,
    m: [
      `"""""""""""""".p`,
      `"""g""""""g""".p`,
      `""""""1"""""""..`,
      `..""""""""""....`,
      `....""""""".....`,
      `..""""""""""....`,
      `"""g""""""g"""..`,
      `"""""""""""""".p`,
      `"""""""""""""".p`,
    ],
    itens: { 1: { bau: `chave`, surge: 1 } },
  },
  "raiz:2,1": {
    nome: `Oco da Raiz`, tema: 6, area: 2,
    m: [
      `pp............pp`,
      `p..............p`,
      `......####......`,
      `.....#....#.....`,
      `........1.......`,
      `.....#....#.....`,
      `......#..#......`,
      `p..............p`,
      `pp............pp`,
    ],
    itens: { 1: { bau: `frag` } },
  },
  "raiz:0,2": {
    nome: `Sala da Pedra`, tema: 6, area: 2, abre: `placas`,
    m: [
      `#######..#######`,
      `###..........###`,
      `###..#....#..###`,
      `#....B......_..#`,
      `#...............`,
      `#..#..s..s..#..#`,
      `#..............#`,
      `##............##`,
      `################`,
    ],
    itens: {},
  },
  "raiz:0,1": {
    nome: `Sala das Alavancas`, tema: 6, area: 2, abre: `alavancas`,
    m: [
      `V.............1V`,
      `..#..........#..`,
      `..#..m....m..#..`,
      `................`,
      `.......2........`,
      `................`,
      `..#..m....m..#..`,
      `..#..........#..`,
      `V..............V`,
    ],
    itens: { 1: { letreiro: `Quatro mãos, uma porta.` }, 2: { bau: `poder:bumerangue`, surge: 1, esp: 1 } },
  },
  "raiz:1,1": {
    nome: `Corredor das Lâminas`, tema: 6, area: 2,
    m: [
      `x..............x`,
      `..h..........h..`,
      `................`,
      `................`,
      `......k..k......`,
      `................`,
      `................`,
      `..h..........h..`,
      `x..............x`,
    ],
    itens: {},
  },
  "raiz:1,0": {
    nome: `Covil do Capataz`, tema: 6, area: 2, abre: `limpa`, tranca: 1,
    m: [
      `................`,
      `..h..........h..`,
      `......1.........`,
      `.......2........`,
      `................`,
      `...g........g...`,
      `..h..........h..`,
      `................`,
      `................`,
    ],
    itens: { 1: { bau: `ferramenta:bomba`, surge: 1, esp: 1 }, 2: { forte: `goblin`, nome: `Capataz Goblin` } },
  },
  "raiz:2,0": {
    nome: `Cofre da Raiz`, tema: 6, area: 2,
    m: [
      `..#..........#..`,
      `..#....1.....#..`,
      `..#..######..#..`,
      `.....X....X.....`,
      `.....#.pp.#.....`,
      `..#..######..#..`,
      `..#..k....k..#..`,
      `..#..........#..`,
      `..#..........#..`,
    ],
    itens: { 1: { bau: `chavechefe`, esp: 1 } },
  },
  "raiz:0,0": {
    nome: `Coração da Raiz`, tema: 6, area: 2, chefe: `raiz`,
    m: [
      `#..............#`,
      `................`,
      `................`,
      `................`,
      `................`,
      `................`,
      `................`,
      `................`,
      `#..............#`,
    ],
    itens: {},
  },

  // ---------- Templo da Maré ----------
  "mare:1,2": {
    nome: `Átrio da Maré`, tema: 2, area: 3, sobe: 1,
    m: [
      `~~~~~......~~~~~`,
      `~~w..........w~~`,
      `~..............~`,
      `................`,
      `.......1........`,
      `................`,
      `~..............~`,
      `~~p..........p~~`,
      `~~~~~......~~~~~`,
    ],
    itens: { 1: { letreiro: `A alavanca do sol baixa a maré. A da lua a levanta. O que está fundo hoje é chão amanhã.` } },
  },
  "mare:2,2": {
    nome: `Casa das Comportas`, tema: 2, area: 3, abre: `limpa`,
    m: [
      `~~~~~~~~~~~~~~~~`,
      `~~.....1......~~`,
      `~..............~`,
      `....s......s...~`,
      `...............~`,
      `....s......s...~`,
      `~..............~`,
      `~~.....2......~~`,
      `~~~~~~~~~~~~~~~~`,
    ],
    itens: { 1: { alavanca: `mare`, nome: `Comporta` }, 2: { bau: `bombas:5`, surge: 1 } },
  },
  "mare:0,2": {
    nome: `Tanque Inundado`, tema: 2, area: 3,
    m: [
      `~~~~~~~~~~~~~~~~`,
      `~..~~~======..~~`,
      `~1.====~~~~=...~`,
      `~..~~~~~~~~====.`,
      `~~~~~......~~~=.`,
      `~..%%%.ee..%%%%.`,
      `~2.%~~.....~~~~.`,
      `~..%~~~~~~~~~..~`,
      `~~~~~~~~~~~~~~~~`,
    ],
    itens: { 1: { bau: `moedas:180` }, 2: { bau: `chave` } },
  },
  "mare:1,1": {
    nome: `Encontro das Águas`, tema: 2, area: 3,
    m: [
      `~~~~~......~~~~~`,
      `~~~~~==..==~~~~~`,
      `~~~~~~====~~~~~~`,
      `~~~~~~~==~~~~~~~`,
      `..%%%......%%...`,
      `..~~........~~..`,
      `~~~~~..e...~~~~~`,
      `~~~~~......~~~~~`,
      `~~~~~......~~~~~`,
    ],
    itens: { },
  },
  "mare:0,1": {
    nome: `Recife da Fada`, tema: 2, area: 3,
    m: [
      `~~~~~~~..~~~~~~~`,
      `~~~~......~~~~~~`,
      `~~~..w.1.w..~~~~`,
      `~~............~~`,
      `~~......""......`,
      `~~.....""""...~~`,
      `~~~.....""..~~~~`,
      `~~~~......~~~~~~`,
      `~~~~~~~~~~~~~~~~`,
    ],
    itens: { 1: { bau: `poder:fada`, esp: 1 } },
  },
  "mare:0,0": {
    nome: `Gruta Seca`, tema: 2, area: 3,
    m: [
      `################`,
      `#####......#####`,
      `###..p.1..p..###`,
      `###..........###`,
      `####........####`,
      `####........####`,
      `#####......#####`,
      `######....######`,
      `######....######`,
    ],
    itens: { 1: { bau: `frasco`, esp: 1 } },
  },
  "mare:2,1": {
    nome: `Farol Submerso`, tema: 2, area: 3, abre: `limpa`, tranca: 1,
    m: [
      `~~............~~`,
      `~..h........h..~`,
      `.......1........`,
      `................`,
      `.......2........`,
      `................`,
      `...m........m...`,
      `~..h........h..~`,
      `~~............~~`,
    ],
    itens: { 1: { bau: `ferramenta:chama`, surge: 1, esp: 1 }, 2: { forte: `soldier`, nome: `Faroleiro Afogado` } },
  },
  "mare:2,0": {
    nome: `Sala das Quatro Tochas`, tema: 2, area: 3, abre: `tochas`,
    m: [
      `t..............t`,
      `..~~~~....~~~~..`,
      `..~~~......~~~..`,
      `..~....1.....~..`,
      `................`,
      `..~..e....e..~..`,
      `..~~~......~~~..`,
      `..~~~~....~~~~..`,
      `t..............t`,
    ],
    itens: { 1: { bau: `chavechefe`, surge: 1, esp: 1 } },
  },
  "mare:1,0": {
    nome: `Poço do Rei`, tema: 2, area: 3, chefe: `mare`,
    m: [
      `~~............~~`,
      `~..............~`,
      `................`,
      `................`,
      `................`,
      `................`,
      `................`,
      `~..............~`,
      `~~............~~`,
    ],
    itens: {},
  },

  // ---------- Forja da Brasa ----------
  "brasa:1,2": {
    nome: `Átrio da Forja`, tema: 7, area: 4, sobe: 1,
    m: [
      `~~~..........~~~`,
      `~~............~~`,
      `~..h........h..~`,
      `................`,
      `................`,
      `................`,
      `~..h........h..~`,
      `~~p..........p~~`,
      `~~~p........p~~~`,
    ],
    itens: {},
  },
  "brasa:0,2": {
    nome: `Fole de Lâminas`, tema: 7, area: 4,
    m: [
      `################`,
      `#1..~~x...x~~..#`,
      `#...~~.....~~..#`,
      `#...............`,
      `#...............`,
      `#...............`,
      `#...~~.....~~..#`,
      `#2..~~x...x~~..#`,
      `################`,
    ],
    itens: { 1: { bau: `chave` }, 2: { bau: `moedas:220` } },
  },
  "brasa:2,2": {
    nome: `Câmara dos Dois Pesos`, tema: 7, area: 4, abre: `placas`,
    m: [
      `~~~~~~~~~~~~~~~~`,
      `~~............~~`,
      `~....#.1..#....~`,
      `.....B...._....~`,
      `...............~`,
      `....._....B....~`,
      `~....#....#....~`,
      `~~............~~`,
      `~~~~~~~~~~~~~~~~`,
    ],
    itens: { 1: { bau: `chave`, surge: 1 } },
  },
  "brasa:1,1": {
    nome: `Engrenagem das Cores`, tema: 7, area: 4,
    m: [
      `~~~~~~....~~~~~~`,
      `~~~~~~[[[[~~~~~~`,
      `~~~~~~....~~~~~~`,
      `....]......[....`,
      `....]..1...[....`,
      `....]......[....`,
      `~~~~~......~~~~~`,
      `~~~~..d..d..~~~~`,
      `~~~~........~~~~`,
    ],
    itens: { 1: { alavanca: `cor`, nome: `Chave de cor` } },
  },
  "brasa:2,1": {
    nome: `Bigorna do Mestre`, tema: 7, area: 4, abre: `limpa`, tranca: 1,
    m: [
      `~~............~~`,
      `~..h........h..~`,
      `.......1........`,
      `................`,
      `.......2........`,
      `................`,
      `...n........n...`,
      `~..h........h..~`,
      `~~............~~`,
    ],
    itens: { 1: { bau: `ferramenta:botas`, surge: 1, esp: 1 }, 2: { forte: `brute`, nome: `Mestre Ferreiro` } },
  },
  "brasa:2,0": {
    nome: `Passarela Quebrada`, tema: 7, area: 4,
    m: [
      `~~~~~~~~~~~~~~~~`,
      `~..1..O.....~~~~`,
      `~.....O.....~~~~`,
      `~.....O..e..~~~~`,
      `~~~~~~~OOO~~~~~~`,
      `~~~~........~~~~`,
      `~~~~..n..n..~~~~`,
      `~~~~........~~~~`,
      `~~~~~~....~~~~~~`,
    ],
    itens: { 1: { bau: `chavechefe`, esp: 1 } },
  },
  "brasa:0,1": {
    nome: `Jardim de Cinza`, tema: 7, area: 4,
    m: [
      `~~~~~~~..~~~~~~~`,
      `~~~......~~~~~~~`,
      `~~...1...OO.....`,
      `~~.......OO.....`,
      `~~.......OO.....`,
      `~~.......OO.....`,
      `~~.......OO.....`,
      `~~~......~~~~~~~`,
      `~~~~~~~~~~~~~~~~`,
    ],
    itens: { 1: { bau: `passiva:trevo`, esp: 1 } },
  },
  "brasa:0,0": {
    nome: `Fornalha Fria`, tema: 7, area: 4,
    m: [
      `################`,
      `####........####`,
      `###..p.12.p..###`,
      `###..........###`,
      `####........####`,
      `####........####`,
      `#####......#####`,
      `######....######`,
      `######....######`,
    ],
    itens: { 1: { bau: `drop:5`, esp: 1 }, 2: { bau: `frag` } },
  },
  "brasa:1,0": {
    nome: `Trono da Brasa`, tema: 7, area: 4, chefe: `brasa`,
    m: [
      `~~............~~`,
      `~..............~`,
      `................`,
      `................`,
      `................`,
      `................`,
      `................`,
      `~..............~`,
      `~~............~~`,
    ],
    itens: {},
  },

  // ---------- Santuário ----------
  "sant:0,2": {
    nome: `Salão das Três Runas`, tema: 9, area: 5, sobe: 1,
    m: [
      `w..............w`,
      `..h..........h..`,
      `......3..4......`,
      `................`,
      `...1.........2..`,
      `................`,
      `..h..........h..`,
      `p..............p`,
      `pp............pp`,
    ],
    itens: { 1: { fonte: 1 }, 2: { marco: `Salão` }, 3: { letreiro: `A pedra pesa, a chama revela, o vento atravessa.` }, 4: { letreiro: `O Guardião não tem rosto porque já teve todos.` } },
  },
  "sant:0,1": {
    nome: `Prova das Três Artes`, tema: 9, area: 5, abre: `tochas`,
    m: [
      `t..............t`,
      `................`,
      `......k..k......`,
      `OOOOOOOOOOOOOOOO`,
      `.......z........`,
      `RRRRRRRRRRRRRRRR`,
      `................`,
      `^^^^^^^^^^^^^^^^`,
      `................`,
    ],
    itens: {},
  },
  "sant:0,0": {
    nome: `Altar do Guardião`, tema: 9, area: 5, chefe: `sant`,
    m: [
      `#..............#`,
      `................`,
      `................`,
      `................`,
      `................`,
      `................`,
      `................`,
      `................`,
      `#..............#`,
    ],
    itens: {},
  },
};

// Passagens: [tela, lado, tipo]. O lado de lá é a tela vizinha na grade.
// tipo: vazio = aberta · L chave pequena · G chave do guardião · D abre com o enigma da tela citada · X rachada · R pedra · ^ espinho
export const LIGA = [
  [`vale:2,3`, `o`], [`vale:2,3`, `n`], [`vale:2,3`, `l`],
  [`vale:1,3`, `o`], [`vale:1,3`, `n`],
  [`vale:0,3`, `n`], [`vale:0,2`, `n`], [`vale:0,2`, `l`],
  [`vale:0,1`, `l`], [`vale:1,2`, `l`], [`vale:1,2`, `n`],
  [`vale:1,1`, `n`], [`vale:1,0`, `o`, `^`],
  [`vale:2,2`, `n`], [`vale:2,2`, `l`], [`vale:2,1`, `n`], [`vale:2,1`, `l`],
  [`vale:3,3`, `l`], [`vale:3,3`, `n`], [`vale:3,2`, `n`], [`vale:3,2`, `l`, `R`],
  [`vale:3,1`, `l`], [`vale:3,1`, `n`, `^`], [`vale:3,0`, `l`],
  [`raiz:1,2`, `o`], [`raiz:1,2`, `l`], [`raiz:1,2`, `n`],
  [`raiz:2,2`, `n`, `X`], [`raiz:2,1`, `n`],
  [`raiz:0,2`, `n`, `D`], [`raiz:0,1`, `n`, `G`],
  [`raiz:1,1`, `n`, `L`], [`raiz:1,0`, `l`, `X`],
  [`mare:1,2`, `o`], [`mare:1,2`, `l`], [`mare:1,2`, `n`],
  [`mare:1,1`, `o`], [`mare:1,1`, `l`, `L`], [`mare:1,1`, `n`, `G`],
  [`mare:0,1`, `n`, `X`], [`mare:2,1`, `n`],
  [`brasa:1,2`, `o`], [`brasa:1,2`, `l`], [`brasa:1,2`, `n`, `^`],
  [`brasa:1,1`, `o`], [`brasa:1,1`, `l`, `L`], [`brasa:1,1`, `n`, `G`],
  [`brasa:2,1`, `n`, `L`], [`brasa:0,1`, `n`, `X`],
  [`sant:0,2`, `n`], [`sant:0,1`, `n`, `D`],
];

export const MONSTRO = { b: `bat`, c: `brute`, d: `shooter`, e: `flyingeye`, g: `goblin`, k: `skeleton`, m: `mushroom`, n: `swarmer`, r: `rat`, s: `slime`, z: `soldier` };
export const COLS = 18,
  LINS = 11;
const OPOSTO = { n: `s`, s: `n`, l: `o`, o: `l` },
  PASSO = { n: [0, -1], s: [0, 1], l: [1, 0], o: [-1, 0] };
export const vizinha = (id, lado) => {
  let [mapa, xy] = id.split(`:`),
    [x, y] = xy.split(`,`).map(Number);
  return `${mapa}:${x + PASSO[lado][0]},${y + PASSO[lado][1]}`;
};
// Células da abertura, no meio do lado: larga na superfície, estreita nos templos.
export const abertura = (lado, larga, t = { cols: COLS, lins: LINS }) => {
  let m = t.cols / 2,
    r = Math.floor(t.lins / 2),
    v = larga ? [r - 1, r, r + 1] : [r],
    h = larga ? [m - 2, m - 1, m, m + 1] : [m - 1, m];
  return lado === `n` ? h.map((c) => [c, 0]) : lado === `s` ? h.map((c) => [c, t.lins - 1]) : lado === `o` ? v.map((l) => [0, l]) : v.map((l) => [t.cols - 1, l]);
};
const ruido = (n) => {
  let q = Math.sin(n * 127.1) * 43758.5453;
  return q - Math.floor(q);
};
// Beirada irregular: transforma chão vazio perto da borda em parede. Nunca encosta em objeto, caminho ou passagem, e só aceita
// uma célula se o chão em volta dela continuar inteiro; por isso nenhum lugar fica isolado.
function contorno(t, semente) {
  let g = t.g,
    { cols, lins } = t,
    fora = t.clima !== undefined,
    forca = t.chefe ? 1.2 : fora ? 2.7 : [2, 5, 6, 10].includes(t.tema) ? 2.2 : 1.4,
    canto = t.chefe ? 3 : fora ? 5 : 4,
    fixo = (c, l) => !`#."`.includes(g[l]?.[c] ?? `#`),
    chao = (c, l) => !`#~O`.includes(g[l]?.[c] ?? `#`),
    onda = (s, k) => {
      let i = Math.floor(s / 2.6),
        f = s / 2.6 - i,
        a = ruido(semente + k * 57 + i),
        b = ruido(semente + k * 57 + i + 1);
      return a + (b - a) * f * f * (3 - 2 * f);
    },
    livre = new Set();
  for (let lado in t.saidas) for (let [c, l] of abertura(lado, fora, t)) for (let d = 0; d < 4; d++) for (let j = -1; j < 2; j++) livre.add(lado === `n` ? `${c + j},${d}` : lado === `s` ? `${c + j},${lins - 1 - d}` : lado === `o` ? `${d},${l + j}` : `${cols - 1 - d},${l + j}`);
  for (let volta = 1; volta < 4; volta++)
    for (let l = 1; l < lins - 1; l++)
      for (let c = 1; c < cols - 1; c++) {
        if (!`."`.includes(g[l][c]) || livre.has(`${c},${l}`)) continue;
        let dc = Math.min(c, cols - 1 - c),
          dl = Math.min(l, lins - 1 - l);
        if (Math.min(dc, dl) !== volta) continue;
        let fundo = dc < dl ? onda(l, c < cols / 2 ? 1 : 2) : onda(c, l < lins / 2 ? 3 : 4),
          quina = dc + dl <= 1 + canto * (0.45 + 0.55 * ruido(semente + (c < cols / 2 ? 7 : 9) + (l < lins / 2 ? 20 : 40)));
        if (!quina && volta > fundo * forca) continue;
        let perto = !1,
          anel = [];
        for (let [x, y] of [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]]) {
          fixo(c + x, l + y) && `T~O`.includes(g[l + y][c + x]) === !1 && (perto = !0);
          anel.push(chao(c + x, l + y));
        }
        if (perto) continue;
        // ponto simples: em volta dele o chão forma um pedaço só, ligado pelos lados
        let trechos = 0;
        for (let i = 0; i < 8; i += 2) anel[i + 1] && !(anel[(i + 2) % 8] && anel[(i + 3) % 8]) && trechos++;
        if (trechos === 1 && ![1, 3, 5, 7].every((i) => anel[i])) g[l][c] = `#`;
      }
}
// Quanto do ponto (x, y), em ladrilhos, é coberto pelas células que `eh` aceita: de 0 a 1, liso entre os centros. Metade é a beirada.
export function cobertura(t, eh) {
  let { cols, lins } = t,
    a = new Uint8Array((cols + 2) * (lins + 2)),
    W = cols + 2;
  for (let l = -1; l <= lins; l++) for (let c = -1; c <= cols; c++) a[(l + 1) * W + c + 1] = eh(Math.max(0, Math.min(cols - 1, c)), Math.max(0, Math.min(lins - 1, l))) ? 1 : 0;
  return (x, y) => {
    let u = Math.max(0, Math.min(cols + 0.999, x + 0.5)),
      v = Math.max(0, Math.min(lins + 0.999, y + 0.5)),
      c = u | 0,
      l = v | 0,
      f = u - c,
      h = v - l,
      i = l * W + c;
    return (a[i] * (1 - f) + a[i + 1] * f) * (1 - h) + (a[i + W] * (1 - f) + a[i + W + 1] * f) * h;
  };
}
// Monta as telas completas (borda, contorno e passagens) uma vez só.
export function montaMapa() {
  let telas = {},
    todas = { ...TELAS, ...TERRAS },
    n = 0;
  for (let [id, t] of Object.entries(todas)) {
    let cols = t.m[0].length + 2,
      lins = t.m.length + 2,
      g = [`#`.repeat(cols), ...t.m.map((l) => `#${l}#`), `#`.repeat(cols)].map((l) => [...l]);
    if (g.some((l) => l.length !== cols) || cols % 2 || !(lins % 2)) throw new Error(`${id}: tela torta`);
    telas[id] = { id, ...t, g, cols, lins, saidas: {}, mapa: id.split(`:`)[0] };
  }
  for (let [id, lado, tipo = ``] of [...LIGA, ...LIGA_TERRAS]) {
    let v = vizinha(id, lado),
      flag = tipo === `D` ? `abre:${id}` : `porta:${id}:${lado}`;
    if (!telas[v]) throw new Error(`${id} ${lado}: não há tela ${v}`);
    telas[id].saidas[lado] = { para: v, tipo, flag };
    telas[v].saidas[OPOSTO[lado]] = { para: id, tipo, flag };
  }
  for (let t of Object.values(telas)) {
    if (t.sobe) t.saidas.s = { para: `sobe`, tipo: ``, flag: `` };
    contorno(t, ++n * 13.7);
    for (let lado in t.saidas) for (let [c, l] of abertura(lado, t.mapa === `vale`, t)) t.g[l][c] = `.`;
  }
  return telas;
}
