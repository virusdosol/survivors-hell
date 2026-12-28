# Mapa do código — Survivors Hell

Resumo de `src/game/game.js` (~10,7 mil linhas, nomes curtos) e das duas aventuras para ninguém precisar ler tudo.
Procure pelo **nome do símbolo**; a tabela do fim traz as linhas atuais e é refeita com `python tools/mapa.py`.

## 1. Arquivos

| Caminho | O que é |
|---|---|
| `src/game/game.js` | Cidade, labirinto, expedição, portões, menus e sessão. Edite aqui. |
| `src/game/aventura.js` | Base das aventuras: `AvSim` (simulação, progresso, baús, falas, chefes), `AvHud` e `AvCena`, que estendem `dm`, `RunHud` e `dh` |
| `src/game/vale.js`, `vale-mapa.js` | **Vale das Runas** (visto de cima, estilo Zelda antigo): regras e cena; 53 telas em texto (`TELAS`) |
| `src/game/castelo.js`, `castelo-mapa.js` | **Castelo Carmesim** (de lado, estilo Castlevania antigo): regras, chefes próprios e cena; 26 salas (`SALAS`) e a física (`FIS`, `passoHeroi`, `empurra`) |
| `src/styles/style.css` | Todo o visual em HTML: menus, HUD da cidade e da expedição, tela de entrada e celular (bloco `.toque`). Estilo medieval: peças de `assets/ui/` em `border-image`, sem barra de rolagem. Fontes em `assets/fonts/`: Cinzel (texto) e Pirata One (títulos), embutidas pelo `build.py` |
| `assets/ui/*.png` | **Gerado** por `tools/gerar_hud.py`: moldura, filete, placas de botão, encaixes, barra de vida com caveira, barra do chefe e controles de toque. `logo.png` (tela de entrada) é arte do dono; `title-bg.png` não é mais usado |
| `dev.html` | Abre o jogo lendo as pastas (precisa de servidor local) |
| `jogar.html` | **Gerado** por `tools/build.py` com tudo embutido. Não edite à mão. |
| `index.html`, `app.webmanifest`, `sw.js`, `assets/app/`, `.nojekyll` | Jogo instalável (PWA) no GitHub Pages: a raiz leva ao `jogar.html`; nome, ícones e tela cheia; cópia para jogar sem internet. O `build.py` troca a `VERSAO` do `sw.js` sozinho. Nada disso roda com o arquivo aberto do disco |
| `assets/` | Sprites (`hero`, `monsters`, `sprites` = ícones, `city`, `exp`, `hud`, `ui`, `bosses`) |
| `assets/sprites/icones.png` | **Gerado** por `tools/gerar_icones.py`: 307 ícones de 32×32 (todos os itens e símbolos) |
| `assets/monsters/<monstro>-<animação>.png` | **Arte original** dos monstros, uma folha por animação, usada sem tratamento. Não gere nem redesenhe: o dono pediu os originais |
| `assets/city/portais.png`, `portal.png`, `poste.png`, `chao.png`, `assets/sprites/tiros.png`, `assets/exp/santa.png` (santa preta da expedição) | **Gerado** por `tools/gerar_cenario.py`. `mapa_cidade()` desenha a praça, a trilha e a clareira da porta. `ground-tiles.png` é só fonte do chão |
| `assets/exp/arenas.png`, `adornos.png` | **Gerado** por `tools/gerar_arenas.py`: ladrilhos e enfeites de cada tema; os quadros 33 a 36 de `adornos.png` são só da cidade. `exp-ground.png` é só fonte |
| `assets/aventura/*.png` | **Gerado** por `tools/recortar_aventuras.py`, só com recortes e tintas de arte que o projeto já tinha (o dono pediu para não criar sprites) |
| `assets/fontes/` | Artes originais (CC0) que os geradores leem. O jogo não carrega nada daqui |
| `tools/icones_dcss.py` | Diz qual desenho do Dungeon Crawl vira qual item e recusa os de licença incerta |
| `CREDITOS.md` | Origem e licença de cada arte |
| `assets/bosses/chefe-1..10.png` | **Gerado** por `tools/gerar_chefes.py`: 26 quadros de 174×174 por chefe (220×220 no 10) |
| `assets/sprites/poderes.png`, `efeitos.png`, `bonus.png`, `saque.png`, `almas.png` | **Gerado** por `tools/gerar_poderes.py`: poderes, golpes dos aliados, explosão, fogo e gelo, frascos de bônus, baús (linha = raridade) e almas (linha = nível, coluna = tipo; vêm das runas de `assets/fontes/runas/`). Cor chapada, sem pontilhado |
| `assets/maze/*`, `assets/city/tecela.png`, `assets/bosses/totem.png` | **Gerado** por `tools/gerar_labirinto.py`: ladrilhos, portões dos chefes, porta da clareira (`porta.png`), braseiro, enfeites de beco (`becos.png`), Tecelã e totem |
| `tools/pixel.py`, `tools/padronizar_sprites.py` | Biblioteca de pixel art e funções de contorno, tamanho e cor usadas pelos geradores (precisam de Pillow) |
| `tools/balanceamento.js` | `node tools/balanceamento.js`: robô joga hordas e portais com as 3 classes e mostra onde cada uma chega (`+` = parou por tempo, ainda vivo). `SO_HORDA=1`, `SO_PORTAL=1`, `N=9`, `SEG=22`, `MAXH=1100`, `MAXT=90000` e `SEM_BORDA=1` ajustam a medição; `CLASSES=templar,druid,hunter` mede as classes das aventuras e `CHEFE=1` veste o conjunto do chefe anterior |
| `tools/balanceamento_aventuras.js` | Robô contra os chefes do Vale e do Castelo, em 5 níveis de personagem (uns 10 s) |
| `tools/testar_aventuras.mjs` | Prova que as duas histórias têm fim: abre cada baú e porta na ordem possível e, no Castelo, simula os pulos de verdade. Rode ao mexer em mapa ou física (`V=1` mostra as etapas) |
| `tools/build.py` | Gera `jogar.html` (precisa de Pillow; compacta com o esbuild via `npx`). Junta os módulos de `import { … } from "./x.js"` num só. Cada imagem entra uma vez, em WebP sem perda (só o logotipo e o ícone têm perda); as já convertidas ficam em cache. Só embute imagens cujo caminho apareça **literal** em `src/game/*.js` ou no `style.css` (nada de montar o caminho com template) |
| `tools/smoke_test.py` | Teste de fumaça em navegador (Playwright), com as duas aventuras do começo ao chefe final. `CHROMIUM=/caminho` usa outro navegador |
| `tools/testar_cidade.py` | Anda da praça até os dois portais das aventuras (teclado e toque) e testa o botão Atualizar. Rode ao mexer no mapa da cidade ou no `sw.js` |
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

O save fica no `localStorage`, chave `cidade-2-5d:profile`.

## 3. Como as partes se ligam

```
BootScene (uf) → CityScene (np, lugar `cidade`) ──portal──→ expedition (dh) → eh (diretor) → dm (simulação)
                     │       └──porta da praça──→ CityScene (np, lugar `labirinto`) ──portão──→ expedition com `boss` (arena fechada)
                     │       ├──portal do bosque──→ ValeCena (progresso em `profile.aventuras.vale`)
                     │       └──portão gótico──→ CasteloCena (progresso em `profile.aventuras.castelo`)
                     └─ menus HTML: da ← od (interação) ← sf (sessão)
sf (sessão) = dona de tudo: is (XP) · nc (classe/skills) · al (itens) · ul (ouro) · cu (portais) · save
```

- **`sf` é o centro.** Cena ou menu nunca salva direto: chama a sessão, que atualiza o perfil e avisa pelo bus.
- **`dm` é a simulação pura** (sem Phaser): dá para rodar milhares de passos com `step(dt, input)` para testar balanceamento. `dh` só desenha.
- **Cidade e labirinto são a mesma cena** (`np`); `sf.lugar` diz qual. Mapa do labirinto em `LAB_MAPA` (`#` parede, `.` chão, `,` salão, `1`–`9` e `X` portões, `S` saída, `b` braseiro, `o` enfeite de beco sem saída). A entrada fica na clareira a leste da cidade (`CITY_MAP.porta`), ligada à praça por uma trilha. São 17×11 salas, 25 becos e 9 voltas.
- **Parede só barra:** `anda(o, dx, dy, livre)` anda um eixo por vez e desliza; `livrePerto` só age se alguém nascer dentro de uma parede. Nada empurra o herói.
- **Aventuras:** `startAventura(id)` abre a cena; ouro, XP, itens e nível de classe vão para o mesmo perfil da expedição. Nível, poderes, chaves e baús da aventura ficam em `sim.s` (`flags`, `visto`, `ponto`), salvos por `guarda()`. O objeto `G`, no fim do `game.js`, é tudo o que os módulos enxergam do jogo. O que se acha lá (`descobertas`) entra nos sorteios da expedição; as classes liberadas ficam em `classesLivres`.
- **Prêmio de chefe** fica na sala até ser pego (`poePremio`, marca `premio:<chefe>`): sem isso, sair da sala travaria a história.
- **HUD em HTML:** `RunHud` (expedição e portal) e `HubHud` (cidade) ficam por cima do canvas, dentro de `#game-root`, a mesma camada dos menus (`.panel-backdrop` vem por cima); o Phaser só desenha o mundo. Trocar a relíquia refaz o `RunHud` (`trocouReliquia`).
- **Celular:** `TOQUE` é decidido ao abrir (tela de toque, ou `?celular=1`) e põe `.toque` no `<html>`. `Controles` tem o direcional e os botões; a dica do item vira ficha com as ações (`openItemMenu`). `NITIDEZ` limita a resolução do canvas (`DESEMPENHO`, ligado na pausa, força a menor; `contadorMs` mostra FPS e ms; `TETOS`; `vigiaRitmo` baixa um degrau só se o aparelho não der conta) e `applyZoom` aproxima a câmera.
- **Tela cheia e instalação:** `telaCheia()` (só dentro de um toque; o iPhone não permite), `linhaInstalar()` (tela de entrada) e `pedeInstalacao()` (também na pausa). O registro do `sw.js` fica no `dev.html`, que é a base do `jogar.html`.
- **Atualização:** o `build.py` grava a versão no `sw.js` e no `jogar.html` (`VERSAO_JOGO`). A tela de entrada compara as duas (`versaoDoSite`), diz quando o jogo está em dia e, se não estiver, troca Jogar por Atualizar (`atualizaJogo`: baixa `jogar.html?v=…`, que o `sw.js` deixa passar, põe na cópia guardada e recarrega). Quem vem de versão sem o botão tem a página trocada pelo próprio `sw.js`, na ativação.
- **Expedição pausada:** `suspendExpedition` guarda a simulação na memória (`simPausada`) e o `retrato()` dela em `pendingRun`; `retomaExpedicao` usa a memória ou, depois de recarregar a página, `restaura(retrato)`. O retrato também é salvo a cada horda vencida.
- **Ouro e XP da expedição** vão para o perfil por diferença (`bancaParcial`, ids `runId#n`), então nada é pago duas vezes.
- Eventos do bus (`f`): `run:checkpoint`, `combat:enemy-killed`, `combat:wave-complete`, `expedition:drop|pickup|soul|souls`, `equipment:changed` (recalcula a run na hora), `boss:portal-unlocked`, `class:changed`, `equip`, `unequip`, `ui:notification`, `ui:levelup`, `ui:inventory-request`, `world:interact`.

## 4. Dicionário dos nomes curtos

**Dados**

| Nome | Conteúdo |
|---|---|
| `p()` | Perfil/save zerado. Campo novo no save começa aqui; `b()` valida |
| `CITY_MAP`, `LAB_MAPA`, `P` | Mapa da cidade, mapa do labirinto e pontos da tecla E de cada lugar |
| `tr`, `nr` | IDs e definição das classes: `vanguard`, `reaper`, `arcanist` e as das aventuras `templar`, `druid`, `hunter`, que usam as armas de uma inicial (`ARMA_DE`) (atributos base, habilidade Q, custos) |
| `sd` | Arma de cada classe: dano, recarga, alcance, tipo (`arc`, `sweep`, `bolt`, `lash`) |
| `ar`, `rr` | Árvore de habilidades e lista de modificadores possíveis |
| `or`, `sr`, `shopGen()` | Taxa de venda, catálogo da loja e gerador dos itens por nível |
| `ii`, `ni`, `ri` | 10 chefes: nome, cores, rótulos dos golpes; recompensas; relíquias (tecla F) |
| `BOSS_MOVES`, `BOSS_KIT` | Golpes de chefe (aviso, brecha, dano) e a personalidade de cada chefe (peso dos golpes por fase, distância, velocidade). `bossMarcas` = vida em que cada fase começa |
| `ITEM_POW`, `ITEM_COST`, `ITEM_PRICE`, `ITEM_W` | Curva única de poder e de preço dos itens |
| `BOSS_W`, `BOSS_MODS`, `RELIC_MODS`, `DONS`, `CONJUNTO` | Itens de chefe: atributos, bônus em %, dom de cada arma e armadura (efeito em `donArma`, `donFerido`, `tickDons`) e bônus de 3 peças |
| `MON_ANIMS`, `PIXEL`, `TIRO_ALT`, `GOLPE_ALT` | Folhas e animações de cada monstro (`monstro(corpo, lado, pe, voa, alt, larg, an)`); escala de chefe de portão e totem; altura dos tiros e golpes. `monEsc(tipo, grande)` = tamanho do monstro comum ou do chefe de horda |
| `ARENA_MAPA`, `HORDA_TEMAS`, `ARENA_NOMES`, `ARENA_ENFEITES` | Mapa da arena por célula, ordem dos cenários nas hordas, nomes e lugares dos enfeites |
| `ICONE_FAMILIAS`, `GLYPH` | Onde cada família de ícone começa em `icones.png` |
| `ea` | **Catálogo de todos os itens** (`id → {name, slot, rarity, stats, stackMax…}`), montado de `ci`, `li`, `ui`, drops e loja |
| `ip`, `rp` | Monstros da horda (vida, velocidade, dano) e lista de tipos |
| `HORDE`, `ELITES`, `DROP` | Chefe de horda, monstros de elite e chance de cada queda |
| `SOUL_TIPOS`, `SERVO_GOLPES` | Ataque próprio de cada chefe aliado (9) e de cada monstro que a alma invoca (9): nome, recarga, alcance e texto. O efeito está em `golpeAlma()` e `golpeServo()` do `dm` |
| `SOUL_RARITY`, `SOUL_TIPOS`, `SOUL_ASPECTOS`, `FUSAO_CUSTO` | 6 níveis de alma, 9 tipos (um por monstro da horda, que também define o chefe), 9 aspectos (efeito cresce com `SOUL_FORCA`) e preço da fusão |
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
| `RunHud` | HUD da expedição e do portal, em HTML | `update`, `aviso`, `menuNivel`, `menuPausa`, `menuMorte` |
| `Controles` | Direcional e botões de toque | `x`, `y`, `botoes` |
| `dm` | Simulação da horda **e** do portal | `step`, `recalc`/`setBase` (atributos), `beginWave`, `beginPortalFight`, `updateBoss` → `bossPick` → `bossAct` → `bossActing` (IA), `addHazard`/`tickHazards` (áreas no chão), `useRelic`, `useAbility`, `fireWeapon`, `damageEnemy`, `procEffect`, `damagePlayer`, `tickSouls` → `golpeAlma`/`golpeServo` (almas), `tickAllies`, `tickPoderes`, `addZona`/`tickZonas` (áreas que duram), `tickFeixes` (raios dos chefes), `soltaBonus`/`pegaBonus`, `openLevelChoice`, `trocaOpcoes`, `pulaEscolha`, `retrato`/`restaura` |
| `eh` | Liga `dm` à cena e ao bus | `start`, `update`, `publish`, `result` |
| `dh` | Desenho e HUD da expedição e do portal | `trocaArena`, `drawWorld`, `drawPoderes`, `px` (sprite de poder), `irCidade`, `pintaGfx` (camada em baixa resolução), `fx` (sprites de efeito), `sombra`, `drawProjectile`, `drawHazards`, `drawBossBar`, `updateHud`, `onSimEvent`, `applyZoom` |

**Funções soltas:** `ef()` atributos finais · `lo()` atributo → stat · `dd()` soma do equipamento · `tc()` soma das skills · `up()` configuração da horda · `cp()` XP por nível da run · `lc/uc/dc/el/tl/il()` inventário · `iconCell()` célula do ícone de um item · `icUrl()/icEl()/icoEl()` imagem · `itemBox()` célula de menu com dica e menu · `attachItemTip()/fillItemTip()` dica do item · `sellValue()` valor de venda · `openItemMenu()` menu do clique direito (ficha no celular) · `ligaDica()/ligaAcoes()` dica e cliques, no mouse e no toque · `fillSoulTip()` dica da alma: chefe, monstro invocado e bônus · `ch()/lh()` mundo ↔ tela · `maskOk()/arenaFit()` limite do mapa.

## 5. Fórmulas

| Conta | Valor |
|---|---|
| Atributo → stat (`ao`) | FOR: +2 físico · INT: +2 mágico · VIT: +10 vida e +0,5 defesa · AGI: +1,2% vel. de ataque e +0,5% crítico |
| Multiplicador de dano (`ef`) | (dano total ÷ dano base da classe) × (1 + skills%). Ceifador: FOR ×2 + AGI ×1,5 |
| Tetos (`ef`) | vel. de ataque ×2,2 · crítico 60% (75% na run) · dano recebido mínimo 40% (30% na run) |
| Melhorias da run (`recalc`) | somam entre si e multiplicam a base; velocidade até +45%, alcance até ×1,9 (Arcanista ×1,4) |
| Roubo de vida | reserva que enche 3% da vida máxima por segundo |
| Dificuldade da horda (`nivelHorda`) | igual à horda até a 6; depois 6 × (horda ÷ 6)^0,38: horda 100 → 17, 300 → 26, 500 → 32, 1000 → 42 |
| Horda `n = nivelHorda−1` (`up`) | vida ×(1 + 0,42n + 0,02n²) · dano ×(1,15 + 0,2n + 0,009n²); depois do nível 13 (horda 46), ×1,1 e ×1,055 por horda · 40 s |
| XP da run (`cp`) | 36 + 4,4 × nível^2,07 |
| XP do perfil (`to`) | 150 + 90 × nível^1,35 |
| Item de nível `i` | atributos × 1,25^i · preço base × 1,8^i (`ITEM_PRICE`: arma 180, relíquia 155, armadura 145, elmo 100, acessório 90) · venda 50% |
| Nível equivalente | drop tier 1 a 5 = níveis 0, 2, 4, 6, 8 · item de chefe `n` = 10,5 + 0,35(n−1) (`bossLevel`), com pesos maiores (`BOSS_W`) e preço × 1,5 |
| Bônus dos itens de chefe | `BOSS_MODS` × (1 + 0,07(n−1)); 3 peças do mesmo chefe: +20% dano, +15% vida, +5% crítico |
| Aventura (`escala`) | vida ×(1 + 0,55(área−1)) × dano do herói^0,72 × (1 + 0,8(ciclo−1)); dano ×(1 + 0,22(área−1)) × resistência^0,72 |
| Chefe de horda | a cada 7 hordas, um monstro comum em tamanho grande (`SOUL_TIPOS`, nome "X Colossal") com os golpes de `BOSS_KIT[tipo−1]`; no `k`-ésimo (contado pela dificuldade `nivelHorda`), vida ×(4 + 7k) e dano ×(0,85 + 0,25k) sobre o monstro da horda (`HORDE`); a horda só acaba quando ele cai. **Só ele solta alma** |
| Portões de chefe | hordas 100, 200, … 1000 (`requiredWave`) · vida `PORTAL_HP` (38 mil; do 2º em diante, 190 mil a 1,15 milhão, contando com o conjunto do portão anterior) · dano `PORTAL_DANO` (85 a 1260) · duas lutas por portão (`nu`, `portaoEstado`): a 1ª dá elmo, armadura, relíquia e ouro 2500 × 1,22^(n−1); a 2ª dá as armas das três classes e 35% do ouro, e o portão fecha de vez · não soltam alma |
| Fusão de almas | 3 do mesmo nível + 300, 900, 2600, 7500 ou 21000 moedas → 1 do nível seguinte, com o aspecto da primeira |
| Almas aliadas | golpe do chefe: `SOUL_POWER[nível]` × dano do herói · monstro invocado: 10% + 2,5% por nível |
| Fantasmas (Ceifador) | dano de cada um: 25% ÷ (1 + n/20) · absorvidos: +1 até 20, depois 20 + 1,6√(n−20) (`ghostBonus`) |

### IA dos chefes

`chase` (persegue) → `tele` (aviso no chão, pose de preparo) → `act` (golpe) → `rec` (cansado: recebe +25% de dano) → `chase`.
Em 66% e 33% da vida (80, 60, 40 e 20% no chefe 10) entra em `roar`: troca de fase, chama servos e recebe só 30% do dano. Não repete o mesmo golpe duas vezes. Depois de 90 s fica furioso. Chefe não congela nem é empurrado, só fica lento.

Além dos golpes de contato: fendas cruzadas, muralha de tiros com passagem, espiral, orbes que perseguem, raio giratório, poças no chão, marca que segue o herói, clones, totens (o chefe fica quase imune até caírem) e nova (só se salva dentro do círculo verde). O chefe 10 tem 5 fases e a arena encolhe a partir da 3ª.

## 6. Receitas

- **Poder novo:** entrada em `PODERES`, conta em `PODER_POT`, efeito em `tickPoderes()`, desenho em `drawPoderes()` e ícone na família `poder` (mesma ordem de `PODERES`).
- **Ataque de alma novo:** texto em `SOUL_TIPOS`/`SERVO_GOLPES` e efeito em `golpeAlma()`/`golpeServo()`.
- **Peça de HUD nova:** `tools/gerar_hud.py`, depois caminho literal no `style.css`.
- **Caminho ou enfeite da cidade:** trilhas em `TRILHA_*` de `tools/gerar_cenario.py` (rode-o; a colisão sai do `chao.png`), enfeites e placas em `CITY_MAP`. Depois rode `python tools/testar_cidade.py`.
- **Portão ou parede do labirinto:** mude só `LAB_MAPA`; colisão, desenho e minimapa saem dele.

- **Tela do Vale:** entrada em `TELAS` (18×11 letras) e, se abrir passagem nova, `LIGA`. **Sala do Castelo:** entrada em `castelo-mapa.js`. Depois rode `node tools/testar_aventuras.mjs`.
- **Achado novo para a expedição:** poder ou passiva com `achado: 'vale'|'castelo'`, entregue por `da('poder:x')` num baú ou chefe.
- **Golpe de chefe do Castelo:** `MOV` e `CHEFES` em `castelo.js`, aviso em `avisa()`, efeito em `golpe()`/`atua()`.
- **Item novo:** entrada em `ea` (ou no gerador), célula do ícone em `iconCell()` (nunca repita uma célula), preço em `sr` se vender na loja. Nunca renomeie IDs: os saves guardam o ID.
- **Skill nova:** nó em `ar`, chave em `rr`, e **aplicar a chave** em `ef()`/`dm`, senão ela não faz nada.
- **Golpe de chefe novo:** entrada em `BOSS_MOVES`, peso em `BOSS_KIT`, aviso em `bossPick()` e efeito em `bossAct()`/`bossActing()`.
- **Tamanho de sprite:** 1 pixel do desenho = `PIXEL` (2) do mundo. A exceção são os monstros, que usam a arte original na escala de `monEsc`. A posição de herói e monstro é a dos pés (`footY`).
- **Cenário novo:** linha em `TEMAS` de `tools/gerar_arenas.py`, depois `ARENA_NOMES` e `HORDA_TEMAS`. Tema de portal = número do portal.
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
for f in src/game/*.js; do node --check $f; done; node tools/testar_aventuras.mjs && python tools/build.py && python tools/smoke_test.py && python tools/testar_cidade.py && python tools/inventario.py && python tools/mapa.py
```

Depois registre em `CHANGELOG.md`.

## 8. Pontos de atenção

- O balanceamento foi medido com robôs (`tools/balanceamento.js`, `tools/balanceamento_aventuras.js`), não com pessoas. Falta teste humano.
- O celular foi testado só em emulação (844×390 e 390×844), não em aparelho.
- O robô não absorve fantasmas; com `EAT=1` ele segura R e o Ceifador vai umas 5 hordas mais longe.
- Com equipamento muito acima da horda, os primeiros chefes de horda caem em poucos segundos.
- `P` guarda os rótulos dos portais; o nome e a horda são preenchidos a partir de `ii`.
- Não troque os sprites de personagens, NPCs, monstros e chefes sem pedido do dono do projeto. A estátua da santa fica na cidade (`CITY_MAP.santa`) e no centro da expedição (`SANTA`).

## 9. Onde está cada símbolo

<!-- LINHAS:INICIO -->
| Grupo | Símbolo: linha |
|---|---|
| Base e save | `f`: 105 · `p`: 235 · `_`: 276 · `b`: 339 · `versaoDoSite`: 10649 · `atualizaJogo`: 10660 |
| Cidade e labirinto | `CITY_MAP`: 366 · `LAB_MAPA`: 402 · `LAB`: 462 · `P`: 473 · `R`: 490 · `NPCS`: 685 · `en`: 693 · `labTextura`: 808 · `trevasTextura`: 841 · `rn`: 863 · `np`: 5772 · `HubHud`: 5690 · `anda`: 6265 · `livrePerto`: 6254 |
| Classes, skills e atributos | `tr`: 983 · `nr`: 984 · `rr`: 1116 · `ar`: 1129 · `sd`: 4842 · `lo`: 3747 · `dd`: 4895 · `ef`: 4908 · `tc`: 4001 · `is`: 3785 · `nc`: 4010 · `ARMA_DE`: 967 · `armaDe`: 968 |
| Itens e loja | `or`: 1560 · `sr`: 1561 · `shopGen`: 1607 · `ITEM_POW`: 138 · `ITEM_COST`: 139 · `ITEM_PRICE`: 140 · `ITEM_W`: 141 · `itemPrice`: 227 · `sellValue`: 1657 · `ea`: 1978 · `al`: 4248 · `ul`: 4456 · `lc`: 4141 · `el`: 4174 · `tl`: 4185 · `il`: 4196 |
| Ícones e dicas | `ICONE_FAMILIAS`: 2492 · `icone`: 2498 · `iconCell`: 2515 · `icUrl`: 2545 · `icEl`: 2770 · `icoEl`: 2551 · `na`: 2782 · `itemBox`: 2847 · `attachItemTip`: 2767 · `fillItemTip`: 2667 · `openItemMenu`: 2876 · `ligaDica`: 2729 · `ligaAcoes`: 2759 |
| Menus e sessão | `da`: 2974 · `od`: 4743 · `sf`: 4966 |
| Chefes | `ii`: 1783 · `ni`: 1665 · `ri`: 1699 · `cu`: 4646 · `bossGold`: 4608 · `bossLevel`: 150 · `BOSS_W`: 151 · `BOSS_MODS`: 159 · `DONS`: 174 · `CONJUNTO`: 201 · `modsDoEquipamento`: 212 · `PORTAL_HP`: 6372 · `BOSS_MOVES`: 6316 · `GOLPE_NOME`: 6340 · `BOSS_KIT`: 6346 · `bossMarcas`: 6369 · `portalBossHp`: 6374 · `portalBossDamage`: 6375 · `CHEFE_SHEETS`: 2254 |
| Horda | `ip`: 5968 · `rp`: 5967 · `op`: 6037 · `sp`: 6047 · `HORDE`: 2287 · `ELITES`: 6100 · `DROP`: 6108 · `WAVE_COMBOS`: 6064 · `up`: 6079 · `cp`: 6057 · `em`: 6130 · `RUN_UPS`: 6149 · `tm`: 6151 · `PODERES`: 6176 · `BONUS`: 6207 · `ghostBonus`: 6378 · `ghostShare`: 6380 · `dm`: 6381 · `eh`: 8672 · `dh`: 9347 · `RunHud`: 9058 · `Controles`: 8997 · `TOQUE`: 2342 · `NITIDEZ`: 10410 · `caixaGfx`: 8933 · `atlasFormas`: 8955 |
| Almas | `SOUL_RARITY`: 2303 · `SOUL_FORCA`: 2305 · `SOUL_ASPECTOS`: 2308 · `FUSAO_CUSTO`: 2319 · `SOUL_PRICE`: 2343 · `novaAlma`: 2330 · `soulSoma`: 2334 · `soulInfoText`: 2433 · `soulIconEl`: 2640 · `SOUL_TIPOS`: 2407 · `nivelHorda`: 2301 · `SANTA`: 6221 · `SERVO_GOLPES`: 2419 · `SOUL_POWER`: 2403 · `fillSoulTip`: 2378 |
| Sprites | `PIXEL`: 447 · `PODER_FR`: 6201 · `HORDE_SKINS`: 2137 · `MON_ANIMS`: 2160 · `HERO`: 2442 · `heroUpdate`: 2476 · `uf`: 5567 |

<!-- LINHAS:FIM -->
