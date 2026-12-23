# Mapa do código — Survivors Hell

Resumo de `src/game/game.js` (um arquivo só, ~10 mil linhas, nomes curtos) para ninguém precisar ler tudo.
Procure pelo **nome do símbolo**; a tabela do fim traz as linhas atuais e é refeita com `python tools/mapa.py`.

## 1. Arquivos

| Caminho | O que é |
|---|---|
| `src/game/game.js` | **Único código do jogo.** Edite aqui. |
| `src/styles/style.css` | Estilo dos menus em HTML (loja, banco, mochila, treinador) |
| `dev.html` | Abre o jogo lendo as pastas (precisa de servidor local) |
| `jogar.html` | **Gerado** por `tools/build.py` com tudo embutido. Não edite à mão. |
| `assets/` | Sprites (`hero`, `monsters`, `sprites` = ícones, `city`, `exp`, `hud`, `ui`) |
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
s.bosses.unlockMilestone(100);           // libera portal
s.inventory.addToBank('relic-1', 1);     // coloca item no banco
window.__game.scene.getScene('expedition').sim   // simulação da horda
```

O save fica no `localStorage`, chave `cidade-2-5d:profile`.

## 3. Como as partes se ligam

```
BootScene (uf) → CityScene (np) ──portal──→ ExpeditionScene (dh) → eh (diretor) → dm (simulação)
                     │       └──portal de chefe──→ BossScene (r_) → uu (padrões) + du (relíquia)
                     └─ menus HTML: da ← od (interação) ← sf (sessão)
sf (sessão) = dona de tudo: is (XP) · nc (classe/skills) · al (itens) · ul (ouro) · cu (portais) · save
```

- **`sf` é o centro.** Cena ou menu nunca salva direto: chama a sessão, que atualiza o perfil e avisa pelo bus.
- **`dm` é a simulação pura** (sem Phaser): dá para rodar milhares de passos com `step(dt, input)` para testar balanceamento. `dh` só desenha.
- Eventos do bus (`f`): `run:checkpoint`, `combat:enemy-killed`, `combat:wave-complete`, `expedition:drop|pickup|soul|souls`, `boss:portal-unlocked`, `class:changed`, `equip`, `unequip`, `ui:notification`, `ui:levelup`, `ui:inventory-request`, `world:interact`.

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
| `ii`, `ti`, `ni`, `ri` | 10 chefes dos portais: definição, fases, recompensas, relíquias |
| `ea` | **Catálogo de todos os itens** (`id → {name, slot, rarity, stats, stackMax…}`), montado de `ci`, `li`, `ui`, drops e loja |
| `ip`, `rp` | Monstros da horda (vida, velocidade, dano) e lista de tipos |
| `HORDE`, `POWER_KINDS`, `SOUL_*` | Chefe de horda, poderes e almas (raridade, preço) |
| `op`, `sp` | Constantes do jogador e da run |
| `eo`, `to`, `no`, `ao` | Curva de XP da run, curva de XP do perfil, pontos por nível, valor de cada atributo |
| `tm` | Melhorias escolhidas ao subir de nível na run |

**Classes (código)**

| Nome | Papel | Métodos principais |
|---|---|---|
| `_` | Lê/grava o save | `load`, `save` |
| `is` | XP e níveis | `addRunXp`, `bankRunProgress`, `grantProfileXp`, `allocateAttribute` |
| `nc` | Classe e skills | `changeClass`, `allocateSkill`, `respecSkills`, `getActiveModifiers` |
| `al` | Mochila, banco, equipamento | `addItem`, `addToBank`, `moveToBank`, `moveFromBank`, `equip`, `unequip` |
| `ul` | Ouro e loja | `buy`, `sell`, `settleRun`, `depositGold` |
| `cu` | Portais e recompensas | `unlockMilestone`, `recordBossVictory` |
| `uu` | Sorteia ataques do chefe do portal | `update`, `phaseFor` |
| `du` | Relíquia ativa/passiva | `tryActivate`, `consumeRebirth` |
| `od` | Interação com NPC/portal | `interactFrom`, `openPanel` |
| `sf` | Sessão | `startExpedition`, `finishExpedition`, `startBoss`, `finishBoss`, `settleRunResult`, `currentStats` |
| `da` | Menus HTML | `showInventory`, `showBank`, `showShop` |
| `dm` | Simulação da horda | `step`, `beginWave`, `spawnHordeBoss`, `updateHorde`, `fireWeapon`, `damageEnemy`, `damagePlayer`, `castAt`, `tickSouls`, `tickAllies` |
| `eh` | Liga `dm` à cena e ao bus | `start`, `update`, `publish`, `result` |
| `dh` | Desenho e HUD da expedição | `drawWorld`, `updateHud`, `buildLevelOverlay` |
| `r_` | Luta do portal | `updateBoss`, `startTelegraph`, `resolveTelegraph`, `drawBoss` |

**Funções soltas:** `ef()` atributos finais · `lo()` atributo → stat · `dd()` soma do equipamento · `tc()` soma das skills · `up()` configuração da horda · `cp()` XP por nível da run · `lc/uc/dc/el/tl/il()` inventário · `icKey()/icUrl()/icEl()` ícone do item · `na()` emoji reserva · `itemHover()/attachItemTip()` dica do item · `openItemMenu()` menu do clique direito · `ch()/lh()` mundo ↔ tela · `maskOk()/arenaFit()` limite do mapa.

## 5. Fórmulas

| Conta | Valor |
|---|---|
| Atributo → stat (`ao`) | FOR: +2 físico · INT: +2 mágico · VIT: +10 vida e +0,5 defesa · AGI: +1% vel. de ataque e +0,5% crítico (teto 75%) |
| Multiplicador de dano (`ef`) | (dano total ÷ dano base da classe) × (1 + skills%) |
| Dano recebido (`ef`) | 1 ÷ (1 + defesa extra/100), mínimo 50% |
| Horda `n = horda−1` (`up`) | vida ×(1 + 0,35n + 0,012n²) · dano ×(1 + 0,15n + 0,006n²) · vel. até ×2,4 · 40 s |
| XP da run (`cp`) | 36 × 1,45^(nível−1) |
| XP do perfil (`to`) | 100 + 50 × nível |
| Loja, nível `i` (0 a 9) | preço 40 × 1,9^i · atributos × 1,5^i · venda 50% (`or`) |
| Chefe de horda | a cada 7 hordas, multiplicadores em `HORDE` |
| Portais de chefe | hordas 100, 200 … 1000 (`requiredWave`) |

## 6. Receitas

- **Item novo:** entrada em `ea` (ou no gerador), célula do ícone em `icKey()`, preço em `sr` se vender na loja. Nunca renomeie IDs: os saves guardam o ID.
- **Skill nova:** nó em `ar`, chave em `rr`, e **aplicar a chave** em `ef()`/`dm`, senão ela não faz nada.
- **Monstro novo:** `ip`, `HORDE_SKINS`, `MON_ANIMS`, `WAVE_COMBOS` e carregar a sheet em `uf.preload`.
- **Imagem nova:** caminho literal no `game.js` + `python tools/build.py`.
- **Desenho em cena:** pool criado no `create()`, `setDepth(y da tela)` e `worldLayer.sort('depth')`. Não crie objetos por frame.

## 7. Antes de entregar

```bash
node --check src/game/game.js && python tools/build.py && python tools/smoke_test.py && python tools/inventario.py && python tools/mapa.py
```

Depois registre em `CHANGELOG.md`.

## 8. Problemas conhecidos (em correção)

- `ef()` divide por 100 a velocidade de ataque da agilidade, que já é fração: agilidade quase não acelera.
- `rangePct`, `cooldownReductionPct`, `dashCooldownReductionPct`, `effectChancePct` e `pickupRadiusPct` existem na árvore, mas nada os aplica.
- `bankRunProgress` guarda só a sobra de XP do último nível; `recoverInterruptedRun` perde o XP.
- Banco empilha equipamentos; itens diferentes usam o mesmo ícone (`helmetCell`, `weaponCell`, `relicCell`).
- `material-boss-shard` e `material_boss_shard` são grafias diferentes do mesmo item.
- Chefe de horda causa dano quase fatal e só ataca por contato; as hordas avançam com ele vivo.
- `r_` desenha o chefe como círculo e ignora defesa, crítico, roubo de vida e relíquia equipada.

## 9. Onde está cada símbolo

<!-- LINHAS:INICIO -->
| Grupo | Símbolo: linha |
|---|---|
| Base e save | `f`: 102 · `p`: 136 · `_`: 174 · `b`: 237 |
| Cidade | `CITY_MAP`: 264 · `V`: 659 · `se`: 839 · `en`: 1245 · `tn`: 1410 · `rn`: 1506 · `np`: 6818 |
| Classes, skills e atributos | `tr`: 1616 · `nr`: 1617 · `rr`: 1710 · `ar`: 1724 · `sd`: 6010 · `lo`: 4765 · `dd`: 6056 · `ef`: 6069 · `tc`: 5079 · `is`: 4803 · `nc`: 5088 |
| Itens e loja | `or`: 2154 · `sr`: 2155 · `shopGen`: 2201 · `ea`: 3030 · `al`: 5309 · `ul`: 5514 · `lc`: 5218 · `el`: 5250 · `tl`: 5254 · `il`: 5265 |
| Ícones e dicas | `relicCell`: 3470 · `weaponCell`: 3487 · `helmetCell`: 3498 · `armorCell`: 3512 · `icKey`: 3538 · `icUrl`: 3550 · `icEl`: 3709 · `na`: 3721 · `attachItemTip`: 3672 · `itemHover`: 3835 · `openItemMenu`: 3867 |
| Menus e sessão | `da`: 3989 · `od`: 5918 · `sf`: 6121 |
| Chefes dos portais | `ii`: 2424 · `ti`: 2302 · `ni`: 2307 · `ri`: 2340 · `cu`: 5710 · `uu`: 5798 · `du`: 5851 · `r_`: 9749 |
| Horda | `ip`: 7067 · `rp`: 7066 · `op`: 7136 · `sp`: 7147 · `HORDE`: 3302 · `POWER_KINDS`: 3312 · `SOUL_PRICE`: 3339 · `WAVE_COMBOS`: 7168 · `up`: 7183 · `cp`: 7162 · `em`: 7215 · `tm`: 7231 · `dm`: 7501 · `eh`: 8579 · `dh`: 8701 |
| Sprites | `HORDE_SKINS`: 3176 · `MON_ANIMS`: 3205 · `HERO`: 3399 · `heroUpdate`: 3432 · `uf`: 6604 |

<!-- LINHAS:FIM -->
