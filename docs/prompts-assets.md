# Prompts de assets — Survivors Hell (pixel art)

## Regras globais (cole antes de cada prompt)

> Pixel art, sem anti-aliasing, pixels nítidos e visíveis. Estilo top-down 3/4 (visão de cima levemente inclinada),
> contorno escuro de 1px, luz vindo do canto superior esquerdo, sombra suave. Paleta limitada (máx. 16 cores
> por sheet), tons escuros e saturados, clima de inferno. Sem texto, sem legendas, sem moldura, sem números.
> Cada item centralizado na sua célula, sem cortar bordas. Fundo SÓLIDO magenta #FF00FF (será removido).
> Não misture estilos. Não use gradiente de fundo, nada de cenário ao redor do item.

Limites práticos do modelo: peça SEMPRE uma grade exata (ex.: "4 colunas × 4 linhas, cada célula 32×32 px,
sheet final 128×128"). Se o modelo gerar fora da grade, peça de novo com "mesma grade, mesmas células".
Nunca peça mais de 16 itens por sheet. Itens que precisam ser idênticos (animações) em um sheet de frames.

Depois de gerar: `python slice_sheet.py sheet.png --cols 4 --rows 4 --out pasta --prefix nome`
(o script recorta as células, remove o magenta e gera um `nome_map.json` com a posição de cada item).

---

## 1. Texturas do piso (prioridade 1)

### 1A. Grama preta — 4×4, células 32×32, sheet 128×128
> Global rules above. Sheet of 16 seamless square tile variations of BLACK grass for a top-down
> dark fantasy pixel-art game. 4 columns by 4 rows, each cell 32x32 pixels, magenta background between cells is NOT
> needed: tiles fill their whole cell edge to edge. Colors: near-black green-grey (#101412 to #1f2622), with
> sparse single-pixel highlights (#2d3832) and rare dark specks. Every tile must tile seamlessly with
> itself and with its neighbours (no border lines, no sharp edges). Vary the blades and speckles
> between cells but keep the same brightness range. No flowers, no objects.

### 1B. Pavimento de pedra (caminhos) — 4×2, células 32×32, sheet 128×64
> Global rules above. Sheet of 8 seamless paving-stone tiles, 4 columns by 2 rows, each cell 32x32 pixels, filling
> the whole cell. Grey stone slabs (#6e6b63 base, #8a867c highlight on top-left edge, #4a4740 shadow on
> bottom-right edge) separated by thin dark mortar lines (#2b2a26). Variations: plain slab, cracked slab,
> slab with moss speck, two-slab tile, slightly chipped corner. Seamless when tiled. No grass visible.

### 1C. Plataforma / pedra de cerimônia — 4×2, células 32×32, sheet 128×64
> Global rules above. Sheet of 8 tiles for a raised stone ritual platform seen from top-down: 4 columns by 2 rows, each 32x32.
> Cool grey-blue stone (#5d6470 base, #7f8898 highlight, #2e323a shadow), carved hairline cracks,
> a few worn runes faintly glowing red (#c8402a). Include 2 edge tiles (top rim with bevel, bottom rim),
> 1 corner tile (rounded), 4 inner fill tiles. Edge tiles must show the outer edge clearly.

### 1D. Parede / borda do mapa — 4×2, células 32×32, sheet 128×64
> Global rules above. Sheet of 8 wall-block tiles for an arena boundary wall seen from top-down, 4 columns by 2 rows,
> each 32x32. Dark brick (#3a322e base, #5c4f4a mortar highlight, #1d1816 gaps), top face with a lighter
> cap row. 4 straight tiles (N, E, S, W cap edges), 2 corners (inner and outer), 2 end caps.

---

## 2. Árvores (prioridade 2) — vermelhas no mesmo estilo do pacote

### 2A. Árvore vermelha — sheet 3×2, células 96×128, sheet 288×256
> Global rules above. Sheet of 6 pixel-art trees for a dark top-down RPG, arranged 3 columns by 2 rows, each cell
> 96 pixels wide and 128 pixels tall, tree centered horizontally, trunk base touching the bottom of its cell
> with a soft dark ground shadow ellipse. Crimson-red foliage (#7a1212 base, #b52424 mid, #e0553a highlight,
> #3a0606 shadow), dark brown trunk (#3b2418). Row 1: 3 different tree shapes (round crown, tall
> conical, twisted with drooping branches). Row 2: same 3 shapes, dead/withered versions with fewer leaves.
> Same outline weight and light direction as the rest of the set. No fruit, no fire, no glow.

### 2B. Árvore vermelha — animação de vento — sheet 4×1, células 96×128, sheet 384×128
> Global rules above. Four animation frames of the SAME red tree from 2A (crimson foliage, dark trunk), in one
> row, each frame 96x128. Frames 1 and 3 = foliage at rest; frames 2 and 4 = foliage shifted slightly
> to the right and left (sway of max 2 pixels). Trunk and shadow identical in all frames.

---

## 3. Portais dos chefes (prioridade 3)

### 3A. Portais estáticos — 5×2, células 96×128, sheet 480×256
> Global rules above. Sheet of 10 boss portal designs, 5 columns by 2 rows, each cell 96x128 pixels, each portal
> is a standing magical gate seen from the front-top, centred, base touching the bottom of the cell.
> Each portal has a different theme and colour, but the same frame structure (stone arch frame, dark
> interior, glowing core). Themes in order: 1 ember red, 2 toxic green, 3 ice blue, 4 bone white,
> 5 void purple, 6 gold, 7 blood crimson, 8 swamp teal, 9 sulphur yellow, 10 shadow black with violet.
> Core colour is the strongest colour; frame is grey stone in all of them. No characters inside.

### 3B. Portal de chefe — animação — sheet 4×1, células 96×128, sheet 384×128
> Global rules above. Four animation frames of ONE boss portal (ember red theme, from 3A design 1),
> frames in a row, each 96x128. Only the swirling core changes between frames (rotated swirl, 4 phases of
> a flame loop). Frame, base and shadow stay identical.

### 3C. Portal de chefe — bloqueado (cadeado) — sheet 2×1, células 96×128, sheet 192×128
> Global rules above. Two versions of the ember red boss portal from 3A design 1: left = locked (dark core,
> grey iron chain across the arch, small padlock in gold), right = unlocked (same core lit up). Same cell size.

---

## Próximos lotes (quando você mandar os primeiros)

- Personagem: sheet de idle e walk, 4 direções (cima, baixo, esquerda, direita), 4 frames cada, células 48×64.
- NPCs (treinador, mercador, banqueiro): 1 sheet de 4 NPCs, células 64×96, com 2 frames de idle.
- Barraca do mercador, banco e placas: 1 sheet, células 64×64.
- Inimigos: sheets de walk por tipo, células 48×48, 4 frames.
- Ícones de itens e habilidades: sheet 8×4, células 32×32.
