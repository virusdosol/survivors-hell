# Changelog

## [Não lançado]
- Ajustes e novas features serão registrados aqui.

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
