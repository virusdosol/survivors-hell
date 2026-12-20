# Survivors Hell

Jogo Bullet Heaven 2.5D feito com Phaser 3 em JavaScript puro, sem bundler.

## Como testar
Abra o arquivo `jogar.html` (fica na pasta ao lado deste zip) com duplo clique no navegador.
É um arquivo único, funciona offline.

## Estrutura
- `src/game/game.js` — todo o jogo (cidade, expedição, UI, mapa).
- `src/styles/style.css` — estilos.
- `assets/` — sprites, sheets de personagens (com contorno preto), mapa da cidade (`city/`), UI.
- `vendor/phaser.min.js` — engine.
- `tools/build.py` — gera o `jogar.html` embutindo tudo (`python tools/build.py`).
- `tools/smoke_test.py` — teste de fumaça no navegador (Playwright).
- `tools/slice_sheet.py` — recorta sheets de assets gerados e remove o fundo magenta.
- `marca/` — ícone, logo, miniatura e fundo da tela inicial.
- `docs/` — prompts para gerar novos assets e capturas de tela.
- `CHANGELOG.md` — histórico de mudanças.

## Controles
- Tela inicial: Enter, Espaço ou clique em START GAME!
- Movimento: setas / WASD. Interação: E.
