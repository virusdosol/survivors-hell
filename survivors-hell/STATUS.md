# Situação atual do projeto

Última atualização: versão v0.10 (bosses flutuantes, hitbox, escolha de melhorias com teclas 1/2/3).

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

## Lote 1 (v0.4) — feito, não testado no navegador
- Ícones de armas e armaduras do pacote Raven, com variação por item.
- Tooltip com nome colorido e status ao passar o mouse.
- Slots vazios sem texto.
- Menu de clique direito (equipar, guardar, vender, dropar) já existia no código, não foi alterado.

## Lotes pendentes
2. Inventário em abas (5 slots equipáveis + silhueta; mochila em grade) e banco.
3. Drops mais raros no início.
4. Waves mais rápidas, mais fortes e com crescimento gradual.
5. Boss a cada 7 waves com minions: FEITO em v0.5 (não testado no navegador).
6. HUD (barras no meio, contador de dano e fantasmas, círculo de sprint, barra da skill Q).
7. Fantasmas com aparência e ataque do monstro de origem.
8. Pontos de skill e atributos, salvamento a cada 10 waves.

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
