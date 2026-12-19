# Situação atual do projeto

Última atualização: versão v0.3 (Phaser separado, código formatado).

## Resumo

O jogo está em um único arquivo jogável (`jogar.html`) e também em um repositório organizado
por pastas. O código foi recuperado do HTML compilado e não tem a estrutura original.
**Nada disso foi testado em navegador ainda.** Validamos apenas sintaxe e geração dos arquivos.

## O que está pronto

- `jogar.html`: arquivo único com Phaser, código e sprites embutidos. Gerado por `tools/build.py`.
- `vendor/phaser.min.js`: Phaser 3.90.0 oficial, separado do código do jogo.
- `src/game/game.js`: código do jogo formatado (cerca de 275 KB), em um único arquivo.
- `src/styles/style.css`: estilos da interface.
- `assets/sprites/`: 19 PNGs nomeados (heróis, monstros, NPCs, portal, estátua, tiles e atlas de ícones).
- `docs/INVENTARIO.md`: lista gerada automaticamente de cenas, texturas, animações, controles e textos.
- `tools/build.py`: gera `jogar.html` a partir de `dev.html`, `src/`, `vendor/` e `assets/`.
- `tools/inventario.py`: regenera `docs/INVENTARIO.md`.

## O que ainda não está feito

- O código do jogo não está dividido em módulos (uma cena ou sistema por arquivo).
  Os nomes de variáveis são curtos porque vieram do build.
- Ainda não existe teste automatizado do jogo.
- O jogo não foi testado em navegador nesta reorganização.

## Riscos conhecidos

- O Phaser agora é carregado da biblioteca oficial, e não do código embutido. A versão é a mesma
  (3.90.0), mas é a principal mudança que pode causar erro.
- Os sprites são de terceiros. As licenças ainda precisam ser verificadas antes de publicar.

## Próximos passos sugeridos

1. Abrir `jogar.html` e checar se o jogo inicia. Se der erro, copiar a mensagem do console (F12).
2. Confirmar que cidade, expedição e chefe funcionam.
3. Dividir `game.js` em módulos por cena e sistema.
4. Verificar licenças dos assets.

## Como trabalhar

1. Edite `src/game/game.js` ou `src/styles/style.css`.
2. Para testar com as pastas, rode um servidor na raiz (`python -m http.server 8000`) e abra `dev.html`.
3. Gere o arquivo jogável com `python tools/build.py`.
4. Registre a mudança em `CHANGELOG.md` e faça commit.
