// História do Vale das Runas: moradores, missão principal, pedidos e poderes. Só dados; as regras estão em vale.js.
// Nas funções, `s` é a simulação (`ValeSim`): `s.flag(k)`, `s.s` (progresso salvo) e `s.s.dom` (poderes achados).
export const RUNAS = [`Runa da Raiz`, `Runa da Maré`, `Runa da Brasa`];
// `quando` diz se o morador está na tela; sem ele, está sempre.
export const NPCS = {
  eremita: { nome: `Eremita`, sprite: `kobold` },
  mercador: { nome: `Mercador Kobold`, sprite: `kobold`, cor: 0xffe0a0 },
  cavaleiro: { nome: `Dama do Escudo`, sprite: `knight` },
  viking: { nome: `Viking Náufrago`, sprite: `viking` },
  eco: { nome: `Voz do Mirante`, sprite: `pedraviva` },
  kira: { nome: `Dona Kira`, sprite: `kobold`, cor: 0xffb8c8 },
  pim: { nome: `Pim, o filhote`, sprite: `kobold`, cor: 0xb8e0ff, esc: 0.7, quando: (s) => !s.flag(`q:pim`) },
  pimcasa: { nome: `Pim, o filhote`, sprite: `kobold`, cor: 0xb8e0ff, esc: 0.7, quando: (s) => s.flag(`q:pim`) },
  boticaria: { nome: `Boticária da Mata`, sprite: `tecela` },
  jardineiro: { nome: `Jardineiro`, sprite: `kobold`, cor: 0xa8e08a },
  ferreiro: { nome: `Ferreiro Brann`, sprite: `viking`, cor: 0xffb890 },
  coveiro: { nome: `Coveiro`, sprite: `kobold`, cor: 0xa8a8b8 },
};
// Missão principal, em ordem. `ok` = passo cumprido; `ancora` = cumpre também todos os anteriores.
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
  { txt: `Devolva o rosto ao Guardião Oco`, alvo: `sant:0,0`, ok: tem(`fim`), ancora: 1 },
];
// O que cada um diz nos encontros da missão principal, pela marca que a conversa deixa.
export const CONTA = {
  eremita: [
    { marca: `eremita`, falas: [`Enfim alguém com braço. O Guardião do Santuário perdeu o rosto e esqueceu de que lado está.`, `Três runas abrem a escadaria dele: a da Raiz, a da Maré e a da Brasa. Cada uma dorme num templo.`, `Fique com esta Centelha. Ela gasta a energia azul, que volta sozinha e mais depressa quando você luta.`, `Procure a Dama do Escudo na vila, a oeste. Ela viu a porta do primeiro templo.`] },
    { marca: `conta:0`, se: `runa:0`, falas: [`A Runa da Raiz! Sinto o chão mais leve.`, `A segunda está debaixo d'água, a leste do brejo. Pedras fecham a passagem: use as bombas do Capataz.`, `Lá dentro a água sobe e desce por uma alavanca. O que está fechado agora pode abrir depois.`] },
    { marca: `conta:2`, se: `runa:2`, falas: [`Três runas. Nunca pensei que veria isso de novo.`, `Vou contar o que escondi: o Guardião era meu irmão. Eu fugi. Ele ficou.`, `A escadaria fica ao norte do Planalto Partido; as botas passam o abismo. Não o destrua por ódio. Só deixe que ele descanse.`] },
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
];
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
];
export const DOMS = {
  ...Object.fromEntries(PODERES_VALE.map((h) => [h.id, { nome: h.nome, txt: `${h.txt} Gasta ${h.custo} de energia.`, ico: h.ico, ativa: 1 }])),
  fada: { nome: `Fada Guardiã`, txt: `Atira luz, cura aos poucos e salva você da morte uma vez por descanso.`, ico: [`poder`, 14] },
  trevo: { nome: `Trevo de Quatro Folhas`, txt: `Mato e vasos escondem muito mais coisas.`, ico: [`bossrelic`, 5] },
  coracao: { nome: `Coração do Bosque`, txt: `+10% de vida máxima, e a vida volta aos poucos.`, ico: [`glyph`, 6] },
};
// Passo atual da missão principal: o primeiro em aberto depois da última âncora cumprida.
export function passoAtual(s) {
  let ini = 0;
  HISTORIA.forEach((p, i) => p.ancora && p.ok(s) && (ini = i + 1));
  let i = HISTORIA.findIndex((p, i) => i >= ini && !p.ok(s));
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
  return Object.values(telas).find((t) => Object.values(t.itens).some((o) => (o.templo ?? o.desce ?? ``).startsWith(lugar)))?.id;
}
