# Situação atual do projeto

Última atualização: labirinto dos chefes, expedição com pausa, Tecelã de Almas, poderes novos e HUD refeito (ver `CHANGELOG.md`, não lançado). O resumo do código está em `MAPA-DO-CODIGO.md`.

## Onde paramos (24/12/2026)

- **Falta:** teste com gente jogando; conferir as licenças pendentes do `CREDITOS.md`; sprites dos .zips do dono (não recebidos).
- **Medição com o robô** (horda em que ele costuma cair): sem equipamento 7 a 10; equipamento 5, 20 a 25; equipamento 8, 25 a 28; equipamento 10 com almas de nível 4, 35.
- **Portões** (vitórias em 12; Vanguarda / Ceifador / Arcanista): portão 1, 3/9/6; portão 5, 8/8/4; portão 10, 3/0/2.
- **Próximo passo:** jogar as hordas 1 a 15 e o portão 1, para sentir a dificuldade.

## Resumo

Jogo bullet heaven em Phaser 3, com cidade 2.5D, expedições em hordas, chefes e três classes.
O código está em `src/`; `jogar.html` é gerado por `tools/build.py` e funciona com duplo clique.
Na v0.11 o jogo foi aberto em navegador (Chromium headless) e passou no `tools/smoke_test.py`.
Além do teste de fumaça, `node tools/balanceamento.js` simula hordas e portais com as três classes.

## Lotes

1. Ícones e tooltip de itens: pronto (v0.4).
2. Inventário em abas (equipamento com silhueta, mochila em grade) e banco: pronto. O banco ganhou ícones, tooltips e aba de depósito na v0.11.
3. Drops mais raros no início: pronto (v0.11).
4. Waves mais rápidas, fortes e graduais: pronto (v0.11), valores ainda sem playtest de balanceamento.
5. Boss a cada 7 hordas com minions: pronto (v0.5).
6. HUD: barras centrais, contador de dano, fantasmas, círculo de esquiva e barra da Q: pronto (v0.11).
7. Fantasmas com aparência e ataque do monstro de origem: pronto (v0.11).
8. Pontos de atributo e de skill: já existiam. Salvamento a cada horda vencida.

## Acessórios (v0.12)

3 espaços (`acc1` a `acc3`), item com `slot: accessory`, 5 tipos. Cada um tem ícone próprio em `assets/sprites/icones.png`.

## Pontos de atenção

- Balanceamento medido com robô; ainda precisa de playtest humano.
- `game.js` continua em um único arquivo, com nomes curtos de variáveis.
- Origem e licença de cada arte em `CREDITOS.md`; heróis, NPCs, parte dos monstros e cidade ainda precisam de verificação.
- O `inventario.py` lista nomes de itens gerados por template (ex.: `Arma ${tn}`).
- Só o Ceifador cria fantasmas.

## Como trabalhar

1. Edite `src/game/game.js` ou `src/styles/style.css`.
2. Para testar com as pastas: `python -m http.server 8000` e abra `dev.html`.
3. Gere o jogável: `python tools/build.py`.
4. Rode `python tools/smoke_test.py` (precisa de Playwright e Chromium).
5. Se mexeu em cenas, textos ou sprites: `python tools/inventario.py`.
6. Registre no `CHANGELOG.md` e faça commit.
