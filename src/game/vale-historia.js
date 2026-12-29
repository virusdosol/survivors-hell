// História do Vale das Runas: moradores, missão principal, pedidos e poderes. Só dados; as regras estão em vale.js.
// Nas funções, `s` é a simulação (`ValeSim`): `s.flag(k)`, `s.s` (progresso salvo) e `s.s.dom` (poderes achados).
// As três primeiras abrem o Santuário; as outras três, com as seis vozes, abrem o Avesso.
export const RUNAS = [`Runa da Raiz`, `Runa da Maré`, `Runa da Brasa`, `Runa do Inverno`, `Runa da Areia`, `Runa da Lua`],
  RUNA_PECA = [`runa0`, `runa1`, `runa2`, `caco`, `reliquia2`, `reliquia1`],
  VOZES = [`Voz do Caminho`, `Voz da Herança`, `Voz do Sopro`, `Voz da Coragem`, `Voz da Aurora`, `Voz do Sol`];
// `quando` diz se o morador está na tela; sem ele, está sempre.
export const NPCS = {
  eremita: { nome: `Eremita`, sprite: `m-eremita` },
  mercador: { nome: `Mercador Kobold`, sprite: `m-mercador` },
  cavaleiro: { nome: `Dama do Escudo`, sprite: `m-cavaleiro` },
  viking: { nome: `Viking Náufrago`, sprite: `m-viking` },
  eco: { nome: `Voz do Mirante`, sprite: `pedrarruna` },
  kira: { nome: `Dona Kira`, sprite: `m-kira` },
  pim: { nome: `Pim, o filhote`, sprite: `m-pim`, esc: 0.78, quando: (s) => !s.flag(`q:pim`) },
  pimcasa: { nome: `Pim, o filhote`, sprite: `m-pim`, esc: 0.78, quando: (s) => s.flag(`q:pim`) },
  boticaria: { nome: `Boticária da Mata`, sprite: `m-boticaria` },
  jardineiro: { nome: `Jardineiro`, sprite: `m-jardineiro` },
  ferreiro: { nome: `Ferreiro Brann`, sprite: `m-ferreiro` },
  coveiro: { nome: `Coveiro`, sprite: `m-coveiro` },
  // segunda metade do vale
  mestrelaminas: { nome: `Mestre das Lâminas`, sprite: `m-cavaleiro`, cor: 0xb8d8ff },
  mestrealmas: { nome: `Mestre das Almas`, sprite: `m-coveiro`, cor: 0xc8a8ff },
  mestrearcano: { nome: `Mestre Arcano`, sprite: `m-eremita`, cor: 0xffc890 },
  alpinista: { nome: `Alpinista`, sprite: `m-viking`, cor: 0xc8e8ff },
  lenhador: { nome: `Lenhador do Vidro`, sprite: `m-ferreiro`, cor: 0xc8f0ff },
  caravaneira: { nome: `Caravaneira`, sprite: `m-boticaria`, cor: 0xffd090 },
  aguadeira: { nome: `Aguadeira`, sprite: `m-kira`, cor: 0xffd8a0 },
  vigia: { nome: `Vigia da Lua`, sprite: `m-cavaleiro`, cor: 0xb8a8f0 },
  pescador: { nome: `Pescador do Estreito`, sprite: `m-jardineiro`, cor: 0xa8d8ff },
};
// Missão principal, em atos. `ok` = passo cumprido; `ancora` = cumpre também os anteriores do mesmo ato. Os atos podem ser vencidos fora de ordem.
// `alvo` é a tela para onde a seta aponta; `npc` é com quem falar lá.
const viu = (id) => (s) => !!s.s.visto[id],
  tem = (k) => (s) => s.flag(k);
export const HISTORIA = [
  { txt: `Fale com o Eremita, ao lado da fonte`, alvo: `vale:2,3`, npc: `eremita`, ok: tem(`eremita`), ancora: 1 },
  { txt: `Procure a Dama do Escudo na vila, a oeste`, alvo: `vale:1,3`, npc: `cavaleiro`, ok: tem(`conta:dama`) },
  { txt: `Entre no Templo da Raiz, a noroeste`, alvo: `raiz:1,2`, ok: viu(`raiz:1,2`) },
  { txt: `Vença o Capataz Goblin e fique com as bombas dele`, alvo: `raiz:1,0`, ok: tem(`tem:bomba`) },
  { txt: `Ache a chave do guardião no Cofre da Raiz`, alvo: `raiz:2,0`, ok: tem(`chefe:raiz`) },
  { txt: `Vença Micélia no Coração da Raiz`, alvo: `raiz:0,0`, ok: tem(`runa:0`), ancora: 1 },
  { txt: `Leve a notícia ao Eremita, na Nascente`, alvo: `vale:2,3`, npc: `eremita`, ok: tem(`conta:0`) },
  { txt: `Abra com bombas a passagem do brejo e entre no Templo da Maré`, alvo: `mare:1,2`, ok: viu(`mare:1,2`) },
  { txt: `Pegue a Lanterna de Chama no Farol Submerso`, alvo: `mare:2,1`, ok: tem(`tem:chama`) },
  { txt: `Acenda as quatro tochas e pegue a chave do guardião`, alvo: `mare:2,0`, ok: tem(`chefe:mare`) },
  { txt: `Vença Gosmarém no Poço do Rei`, alvo: `mare:1,0`, ok: tem(`runa:1`), ancora: 1 },
  { txt: `Conte à Dama do Escudo o que viu na água`, alvo: `vale:1,3`, npc: `cavaleiro`, ok: tem(`conta:1`) },
  { txt: `Queime os espinhos da Terra Queimada e entre na Forja da Brasa`, alvo: `brasa:1,2`, ok: viu(`brasa:1,2`) },
  { txt: `Vença o Mestre Ferreiro e pegue as Botas do Vento`, alvo: `brasa:2,1`, ok: tem(`tem:botas`) },
  { txt: `Cruze a Passarela Quebrada e pegue a chave do guardião`, alvo: `brasa:2,0`, ok: tem(`chefe:brasa`) },
  { txt: `Vença Ignar no Trono da Brasa`, alvo: `brasa:1,0`, ok: tem(`runa:2`), ancora: 1 },
  { txt: `Mostre as três runas ao Eremita`, alvo: `vale:2,3`, npc: `eremita`, ok: tem(`conta:2`) },
  { txt: `Suba ao Santuário, ao norte do Planalto Partido`, alvo: `sant:0,2`, ok: viu(`sant:0,2`) },
  { txt: `Passe pela Prova das Três Artes`, alvo: `sant:0,1`, ok: tem(`abre:sant:0,1`) },
  { txt: `Enfrente o Guardião Oco`, alvo: `sant:0,0`, ok: (s) => s.flag(`premio:sant`) || s.flag(`fim`), ancora: 1 },
  // --- ato 2: o Inverno
  { ato: 2, txt: `Conte ao Eremita o que a armadura vazia disse`, alvo: `vale:2,3`, npc: `eremita`, ok: tem(`conta:3`) },
  { ato: 2, txt: `Suba a Trilha Branca, ao norte do jardim dos espinhos, e ache o Templo do Inverno`, alvo: `gelo:1,2`, ok: viu(`gelo:1,2`) },
  { ato: 2, txt: `Vença o Capitão de Geada e pegue o Cajado de Geada`, alvo: `gelo:0,1`, ok: tem(`tem:gelo`) },
  { ato: 2, txt: `Congele o Fosso Profundo e pegue a chave do guardião`, alvo: `gelo:2,1`, ok: tem(`chefe:gelo`) },
  { ato: 2, txt: `Vença Hiema no Altar do Inverno`, alvo: `gelo:1,0`, ok: tem(`runa:3`), ancora: 1 },
  // --- ato 3: a Areia
  { ato: 3, txt: `Cruze o deserto, a leste da pedreira, e ache a Tumba das Areias`, alvo: `areia:1,2`, ok: viu(`areia:1,2`) },
  { ato: 3, txt: `Vença o Porteiro de Pedra e pegue a Manopla do Titã`, alvo: `areia:0,1`, ok: tem(`tem:manopla`) },
  { ato: 3, txt: `Abra o Desabamento com a manopla e pegue a chave do guardião`, alvo: `areia:2,1`, ok: tem(`chefe:areia`) },
  { ato: 3, txt: `Vença Ossur na Câmara do Colosso`, alvo: `areia:1,0`, ok: tem(`runa:4`), ancora: 1 },
  // --- ato 4: a Lua
  { ato: 4, txt: `Toque o Sino da Lua na encruzilhada, ao sul da vila`, alvo: `vale:1,4`, ok: (s) => s.flag(`geral:lua`) || !!s.s.visto[`lua:1,2`] },
  { ato: 4, txt: `Atravesse a ponte de luar e entre no Templo da Lua`, alvo: `lua:1,2`, ok: viu(`lua:1,2`) },
  { ato: 4, txt: `Vença o Olho Que Não Dorme e pegue o Olho da Lua`, alvo: `lua:2,1`, ok: tem(`tem:olho`) },
  { ato: 4, txt: `Ache a ponte invisível do Vazio Aparente e pegue a chave do guardião`, alvo: `lua:0,1`, ok: tem(`chefe:lua`) },
  { ato: 4, txt: `Vença Strix no Trono das Penas`, alvo: `lua:1,0`, ok: tem(`runa:5`), ancora: 1 },
  // --- ato 5: o Avesso
  { ato: 5, txt: `Mostre as seis runas ao Eremita`, alvo: `vale:2,3`, npc: `eremita`, ok: tem(`conta:4`) },
  ...[[0, `vale:3,-1`, `na Ponte de Geada, a leste dos picos`], [1, `vale:6,2`, `no meio do Mar de Dunas`], [2, `vale:2,4`, `numa ilha do Pântano de Luar`], [3, `vale:0,-2`, `no Pico do Vento`], [4, `vale:7,3`, `depois da ponte invisível da Miragem`], [5, `vale:4,4`, `na ilha além do Estreito: congele a água`]].map(([i, alvo, onde]) => ({ ato: 5, txt: `Ouça a ${VOZES[i]}, ${onde}`, alvo, ok: tem(`voz:${i}`) })),
  { ato: 5, txt: `Cante as seis vozes na Ilha e entre no Avesso`, alvo: `avesso:1,3`, ok: viu(`avesso:1,3`) },
  { ato: 5, txt: `Use tudo o que aprendeu e pegue a chave do guardião`, alvo: `avesso:1,1`, ok: tem(`chefe:avesso`) },
  { ato: 5, txt: `Enfrente o Sem-Rosto onde os rostos moram`, alvo: `avesso:1,0`, ok: tem(`premio:avesso`), ancora: 1 },
];
// O que cada um diz nos encontros da missão principal, pela marca que a conversa deixa.
export const CONTA = {
  eremita: [
    { marca: `eremita`, falas: [`Enfim alguém com braço. O Guardião do Santuário perdeu o rosto e esqueceu de que lado está.`, `Três runas abrem a escadaria dele: a da Raiz, a da Maré e a da Brasa. Cada uma dorme num templo.`, `Fique com esta Centelha. Ela gasta a energia azul, que volta sozinha e mais depressa quando você luta.`, `Procure a Dama do Escudo na vila, a oeste. Ela viu a porta do primeiro templo.`] },
    { marca: `conta:0`, se: `runa:0`, falas: [`A Runa da Raiz! Sinto o chão mais leve.`, `A segunda está debaixo d'água, a leste do brejo. Pedras fecham a passagem: use as bombas do Capataz.`, `Lá dentro a água sobe e desce por uma alavanca. O que está fechado agora pode abrir depois.`] },
    { marca: `conta:2`, se: `runa:2`, falas: [`Três runas. Nunca pensei que veria isso de novo.`, `Vou contar o que escondi: o Guardião era meu irmão. Eu fugi. Ele ficou.`, `A escadaria fica ao norte do Planalto Partido; as botas passam o abismo. Não o destrua por ódio. Só deixe que ele descanse.`] },
    { marca: `conta:3`, se: `premio:sant`, falas: [`"Vieram do outro lado e levaram o meu rosto." Foi isso que a armadura disse?`, `Então o Guardião não era o mal. Era a porta. Do outro lado mora o Sem-Rosto, e agora não há mais ninguém na soleira.`, `Outras três runas o prendem: a do Inverno, nos picos ao norte; a da Areia, no deserto a leste; a da Lua, no bosque ao sul. Vá na ordem que quiser.`, `E procure os mestres. Cada linhagem de guerreiro deixou um no vale.`] },
    { marca: `conta:4`, se: (s) => [3, 4, 5].every((i) => s.flag(`runa:${i}`)), falas: [`Seis runas. Falta quem as cante.`, `Seis pedras do vale guardam vozes. Ouça uma por uma e leve todas à ilha além do Estreito.`, `Quando as seis cantarem juntas, o Avesso se abre. Entre, e traga de volta o rosto do meu irmão.`] },
  ],
  cavaleiro: [
    { marca: `conta:dama`, falas: [`Então o velho mandou alguém de verdade desta vez.`, `Siga para o norte, pela Mata das Vozes, e dobre a oeste no Bosque Fechado. O Templo da Raiz fica logo acima.`, `Um goblin tomou a casa das raízes e guarda pólvora. Tire dele: metade do vale está fechada por pedra.`] },
    { marca: `conta:1`, se: `runa:1`, falas: [`Um rei afogado... Meu pai contava essa história para eu não nadar à noite.`, `A última runa está na forja, ao norte da Terra Queimada. Espinhos fecham o caminho, e só o fogo da sua lanterna os vence.`, `Leve água. E volte.`] },
  ],
};
// Pedidos dos moradores. `n` e `de` contam o andamento; `pronto` libera a entrega.
export const MISSOES = [
  {
    id: `cacada`, npc: `cavaleiro`, nome: `Vila em paz`, txt: `Derrube 40 monstros no vale.`, premio: `Frasco de cura`, da: `frasco`, alvo: () => `vale:1,3`, depois: `conta:dama`,
    n: (s) => Math.min(40, s.s.abates), de: 40,
    pede: [`Jurei proteger esta vila, mas são muitos. Derrube 40 monstros e dou o meu melhor frasco.`], espera: `Ainda ouço garras à noite. Continue.`, fim: [`Quarenta monstros a menos. Fique com isto, você fez por merecer.`], volta: `O vale dorme melhor por sua causa. Mantenha o escudo alto.`,
  },
  {
    id: `kira`, npc: `kira`, nome: `O filhote do brejo`, txt: `Pim sumiu atrás de vaga-lumes. Procure no Brejo Fundo, a nordeste da praia.`, premio: `Fragmento vital`, da: `frag`, alvo: (s) => (s.flag(`q:pim`) ? `vale:1,3` : `vale:3,2`),
    n: (s) => +s.flag(`q:pim`), de: 1,
    pede: [`Moço, moça, quem for! Meu Pim saiu atrás de vaga-lumes e não voltou.`, `Ele adora o Brejo Fundo, aquele lugar horrível a nordeste. Traga o meu menino!`], espera: `Alguma notícia do Pim? Ele deve estar no brejo, a nordeste.`, fim: [`PIM! Nunca mais solte a minha mão!`, `Isto era do pai dele. Fique com você.`], volta: `O Pim agora só persegue vaga-lumes no quintal.`,
  },
  {
    id: `viking`, npc: `viking`, nome: `Luz para o náufrago`, txt: `Ache a lanterna do zelador na cripta do cemitério. Uma das lápides sai do lugar.`, premio: `Fragmento vital`, da: `frag`, alvo: (s) => (s.flag(`quest:lanterna`) ? `vale:3,3` : `vale:0,3`),
    n: (s) => +s.flag(`quest:lanterna`), de: 1,
    pede: [`Meu barco virou nestas pedras. Sem luz não acho o caminho de volta.`, `Meu irmão Brann falava de uma lanterna na cripta do cemitério, a oeste da vila. Uma das lápides de lá sai do lugar.`], espera: `Sem a lanterna, só me resta contar ondas.`, fim: [`A lanterna do velho zelador!`, `Tome isto. Achei no casco do navio.`], volta: `Com essa luz eu enxergo até o fundo. Obrigado.`,
  },
  {
    id: `esporos`, npc: `boticaria`, nome: `Remédio de esporos`, txt: `Derrube 6 cogumelos vivos e traga os esporos. Há muitos na Clareira, ao norte da mata.`, premio: `2 pontos de habilidade`, da: `pontos:2`, alvo: (s) => ((s.s.esporos ?? 0) >= 6 ? `vale:1,2` : `vale:1,1`),
    n: (s) => Math.min(6, s.s.esporos ?? 0), de: 6,
    pede: [`Metade da vila tosse e a outra metade finge que não.`, `Preciso de esporos frescos: seis cogumelos, daqueles que andam. A Clareira, ao norte, está cheia deles.`], espera: `Seis cogumelos. Dos que andam, não dos que enfeitam.`, fim: [`Perfeitos, e só um pouco venenosos.`, `Em troca, ensino o que sei sobre os pontos fracos das coisas vivas.`], volta: `Ninguém mais tosse. Agora reclamam do gosto.`,
  },
  {
    id: `mato`, npc: `jardineiro`, nome: `Mãos à obra`, txt: `Corte 40 moitas de mato em qualquer lugar do vale.`, premio: `+25 de energia máxima`, da: `energia:25`, alvo: () => `vale:1,1`,
    n: (s) => Math.min(40, s.s.cortes ?? 0), de: 40,
    pede: [`Este mato cresce mais rápido do que eu envelheço.`, `Corte 40 moitas, onde quiser. A seiva guarda energia, e eu sei tirar.`], espera: `Mais mato, menos conversa.`, fim: [`Que capricho! Beba esta seiva: seus poderes vão durar mais.`], volta: `Já está crescendo de novo. É a vida.`,
  },
  {
    id: `minerio`, npc: `ferreiro`, nome: `Ferro estelar`, txt: `Ache o minério que brilha na Pedreira, a leste da Terra Queimada.`, premio: `Equipamento épico ou melhor`, da: `drop:4`, alvo: (s) => (s.flag(`q:minerio`) ? `vale:3,1` : `vale:4,1`),
    n: (s) => +s.flag(`q:minerio`), de: 1,
    pede: [`Brann, ferreiro. Meu irmão ficou na praia, chorando pelo barco. Eu vim atrás de ferro.`, `Caiu uma estrela na Pedreira, aqui a leste. Traga um pedaço e eu forjo algo que preste.`], espera: `Fica do lado fechado da Pedreira. As pedras de lá racham com pólvora.`, fim: [`Olha esse brilho! Segure a bigorna.`, `Pronto. Melhor do que qualquer coisa que se vende na cidade.`], volta: `Se cair outra estrela, você sabe onde me achar.`,
  },
  {
    id: `marcos`, npc: `eco`, nome: `Luzes do vale`, txt: `Acenda os cinco marcos de pedra: Vila, Campo, Maré, Forja e Santuário.`, premio: `Equipamento lendário`, da: `drop:5`, alvo: (s) => MARCOS.find((t) => !s.flag(`marco:${t}`)) ?? `vale:1,0`,
    n: (s) => MARCOS.filter((t) => s.flag(`marco:${t}`)).length, de: 5,
    pede: [`Eu repito o que o vale esconde.`, `Cinco pedras se apagaram: Vila, Campo, Maré, Forja, Santuário. Acenda todas e devolvo o que guardei.`], espera: `Fogo abre o jardim a oeste daqui. Pólvora abre a pedra ao meu lado. O vento leva à ilha, depois da praia.`, fim: [`Cinco luzes. O vale se enxerga de novo.`], volta: `Eu repito: obrigado. Obrigado. Obrigado.`,
  },
  // --- mestres de classe: cada um só ensina a própria linhagem
  {
    id: `mestrelaminas`, npc: `mestrelaminas`, classe: `vanguard`, nome: `O último golpe`, txt: `Vença o Devorador das Dunas no Coliseu Soterrado, no deserto.`, premio: `Habilidade Corte da Aurora, no vale e na expedição`, da: `dom:aurora`, alvo: (s) => (s.flag(`premio:duna`) ? `vale:0,-2` : `vale:6,1`),
    n: (s) => +s.flag(`premio:duna`), de: 1,
    pede: [`Pés firmes, ombro baixo. Você é da linhagem da espada, dá para ver no andar.`, `Meu mestre morreu num coliseu que a areia engoliu. A coisa que o comeu ainda está lá. Vença-a e eu ensino o golpe que ele não teve tempo de dar.`], espera: `O coliseu fica no deserto, ao norte do Mar de Dunas. A coisa ataca por baixo: não pare.`, fim: [`Você voltou. Ele teria gostado de ver.`, `Repita comigo: a lâmina é o horizonte, e o golpe é o sol nascendo.`], volta: `A aurora não se apressa. O golpe também não.`,
  },
  {
    id: `mestrealmas`, npc: `mestrealmas`, classe: `reaper`, nome: `Trigo negro`, txt: `Cale o Ceifeiro do Trigo Negro, a sul do Bosque da Noite. Uma pedra fecha o caminho.`, premio: `Habilidade Colheita Final, no vale e na expedição`, da: `dom:safra`, alvo: (s) => (s.flag(`premio:ceifeiro`) ? `vale:2,5` : `vale:0,5`),
    n: (s) => +s.flag(`premio:ceifeiro`), de: 1,
    pede: [`Uma foice. Faz tempo que não vejo uma empunhada com respeito.`, `Há um campo a oeste daqui onde alguém colhe sem nunca plantar. É dos nossos, e perdeu a conta. Encerre o turno dele.`], espera: `A pedra que fecha o campo só cede à Manopla do Titã, da tumba do deserto. E corte o trigo: é dele que o Ceifeiro vive.`, fim: [`O campo parou de sussurrar.`, `Colher é a parte fácil. Difícil é saber quando a safra acabou. Assim, veja.`], volta: `Deixe uma espiga de pé. Sempre deixe uma.`,
  },
  {
    id: `mestrearcano`, npc: `mestrearcano`, classe: `arcanist`, nome: `Luz e som`, txt: `Resolva a Câmara do Sol, sob a Cidade Engolida, e o Anfiteatro Caído, nos picos.`, premio: `Habilidade Prisma, no vale e na expedição`, da: `dom:prisma`, alvo: (s) => (!s.flag(`abre:gruta:5`) ? `gruta:5` : !s.flag(`abre:vale:2,-2`) ? `vale:2,-2` : `vale:6,3`),
    n: (s) => +s.flag(`abre:gruta:5`) + s.flag(`abre:vale:2,-2`), de: 2,
    pede: [`Ah, um cajado! Sente. Não, aí não, aí é areia movediça.`, `Magia é luz que aprendeu a dobrar e som que aprendeu a voltar. Há uma câmara de luz debaixo destas pedras e um anfiteatro de som nos picos. Resolva os dois e eu mostro o que sai da soma.`], espera: `A câmara fica embaixo de uma pedra no meio desta praça; a Manopla do Titã a tira do lugar. O anfiteatro fica no alto dos picos nevados.`, fim: [`Dobrou a luz e devolveu o som. Muito bem.`, `Agora faça os dois ao mesmo tempo. Cuidado com os dedos.`], volta: `Teoricamente, dá para dobrar o tempo também. Teoricamente.`,
  },
  // --- pedidos da segunda metade
  {
    id: `picos`, npc: `alpinista`, nome: `Trilha segura`, txt: `Derrube 20 monstros nos Picos de Neve.`, premio: `Fragmento vital`, da: `frag`, alvo: () => `vale:0,-1`,
    n: (s) => Math.min(20, s.s.caca?.[4] ?? 0), de: 20,
    pede: [`Perdi duas cordas e um dedo do pé nesta montanha, e a culpa não foi do frio.`, `Limpe a trilha: vinte monstros, em qualquer pico. Tenho uma coisa que achei no gelo para quem conseguir.`], espera: `Vinte, só dos que moram na neve.`, fim: [`Silêncio! Escute. Só vento. Que maravilha.`], volta: `Um dia subo até o anfiteatro. Um dia.`,
  },
  {
    id: `vidro`, npc: `lenhador`, nome: `Madeira que não queima`, txt: `Abra o baú da Gruta de Vidro, embaixo da pedra do bosque. Pedra no gelo só para quando bate.`, premio: `Equipamento lendário`, da: `drop:5`, alvo: (s) => (s.flag(`abre:gruta:4`) ? `vale:2,-1` : `gruta:4`),
    n: (s) => +s.flag(`abre:gruta:4`), de: 1,
    pede: [`Estas árvores não caem, trincam. Lá embaixo tem uma gruta onde o gelo segura duas placas.`, `Empurre as pedras até elas e a gruta solta o que engoliu. Eu tentei. As minhas foram parar na parede.`], espera: `Pense de trás para a frente: em que parede a pedra precisa bater?`, fim: [`Você fez a gruta cuspir! Tome, forjei com o que sobrou do meu machado.`], volta: `Agora só falta aprender a serrar vidro.`,
  },
  {
    id: `caravana`, npc: `caravaneira`, nome: `Caravana em paz`, txt: `Derrube 25 monstros no deserto.`, premio: `Bolsa maior de bombas`, da: `bolsa`, alvo: () => `vale:5,1`,
    n: (s) => Math.min(25, s.s.caca?.[5] ?? 0), de: 25,
    pede: [`Três camelos, duas carroças e um primo. Foi o que o deserto me levou este mês.`, `Derrube 25 dessas coisas e eu divido a pólvora que sobrou.`], espera: `Não fique parado na areia escura. Ela puxa.`, fim: [`A caravana sai amanhã. Seu nome vai na primeira carroça.`], volta: `O primo voltou. Os camelos, não. Ficamos no prejuízo.`,
  },
  {
    id: `cartas`, npc: `aguadeira`, nome: `Duas cartas`, txt: `Entregue as cartas ao Lenhador do Vidro, nos picos, e ao Pescador, no Estreito ao sul da praia.`, premio: `+25 de energia máxima`, da: `energia:25`, alvo: (s) => (!s.flag(`q:carta:lenhador`) ? `vale:2,-1` : !s.flag(`q:carta:pescador`) ? `vale:3,4` : `vale:5,3`),
    n: (s) => +s.flag(`q:carta:lenhador`) + s.flag(`q:carta:pescador`), de: 2,
    pede: [`Aqui a água é boa, mas não anda. Notícia também não.`, `Leve estas duas cartas: uma ao meu irmão, que serra árvores de vidro nos picos, e outra ao meu pai, que pesca no Estreito.`], espera: `Um nos picos de neve, outro no Estreito, ao sul da praia. São teimosos, mas sabem ler.`, fim: [`Os dois responderam? E com a mesma desculpa? É a minha família mesmo.`, `Beba. Esta água guarda a força de quem anda muito.`], volta: `Papai escreveu de novo. Pediu sal.`,
  },
  {
    id: `lunar`, npc: `vigia`, nome: `Turno da lua`, txt: `Com a lua no céu, derrube 15 monstros no Bosque da Noite.`, premio: `3 pontos de habilidade`, da: `pontos:3`, alvo: (s) => (s.flag(`geral:lua`) ? `vale:0,4` : `vale:1,4`),
    n: (s) => Math.min(15, s.s.cacaLua ?? 0), de: 15,
    pede: [`Este sino chama a lua. Com ela no céu nascem pontes, e com ela sumida nascem outras.`, `Os bichos daqui só aparecem de verdade no luar. Toque o sino e derrube quinze; eu anoto.`], espera: `Só conto os que caírem com a lua no céu. Toque o sino.`, fim: [`Quinze riscos no meu caderno. Pode descansar, eu fico com o próximo turno.`], volta: `Noite tranquila. Desconfio.`,
  },
  {
    id: `geladeira`, npc: `pescador`, nome: `Peixe fresco`, txt: `Congele 30 quadrados de água com o Cajado de Geada.`, premio: `Frasco de cura`, da: `frasco`, alvo: (s) => (s.flag(`tem:gelo`) ? `vale:3,4` : `gelo:0,1`),
    n: (s) => Math.min(30, s.s.congelou ?? 0), de: 30,
    pede: [`Pesco de manhã e perco tudo à tarde. O calor não perdoa.`, `Dizem que há um cajado no Templo do Inverno que faz a água parar quieta. Congele trinta palmos dela e me traga um pouco de gelo.`], espera: `Trinta palmos de água dura. Depois eu cuido do peixe.`, fim: [`Olha como brilha! O peixe também agradece, à maneira dele.`], volta: `Agora o problema é descongelar.`,
  },
];
// Quem recebe carta, e o que diz ao receber.
export const CARTAS = {
  lenhador: `Da minha irmã? Diz que o oásis está cheio e que eu devia descer. Devia. Diga que desço quando a última árvore cair.`,
  pescador: `Letra da minha menina. Quer que eu vá morar na areia. Diga que vou, assim que o mar secar.`,
};
export const MARCOS = [`vale:1,3`, `vale:2,2`, `vale:4,2`, `vale:4,0`, `vale:2,0`];
// Falas de quem não tem pedido.
export const PROSA = {
  mercador: `Tudo tem preço, amigo. O meu é justo.`,
  coveiro: [`Cuidado onde pisa. Aqui embaixo todo mundo tem sono leve.`, `Aquela lápide sozinha, a sudoeste? Nunca tive coragem de empurrar.`],
  pim: [`Psiu! Eles só piscam quando ninguém fala!`, `A mamãe mandou você? Ai, ai. Já vou, já vou!`],
  pimcasa: `Quando eu crescer vou ter uma espada maior que a sua.`,
};
// Poderes do vale: gastam energia. Os três encaixes (Q, R e X) são escolhidos na tela Poderes. Efeito em `habilidade()`.
export const PODERES_VALE = [
  { id: `centelha`, dom: `centelha`, nome: `Centelha`, txt: `Um raio que atravessa todos à frente. Aciona alavancas de longe.`, ico: [`poder`, 3], custo: 16, onde: `Fale com o Eremita, na Nascente.` },
  { id: `bumerangue`, dom: `bumerangue`, nome: `Bumerangue Lunar`, txt: `Vai e volta por cima das paredes, corta mato e traz o que estiver no chão.`, ico: [`poder`, 12], custo: 22, onde: `Num baú antigo do Templo da Raiz.` },
  { id: `raizes`, dom: `raizes`, nome: `Raízes Vivas`, txt: `Raízes brotam sob até cinco inimigos, ferem e prendem.`, ico: [`poder`, 13], custo: 30, onde: `Com Micélia, no Templo da Raiz.` },
  { id: `onda`, dom: `onda`, nome: `Onda da Maré`, txt: `Um anel de água empurra os inimigos e apaga os tiros deles.`, ico: [`bossrelic`, 9], custo: 34, onde: `Com o Rei da Maré.` },
  { id: `meteoro`, dom: `meteoro`, nome: `Coração da Forja`, txt: `Três rochas em chamas caem nos inimigos. Queimam espinhos e acendem tochas.`, ico: [`poder`, 4], custo: 46, onde: `Com o Senhor da Forja.` },
  { id: `geada`, dom: `geada`, nome: `Sopro do Inverno`, txt: `Um leque de lascas de gelo atravessa, fere e deixa todos lentos. Congela a água à frente.`, ico: [`extra`, 3], custo: 32, onde: `Com Hiema, no Templo do Inverno.` },
  { id: `redemoinho`, dom: `redemoinho`, nome: `Redemoinho de Areia`, txt: `Um tornado caça os inimigos por 5 s, puxa os menores e tritura.`, ico: [`extra`, 4], custo: 42, onde: `Com Ossur, na Tumba das Areias.` },
  { id: `eclipse`, dom: `eclipse`, nome: `Eclipse`, txt: `A sombra engole os tiros inimigos, fere todos na tela e devolve 8% da sua vida.`, ico: [`extra`, 5], custo: 55, onde: `Com Strix, no Templo da Lua.` },
  { id: `aurora`, dom: `aurora`, classe: `vanguard`, nome: `Corte da Aurora`, txt: `Três lâminas de luz varrem tudo à frente. Também entra na árvore da Vanguarda.`, ico: [`extra`, 0], custo: 38, onde: `Mestre das Lâminas, no Pico do Vento.` },
  { id: `safra`, dom: `safra`, classe: `reaper`, nome: `Colheita Final`, txt: `Foices brotam sob cada inimigo por perto; cada golpe devolve vida. Também entra na árvore do Ceifador.`, ico: [`extra`, 1], custo: 38, onde: `Mestre das Almas, na Colina dos Sussurros.` },
  { id: `prisma`, dom: `prisma`, classe: `arcanist`, nome: `Prisma`, txt: `Um raio de luz salta entre até oito inimigos e fica mais forte a cada salto. Também entra na árvore do Arcanista.`, ico: [`extra`, 2], custo: 38, onde: `Mestre Arcano, na Cidade Engolida.` },
];
export const DOMS = {
  ...Object.fromEntries(PODERES_VALE.map((h) => [h.id, { nome: h.nome, txt: `${h.txt} Gasta ${h.custo} de energia.`, ico: h.ico, ativa: 1 }])),
  fada: { nome: `Fada Guardiã`, txt: `Atira luz, cura aos poucos e salva você da morte uma vez por descanso.`, ico: [`poder`, 14] },
  trevo: { nome: `Trevo de Quatro Folhas`, txt: `Mato e vasos escondem muito mais coisas.`, ico: [`bossrelic`, 5] },
  coracao: { nome: `Coração do Bosque`, txt: `+10% de vida máxima, e a vida volta aos poucos.`, ico: [`glyph`, 6] },
};
// Passo atual da missão principal: no primeiro ato que não acabou, o primeiro em aberto depois da última âncora cumprida.
export function passoAtual(s) {
  let ini = {},
    fim = {};
  HISTORIA.forEach((p, i) => {
    let a = p.ato ?? 1;
    (p.ancora && p.ok(s) && (ini[a] = i + 1), p.ancora && (fim[a] = i + 1));
  });
  let i = HISTORIA.findIndex((p, i) => (ini[p.ato ?? 1] ?? 0) < fim[p.ato ?? 1] && i >= (ini[p.ato ?? 1] ?? 0) && !p.ok(s));
  return i < 0 ? null : { ...HISTORIA[i], i };
}
// Caminho mais curto entre telas: lista de { de, para, lado } ou { de, para, obj } (escada e porta de templo).
// `passa(saida)` diz se a passagem dá para abrir agora; se não houver caminho assim, vale qualquer um.
export function caminho(telas, de, para, passa) {
  for (let livre of [passa, () => !0]) {
    let veio = { [de]: null },
      fila = [de];
    while (fila.length) {
      let id = fila.shift(),
        t = telas[id];
      if (id === para) {
        let l = [];
        for (let k = id; veio[k]; k = veio[k].de) l.unshift(veio[k]);
        return l;
      }
      let vai = (q, extra) => telas[q] && !(q in veio) && ((veio[q] = { de: id, para: q, ...extra }), fila.push(q));
      for (let [lado, s] of Object.entries(t.saidas)) s.para === `sobe` ? vai(entradaDe(telas, t.mapa === `gruta` ? id : t.mapa), { lado }) : livre(s) && vai(s.para, { lado });
      for (let [k, o] of Object.entries(t.itens)) (o.templo || o.desce) && vai(o.templo ?? o.desce, { obj: k });
    }
  }
  return null;
}
// Tela da superfície que leva ao templo ou à gruta.
export function entradaDe(telas, lugar) {
  return Object.values(telas).find((t) => Object.values(t.itens).some((o) => (o.templo ?? o.desce ?? ``).startsWith(`${lugar}`.includes(`:`) ? lugar : `${lugar}:`)))?.id;
}
