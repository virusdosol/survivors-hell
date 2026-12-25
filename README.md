# Survivors Hell

Jogo Bullet Heaven 2.5D feito com Phaser 3 em JavaScript puro, sem bundler.

## Como testar
Abra o arquivo `jogar.html` (fica na pasta ao lado deste zip) com duplo clique no navegador.
É um arquivo único, funciona offline.

## Instalar no celular
O jogo precisa estar num site. No GitHub: **Settings → Pages → Branch `main`, pasta `/ (root)` → Save**.
Depois, abra o endereço no celular:
- Android (Chrome): menu ⋮ → Adicionar à tela inicial → Instalar. Depois de uns 30 segundos de uso, também dá pelo botão "Instalar no celular", na tela de entrada ou na pausa da expedição.
- iPhone (Safari): Compartilhar → Adicionar à Tela de Início.

O progresso fica salvo em cada aparelho. No iPhone, o jogo instalado não enxerga o progresso feito no Safari.

## Estrutura
- `src/game/game.js` — todo o jogo (cidade, expedição, UI, mapa).
- `src/styles/style.css` — estilos.
- `assets/` — sprites, sheets de personagens (com contorno preto), mapa da cidade (`city/`), UI.
- `vendor/phaser.min.js` — engine.
- `tools/build.py` — gera o `jogar.html` embutindo tudo (`python tools/build.py`; precisa de Pillow e, para compactar, de Node).
- `tools/smoke_test.py` — teste de fumaça no navegador (Playwright).
- `tools/slice_sheet.py` — recorta sheets de assets gerados e remove o fundo magenta.
- `marca/` — ícone, logo, miniatura e fundo da tela inicial.
- `CREDITOS.md` — origem e licença de cada arte.
- `docs/` — prompts para gerar novos assets e capturas de tela.
- `MAPA-DO-CODIGO.md` — resumo do código: onde fica cada sistema e as fórmulas.
- `tools/balanceamento.js` — simulador das classes (`node tools/balanceamento.js`).
- `CHANGELOG.md` — histórico de mudanças.

## Controles
- Tela inicial: Enter, Espaço ou clique em Jogar
- Celular: detectado sozinho. Direcional à esquerda, botões à direita e toque no item para ver as ações. No computador, `?celular=1` no endereço mostra a mesma interface.
- Movimento: setas / WASD. Interagir e pegar itens: E. Esquiva: Espaço.
- Habilidade da classe: Q. Relíquia de chefe: F. Absorver fantasmas (Ceifador): segurar R. Mochila: H. Pausa: Esc. Voltar à cidade sem perder a expedição: ícone da casa, no canto.
