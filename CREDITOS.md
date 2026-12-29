# Créditos e licenças das artes

## Podem ser publicadas (CC0, domínio público)

| Arte | Autor | Origem | Onde está |
|---|---|---|---|
| Armas, elmos, armaduras, amuletos, livros, portais de chefe, tiros dos aliados, cenários das arenas, labirinto, portões, porta da clareira, relicários, braseiros, totens, baús, frascos, Tecelã de Almas, estátuas e fontes | Dungeon Crawl Stone Soup | [github.com/crawl/tiles](https://github.com/crawl/tiles), commit `a6ea165` | fontes em `assets/fontes/dcss/` |

## Podem ser publicadas com o nome dos autores

A tela de entrada do jogo tem um botão **Créditos** com estes nomes; não o retire.

| Arte | Autores | Licença | Onde está |
|---|---|---|---|
| Heróis das 16 classes, Mestra das Classes e moradores do Vale | [Battle for Wesnoth](https://github.com/wesnoth/wesnoth): Francisco Muñoz (fmunoz), Richard Kettering (Jetrel), Emilien Rotival (LordBob), Hogne Håskjold (frame), J. W. Bjerk (Eleazar), James Woo (Pickslide), Kathrin Polikeit (Kitty), Lari Nieminen (zookeeper), Neoriceisgood, Pekka Aikio (pekka), Phil Barber (thespaceinvader), Timo Honkasalo (Sgt. Groovy) e a equipe de arte do projeto (`data/core/about.cfg`). A lâmina da foice é do Dungeon Crawl (CC0) | GNU GPL v2 ou posterior (as imagens geradas ficam na mesma licença; texto em `assets/fontes/wesnoth/COPYING`) | `assets/hero/`, fontes em `assets/fontes/wesnoth/` |
| Pisos, muros, água, árvores, plantas, pedras, pilares, tapetes e móveis | Eliza Wyatt (DeathsDarling), Lanea Zimmerman (Sharm), Hyptosis, Demetrius, bluecarrot16, YuriNikolai: [ElizaWy/LPC](https://github.com/ElizaWy/LPC) | OGA-BY 3.0 | `assets/fontes/lpc-cenario/` |
| Casas, poço e fumaça do Vale | Voxmill, [Free Village Tileset Sampler](https://voxmill.itch.io/free-village-tileset-sampler) | Licença do autor: pode usar e adaptar em jogos; **não pode redistribuir as artes soltas**. Por isso o pacote não está no repositório | embutidas em `src/game/vila-arte.js` |
| Ícones dos botões de ação e do menu | Lorc, Delapouite e outros autores do [Game-icons.net](https://game-icons.net) | CC BY 3.0 | `src/game/icones-acao.js` |

## Também CC0

| Arte | Autor | Origem | Onde está |
|---|---|---|---|
| Goblin, cogumelo, esqueleto e olho voador | LuizMelo, *Monsters Creatures Fantasy* | [página do autor](https://luizmelo.itch.io/monsters-creatures-fantasy); arquivos baixados de [Miziziziz/TwitchChatPlatformer](https://github.com/Miziziziz/TwitchChatPlatformer), commit `426c7d7` | folhas originais em `assets/monsters/` |
| Castelo: cenário, quatro chefes, inimigos e moradores | Luis Zuno (Ansimuz) | [Legacy Collection](https://ansimuz.itch.io/gothicvania-patreon-collection) e [GothicVania Town](https://ansimuz.itch.io/gothicvania-town); CC0 confirmada no `public-license.pdf` dos dois pacotes. As músicas do Town, de outro autor, não são usadas | `assets/aventura/gotico/` |
| Símbolos das habilidades do Castelo e da maioria das habilidades de classe (as outras oito são do Dungeon Crawl) | *RPG Skill Icons Pack* | [bobkingg.itch.io](https://bobkingg.itch.io/rpg-skill-icons-pack); CC0 confirmada no arquivo que veio no pacote | `assets/fontes/skill-icons/` |

- O repositório do Dungeon Crawl lista alguns arquivos de licença incerta. `tools/icones_dcss.py` lê essa lista e recusa qualquer um deles.
- A licença do LuizMelo foi vista no resultado de busca da página do autor, não na página aberta. Confira antes de publicar.

## Fonte

Cinzel, de The Cinzel Project Authors, licença SIL Open Font License 1.1 (`assets/fonts/LICENSE-Cinzel.txt`). Pode ser distribuída junto com o jogo.

Pirata One, de Rodrigo Fuenzalida e Nicolas Massi, licença SIL Open Font License 1.1 (`assets/fonts/LICENSE-Pirata.txt`). Também pode ser distribuída junto com o jogo.

## Feitas para este jogo

Chefes (`tools/gerar_chefes.py`), orbes, relíquias de chefe, anéis, talismãs, braceletes, materiais e símbolos (`tools/gerar_icones.py`), orbe dos inimigos e cadeado dos portais (`tools/gerar_cenario.py`), almas, poderes, efeitos e baús (`tools/gerar_poderes.py`), HUD, molduras, botões e controles de toque (`tools/gerar_hud.py`).

## Licença ainda não verificada

Confira a página de cada autor antes de publicar ou vender o jogo:

- NPCs da cidade.
- Orc, monstro de sangue, demônio e soldado (*Tiny RPG Character Asset Pack*).
- Limo, mímico, rato e morcego.
- Runas das almas (`assets/fontes/runas/`), do pacote `runas.zip` enviado pelo dono; parecem ser do *Raven Fantasy Icons*.
- `assets/sprites/city-scene.png` e `pack-wall-*`: só a placa de madeira e a borda dos muros do Vale ainda saem daí.
- Poste e portal principal da cidade, `assets/ui/logo.png`, `assets/ui/title-bg.png` e `assets/exp/exp-ground.png`.
