# Survivors — Cidade 2.5D (Bullet Heaven)

Jogo de navegador no estilo bullet heaven, feito com Phaser 3.

## Jogar

Abra **`jogar.html`** no navegador (duplo clique). Ele é um arquivo único, com tudo embutido.

## Estrutura

```
jogar.html            jogo completo em um arquivo (gerado pelo build)
dev.html              página de desenvolvimento (carrega src/ e assets/)
vendor/
  phaser.min.js       Phaser 3.90.0 (biblioteca oficial, separada do jogo)
src/
  game/game.js        código do jogo (formatado; o Phaser não está mais aqui)
  styles/style.css    estilos (painéis, botões, HUD)
assets/
  hero/ monsters/     sprites de herói e monstros (animações por estado)
  hud/                elementos da interface (slot de alma)
  sprites/            PNGs usados no jogo (NPCs, tiles, ícones, portal)
tools/
  build.py            gera jogar.html a partir de dev.html + src/ + assets/
  inventario.py       gera docs/INVENTARIO.md automaticamente
  smoke_test.py       teste de fumaça no navegador (Playwright)
  asset-map.json      liga cada data URI ao arquivo PNG correspondente
docs/
  INVENTARIO.md       lista de cenas, texturas, animações, controles e textos
```

Para a situação atual do projeto, veja [STATUS.md](STATUS.md).

## Fluxo de trabalho

1. Edite `src/game/game.js` ou `src/styles/style.css`.
2. Para testar com os caminhos de pasta, rode um servidor local na raiz e abra `dev.html`:
   `python -m http.server 8000` e acesse http://localhost:8000/dev.html
3. Gere o arquivo jogável: `python tools/build.py`
4. Teste: `python tools/smoke_test.py` (requer `pip install playwright` e `playwright install chromium`)
5. Atualize o inventário, se mexeu em cenas, textos ou sprites: `python tools/inventario.py`
6. Registre a mudança em `CHANGELOG.md` e faça commit.

Obs.: `game.js` referencia os sprites por caminho (`assets/sprites/...`). O build troca esses
caminhos por data URIs e embute o Phaser, por isso `jogar.html` funciona sem servidor.

## Limitações conhecidas

- O código do jogo foi recuperado do arquivo compilado e formatado, mas ainda está em um
  único arquivo. Os nomes de variáveis são curtos (vieram do build). Separar em módulos
  por cena e sistema é a próxima etapa de organização.
- O jogo abre e passa no teste de fumaça (Chromium headless). Não há playtest de balanceamento.
- Licenças dos assets (sprites de terceiros) devem ser verificadas antes de publicar.
