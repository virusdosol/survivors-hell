# Mapa do código — Survivors Hell

Resumo de `src/game/game.js` (~10,7 mil linhas, nomes curtos) e das duas aventuras para ninguém precisar ler tudo.
Procure pelo **nome do símbolo**; a tabela do fim traz as linhas atuais e é refeita com `python tools/mapa.py`.

## 1. Arquivos

| Caminho | O que é |
|---|---|
| `src/game/game.js` | Cidade, labirinto, expedição, portões, menus e sessão. Edite aqui. |
| `src/game/aventura.js` | Base das aventuras: `AvSim` (simulação, progresso, baús, falas, chefes), `AvHud` e `AvCena`, que estendem `dm`, `RunHud` e `dh` |
| `src/game/perfil.js` | Save: `perfilNovo()`, `lePerfil()` e `arrumaPerfil()`, que conserta campo a campo. Campo novo no save começa aqui |
| `src/game/som.js` | Efeitos sonoros gerados na hora (`SONS`, `toca(nome)`); `criaOuvido()` compara a simulação entre quadros e toca o que mudou; `criaPassos()` toca passo, trote ou galope pela distância andada e pelo chão. O volume fica em `survivors:som` |
| `src/game/classes.js` | **Árvore de classes**, só dados e contas: quem vem de quem (`MAE`), nível de cada grau (`NIVEL_GRAU`), passivas (`PASSIVAS`), a árvore de cada classe com requisitos e herança (`ARVORE`), o mestre do Vale de cada linhagem (`mestreDe`), pontos (`pontosTotais`, `travaHab`), sugestão (`distribui`) e quem pode subir ou renascer (`opcoes`, `podeRenascer`) |
| `src/game/conta.js` | O que os dez jogos salvos dividem: banco da conta e histórias que abrem classes. Lê e grava a cada uso |
| `src/game/limiar.js` | **Missão da 3ª classe** (o Limiar): textos por classe (`PROVAS`), brasas, piras e a ordem delas (`ordemPiras`, `versos`), etapas (`etapaDa`, `passosDaProva`), falas do Calado e as duas lutas próprias (`RITOS`: Vigília e Sombra; `iniciaRito`, `tickRito`, `drawRito`) |
| `src/game/habilidades.js` | **Habilidades ativas** da expedição: textos e efeitos (`HABS_NOVAS`), o que dura (`tickHabs`), o que segura golpe (`seguraGolpe`) |
| `src/game/ascensao.js` | **Terceira luta do labirinto**: uma mecânica por chefe (`MEC`), vida e dano (`ASC_HP`, `ASC_DANO`), o que entra no dano e na morte (`defesaAsc`, `seguraQueda`) e o desenho (`drawAsc`) |
| `src/game/vale.js`, `vale-mapa.js`, `vale-terras.js` | **Vale das Runas** (visto de cima, estilo Zelda antigo): regras e cena; 116 telas em texto (`TELAS`): a primeira metade em `vale-mapa.js`, 18×11; a segunda em `vale-terras.js`, de vários tamanhos. `contorno()` come cantos e beiradas para nenhuma tela parecer uma caixa. As letras do mapa estão no topo dos dois arquivos |
| `src/game/vale-historia.js` | Moradores (`NPCS`, 21), missão principal (`HISTORIA`, `CONTA`), pedidos (`MISSOES`), poderes (`PODERES_VALE`, `DOMS`) e o caminho entre telas (`caminho`) |
| `src/game/castelo.js`, `castelo-mapa.js` | **Castelo Carmesim** (de lado, estilo Castlevania antigo): regras, 14 chefes (`CHEFES`) e cena; 55 salas (`SALAS`) e a física (`FIS`, `passoHeroi`, `empurra`), com água (`grade.agua`, `molhado`, `tona`) |
| `src/game/castelo-poderes.js` | O poder próprio de cada monstro do Castelo (`BICHOS_CASTELO`: `avisa`, `faz`, `segue`, `sempre`) e os golpes dos chefes novos (`MOV_NOVOS`) |
| `assets/aventura/gotico/moveis.png` | **Gerado** por `tools/recortar_moveis_goticos.py`: móveis recortados dos fundos góticos; a ordem é a de `MOVEL` no `castelo.js` |
| `src/game/castelo-bichos.js`, `assets/aventura/gotico/` | **Gerado** por `tools/gerar_gotico.py --legacy <pacote> --town <pacote>` (CC0, Ansimuz): inimigos, chefes e moradores do Castelo (`BICHOS`, `GENTE`), ladrilhos por ala e camadas de fundo |
| `src/game/vila-arte.js` | **Gerado** por `tools/gerar_vila.py --de <pacote>`: casas, cabana, poço e fumaça do Vale (`av-vila`), embutidos no código. A licença do Voxmill proíbe redistribuir as artes soltas: não ponha o pacote nem PNGs dele no repositório |
| `src/game/icones-acao.js` | Ícones dos botões de ação (`ICO_ACAO`, SVG do game-icons.net, CC BY 3.0); `acaoEl(nome)` monta o elemento |
| `src/styles/style.css` | Todo o visual em HTML: menus, HUD da cidade e da expedição, tela de entrada e celular (bloco `.toque`). Estilo medieval enxuto: fundo de tinta, um traço fino de ferro (`--ferro`, `--traco`) e quatro cantos de ouro (`--cantos`), sem barra de rolagem. Fontes em `assets/fonts/`: Cinzel (texto) e Pirata One (títulos), embutidas pelo `build.py` |
| `assets/ui/*.png` | O HUD e os menus são desenhados em CSS; daqui o jogo só usa `caveira.png`, `logo.png` (tela de entrada, arte do dono) e `icon-512.png`. As outras peças saem de `tools/gerar_hud.py` e hoje não entram no jogo |
| `dev.html` | Abre o jogo lendo as pastas (precisa de servidor local) |
| `jogar.html` | **Gerado** por `tools/build.py` com tudo embutido. Não edite à mão. |
| `index.html`, `app.webmanifest`, `sw.js`, `assets/app/`, `.nojekyll` | Jogo instalável (PWA) no GitHub Pages: a raiz leva ao `jogar.html`; nome, ícones e tela cheia; cópia para jogar sem internet. O `build.py` troca a `VERSAO` do `sw.js` sozinho. Nada disso roda com o arquivo aberto do disco |
| `assets/` | Sprites (`hero`, `monsters`, `sprites` = ícones, `city`, `exp`, `hud`, `ui`, `bosses`) |
| `assets/sprites/icones.png` | **Gerado** por `tools/gerar_icones.py`: 519 ícones de 32×32 (todos os itens e símbolos) |
| `assets/monsters/<monstro>-<animação>.png` | **Arte original** dos monstros, uma folha por animação, usada sem tratamento. Não gere nem redesenhe: o dono pediu os originais |
| `assets/city/portais.png`, `portal.png`, `poste.png`, `chao.png`, `assets/sprites/tiros.png`, `assets/exp/santa.png` (santa preta da expedição) | **Gerado** por `tools/gerar_cenario.py`. `chao()` desenha a praça octogonal, as quatro avenidas e os quatro pátios. `ground-tiles.png` é só fonte do chão |
| `assets/exp/arenas.png`, `adornos.png` | **Gerado** por `tools/gerar_arenas.py`: ladrilhos e enfeites de cada tema; os quadros 33 a 36 de `adornos.png` são só da cidade. `exp-ground.png` é só fonte |
| `assets/aventura/*.png` | **Gerado** por `tools/recortar_aventuras.py`: peças inteiras do LPC e do Dungeon Crawl, em células de 64×64 (o gerador para se alguma não couber, para nada sair cortado). O dono pediu para não criar sprites |
| `assets/hero/<classe>-<m\|f>.png`, `moradores.png` | **Gerado** por `tools/gerar_herois.py --de <clone do Wesnoth>`: um herói por classe e gênero (22 classes, com o Noviço), com as unidades do Battle for Wesnoth, que têm a cabeça do tamanho da dos NPCs; quanto maior o grau, mais forte a unidade. Duas linhas de quadros 96×80 olhando para a direita (o jogo espelha), de frente e de costas (`costas()`): 0-1 parado, 2-9 andando, 10+ golpe. O Wesnoth não tem caminhada para eles: `anda()` balança as pernas a partir do quadril (medidas em `PERNAS`), e o Cavaleiro Real usa as patas do galope do cavaleiro comum (`galope()`). Montado, ele usa quadros de 160×112 (`HERO.montado`). Também escreve `HERO_GOLPE`; fontes em `assets/fontes/wesnoth/` |
| `tools/cenario_lpc.py`, `assets/fontes/lpc-cenario/` | Ladrilhos, árvores e móveis do LPC que os geradores de cenário usam: `ladrilho`, `franja`, `objeto` |
| `assets/city/moveis.png` | **Gerado** por `tools/gerar_cenario.py` (lista `MOVEIS`): pilares, vaso, baús, caixote, barris, bigorna e caldeirão dos pátios |
| `assets/fontes/` | Artes originais (CC0) que os geradores leem. O jogo não carrega nada daqui |
| `assets/fontes/skill-icons/` | Símbolos das habilidades do Castelo e de alguns Q (família `habil`; lista `HABIL` do `gerar_icones.py`), do pacote CC0 enviado pelo dono |
| `tools/icones_dcss.py` | Diz qual desenho do Dungeon Crawl vira qual item e recusa os de licença incerta |
| `CREDITOS.md` | Origem e licença de cada arte. O Wesnoth (GPL) e o LPC exigem crédito, e o jogador o vê em: `CREDITOS` e `linhaCreditos()`, na tela de entrada |
| `assets/bosses/chefe-1..10.png` | **Gerado** por `tools/gerar_chefes.py`: 26 quadros de 174×174 por chefe (220×220 no 10) |
| `assets/sprites/poderes.png`, `efeitos.png`, `bonus.png`, `saque.png`, `almas.png` | **Gerado** por `tools/gerar_poderes.py`: poderes, golpes dos aliados, explosão, fogo e gelo, frascos de bônus, baús (linha = raridade) e almas (linha = nível, coluna = tipo; vêm das runas de `assets/fontes/runas/`). Cor chapada, sem pontilhado |
| `assets/maze/*`, `assets/city/tecela.png`, `assets/bosses/totem.png` | **Gerado** por `tools/gerar_labirinto.py`: ladrilhos, portões dos chefes, porta da clareira (`porta.png`), braseiro, enfeites de beco (`becos.png`), Tecelã e totem |
| `tools/pixel.py`, `tools/padronizar_sprites.py` | Biblioteca de pixel art e funções de contorno, tamanho e cor usadas pelos geradores (precisam de Pillow) |
| `tools/balanceamento.js` | `node tools/balanceamento.js`: robô joga hordas e portais com as 3 classes antigas (`CLASSES=archer,fencer` escolhe outras) e mostra onde cada uma chega (`+` = parou por tempo, ainda vivo). `SO_HORDA=1`, `SO_PORTAL=1`, `N=9`, `SEG=22`, `MAXH=1100`, `MAXT=90000` e `SEM_BORDA=1` ajustam a medição; a classe sobe de grau com o nível (`RAMO=1` segue o segundo caminho), `INICIO=300` começa nessa horda e `CHEFE=1` veste o conjunto do chefe anterior; `SO_ASC=1,5,10` mede a terceira luta desses portões, com as peças que o jogador teria; `SO_RITO=1` mede a Vigília e a Sombra |
| `tools/balanceamento_aventuras.js` | Robô contra os chefes do Vale e do Castelo, em 5 níveis de personagem (uns 30 s; `ALMAS=3` equipa cinco almas desse nível; `MISSAO=1 SO=cervo` ou `SO=viuva` mede os chefes da missão com quem chega a ela) |
| `tools/testar_aventuras.mjs` | Prova que as duas histórias têm fim: abre cada baú e porta na ordem possível e, no Castelo, simula os pulos e a natação de verdade. Rode ao mexer em mapa ou física (`V=1` mostra as etapas; `SO=vale` ou `SO=castelo` faz só um) |
| `tools/testar_caos.js` | Joga ao acaso em cada tela do Vale e sala do Castelo e acusa erro, número inválido ou herói fora do mapa (`vale` ou `castelo`; `SEG=20` por tela) |
| `tools/testar_entradas_vale.js` | No navegador: entra em cada tela do Vale por cada passagem (abertas, trancadas e sem chefe) e confere que o herói nasce solto e anda. Rode ao mexer em `entra()`, `poeSolto()` ou nas telas. São muitas telas: `PARTE=1/4` a `4/4` rodam em paralelo |
| `tools/testar_habilidades.js` | Prova, sem navegador, que cada mundo só usa as próprias habilidades, que todas funcionam (inclusive as ativas das 22 classes, nos três encaixes), que a árvore fecha as contas, que as almas lutam nos três mundos, que a parte da missão no Vale e no Castelo abre, fecha e dá a brasa, que a missão do Vale guia até o fim, que os pedidos se cumprem e que o save antigo é convertido. Rode ao mexer em habilidade, morador ou missão |
| `tools/testar_sessao.js`, `tools/testar_resistencia.js` | Sem navegador: saves danificados, a missão da 3ª classe inteira nas oito classes, o apagamento dos saves antigos, milhares de ações ao acaso na sessão e partidas longas por classe |
| `tools/testar_telas.js`, `tools/testar_som.js` | No navegador: cada tela em 6 tamanhos (fora da tela, cortado, coberto, letra miúda, contraste; `TELA=celular,pc`, `FOTOS=/pasta`) e os sons |
| `docs/AUDITORIA.md` | Problemas encontrados, correções, medições e pendências do ciclo de consolidação |
| `tools/build.py` | Gera `jogar.html` (precisa de Pillow; compacta com o esbuild via `npx`). Junta os módulos de `import { … } from "./x.js"` num só. Cada imagem entra uma vez, em WebP sem perda (só o logotipo e o ícone têm perda); as já convertidas ficam em cache. Só embute imagens cujo caminho apareça **literal** em `src/game/*.js` ou no `style.css` (nada de montar o caminho com template) |
| `tools/smoke_test.py` | Teste de fumaça em navegador (Playwright), com as duas aventuras do começo ao chefe final. `CHROMIUM=/caminho` usa outro navegador |
| `tools/testar_cidade.py` | Anda da praça até cada portal e cada morador (`ROTAS`; aceita nomes para testar só alguns) e testa o botão Atualizar. Rode ao mexer no mapa da cidade ou no `sw.js` |
| `tools/testar_saves.py` | Testa no navegador os dez jogos salvos, a cópia em arquivo, as configurações e se algum botão sai da tela do celular. Rode ao mexer no save, no menu de configurações ou nos botões |
| `tools/inventario.py` / `tools/mapa.py` | Refazem `docs/INVENTARIO.md` / a tabela de linhas deste arquivo |

## 2. Rodar e testar

```bash
python -m http.server 8000
```

Abra `http://localhost:8000/dev.html?debug=1`. Com `?debug=1`, o console tem `window.__survivors` = `{session, store, bus, game}`. `?celular=1` liga a interface de toque no computador. Atalhos úteis:

```js
const s = window.__survivors.session;
s.startExpedition(7);                    // entra na horda 7
s.startBoss(1);                          // luta do portal 1 (precisa estar liberado)
s.startAventura('vale');                  // ou 'castelo'; a cena é getScene('vale').sim
s.store.update(p => ({ ...p, bestWave: 50 })); s.syncPortals();   // libera os 10 portais
s.inventory.addToBank('relic-1', 1);     // coloca item no banco
window.__game.scene.getScene('expedition').sim   // simulação da horda
```

O save fica no `localStorage`: slot 1 em `cidade-2-5d:profile`, slots 2 a 10 em `cidade-2-5d:profile:<n>`; `survivors:slot` diz qual está em uso.

## 3. Como as partes se ligam

```
BootScene (uf) → CityScene (np, lugar `cidade`) ──portal──→ expedition (dh) → eh (diretor) → dm (simulação)
                     │       └──avenida norte──→ CityScene (np, lugar `labirinto`) ──portão──→ expedition com `boss` (arena fechada)
                     │       ├──avenida oeste──→ ValeCena (progresso em `profile.aventuras.vale`)
                     │       └──avenida leste──→ CasteloCena (progresso em `profile.aventuras.castelo`)
                     └─ menus HTML: da ← od (interação) ← sf (sessão)
sf (sessão) = dona de tudo: is (XP) · nc (classe/skills) · al (itens) · ul (ouro) · cu (portais) · save
```

- **`sf` é o centro.** Cena ou menu nunca salva direto: chama a sessão, que atualiza o perfil e avisa pelo bus.
- **`dm` é a simulação pura** (sem Phaser): dá para rodar milhares de passos com `step(dt, input)` para testar balanceamento. `dh` só desenha.
- **Cidade e labirinto são a mesma cena** (`np`); `sf.lugar` diz qual. Mapa do labirinto em `LAB_MAPA` (`#` parede, `.` chão, `,` salão, `1`–`9` e `X` portões, `S` saída, `b` braseiro, `o` enfeite de beco sem saída, `C` o Calado, `p` piras da missão). A cidade liga os mundos: praça no centro e uma avenida para cada um — Vale (oeste), labirinto (norte, `CITY_MAP.porta`), Castelo (leste) e expedição (sul) —, com um pátio por morador nas diagonais. São 17×11 salas, 25 becos e 9 voltas.
- **Parede só barra:** `anda(o, dx, dy, livre)` anda um eixo por vez e desliza; `livrePerto` só age se alguém nascer dentro de uma parede. Nada empurra o herói.
- **Aventuras:** `startAventura(id)` abre a cena; ouro, XP, itens e nível de classe vão para o mesmo perfil da expedição. Nível, pontos, habilidades, chaves e baús da aventura ficam em `sim.s` (`flags`, `visto`, `ponto`, `pontos`, `hab`, `atr`, `dom`, `eq`), salvos por `guarda()`. O objeto `G`, no fim do `game.js`, é tudo o que os módulos enxergam do jogo. O que se acha lá (`descobertas`) entra nos sorteios da expedição.
- **Classes** (`classes.js`): todos nascem Noviço (`BASE`, grau 0), que usa a arma de qualquer linhagem; 1ª classe no nível 25, 2ª no 50, 3ª no 75, depois de renascer e terminar a missão do Limiar (`NIVEL_GRAU`, `opcoes`). O personagem tem um nível só. Pontos aprendidos ficam em `profile.habil`, e os três encaixes (Q, X, C) em `profile.encaixes`; `habsEquipadas()` valida e completa. A tela é `da.arvore` (Treinador e Inventário) e só muda na cidade. Na simulação: `encaixes`, `niveis`, recargas `abilityCd` (Q), `segCd` (X) e `terCd` (C), e `hc` com o que está em andamento.
- **Mestra das Classes** (`da.showMestra`, morador `mestra` na praça): `evolui`, `renasce`, `comecaProva` e `trocaClasse`, todos em `nc`.
- **Missão da 3ª classe:** fica em `profile.prova` (`{classe, acordou, expedicao, vale, castelo, piras, sombra}`), e `etapaDa()` diz o passo. Começa na Mestra; `calado()` acorda o Calado (`C` no labirinto, mudo até ali); as três brasas vêm em qualquer ordem: a Vigília (`comecaRito('vigilia')`, no portal da expedição), o Bosque Virado (telas `virado:*`, chefe `cervo`) e a Ala Emparedada (salas `emparedada` a `viuva`). Cada brasa dá um verso; `pira(i)` só aceita a ordem dos versos; depois vem `comecaRito('sombra')`. As aventuras recebem `limiar: {aberto, verso}` e avisam com `av-selo` (`daBrasa`). Item de tela ou sala com `limiar: 1` só abre durante a missão ou depois do chefe.
- **Sem troca de classe:** só se sobe, de mãe para filha (`opcoes`). O Arqueiro e o Esgrimista começam trancados (`CHAVE_CLASSE`): terminar o Vale abre o primeiro e o Castelo, o segundo, para todos os jogos salvos; as outras nascem abertas (`classeAberta`, `juntaHistorias`).
- **Conta** (`conta.js`, chave `survivors:conta`): banco da conta (`CONTA_ESPACOS`) e classes abertas, divididos pelos dez slots. `contaGuarda` e `contaRetira` gravam a conta e o jogo na mesma hora e voltam atrás se uma falhar; nunca guarde a conta na memória, por causa de duas abas. Almas e moedas não entram. Contra itens duplicados: cada personagem tem `uid` e conta o que guardou (`contaN`, `usos`); `copiaSuspeita` reconhece cópia repetida ou velha, que recebe `semConta` e só retira (também ao abrir o jogo, em `semDobro`). Arquivo de outro aparelho só guarda na conta se `deCasa` aceitar: aparelho novo, e todos os arquivos do mesmo `carimbo`. Quem guarda na conta tem a `#copia` refeita na hora.
- **Selo:** save, conta e arquivo são gravados por `textoSelado` e lidos por `leSave`/`seloCerto`; texto sem o selo não abre. Para pôr um save à mão num teste, use `textoSelado`. É barreira contra edição à mão, não contra quem lê este código.
- **Ferramentas de teste:** `__survivors` e `__game` só existem em `localhost` ou no arquivo aberto do disco (`LOCAL`).
- **Chão da expedição:** pegar ou largar um item refaz o retrato na mesma gravação (`guardaChao`), para o item não existir em dois lugares.
- **Renascer:** `nc.renasce()`, uma vez por personagem, na 2ª classe e no nível 75 (`podeRenascer`): volta ao Noviço no nível 1 e guarda atributos, itens, almas, histórias e portões. `profile.linha` lembra a 2ª classe, e só o caminho até ela pode ser refeito. A tela é a quarta aba da Mestra (`fichaRenascer`).
- **Portões do labirinto:** `portaoEstado` devolve `selado`, `primeira`, `segunda`, `fechado`, `terceira` ou `vencido`. Quando os dez estão completos (`ascendeu`), todos passam a `terceira`; a vitória grava `boss-n:ascensao` e o portão acaba. A luta recebe `boss.asc`, que liga `iniciaAsc`.
- **Recomeço geral:** `EPOCA` numera o recomeço. Ao abrir, se `survivors:epoca` for menor, todos os jogos salvos do aparelho e a conta são apagados (as preferências ficam) e `RECOMECOU` liga o aviso na entrada. `VERSAO_SAVE` em `perfil.js` recusa arquivo de antes, e `CONTA_V` em `conta.js`, a conta de antes. Suba os três juntos, e só com pedido do dono.
- **Fim de história:** o evento `av-historia` abre `celebra()`, a tela com a classe liberada (`premioHistoria`). `profile.festas` guarda as já vistas; se o jogo fechou antes, ela aparece ao voltar à cidade.
- **Almas nos três mundos:** `setSouls` vale em `dm` e nas aventuras, e `expedition:souls` as troca na hora. No Castelo, `tickSouls` as mantém dentro da sala.
- **Passos:** `criaPassos().anda(x, y, piso)`; o piso vem de `pisoDaCidade`, `pisoDaArena` (`PISO_TEMA`) e do método `piso()` das cenas do Vale e do Castelo.
- **Pilhas:** todo item junta até 99 (`stackMax`); a mochila tem `MOCHILA` (60) espaços e o banco do jogo não tem limite, também ao abrir um save antigo; almas iguais aparecem juntas (`pilhasDeAlma`).
- **Entrada em tela do Vale:** `entra()` monta a tela e fecha as passagens antes de pôr o herói; `poeSolto()` o leva ao chão livre mais próximo que tenha saída. Escolher o ponto antes o prendia na porta.
- **O que é de cada mundo:** melhorias e poderes (`tm`, `PODERES`) só agem na expedição. No Castelo cada classe tem três habilidades próprias (`HABS`, com recarga; a 2ª abre no nível 3 e a 3ª no 6) e os selos achados são passivas (`SELOS`). No Vale são onze poderes com energia, em três encaixes (`s.eq`); três deles vêm dos mestres e também entram na árvore da linhagem (`MESTRES`). Só equipamento, moedas, XP e almas passam de um mundo a outro. Achar um poder numa aventura o libera nos sorteios da expedição.
- **Habilidade de aventura:** Q, R e X chamam `pedeHab(i)`, que guarda o toque por 0,3 s; `usaHab` confere nível, recarga e energia e chama `habilidade(id, força, nível)`. Cada nível da aventura dá 1 ponto (`melhora`, `redistribui`).
- **Missão do Vale:** `passo` é o primeiro item aberto de `HISTORIA`; `guia()` põe a seta na tela e `marcasMapa()` marca o mapa. `sinal(o)` decide o `!` e o `?` dos moradores.
- **Prêmio de chefe** fica na sala até ser pego (`poePremio`, marca `premio:<chefe>`): sem isso, sair da sala travaria a história.
- **HUD em HTML:** `RunHud` (expedição e portal) e `HubHud` (cidade) ficam por cima do canvas, dentro de `#game-root`, a mesma camada dos menus (`.panel-backdrop` vem por cima); o Phaser só desenha o mundo. Trocar a relíquia refaz o `RunHud` (`trocouReliquia`).
- **Save à prova de falha:** cada slot tem uma cópia boa (`#copia`) e o texto que não abriu (`#resgate`). `marcaParaSalvar()` junta as mudanças de uma ação numa gravação só; sair da tela pausa e salva; outra aba no mesmo slot trava a antiga (`vigiaOutraAba`).
- **Teclas:** use `filaTeclas()` nas lutas e `tocou(tecla)` no resto. O `JustDown` do Phaser perde toque rápido com o jogo lento.
- **Celular:** `TOQUE` é decidido ao abrir (tela de toque, ou `?celular=1`) e põe `.toque` no `<html>`. `Controles` tem o direcional e os botões, dentro de `.tqs` (que cresce ou espelha conforme as configurações); o botão E vira placa com o texto de `perto`; a dica do item vira ficha com as ações (`openItemMenu`). `NITIDEZ` limita a resolução do canvas (`DESEMPENHO`, ligado na pausa, força a menor; `contadorMs` mostra FPS e ms; `TETOS`; `vigiaRitmo` baixa um degrau só se o aparelho não der conta) e `applyZoom` aproxima a câmera.
- **Jogos salvos:** `chaveSlot`, `leSlot` e `gravaSlot` leem e gravam; `vaiParaSlot` salva o atual, liga a `trava` do save (senão a saída regravaria o slot apagado) e recarrega a página. Telas: `abreJogos()` e `abreConfig()`, que também funcionam na tela de entrada e na pausa. Preferências do aparelho (`CANHOTO`, `TAM_BOTAO`, `SEM_TREMOR`) valem para todos os slots.
- **Tela cheia e instalação:** `telaCheia()` (só dentro de um toque; o iPhone não permite), `linhaInstalar()` (tela de entrada) e `pedeInstalacao()` (também na pausa). O registro do `sw.js` fica no `dev.html`, que é a base do `jogar.html`.
- **Atualização:** o `build.py` grava a versão no `sw.js` e no `jogar.html` (`VERSAO_JOGO`). A tela de entrada compara as duas (`versaoDoSite`), diz quando o jogo está em dia e, se não estiver, troca Jogar por Atualizar (`atualizaJogo`: baixa `jogar.html?v=…`, que o `sw.js` deixa passar, põe na cópia guardada e recarrega). Quem vem de versão sem o botão tem a página trocada pelo próprio `sw.js`, na ativação.
- **Expedição pausada:** `suspendExpedition` guarda a simulação na memória (`simPausada`) e o `retrato()` dela em `pendingRun`; `retomaExpedicao` usa a memória ou, depois de recarregar a página, `restaura(retrato)`. O retrato também é salvo a cada horda vencida.
- **Ouro e XP da expedição** vão para o perfil por diferença (`bancaParcial`, ids `runId#n`), então nada é pago duas vezes.
- Eventos do bus (`f`): `run:checkpoint`, `combat:enemy-killed`, `combat:wave-complete`, `expedition:drop|pickup|soul|souls`, `equipment:changed` (recalcula a run na hora), `boss:portal-unlocked`, `class:changed`, `equip`, `unequip`, `ui:notification`, `ui:levelup`, `ui:inventory-request`, `world:interact`.

## 4. Dicionário dos nomes curtos

**Dados**

| Nome | Conteúdo |
|---|---|
| `perfilNovo()`, `lePerfil()` | Perfil zerado e leitura do save, em `perfil.js` |
| `CITY_MAP`, `LAB_MAPA`, `P` | Mapa da cidade, mapa do labirinto e pontos da tecla E de cada lugar |
| `tr`, `nr` | IDs e definição das 22 classes (atributos base, passiva e a primeira habilidade). Há quatro tipos de arma (`CLASSES_ARMA`), e `armaDe` diz qual cada classe usa: a da raiz, ou as espadas da Vanguarda no caso do Esgrimista. O Cavaleiro Real (`royal`) é o único montado, com Empinar e galope (`tickGalope`) |
| `sd` | Arma de cada classe: dano, recarga, alcance, tipo (`arc`, `sweep`, `bolt`, `lash`). `fisica` = tiro que usa Força e Agilidade (arco); `spr` = desenho do tiro |
| `rr` | Lista de modificadores possíveis |
| `HABS`, `ativasDe()`, `habsEquipadas()` | Todas as ativas por id, as do caminho de uma classe e o que está em Q, X e C |
| `or`, `sr`, `shopGen()` | Taxa de venda, catálogo da loja e gerador dos itens por nível |
| `ii`, `ni`, `ri` | 10 chefes: nome, cores, rótulos dos golpes; recompensas; relíquias (tecla F) |
| `BOSS_MOVES`, `BOSS_KIT` | Golpes de chefe (aviso, brecha, dano) e a personalidade de cada chefe (peso dos golpes por fase, distância, velocidade). `bossMarcas` = vida em que cada fase começa |
| `ITEM_POW`, `ITEM_COST`, `ITEM_PRICE`, `ITEM_W` | Curva única de poder e de preço dos itens |
| `BOSS_W`, `BOSS_MODS`, `RELIC_MODS`, `DONS`, `CONJUNTO` | Itens de chefe: atributos, bônus em %, dom de cada arma e armadura (efeito em `donArma`, `donFerido`, `tickDons`) e bônus de 3 peças. As peças divinas (`asc-n-…`, raridade `divine`) usam o mesmo dom mais forte (`DOM_ASC`) e somam `CONJUNTO_ASC` |
| `MON_ANIMS`, `PIXEL`, `TIRO_ALT`, `GOLPE_ALT` | Folhas e animações de cada monstro (`monstro(corpo, lado, pe, voa, alt, larg, an)`); escala de chefe de portão e totem; altura dos tiros e golpes. `monEsc(tipo, grande)` = tamanho do monstro comum ou do chefe de horda, pela altura em `PORTE`. `FOLHA_NOME` dá o nome da textura: não o tire do caminho do arquivo, que no `jogar.html` vira base64 (era o quadrado com X verde) |
| `ARENA_MAPA`, `HORDA_TEMAS`, `ARENA_NOMES`, `ARENA_ENFEITES` | Mapa da arena por célula, ordem dos cenários nas hordas, nomes e lugares dos enfeites |
| `ICONE_FAMILIAS`, `GLYPH` | Onde cada família de ícone começa em `icones.png` |
| `ea` | **Catálogo de todos os itens** (`id → {name, slot, rarity, stats, stackMax…}`), montado de `ci`, `li`, `ui`, drops e loja |
| `ip`, `rp` | Monstros da horda (vida, velocidade, dano) e lista de tipos |
| `HORDE`, `ELITES`, `DROP` | Chefe de horda, monstros de elite e chance de cada queda |
| `SOUL_TIPOS`, `SERVO_GOLPES` | Ataque próprio de cada chefe aliado (9) e de cada monstro que a alma invoca (9): nome, recarga, alcance e texto. O efeito está em `golpeAlma()` e `golpeServo()` do `dm` |
| `SOUL_RARITY`, `SOUL_TIPOS`, `SOUL_ASPECTOS`, `FUSAO_CUSTO` | 6 níveis de alma, 9 tipos (um por monstro da horda, que também define o chefe), 9 aspectos (efeito cresce com `SOUL_FORCA`) e preço da fusão |
| `op`, `sp` | Constantes do jogador e da run |
| `eo`, `to`, `no`, `ao` | Curva de XP da run, curva de XP do perfil, pontos por nível, valor de cada atributo |
| `tm`, `RUN_UPS`, `PODERES`, `BONUS` | passivas (`add` soma em `RUN_UPS`), 24 poderes (6 achados nas aventuras; o nível 6 é a forma final) e 8 bônus de chão. Limite: 8 poderes e 9 passivas. Sem nada novo para oferecer, poderes no 6 e passivas com `semTeto` seguem subindo sem limite |

**Classes (código)**

| Nome | Papel | Métodos principais |
|---|---|---|
| `_` | Lê/grava o save | `load`, `save` |
| `is` | XP e níveis | `bankRunProgress`, `grantProfileXp`, `allocateAttribute`, `resetAttributes` |
| `nc` | Classe e habilidades | `evolui`, `renasce`, `comecaProva`, `troca`, `aprende`, `refazHabil`, `equipaHab`, `getActiveModifiers` |
| `al` | Mochila, banco, equipamento | `addItem`, `addToBank`, `moveToBank`, `moveFromBank`, `equip`, `unequip` |
| `ul` | Ouro e loja | `buy`, `sell`, `settleRun`, `depositGold` |
| `cu` | Portais e recompensas | `unlockMilestone`, `recordBossVictory` |
| `od` | Interação com NPC/portal | `interactFrom`, `openPanel` |
| `sf` | Sessão | `startExpedition`, `suspendExpedition`, `retomaExpedicao`, `encerraExpedicao`, `finishExpedition`, `vaiPara`, `fuseSouls`, `startBoss`, `finishBoss`, `settleRunResult`, `currentStats` |
| `da` | Menus HTML | `showInventory`, `showTrainer` → `arvore`, `showMestra`, `showBank`, `showShop`, `showTecela`, `showExpedicao` |
| `HubHud` | HUD da cidade e minimapa do labirinto | `pinta`, `update` |
| `RunHud` | HUD da expedição e do portal, em HTML | `update`, `faltas` (recarga, custo e trava de cada botão), `aviso`, `menuNivel`, `menuPausa`, `menuMorte` |
| `Controles` | Direcional e botões de toque | `x`, `y`, `botoes` |
| `dm` | Simulação da horda **e** do portal | `step`, `recalc`/`setBase` (atributos), `beginWave`, `beginPortalFight`, `updateBoss` → `bossPick` → `bossAct` → `bossActing` (IA), `addHazard`/`tickHazards` (áreas no chão), `useRelic`, `usaEncaixe` → `usaBase` (habilidades de `nr`) ou `HABS_NOVAS[…].usa`, `fireWeapon`, `damageEnemy`, `procEffect`, `damagePlayer`, `tickSouls` → `golpeAlma`/`golpeServo` (almas), `tickAllies`, `tickPoderes`, `addZona`/`tickZonas` (áreas que duram), `tickFeixes` (raios dos chefes), `soltaBonus`/`pegaBonus`, `openLevelChoice`, `trocaOpcoes`, `pulaEscolha`, `retrato`/`restaura` |
| `eh` | Liga `dm` à cena e ao bus | `start`, `update`, `publish`, `result` |
| `dh` | Desenho e HUD da expedição e do portal | `trocaArena`, `drawWorld`, `drawPoderes`, `px` (sprite de poder), `irCidade`, `pintaGfx` (camada em baixa resolução), `fx` (sprites de efeito), `sombra`, `drawProjectile`, `drawHazards`, `drawBossBar`, `updateHud`, `onSimEvent`, `applyZoom` |

**Funções soltas:** `ef()` atributos finais · `lo()` atributo → stat · `dd()` soma do equipamento · `up()` configuração da horda · `cp()` XP por nível da run · `lc/uc/dc/el/tl/il()` inventário · `iconCell()` célula do ícone de um item · `icUrl()/icEl()/icoEl()` imagem · `itemBox()` célula de menu com dica e menu · `attachItemTip()/fillItemTip()` dica do item · `sellValue()` valor de venda · `openItemMenu()` menu do clique direito (ficha no celular) · `ligaDica()/ligaAcoes()` dica e cliques, no mouse e no toque · `fillSoulTip()` dica da alma: chefe, monstro invocado e bônus · `ch()/lh()` mundo ↔ tela · `maskOk()/arenaFit()` limite do mapa.

## 5. Fórmulas

| Conta | Valor |
|---|---|
| Atributo → stat (`ao`) | FOR: +2 físico · INT: +2 mágico · VIT: +10 vida e +0,5 defesa · AGI: +1,2% vel. de ataque e +0,5% crítico |
| Multiplicador de dano (`ef`) | (dano total ÷ dano base da classe) × (1 + skills%). Foice, corrente, florete e arco: FOR ×2 + AGI ×1,5 |
| Tetos (`ef`) | vel. de ataque ×2,2 · crítico 60% (75% na run) · dano recebido mínimo 40% (30% na run) |
| Melhorias da run (`recalc`) | somam entre si e multiplicam a base; velocidade até +45%, alcance até ×1,9 (Arcanista ×1,4) |
| Roubo de vida | reserva que enche 3% da vida máxima por segundo |
| Dificuldade da horda (`nivelHorda`) | igual à horda até a 6; depois 6 × (horda ÷ 6)^0,38: horda 100 → 17, 300 → 26, 500 → 32, 1000 → 42 |
| Horda `n = nivelHorda−1` (`up`) | vida ×(1 + 0,42n + 0,02n²) · dano ×(1,15 + 0,2n + 0,009n²); depois do nível 13 (horda 46), ×1,1 e ×1,055 por horda · 40 s |
| XP da run (`cp`) | 30 + 3,3 × nível^1,72 |
| A cada chefe (`porChefeVida`, `porChefeDano`) | depois de cada chefe de horda, tudo que vem (o próximo chefe junto) ganha vida +3% e dano +1% até o 10º chefe, e +0,2% e +0,1% depois |
| Grau de perigo (`perigoDa`, `reforcoVida`, `reforcoDano`) | um degrau a cada 10 hordas, anunciado na tela; multiplica a conta acima: vida +22% por degrau até o 10º e +4% depois; dano +9% e +1%; e mais monstros. Na 101: ×3,2 e ×1,9; na 1000: ×6,8 e ×2,8 |
| Escolha de melhoria (`contaEscolha`, `melhorEscolha`) | 5 s (`TEMPO_ESCOLHA`); sem resposta, entra a carta marcada |
| Poder além do 6 (`potPoder`) | 3,7 + 0,6 × (nível − 6) de força; o comportamento é o do nível 6 |
| Velocidade da expedição (`VELOCIDADES`) | 1×, 2× ou 3× (botão ou V), guardada em `survivors:vel`; portões e aventuras ficam em 1× |
| Nível da run (`recalc`) | cada nível: +1% de dano e de vida (`POR_NIVEL`); com tudo no máximo, cada nível vira Ascensão (`ups.asc`): +4% (`POR_ASCENSAO`) |
| XP do perfil (`to`) | 100 + 18 × nível^1,25 (uns 13 mil até o 25, 57 mil até o 50 e 138 mil até o 75) |
| Níveis além do 75 (`ALEM`) | sem fim: cada um soma +1% de dano, +1% de vida e +0,5% de defesa; atributos até 9999 (`TETO_ATRIBUTO`) |
| Lutas da missão (`RITOS`, `alvo`, `seg`) | vida para `seg` segundos do dano do herói e golpe de `alvo` da vida dele: Arauto 80 s e 21%, a Sombra na mesma conta · Cervo Oco e Viúva de Pedra são `duro`, como os chefes finais |
| Pontos de habilidade (`pontosTotais`) | nível + 1, +3 na 2ª classe, +5 na 3ª, +3 por história terminada e +1 por mestre do Vale atendido |
| Nível de uma ativa | cada nível além do 1º: +12% de força e −3% de recarga (`potencia`, `recarga`); máximo 5, ou 10 se a 3ª classe a herda |
| Item de nível `i` | atributos × 1,25^i · preço base × 1,8^i (`ITEM_PRICE`: arma 180, relíquia 155, armadura 145, elmo 100, acessório 90) · venda 50% |
| Nível equivalente | drop tier 1 a 5 = níveis 0, 2, 4, 6, 8 · item de chefe `n` = 10,5 + 0,35(n−1) (`bossLevel`), com pesos maiores (`BOSS_W`) e preço × 1,5 |
| Bônus dos itens de chefe | `BOSS_MODS` × (1 + 0,07(n−1)); 3 peças do mesmo chefe: +20% dano, +15% vida, +5% crítico |
| Aventura (`escala`) | vida ×(1 + 0,55(área−1)) × dano do herói^0,72 × (1 + 0,8(ciclo−1)); dano ×(1 + 0,22(área−1)) × resistência^0,72 |
| Chefes finais das aventuras (`duro: 1`, `dureza`) | no lugar da `escala` do herói usam também o que ele ganhou dentro da aventura: vida × (dano × vel. de ataque)^1,03 e dano × (vida ÷ 130 ÷ dano recebido)^1,03 (`DURO`), para nível alto não os derrubar em segundos |
| Chefe de horda | a cada 7 hordas, um monstro comum em tamanho grande (`SOUL_TIPOS`, nome "X Colossal") com os golpes de `BOSS_KIT[tipo−1]`; no `k`-ésimo (contado pela dificuldade `nivelHorda`), vida ×(4 + 7k) e dano ×(0,85 + 0,25k) sobre o monstro da horda (`HORDE`), e do segundo em diante um reforço que chega a ×2,4 na vida e ×1,4 no dano; o primeiro, da horda 7, é mais leve (×6 e ×0,85); a horda só acaba quando ele cai. **Só ele solta alma** |
| Portões de chefe | hordas 100, 200, … 1000 (`requiredWave`) · vida `PORTAL_HP` (38 mil; do 2º em diante, 220 mil a 1,55 milhão, contando com o conjunto do portão anterior) · dano `PORTAL_DANO` (85 a 1890) · duas lutas por portão (`nu`, `portaoEstado`): a 1ª dá elmo, armadura, relíquia e ouro 2500 × 1,22^(n−1); a 2ª dá as armas de todas as linhagens e 35% do ouro, e o portão fecha · não soltam alma |
| Terceira luta (`ascensao.js`) | abre com os dez portões completos · vida `ASC_HP` (2,6 a 6,8 milhões) · dano `ASC_DANO` (2050 a 3900) · fases em 80, 60, 40 e 20% da vida · dá elmo, armadura e as armas divinas, e 4× o ouro · peça divina: nível 14,8 + 0,3(n−1) (`ascLevel`) e bônus × 1,45 (`ASC_MODS`); elmo, armadura e arma divinos juntos: +25% dano, +20% vida, +10% vel. de ataque |
| Golpe de chefe (`pesaGolpe`) | se um golpe tiraria menos que `GOLPE_ALVO` da vida do herói, o dano sobe para (parte atual)^0,35 × (alvo)^0,65. Alvos: horda 20 a 38%, portão 15 a 30%, aventura 20%, chefe final 17,5% |
| Fusão de almas | 3 do mesmo nível + 300, 900, 2600, 7500 ou 21000 moedas → 1 do nível seguinte, com o aspecto da primeira |
| Almas aliadas | golpe do chefe: `SOUL_POWER[nível]` × dano do herói · monstro invocado: 10% + 2,5% por nível |
| Q do Ceifador (`explodeAlmas`) | cada alma do chão explode: 1,2 × dano em raio 95 (até 3 explosões por monstro) e soma 1 de força. Só o E cria fantasma |
| Níveis de aventura (`AvSim.recalc`) | +2% de dano e de vida por nível · Força +5% de dano · Vigor +7% de vida · Foco +6% de recarga e energia · habilidade +20% por nível (máx. 5) |
| Fantasmas (Ceifador) | dano de cada um: 25% ÷ (1 + n/20) · absorvidos: +1 até 20, depois 20 + 1,6√(n−20) (`ghostBonus`) |

### IA dos chefes

`chase` (persegue) → `tele` (aviso no chão, pose de preparo) → `act` (golpe) → `rec` (cansado: recebe +25% de dano) → `chase`.
Em 66% e 33% da vida (80, 60, 40 e 20% no chefe 10) entra em `roar`: troca de fase, chama servos e recebe só 30% do dano. Não repete o mesmo golpe duas vezes. Depois de 90 s fica furioso. Chefe não congela nem é empurrado, só fica lento.

Além dos golpes de contato: fendas cruzadas, muralha de tiros com passagem, espiral, orbes que perseguem, raio giratório, poças no chão, marca que segue o herói, clones, totens (o chefe fica quase imune até caírem) e nova (só se salva dentro do círculo verde). O chefe 10 tem 5 fases e a arena encolhe a partir da 3ª.

## 6. Receitas

- **Poder novo:** entrada no fim de `PODERES` (e o ícone na mesma ordem, em `gerar_poderes.icones_poder`), conta em `PODER_POT`, efeito em `tickPoderes()`, desenho em `drawPoderes()` e ícone na família `poder` (mesma ordem de `PODERES`).
- **Ataque de alma novo:** texto em `SOUL_TIPOS`/`SERVO_GOLPES` e efeito em `golpeAlma()`/`golpeServo()`.
- **Menu novo:** `aa()` (cidade) ou `caixa` com `xis()` (por cima da luta). No celular a altura vem de `--alt`, a parte visível da tela medida pelo jogo; não use `vh` nem tela cheia, senão o X fica atrás da barra do navegador.
- **Peça de HUD nova:** CSS, com as cores do `:root`; painel novo entra na lista da regra de `--cantos`. Botão de toque: centro em `--x`/`--y`, medido do canto de baixo à direita. Efeito de passar o mouse só dentro de `@media (hover:hover)`.
- **Caminho ou enfeite da cidade:** tudo em blocos de 64 a partir do centro da praça, em espelho. O chão sai de `bloco()` em `tools/gerar_cenario.py` (avenidas em `MUNDOS`, pátios em `PATIOS`; rode-o); portais, moradores, postes e enfeites ficam em `CITY_MAP` (`bl`, `espelho`, `perto`). Não ponha enfeite no canto do pátio por onde se entra. Depois rode `python tools/testar_cidade.py`.
- **Mundo novo:** um portal no fim de uma avenida, com cor em `VIA`/`MATO`, nome em `CITY_MAP.rumos` e placa com o estilo de jogo (`mundo()` em `en`).
- **Portão ou parede do labirinto:** mude só `LAB_MAPA`; colisão, desenho e minimapa saem dele.

- **Tela do Vale:** entrada em `TELAS`, ou em `TERRAS` se o tamanho for outro (colunas pares, linhas ímpares), e, se abrir passagem nova, `LIGA`/`LIGA_TERRAS`. Casa: `H` onde ela barra e o desenho em `casas`. **Sala do Castelo:** entrada em `castelo-mapa.js`. Depois rode `node tools/testar_aventuras.mjs`.
- **Habilidade do Castelo:** `HABS` e `habilidade()` em `castelo.js`. **Poder do Vale:** `PODERES_VALE` e `habilidade()` em `vale.js`, entregue por `da('dom:x')`. **Morador ou pedido:** `NPCS`/`MISSOES` em `vale-historia.js` e o número na tela em `vale-mapa.js`. Depois `node tools/testar_habilidades.js`.
- **Achado novo para a expedição:** poder ou passiva com `achado: 'vale'|'castelo'`, entregue por `da('poder:x')` num baú ou chefe.
- **Visual do Castelo:** `CORPO` diz que desenho cada tipo de inimigo veste (a luta é a do tipo); `FUNDO`/`FUNDO_SALA` escolhem o fundo, pintado em `pintaFundo()`; `ALA` troca a cor dos ladrilhos. Bicho novo: linha em `BICHOS` do gerador. Falas dos moradores em `FALAS`.
- **Monstro do Castelo:** entrada em `BICHOS_CASTELO` com um poder que nenhum outro tenha.
- **Mecânica da terceira luta:** função em `MEC` e texto em `ASCENSAO` (`ascensao.js`); área no chão por `addHazard`, o resto em `drawAsc`. Depois `SO_ASC=n node tools/balanceamento.js` e `node tools/testar_sessao.js`.
- **Golpe de chefe do Castelo:** `MOV` e `CHEFES` em `castelo.js` (os novos em `MOV_NOVOS`), aviso em `avisa()`, efeito em `golpe()`/`atua()`.
- **Som de passo:** receita `passo-<piso>` em `SONS` e o piso na função da cena.
- **Som novo:** receita em `SONS` e `toca(nome)`; se vier de evento da simulação, uma linha em `EVENTO`.
- **Opção de configuração nova:** linha em `abreConfig()` e efeito em `aplicaPrefs()`.
- **Botão de ação novo:** desenho em `ICO_ACAO`, lugar em `--x`/`--y` no bloco dos botões de toque do CSS; rode `python tools/testar_saves.py`.
- **Item novo:** entrada em `ea` (ou no gerador), célula do ícone em `iconCell()` (nunca repita uma célula), preço em `sr` se vender na loja. Nunca renomeie IDs: os saves guardam o ID.
- **Classe nova:** `MAE` e `ARVORE` em `classes.js` (e `PROVAS` em `limiar.js`, se for 3ª), definição em `nr`, golpe em `sd`, unidade em `HEROIS` do `gerar_herois.py` e as três habilidades do Castelo em `castelo.js`.
- **Passiva nova:** `PASSIVAS` (com nomes de `rr`) e um lugar em `ARVORE`.
- **Habilidade ativa nova:** entrada em `HABS_NOVAS` (`usa(s, k)`; devolver `false` não gasta a recarga), lugar em `ARVORE`, o que dura em `tickHabs()`, o desenho em `drawHabs()` e um ícone que nenhuma outra use. Campo novo em tiro precisa ser zerado em `spawnProjectile` (os tiros são reaproveitados). Depois `node tools/testar_habilidades.js`.
- **Golpe de chefe novo:** entrada em `BOSS_MOVES`, peso em `BOSS_KIT`, aviso em `bossPick()` e efeito em `bossAct()`/`bossActing()`.
- **Tamanho de sprite:** 1 pixel do desenho = `PIXEL` (2) do mundo. A exceção são os monstros, que usam a arte original na escala de `monEsc`. A posição de herói e monstro é a dos pés (`footY`).
- **Cenário novo:** linha em `TEMAS` de `tools/gerar_arenas.py`, depois `ARENA_NOMES` e `HORDA_TEMAS`. Tema de portal = número do portal.
- **Risco na frente dos monstros** (raio): `dh.risca()`; o `gfx` fica sempre na camada do chão, atrás de todos.
- **Elipse, aro ou barra na arena:** use `dh.disco()` e `dh.barra()` (carimbos do atlas `forma()`), não o `gfx`.
- **Desenho vetorial na arena:** só para o que o atlas não faz; use `this.gfx`; ele é ampliado por `pintaGfx`. `caixaGfx` recorta a camada ao que foi desenhado. Linhas com menos de 2 de espessura somem.
- **Ícone ou chefe novo:** edite o gerador em `tools/`, rode-o e confira a imagem.
- **Mexeu em número de combate:** rode `node tools/balanceamento.js` antes e depois.
- **Monstro novo:** folhas em `assets/monsters/`, entrada em `MON_ANIMS`, depois `ip`, `HORDE_SKINS` e `WAVE_COMBOS`. A carga é automática.
- **Imagem nova:** caminho literal no `game.js` ou no `style.css` + `python tools/build.py`.
- **Desempenho:** o gargalo no celular é pintar a tela, não o cálculo. `aparaQuadros` corta a borda transparente de toda folha ao abrir; evite imagens grandes semitransparentes, desligue o `fadeIn` da câmera ao terminar (`clareia`; o Phaser segue pintando um véu) e não ligue MSAA nem `preFX`/`postFX`.
- **Desenho em cena:** pool criado no `create()`, `setDepth(y da tela)` e `worldLayer.sort('depth')`. Não crie objetos por frame.

## 7. Antes de entregar

```bash
for f in src/game/*.js; do node --input-type=module --check < $f; done; node tools/testar_aventuras.mjs && node tools/testar_habilidades.js && node tools/testar_entradas_vale.js && python tools/build.py && python tools/smoke_test.py && python tools/testar_cidade.py && python tools/testar_saves.py && python tools/inventario.py && python tools/mapa.py
```

O teste de fumaça e o da cidade abrem o `jogar.html`: rode o `build.py` antes. Ao mexer em menu, save ou som, rode também `testar_telas.js`, `testar_sessao.js` e `testar_som.js`.

Depois registre em `CHANGELOG.md`.

## 8. Pontos de atenção

- O balanceamento foi medido com robôs (`tools/balanceamento.js`, `tools/balanceamento_aventuras.js`), não com pessoas. Falta teste humano.
- O celular foi testado só em emulação (844×390 e 390×844), não em aparelho.
- O robô não usa o E do Ceifador; com `EAT=1` ele segura R e absorve os fantasmas que tiver.
- Com equipamento muito acima da horda, os primeiros chefes de horda caem em poucos segundos.
- `P` guarda os rótulos dos portais; o nome e a horda são preenchidos a partir de `ii`.
- Não troque os sprites de personagens, NPCs, monstros e chefes sem pedido do dono do projeto. A estátua da santa fica na cidade (`CITY_MAP.santa`) e no centro da expedição (`SANTA`).

## 9. Onde está cada símbolo

<!-- LINHAS:INICIO -->
| Grupo | Símbolo: linha |
|---|---|
| Base e save | `f`: 115 · `_`: 331 · `chaveSlot`: 257 · `leSlot`: 296 · `gravaSlot`: 11669 · `vaiParaSlot`: 11662 · `abreJogos`: 11674 · `abreConfig`: 11759 · `versaoDoSite`: 11565 · `atualizaJogo`: 11576 |
| Cidade e labirinto | `CITY_MAP`: 408 · `LAB_MAPA`: 460 · `LAB`: 518 · `P`: 529 · `R`: 549 · `NPCS`: 745 · `en`: 754 · `labTextura`: 903 · `trevasTextura`: 936 · `rn`: 957 · `np`: 5930 · `HubHud`: 5834 · `anda`: 6480 · `livrePerto`: 6469 |
| Classes, skills e atributos | `tr`: 1061 · `nr`: 1062 · `rr`: 1119 · `sd`: 4759 · `lo`: 3708 · `dd`: 4844 · `ef`: 4857 · `is`: 3746 · `nc`: 3923 · `CLASSES_ARMA`: 1055 · `HABS`: 3893 · `ativasDe`: 3894 · `habsEquipadas`: 3899 · `premioHistoria`: 3910 |
| Itens e loja | `or`: 1134 · `sr`: 1135 · `shopGen`: 1189 · `ITEM_POW`: 148 · `ITEM_COST`: 149 · `ITEM_PRICE`: 150 · `ITEM_W`: 151 · `itemPrice`: 245 · `sellValue`: 1239 · `ea`: 1579 · `al`: 4154 · `ul`: 4358 · `lc`: 4047 · `el`: 4080 · `tl`: 4091 · `il`: 4102 |
| Ícones e dicas | `ICONE_FAMILIAS`: 2213 · `icone`: 2219 · `iconCell`: 2233 · `icUrl`: 2265 · `icEl`: 2492 · `icoEl`: 2271 · `na`: 2504 · `itemBox`: 2587 · `attachItemTip`: 2489 · `fillItemTip`: 2387 · `openItemMenu`: 2624 · `ligaDica`: 2450 · `ligaAcoes`: 2480 |
| Menus e sessão | `da`: 2764 · `od`: 4654 · `sf`: 4923 |
| Chefes | `ii`: 1373 · `ni`: 1247 · `ri`: 1289 · `cu`: 4554 · `bossGold`: 4511 · `portaoEstado`: 4537 · `ascendeu`: 4513 · `bossLevel`: 160 · `ascLevel`: 213 · `BOSS_W`: 161 · `BOSS_MODS`: 169 · `DONS`: 184 · `CONJUNTO`: 211 · `modsDoEquipamento`: 229 · `PORTAL_HP`: 6602 · `GOLPE_ALVO`: 6607 · `BOSS_MOVES`: 6531 · `GOLPE_NOME`: 6555 · `BOSS_KIT`: 6561 · `bossMarcas`: 6599 · `portalBossHp`: 6604 · `portalBossDamage`: 6605 · `CHEFE_SHEETS`: 1864 |
| Horda | `ip`: 6151 · `rp`: 6150 · `op`: 6220 · `sp`: 6230 · `HORDE`: 1907 · `ELITES`: 6297 · `DROP`: 6305 · `WAVE_COMBOS`: 6250 · `up`: 6274 · `cp`: 6240 · `em`: 6326 · `RUN_UPS`: 6349 · `tm`: 6351 · `PODERES`: 6384 · `BONUS`: 6422 · `ghostBonus`: 6610 · `ghostShare`: 6612 · `dm`: 6613 · `eh`: 9223 · `dh`: 9999 · `RunHud`: 9656 · `Controles`: 9580 · `TOQUE`: 1964 · `NITIDEZ`: 11277 · `caixaGfx`: 9516 · `atlasFormas`: 9538 |
| Almas | `SOUL_RARITY`: 1925 · `SOUL_FORCA`: 1927 · `SOUL_ASPECTOS`: 1930 · `FUSAO_CUSTO`: 1941 · `SOUL_PRICE`: 1965 · `novaAlma`: 1952 · `soulSoma`: 1956 · `soulInfoText`: 2066 · `soulIconEl`: 2360 · `SOUL_TIPOS`: 2029 · `nivelHorda`: 1923 · `SANTA`: 6436 · `SERVO_GOLPES`: 2041 · `SOUL_POWER`: 2025 · `fillSoulTip`: 2000 |
| Sprites | `PIXEL`: 505 · `PODER_FR`: 6416 · `HORDE_SKINS`: 1743 · `PORTE`: 1856 · `FOLHA_NOME`: 1903 · `MON_ANIMS`: 1766 · `HERO`: 2078 · `heroUpdate`: 2190 · `uf`: 5698 |

<!-- LINHAS:FIM -->
