# Changelog

## [Não lançado]
- Lote 1 (itens e interface), em andamento.

## v0.10 — Bosses, hitbox e escolha de melhorias
- Hitbox: sprites dos monstros centralizadas no ponto de colisão (antes ficavam acima).
- Boss com sprite exclusiva (Mimic transformado, não usado pelos mobs), 5,2x maior.
- Boss flutua com sombra no chão e contorno lilás.
- Arqueiro (arcanist) não recebe alcance.
- Escolha de melhoria nunca traz duas opções da mesma família (ex.: 15% e 20% de dano).
- Escolha de melhoria: 3 botões flutuando na tela, sem painel. Teclas 1, 2 e 3 selecionam.

## v0.9 — Animação completa dos monstros
- Cada monstro tem idle, andar, ataque, dano e morte (sprites dos pacotes Tiny RPG e Monsters Creatures Fantasy).
- Estado escolhido automaticamente: parado (idle), andando (walk), atacando (windup e recarga), levando dano (hurt) e morte (cadáver animado que some ao fim).
- Monstros viram para o lado do movimento.
- Bosses e minions usam o mesmo sistema de animação.
- Limitação: Goblin, Cogumelo, Olho Voador e Esqueleto têm só a sheet de ataque no pacote; idle, andar, dano e morte são derivados dela.

## v0.8 — Waves com composição fixa e vitória por limpeza
- Tamanho padrão: a altura visível de cada monstro é normalizada (medida nos sprites), então tipos diferentes têm porte parecido.
- Cada wave tem uma combinação fixa de tipos (10 combinações, repetidas em ciclo).
- Orçamento de monstros por wave: 8 + 3 por wave (máximo 80). O spawn para ao atingir o orçamento.
- Vitória da wave: ao acabar o tempo (40 s) OU ao matar todos os monstros da wave depois que o orçamento acabou.

## v0.7 — Novos tipos de monstro
- Cada tipo de monstro normal tem sprite própria (12 tipos): Orc, Blood Monster, Demon (já existiam) e mais 9 novos: Limo Vivo, Mímico Faminto, Ratazana Veloz, Morcego Sombrio, Goblin Saqueador, Soldado Caído, Esqueleto Errante, Cogumelo Venenoso (ranged) e Olho Voador (ranged).
- Novos tipos entram em waves diferentes, para a progressão ficar gradual.
- Tom vermelho progressivo: cada wave deixa os monstros um pouco mais avermelhados (máximo de 60%).
- Bosses e minions continuam sorteando a sprite entre todas as disponíveis.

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
