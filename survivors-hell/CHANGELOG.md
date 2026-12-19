# Changelog

## [Não lançado]
- Lote 1 (itens e interface), em andamento.

## v0.6.1 — Ajustes do herói
- Herói reduzido (escala 2.0).
- Direção vem do movimento visto na tela: andando para cima mostra as costas.

## v0.6 — Personagem Adventurer
- Todas as classes usam o mesmo herói: sprite do pacote FREE Adventurer 2D Pixel Art.
- Animações completas em 4 direções: idle, run, ataque 1 e ataque 2 (alternados a cada golpe).
- Aplicado na expedição, no avatar da cidade e no chefe (antes era um círculo no chefe).

## v0.5 — Bosses com minions
- Boss a cada 7 waves: 2x maior (raio), 100x vida e 10x dano dos monstros normais. Sprite aleatória do pool.
- Minions vermelhos: 10x velocidade, 20x vida, 3x dano. Renascem até o máximo de 5 enquanto o boss estiver vivo; somem quando ele morre.
- Sprites de bosses e minions vêm dos pacotes Monsters Creatures Fantasy 1.3 e 2 (8 monstros, escolhidos aleatoriamente).
- Boss desenhado grande e distorcido (4x de largura, 5,2x de altura).
- Build embute automaticamente todos os PNG de assets/ usados no código.

## v0.4 — Lote 1: ícones e tooltip de itens
- Ícones do pacote Raven (RPG Maker IconSet) para armas, armaduras e drops; cada item recebe um ícone de forma determinística, para reduzir repetição.
- Ícones de armas que antes eram emoji agora são sprites.
- Tooltip customizado ao passar o mouse: nome colorido pela raridade, raridade e status.
- Slots vazios sem texto.

## v0.3 — Phaser separado e código formatado
- Phaser 3.90.0 oficial movido para `vendor/phaser.min.js` (antes estava embutido no código).
- `game.js` formatado e reduzido de ~1,4 MB para ~200 KB.
- `jogar.html` continua sendo arquivo único.

## v0.2 — Organização do projeto
- Código, estilos e sprites separados em pastas (`src/`, `assets/`).
- Adicionados `tools/build.py` (gera `jogar.html`) e `tools/inventario.py` (gera `docs/INVENTARIO.md`).
- Build validado: o `jogar.html` gerado é idêntico ao HTML original.

## v0.1 — Versão de referência
- HTML único enviado como versão mais recente do jogo (Vanguarda, Ceifador, Arcanista, monstros com ataque, NPCs, portal).
