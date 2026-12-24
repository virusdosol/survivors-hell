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
| `assets/sprites/icones.png` | **Gerado** por `tools/gerar_icones.py`: 195 ícones de 32×32 (armas, relíquias, joias, símbolos) |
| `assets/bosses/chefe-1..10.png` | **Gerado** por `tools/gerar_chefes.py`: 26 quadros de 116×116 por chefe |
| `tools/pixel.py` | Biblioteca de pixel art usada pelos dois geradores (precisa de Pillow) |
| `tools/balanceamento.js` | `node tools/balanceamento.js`: robô joga hordas e portais com as 3 classes e mostra onde cada uma chega |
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
| `dh` | Desenho e HUD da expedição e do portal | `drawWorld`, `drawHazards`, `drawBossBar`, `updateHud`, `onSimEvent`, `buildLevelOverlay` |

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
- **Ícone ou chefe novo:** edite o gerador em `tools/`, rode-o e confira a imagem.
- **Mexeu em número de combate:** rode `node tools/balanceamento.js` antes e depois.
- **Monstro novo:** `ip`, `HORDE_SKINS`, `MON_ANIMS`, `WAVE_COMBOS` e carregar a sheet em `uf.preload`.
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
| Cidade | `CITY_MAP`: 286 · `V`: 681 · `se`: 861 · `en`: 1267 · `tn`: 1432 · `rn`: 1528 · `np`: 6119 |
| Classes, skills e atributos | `tr`: 1638 · `nr`: 1639 · `rr`: 1711 · `ar`: 1724 · `sd`: 5282 · `lo`: 4187 · `dd`: 5329 · `ef`: 5342 · `tc`: 4441 · `is`: 4225 · `nc`: 4450 |
| Itens e loja | `or`: 2119 · `sr`: 2120 · `shopGen`: 2166 · `ITEM_POW`: 135 · `ITEM_COST`: 136 · `ITEM_PRICE`: 137 · `ITEM_W`: 138 · `itemPrice`: 150 · `sellValue`: 2216 · `ea`: 2537 · `al`: 4687 · `ul`: 4896 · `lc`: 4580 · `el`: 4613 · `tl`: 4624 · `il`: 4635 |
| Ícones e dicas | `ICONE_FAMILIAS`: 2994 · `icone`: 3000 · `iconCell`: 3017 · `icUrl`: 3084 · `icEl`: 3225 · `icoEl`: 3088 · `na`: 3237 · `itemBox`: 3302 · `attachItemTip`: 3213 · `fillItemTip`: 3160 · `openItemMenu`: 3333 |
| Menus e sessão | `da`: 3463 · `od`: 5193 · `sf`: 5399 |
| Chefes | `ii`: 2342 · `ni`: 2224 · `ri`: 2258 · `cu`: 5097 · `bossGold`: 5048 · `BOSS_MOVES`: 6647 · `BOSS_KIT`: 6659 · `portalBossHp`: 6673 · `portalBossDamage`: 6674 · `CHEFE_SHEETS`: 2819 |
| Horda | `ip`: 6368 · `rp`: 6367 · `op`: 6437 · `sp`: 6447 · `HORDE`: 2842 · `POWER_KINDS`: 2855 · `SOUL_PRICE`: 2882 · `WAVE_COMBOS`: 6465 · `up`: 6480 · `cp`: 6459 · `em`: 6513 · `RUN_UPS`: 6532 · `tm`: 6534 · `ghostBonus`: 6676 · `ghostShare`: 6678 · `dm`: 6679 · `eh`: 8150 · `dh`: 8279 |
| Sprites | `HORDE_SKINS`: 2692 · `MON_ANIMS`: 2721 · `HERO`: 2945 · `heroUpdate`: 2978 · `uf`: 5904 |

<!-- LINHAS:FIM -->
