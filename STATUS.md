# Situação atual do projeto

Última atualização: v0.12 (acessórios equipáveis).

## Resumo

Jogo bullet heaven em Phaser 3, com cidade 2.5D, expedições em hordas, chefes e três classes.
O código está em `src/`; `jogar.html` é gerado por `tools/build.py` e funciona com duplo clique.
Na v0.11 o jogo foi aberto em navegador (Chromium headless) e passou no `tools/smoke_test.py`.
Não existe cobertura de teste além desse teste de fumaça.

## Lotes

1. Ícones e tooltip de itens: pronto (v0.4).
2. Inventário em abas (equipamento com silhueta, mochila em grade) e banco: pronto. O banco ganhou ícones, tooltips e aba de depósito na v0.11.
3. Drops mais raros no início: pronto (v0.11).
4. Waves mais rápidas, fortes e graduais: pronto (v0.11), valores ainda sem playtest de balanceamento.
5. Boss a cada 7 hordas com minions: pronto (v0.5).
6. HUD: barras centrais, contador de dano, fantasmas, círculo de esquiva e barra da Q: pronto (v0.11).
7. Fantasmas com aparência e ataque do monstro de origem: pronto (v0.11).
8. Pontos de atributo e de skill: já existiam. Salvamento a cada 10 hordas: pronto (v0.11).

## Acessórios (v0.12)

5 slots pequenos (`acc1`..`acc5`), item com `slot: accessory`, 5 tipos x 5 raridades (`drop_acc_<tipo>_<1..5>`). Ícones são emoji (o atlas de ícones não tem sprites de joias/livros).

## Pontos de atenção

- Balanceamento (waves, drops, vida dos fantasmas) precisa de playtest humano.
- `game.js` continua em um único arquivo, com nomes curtos de variáveis.
- Os sprites são de terceiros; as licenças ainda precisam ser verificadas.
- O `inventario.py` lista nomes de itens gerados por template (ex.: `Arma ${tn}`).
- Goblin, Cogumelo, Olho Voador e Esqueleto têm só a sheet de ataque; as outras animações são derivadas.
- Só o Ceifador cria fantasmas.

## Como trabalhar

1. Edite `src/game/game.js` ou `src/styles/style.css`.
2. Para testar com as pastas: `python -m http.server 8000` e abra `dev.html`.
3. Gere o jogável: `python tools/build.py`.
4. Rode `python tools/smoke_test.py` (precisa de Playwright e Chromium).
5. Se mexeu em cenas, textos ou sprites: `python tools/inventario.py`.
6. Registre no `CHANGELOG.md` e faça commit.
