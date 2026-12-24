# Mapa do código — Survivors Hell

Resumo de `src/game/game.js` (um arquivo só, ~9,5 mil linhas, nomes curtos) para ninguém precisar ler tudo.
Procure pelo **nome do símbolo**; a tabela do fim traz as linhas atuais e é refeita com `python tools/mapa.py`.

## 1. Arquivos

| Caminho | O que é |
|---|---|
| `src/game/game.js` | **Único código do jogo.** Edite aqui. |
| `src/styles/style.css` | Estilo dos menus e do HUD da cidade: tudo plano, sem moldura nem barra de rolagem. `assets/fonts/` tem a Cinzel (OFL), embutida pelo `build.py` |
| `dev.html` | Abre o jogo lendo as pastas (precisa de servidor local) |
| `jogar.html` | **Gerado** por `tools/build.py` com tudo embutido. Não edite à mão. |
| `assets/` | Sprites (`hero`, `monsters`, `sprites` = ícones, `city`, `exp`, `hud`, `ui`, `bosses`) |
| `assets/sprites/icones.png` | **Gerado** por `tools/gerar_icones.py`: 307 ícones de 32×32 (todos os itens e símbolos) |
| `assets/monsters/padrao/*.png` | **Gerado** por `tools/padronizar_sprites.py`: uma folha por monstro. O script também reescreve o bloco `<padrao>` do `game.js` |
| `assets/city/portais.png`, `portal.png`, `poste.png`, `chao.png`, `assets/sprites/tiros.png` | **Gerado** por `tools/gerar_cenario.py`. `ground-tiles.png` é só fonte do chão |
| `assets/exp/arenas.png`, `adornos.png`, `assets/sprites/efeitos.png` | **Gerado** por `tools/gerar_arenas.py`: ladrilhos e enfeites de cada tema, nuvem, fogo e gelo. `exp-ground.png` é só fonte |
| `assets/fontes/` | Artes originais (CC0) que os geradores leem. O jogo não carrega nada daqui |
| `tools/icones_dcss.py` | Diz qual desenho do Dungeon Crawl vira qual item e recusa os de licença incerta |
| `CREDITOS.md` | Origem e licença de cada arte |
| `assets/bosses/chefe-1..10.png` | **Gerado** por `tools/gerar_chefes.py`: 26 quadros de 174×174 por chefe (220×220 no 10) |
| `assets/sprites/poderes.png`, `bonus.png`, `saque.png`, `almas.png` | **Gerado** por `tools/gerar_poderes.py`: poderes da expedição, frascos de bônus, baús (linha = raridade) e almas (linha = nível) |
| `assets/maze/*`, `assets/city/tecela.png`, `assets/bosses/totem.png` | **Gerado** por `tools/gerar_labirinto.py`: ladrilhos, portões grandes, braseiro, Tecelã e totem |
| `tools/pixel.py` | Biblioteca de pixel art usada pelos dois geradores (precisa de Pillow) |
| `tools/balanceamento.js` | `node tools/balanceamento.js`: robô joga hordas e portais com as 3 classes e mostra onde cada uma chega. `SO_HORDA=1`, `SO_PORTAL=1`, `N=9`, `SEG=22` e `SEM_BORDA=1` ajustam a medição |
| `tools/build.py` | Gera `jogar.html`. Só embute imagens cujo caminho apareça **literal** no `game.js` (nada de montar o caminho com template) |
| `tools/smoke_test.py` | Teste de fumaça em navegador (Playwright) |
| `tools/inventario.py` / `tools/mapa.py` | Refazem `docs/INVENTARIO.md` / a tabela de linhas deste arquivo |
| `survivors-hell/` e `survivors-hell.html` | **Cópias antigas.** Ignore. |

## 2. Rodar e testar

```bash
python -m http.server 8000
```

Abra `http://localhost:8000/dev.html?debug=1`. Com `?debug=1`, o console tem `window.__survivors` = `{session, store, bus, game}`. Atalhos úteis:

```js
const s = window.__survivors.session;
s.startExpedition(7);                    // entra na horda 7
s.startBoss(1);                          // luta do portal 1 (precisa estar liberado)
s.store.update(p => ({ ...p, bestWave: 50 })); s.syncPortals();   // libera os 10 portais
s.inventory.addToBank('relic-1', 1);     // coloca item no banco
window.__game.scene.getScene('expedition').sim   // simulação da horda
```

O save fica no `localStorage`, chave `cidade-2-5d:profile`.

## 3. Como as partes se ligam

```
BootScene (uf) → CityScene (np, lugar `cidade`) ──portal──→ expedition (dh) → eh (diretor) → dm (simulação)
                     │       └──porta da praça──→ CityScene (np, lugar `labirinto`) ──portão──→ expedition com `boss` (arena fechada)
                     └─ menus HTML: da ← od (interação) ← sf (sessão)
sf (sessão) = dona de tudo: is (XP) · nc (classe/skills) · al (itens) · ul (ouro) · cu (portais) · save
```

- **`sf` é o centro.** Cena ou menu nunca salva direto: chama a sessão, que atualiza o perfil e avisa pelo bus.
- **`dm` é a simulação pura** (sem Phaser): dá para rodar milhares de passos com `step(dt, input)` para testar balanceamento. `dh` só desenha.
- **Cidade e labirinto são a mesma cena** (`np`); `sf.lugar` diz qual. Mapa do labirinto em `LAB_MAPA` (`#` parede, `.` chão, `,` salão, `1`–`9` e `X` portões, `S` saída, `b` braseiro).
- **Expedição pausada:** `suspendExpedition` guarda a simulação na memória (`simPausada`) e o `retrato()` dela em `pendingRun`; `retomaExpedicao` usa a memória ou, depois de recarregar a página, `restaura(retrato)`. O retrato também é salvo a cada horda vencida.
- **Ouro e XP da expedição** vão para o perfil por diferença (`bancaParcial`, ids `runId#n`), então nada é pago duas vezes.
- Eventos do bus (`f`): `run:checkpoint`, `combat:enemy-killed`, `combat:wave-complete`, `expedition:drop|pickup|soul|souls`, `equipment:changed` (recalcula a run na hora), `boss:portal-unlocked`, `class:changed`, `equip`, `unequip`, `ui:notification`, `ui:levelup`, `ui:inventory-request`, `world:interact`.

## 4. Dicionário dos nomes curtos

**Dados**

| Nome | Conteúdo |
|---|---|
| `p()` | Perfil/save zerado. Campo novo no save começa aqui; `b()` valida |
| `CITY_MAP`, `LAB_MAPA`, `P` | Mapa da cidade, mapa do labirinto e pontos da tecla E de cada lugar |
| `tr`, `nr` | IDs e definição das classes: `vanguard`, `reaper`, `arcanist` (atributos base, habilidade Q, custos) |
| `sd` | Arma de cada classe: dano, recarga, alcance, tipo (`arc`, `sweep`, `bolt`) |
| `ar`, `rr` | Árvore de habilidades e lista de modificadores possíveis |
| `or`, `sr`, `shopGen()` | Taxa de venda, catálogo da loja e gerador dos itens por nível |
| `ii`, `ni`, `ri` | 10 chefes: nome, cores, rótulos dos golpes; recompensas; relíquias (tecla F) |
| `BOSS_MOVES`, `BOSS_KIT` | Golpes de chefe (aviso, brecha, dano) e a personalidade de cada chefe (peso dos golpes por fase, distância, velocidade). `bossMarcas` = vida em que cada fase começa |
| `ITEM_POW`, `ITEM_COST`, `ITEM_PRICE`, `ITEM_W` | Curva única de poder e de preço dos itens |
| `MON_ANIMS`, `PIXEL`, `TIRO_ALT`, `GOLPE_ALT` | Folha e animações de cada monstro; escala única; altura dos tiros e golpes |
| `ARENA_MAPA`, `HORDA_TEMAS`, `ARENA_NOMES`, `ARENA_ENFEITES` | Mapa da arena por célula, ordem dos cenários nas hordas, nomes e lugares dos enfeites |
| `ICONE_FAMILIAS`, `GLYPH` | Onde cada família de ícone começa em `icones.png` |
| `ea` | **Catálogo de todos os itens** (`id → {name, slot, rarity, stats, stackMax…}`), montado de `ci`, `li`, `ui`, drops e loja |
| `ip`, `rp` | Monstros da horda (vida, velocidade, dano) e lista de tipos |
| `HORDE`, `ELITES`, `DROP` | Chefe de horda, monstros de elite e chance de cada queda |
| `SOUL_RARITY`, `SOUL_ASPECTOS`, `FUSAO_CUSTO` | 6 níveis de alma, 10 aspectos (um por chefe, efeito cresce com `SOUL_FORCA`) e preço da fusão |
| `op`, `sp` | Constantes do jogador e da run |
| `eo`, `to`, `no`, `ao` | Curva de XP da run, curva de XP do perfil, pontos por nível, valor de cada atributo |
| `tm`, `RUN_UPS`, `PODERES`, `BONUS` | 13 passivas (`add` soma em `RUN_UPS`), 12 poderes de 6 níveis (o 6º é a forma final) e 8 bônus de chão. Limite: 5 poderes e 6 passivas |

**Classes (código)**

| Nome | Papel | Métodos principais |
|---|---|---|
| `_` | Lê/grava o save | `load`, `save` |
| `is` | XP e níveis | `bankRunProgress`, `grantProfileXp`, `allocateAttribute` |
| `nc` | Classe e skills | `changeClass`, `allocateSkill`, `respecSkills`, `getActiveModifiers` |
| `al` | Mochila, banco, equipamento | `addItem`, `addToBank`, `moveToBank`, `moveFromBank`, `equip`, `unequip` |
| `ul` | Ouro e loja | `buy`, `sell`, `settleRun`, `depositGold` |
| `cu` | Portais e recompensas | `unlockMilestone`, `recordBossVictory` |
| `od` | Interação com NPC/portal | `interactFrom`, `openPanel` |
| `sf` | Sessão | `startExpedition`, `suspendExpedition`, `retomaExpedicao`, `encerraExpedicao`, `finishExpedition`, `vaiPara`, `fuseSouls`, `startBoss`, `finishBoss`, `settleRunResult`, `currentStats` |
| `da` | Menus HTML | `showInventory`, `showBank`, `showShop`, `showTecela`, `showExpedicao` |
| `HubHud` | HUD da cidade e minimapa do labirinto | `pinta`, `update` |
| `dm` | Simulação da horda **e** do portal | `step`, `recalc`/`setBase` (atributos), `beginWave`, `beginPortalFight`, `updateBoss` → `bossPick` → `bossAct` → `bossActing` (IA), `addHazard`/`tickHazards` (áreas no chão), `useRelic`, `useAbility`, `fireWeapon`, `damageEnemy`, `procEffect`, `damagePlayer`, `tickSouls`, `tickAllies`, `tickPoderes`, `addZona`/`tickZonas` (áreas que duram), `tickFeixes` (raios dos chefes), `soltaBonus`/`pegaBonus`, `openLevelChoice`, `trocaOpcoes`, `pulaEscolha`, `retrato`/`restaura` |
| `eh` | Liga `dm` à cena e ao bus | `start`, `update`, `publish`, `result` |
| `dh` | Desenho e HUD da expedição e do portal | `trocaArena`, `drawWorld`, `drawPoderes`, `px` (sprite de poder), `irCidade`, `pintaGfx` (camada em baixa resolução), `fx` (sprites de efeito), `sombra`, `drawProjectile`, `drawHazards`, `drawBossBar`, `updateHud`, `onSimEvent`, `buildLevelOverlay` |

**Funções soltas:** `ef()` atributos finais · `lo()` atributo → stat · `dd()` soma do equipamento · `tc()` soma das skills · `up()` configuração da horda · `cp()` XP por nível da run · `lc/uc/dc/el/tl/il()` inventário · `iconCell()` célula do ícone de um item · `icUrl()/icEl()/icoEl()` imagem · `itemBox()` célula de menu com dica e menu · `attachItemTip()/fillItemTip()` dica do item · `sellValue()` valor de venda · `openItemMenu()` menu do clique direito · `ch()/lh()` mundo ↔ tela · `maskOk()/arenaFit()` limite do mapa.

## 5. Fórmulas

| Conta | Valor |
|---|---|
| Atributo → stat (`ao`) | FOR: +2 físico · INT: +2 mágico · VIT: +10 vida e +0,5 defesa · AGI: +1,2% vel. de ataque e +0,5% crítico |
| Multiplicador de dano (`ef`) | (dano total ÷ dano base da classe) × (1 + skills%). Ceifador: FOR ×2 + AGI ×1,5 |
| Tetos (`ef`) | vel. de ataque ×2,2 · crítico 60% (75% na run) · dano recebido mínimo 40% (30% na run) |
| Melhorias da run (`recalc`) | somam entre si e multiplicam a base; velocidade até +45%, alcance até ×1,9 (Arcanista ×1,4) |
| Roubo de vida | reserva que enche 3% da vida máxima por segundo |
| Horda `n = horda−1` (`up`) | vida ×(1 + 0,42n + 0,02n²) · dano ×(1,15 + 0,2n + 0,009n²); depois da horda 13, ×1,1 e ×1,055 por horda · 40 s |
| XP da run (`cp`) | 36 + 4,4 × nível^2,07 |
| XP do perfil (`to`) | 150 + 90 × nível^1,35 |
| Item de nível `i` | atributos × 1,25^i · preço base × 1,8^i (`ITEM_PRICE`: arma 180, relíquia 155, armadura 145, elmo 100, acessório 90) · venda 50% |
| Nível equivalente | drop tier 1 a 5 = níveis 0, 2, 4, 6, 8 · chefe `n` = 4 + 0,7(n−1) |
| Chefe de horda | a cada 7 hordas; no `k`-ésimo, vida ×(4 + 7k) e dano ×(0,85 + 0,25k) sobre o monstro da horda (`HORDE`); a horda só acaba quando ele cai |
| Portões de chefe | hordas 5, 8, 11, 14, 17, 20, 23, 26, 29 e 33 (`requiredWave`) · vida 12000 × 1,48^(n−1) (×0,8 no 10) · dano 36 × 1,34^(n−1) (×0,9 no 10) · ouro 550 × 1,42^(n−1), 35% ao repetir |
| Fusão de almas | 3 do mesmo nível + 300, 900, 2600, 7500 ou 21000 moedas → 1 do nível seguinte, com o aspecto da primeira |
| Fantasmas (Ceifador) | dano de cada um: 25% ÷ (1 + n/20) · absorvidos: +1 até 20, depois 20 + 1,6√(n−20) (`ghostBonus`) |

### IA dos chefes

`chase` (persegue) → `tele` (aviso no chão, pose de preparo) → `act` (golpe) → `rec` (cansado: recebe +25% de dano) → `chase`.
Em 66% e 33% da vida (80, 60, 40 e 20% no chefe 10) entra em `roar`: troca de fase, chama servos e recebe só 30% do dano. Não repete o mesmo golpe duas vezes. Depois de 90 s fica furioso. Chefe não congela nem é empurrado, só fica lento.

Além dos golpes de contato: fendas cruzadas, muralha de tiros com passagem, espiral, orbes que perseguem, raio giratório, poças no chão, marca que segue o herói, clones, totens (o chefe fica quase imune até caírem) e nova (só se salva dentro do círculo verde). O chefe 10 tem 5 fases e a arena encolhe a partir da 3ª.

## 6. Receitas

- **Poder novo:** entrada em `PODERES`, conta em `PODER_POT`, efeito em `tickPoderes()`, desenho em `drawPoderes()` e ícone na família `poder` (mesma ordem de `PODERES`).
- **Portão ou parede do labirinto:** mude só `LAB_MAPA`; colisão, desenho e minimapa saem dele.

- **Item novo:** entrada em `ea` (ou no gerador), célula do ícone em `iconCell()` (nunca repita uma célula), preço em `sr` se vender na loja. Nunca renomeie IDs: os saves guardam o ID.
- **Skill nova:** nó em `ar`, chave em `rr`, e **aplicar a chave** em `ef()`/`dm`, senão ela não faz nada.
- **Golpe de chefe novo:** entrada em `BOSS_MOVES`, peso em `BOSS_KIT`, aviso em `bossPick()` e efeito em `bossAct()`/`bossActing()`.
- **Tamanho de sprite:** 1 pixel do desenho = `PIXEL` (2) do mundo, sempre. Não use escala por monstro; redesenhe no gerador. A posição de herói e monstro é a dos pés (`footY`).
- **Cenário novo:** linha em `TEMAS` de `tools/gerar_arenas.py`, depois `ARENA_NOMES` e `HORDA_TEMAS`. Tema de portal = número do portal.
- **Desenho vetorial na arena:** use `this.gfx`; ele é ampliado por `pintaGfx`. Linhas com menos de 2 de espessura somem.
- **Ícone ou chefe novo:** edite o gerador em `tools/`, rode-o e confira a imagem.
- **Mexeu em número de combate:** rode `node tools/balanceamento.js` antes e depois.
- **Monstro novo:** entrada em `tools/padronizar_sprites.py` e rodar (preenche `MON_ANIMS`), depois `ip`, `HORDE_SKINS` e `WAVE_COMBOS`. A carga é automática.
- **Imagem nova:** caminho literal no `game.js` + `python tools/build.py`.
- **Desenho em cena:** pool criado no `create()`, `setDepth(y da tela)` e `worldLayer.sort('depth')`. Não crie objetos por frame.

## 7. Antes de entregar

```bash
node --check src/game/game.js && python tools/build.py && python tools/smoke_test.py && python tools/inventario.py && python tools/mapa.py
```

Depois registre em `CHANGELOG.md`.

## 8. Pontos de atenção

- O balanceamento foi medido com um robô (`tools/balanceamento.js`), não com pessoas. Falta teste humano.
- O robô não absorve fantasmas; com `EAT=1` ele segura R e o Ceifador vai umas 5 hordas mais longe.
- Com equipamento muito acima da horda, os primeiros chefes de horda caem em poucos segundos.
- `P` guarda os rótulos dos portais; o nome e a horda são preenchidos a partir de `ii`.
- Não troque os sprites dos personagens sem pedido do dono do projeto.

## 9. Onde está cada símbolo

<!-- LINHAS:INICIO -->
| Grupo | Símbolo: linha |
|---|---|
| Base e save | `f`: 102 · `p`: 158 · `_`: 196 · `b`: 259 |
| Cidade e labirinto | `CITY_MAP`: 286 · `LAB_MAPA`: 305 · `LAB`: 350 · `P`: 361 · `R`: 408 · `NPCS`: 599 · `en`: 607 · `labTextura`: 686 · `trevasTextura`: 719 · `rn`: 741 · `np`: 5245 · `HubHud`: 5174 |
| Classes, skills e atributos | `tr`: 851 · `nr`: 852 · `rr`: 924 · `ar`: 937 · `sd`: 4384 · `lo`: 3284 · `dd`: 4431 · `ef`: 4444 · `tc`: 3538 · `is`: 3322 · `nc`: 3547 |
| Itens e loja | `or`: 1332 · `sr`: 1333 · `shopGen`: 1379 · `ITEM_POW`: 135 · `ITEM_COST`: 136 · `ITEM_PRICE`: 137 · `ITEM_W`: 138 · `itemPrice`: 150 · `sellValue`: 1429 · `ea`: 1750 · `al`: 3784 · `ul`: 3993 · `lc`: 3677 · `el`: 3710 · `tl`: 3721 · `il`: 3732 |
| Ícones e dicas | `ICONE_FAMILIAS`: 2129 · `icone`: 2135 · `iconCell`: 2150 · `icUrl`: 2180 · `icEl`: 2306 · `icoEl`: 2184 · `na`: 2318 · `itemBox`: 2383 · `attachItemTip`: 2294 · `fillItemTip`: 2241 · `openItemMenu`: 2414 |
| Menus e sessão | `da`: 2509 · `od`: 4289 · `sf`: 4501 |
| Chefes | `ii`: 1555 · `ni`: 1437 · `ri`: 1471 · `cu`: 4194 · `bossGold`: 4145 · `BOSS_MOVES`: 5801 · `GOLPE_NOME`: 5823 · `BOSS_KIT`: 5829 · `bossMarcas`: 5843 · `portalBossHp`: 5845 · `portalBossDamage`: 5846 · `CHEFE_SHEETS`: 1953 |
| Horda | `ip`: 5473 · `rp`: 5472 · `op`: 5542 · `sp`: 5552 · `HORDE`: 1983 · `ELITES`: 5604 · `DROP`: 5612 · `WAVE_COMBOS`: 5568 · `up`: 5583 · `cp`: 5562 · `em`: 5634 · `RUN_UPS`: 5653 · `tm`: 5655 · `PODERES`: 5675 · `BONUS`: 5695 · `ghostBonus`: 5849 · `ghostShare`: 5851 · `dm`: 5852 · `eh`: 7823 · `dh`: 8068 |
| Almas | `SOUL_RARITY`: 1997 · `SOUL_FORCA`: 1999 · `SOUL_ASPECTOS`: 2002 · `FUSAO_CUSTO`: 2014 · `SOUL_PRICE`: 2033 · `novaAlma`: 2023 · `soulSoma`: 2027 · `soulInfoText`: 2071 · `soulIconEl`: 2213 |
| Sprites | `PIXEL`: 335 · `PODER_FR`: 5691 · `HORDE_SKINS`: 1905 · `MON_ANIMS`: 1928 · `HERO`: 2079 · `heroUpdate`: 2113 · `uf`: 5066 |

<!-- LINHAS:FIM -->
