# Mapa do código — Survivors Hell

Resumo de `src/game/game.js` (um arquivo só, ~9,5 mil linhas, nomes curtos) para ninguém precisar ler tudo.
Procure pelo **nome do símbolo**; a tabela do fim traz as linhas atuais e é refeita com `python tools/mapa.py`.

## 1. Arquivos

| Caminho | O que é |
|---|---|
| `src/game/game.js` | **Único código do jogo.** Edite aqui. |
| `src/styles/style.css` | Estilo dos menus em HTML (loja, banco, mochila, treinador) |
| `dev.html` | Abre o jogo lendo as pastas (precisa de servidor local) |
| `jogar.html` | **Gerado** por `tools/build.py` com tudo embutido. Não edite à mão. |
| `assets/` | Sprites (`hero`, `monsters`, `sprites` = ícones, `city`, `exp`, `hud`, `ui`, `bosses`) |
| `assets/sprites/icones.png` | **Gerado** por `tools/gerar_icones.py`: 289 ícones de 32×32 (todos os itens e símbolos) |
| `assets/monsters/padrao/*.png` | **Gerado** por `tools/padronizar_sprites.py`: uma folha por monstro. O script também reescreve o bloco `<padrao>` do `game.js` |
| `assets/city/portais.png`, `portal.png`, `poste.png`, `chao.png`, `assets/sprites/tiros.png` | **Gerado** por `tools/gerar_cenario.py`. `ground-tiles.png` é só fonte do chão |
| `assets/exp/arenas.png`, `adornos.png`, `assets/sprites/efeitos.png` | **Gerado** por `tools/gerar_arenas.py`: ladrilhos e enfeites de cada tema, nuvem, fogo e gelo. `exp-ground.png` é só fonte |
| `assets/fontes/` | Artes originais (CC0) que os geradores leem. O jogo não carrega nada daqui |
| `tools/icones_dcss.py` | Diz qual desenho do Dungeon Crawl vira qual item e recusa os de licença incerta |
| `CREDITOS.md` | Origem e licença de cada arte |
| `assets/bosses/chefe-1..10.png` | **Gerado** por `tools/gerar_chefes.py`: 26 quadros de 116×116 por chefe |
| `tools/pixel.py` | Biblioteca de pixel art usada pelos dois geradores (precisa de Pillow) |
| `tools/balanceamento.js` | `node tools/balanceamento.js`: robô joga hordas e portais com as 3 classes e mostra onde cada uma chega. `SO_HORDA=1`, `N=9`, `SEG=22` e `SEM_BORDA=1` ajustam a medição |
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
BootScene (uf) → CityScene (np) ──portal──→ ExpeditionScene (dh) → eh (diretor) → dm (simulação)
                     │       └──portal de chefe──→ a mesma cena, com `boss` nos dados (arena fechada)
                     └─ menus HTML: da ← od (interação) ← sf (sessão)
sf (sessão) = dona de tudo: is (XP) · nc (classe/skills) · al (itens) · ul (ouro) · cu (portais) · save
```

- **`sf` é o centro.** Cena ou menu nunca salva direto: chama a sessão, que atualiza o perfil e avisa pelo bus.
- **`dm` é a simulação pura** (sem Phaser): dá para rodar milhares de passos com `step(dt, input)` para testar balanceamento. `dh` só desenha.
- Eventos do bus (`f`): `run:checkpoint`, `combat:enemy-killed`, `combat:wave-complete`, `expedition:drop|pickup|soul|souls`, `equipment:changed` (recalcula a run na hora), `boss:portal-unlocked`, `class:changed`, `equip`, `unequip`, `ui:notification`, `ui:levelup`, `ui:inventory-request`, `world:interact`.

## 4. Dicionário dos nomes curtos

**Dados**

| Nome | Conteúdo |
|---|---|
| `p()` | Perfil/save zerado. Campo novo no save começa aqui; `b()` valida |
| `CITY_MAP` | Mapa da cidade, portais e obstáculos |
| `tr`, `nr` | IDs e definição das classes: `vanguard`, `reaper`, `arcanist` (atributos base, habilidade Q, custos) |
| `sd` | Arma de cada classe: dano, recarga, alcance, tipo (`arc`, `sweep`, `bolt`) |
| `ar`, `rr` | Árvore de habilidades e lista de modificadores possíveis |
| `or`, `sr`, `shopGen()` | Taxa de venda, catálogo da loja e gerador dos itens por nível |
| `ii`, `ni`, `ri` | 10 chefes: nome, cores, rótulos dos golpes; recompensas; relíquias (tecla F) |
| `BOSS_MOVES`, `BOSS_KIT` | Golpes de chefe (aviso, brecha, dano) e a personalidade de cada chefe (peso dos golpes, distância, velocidade) |
| `ITEM_POW`, `ITEM_COST`, `ITEM_PRICE`, `ITEM_W` | Curva única de poder e de preço dos itens |
| `MON_ANIMS`, `PIXEL`, `TIRO_ALT`, `GOLPE_ALT` | Folha e animações de cada monstro; escala única; altura dos tiros e golpes |
| `ARENA_MAPA`, `HORDA_TEMAS`, `ARENA_NOMES`, `ARENA_ENFEITES` | Mapa da arena por célula, ordem dos cenários nas hordas, nomes e lugares dos enfeites |
| `ICONE_FAMILIAS`, `GLYPH` | Onde cada família de ícone começa em `icones.png` |
| `ea` | **Catálogo de todos os itens** (`id → {name, slot, rarity, stats, stackMax…}`), montado de `ci`, `li`, `ui`, drops e loja |
| `ip`, `rp` | Monstros da horda (vida, velocidade, dano) e lista de tipos |
| `HORDE`, `POWER_KINDS`, `SOUL_*` | Chefe de horda, poderes e almas (raridade, preço) |
| `op`, `sp` | Constantes do jogador e da run |
| `eo`, `to`, `no`, `ao` | Curva de XP da run, curva de XP do perfil, pontos por nível, valor de cada atributo |
| `tm`, `RUN_UPS` | Melhorias escolhidas ao subir de nível na run (`add` soma em `RUN_UPS`, `max` limita repetições) |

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
| `sf` | Sessão | `startExpedition`, `finishExpedition`, `startBoss`, `finishBoss`, `settleRunResult`, `currentStats` |
| `da` | Menus HTML | `showInventory`, `showBank`, `showShop` |
| `dm` | Simulação da horda **e** do portal | `step`, `recalc`/`setBase` (atributos), `beginWave`, `beginPortalFight`, `updateBoss` → `bossPick` → `bossAct` → `bossActing` (IA), `addHazard`/`tickHazards` (áreas no chão), `useRelic`, `useAbility`, `fireWeapon`, `damageEnemy`, `procEffect`, `damagePlayer`, `tickSouls`, `tickAllies` |
| `eh` | Liga `dm` à cena e ao bus | `start`, `update`, `publish`, `result` |
| `dh` | Desenho e HUD da expedição e do portal | `trocaArena`, `drawWorld`, `pintaGfx` (camada em baixa resolução), `fx` (sprites de efeito), `sombra`, `drawProjectile`, `drawHazards`, `drawBossBar`, `updateHud`, `onSimEvent`, `buildLevelOverlay` |

**Funções soltas:** `ef()` atributos finais · `lo()` atributo → stat · `dd()` soma do equipamento · `tc()` soma das skills · `up()` configuração da horda · `cp()` XP por nível da run · `lc/uc/dc/el/tl/il()` inventário · `iconCell()` célula do ícone de um item · `icUrl()/icEl()/icoEl()` imagem · `itemBox()` célula de menu com dica e menu · `attachItemTip()/fillItemTip()` dica do item · `sellValue()` valor de venda · `openItemMenu()` menu do clique direito · `ch()/lh()` mundo ↔ tela · `maskOk()/arenaFit()` limite do mapa.

## 5. Fórmulas

| Conta | Valor |
|---|---|
| Atributo → stat (`ao`) | FOR: +2 físico · INT: +2 mágico · VIT: +10 vida e +0,5 defesa · AGI: +1,2% vel. de ataque e +0,5% crítico |
| Multiplicador de dano (`ef`) | (dano total ÷ dano base da classe) × (1 + skills%). Ceifador: FOR ×2 + AGI ×1,5 |
| Tetos (`ef`) | vel. de ataque ×2,2 · crítico 60% (75% na run) · dano recebido mínimo 40% (25% na run) |
| Melhorias da run (`recalc`) | somam entre si e multiplicam a base; velocidade até +45%, alcance até ×1,9 (Arcanista ×1,4) |
| Roubo de vida | reserva que enche 3% da vida máxima por segundo |
| Horda `n = horda−1` (`up`) | vida ×(1 + 0,35n + 0,012n²) · dano ×(1 + 0,15n + 0,006n²); depois da horda 13, ×1,09 e ×1,055 por horda · 40 s |
| XP da run (`cp`) | 36 × 1,45^(nível−1) |
| XP do perfil (`to`) | 150 + 100 × nível |
| Item de nível `i` | atributos × 1,25^i · preço base × 1,8^i (`ITEM_PRICE`: arma 180, relíquia 155, armadura 145, elmo 100, acessório 90) · venda 50% |
| Nível equivalente | drop tier 1 a 5 = níveis 0, 2, 4, 6, 8 · chefe `n` = 4 + 0,7(n−1) |
| Chefe de horda | a cada 7 hordas, vida ×14 e dano ×1,5 (`HORDE`); a horda só acaba quando ele cai |
| Portais de chefe | hordas 5, 10 … 50 (`requiredWave`) · vida 3800 × 1,37^(n−1) · dano 30 × 1,29^(n−1) |
| Fantasmas (Ceifador) | dano de cada um: 25% ÷ (1 + n/20) · absorvidos: +1 até 20, depois 20 + 1,6√(n−20) (`ghostBonus`) |

### IA dos chefes

`chase` (persegue) → `tele` (aviso no chão, pose de preparo) → `act` (golpe) → `rec` (cansado: recebe +25% de dano) → `chase`.
Em 66% e 33% da vida entra em `roar`: troca de fase, chama servos e recebe só 30% do dano. Não repete o mesmo golpe duas vezes. Depois de 90 s fica furioso. Chefe não congela nem é empurrado, só fica lento.

## 6. Receitas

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
| Cidade | `CITY_MAP`: 286 · `V`: 681 · `se`: 861 · `en`: 1267 · `tn`: 1431 · `rn`: 1527 · `np`: 5906 |
| Classes, skills e atributos | `tr`: 1637 · `nr`: 1638 · `rr`: 1710 · `ar`: 1723 · `sd`: 5165 · `lo`: 4070 · `dd`: 5212 · `ef`: 5225 · `tc`: 4324 · `is`: 4108 · `nc`: 4333 |
| Itens e loja | `or`: 2118 · `sr`: 2119 · `shopGen`: 2165 · `ITEM_POW`: 135 · `ITEM_COST`: 136 · `ITEM_PRICE`: 137 · `ITEM_W`: 138 · `itemPrice`: 150 · `sellValue`: 2215 · `ea`: 2536 · `al`: 4570 · `ul`: 4779 · `lc`: 4463 · `el`: 4496 · `tl`: 4507 · `il`: 4518 |
| Ícones e dicas | `ICONE_FAMILIAS`: 2916 · `icone`: 2922 · `iconCell`: 2937 · `icUrl`: 2967 · `icEl`: 3108 · `icoEl`: 2971 · `na`: 3120 · `itemBox`: 3185 · `attachItemTip`: 3096 · `fillItemTip`: 3043 · `openItemMenu`: 3216 |
| Menus e sessão | `da`: 3346 · `od`: 5076 · `sf`: 5282 |
| Chefes | `ii`: 2341 · `ni`: 2223 · `ri`: 2257 · `cu`: 4980 · `bossGold`: 4931 · `BOSS_MOVES`: 6443 · `BOSS_KIT`: 6455 · `portalBossHp`: 6469 · `portalBossDamage`: 6470 · `CHEFE_SHEETS`: 2739 |
| Horda | `ip`: 6155 · `rp`: 6154 · `op`: 6224 · `sp`: 6234 · `HORDE`: 2763 · `POWER_KINDS`: 2776 · `SOUL_PRICE`: 2803 · `WAVE_COMBOS`: 6252 · `up`: 6267 · `cp`: 6246 · `em`: 6300 · `RUN_UPS`: 6319 · `tm`: 6321 · `ghostBonus`: 6472 · `ghostShare`: 6474 · `dm`: 6475 · `eh`: 7946 · `dh`: 8182 |
| Sprites | `HORDE_SKINS`: 2691 · `MON_ANIMS`: 2714 · `HERO`: 2866 · `heroUpdate`: 2900 · `uf`: 5787 |

<!-- LINHAS:FIM -->
