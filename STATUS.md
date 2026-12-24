# Situação atual do projeto

Última atualização: monstros originais de volta, almas com runas, porta mística e portões de 100 em 100 (ver `CHANGELOG.md`, não lançado). O resumo do código está em `MAPA-DO-CODIGO.md`.

## Onde paramos (24/12/2026)

- **Falta:** testar num celular de verdade (só houve emulação); teste com gente jogando; conferir as licenças pendentes do `CREDITOS.md`, agora também a das runas.
- **Medição com o robô** (horda em que ele cai, uma partida por caso): sem equipamento 7; equipamento 5, Vanguarda 167, Arcanista 77 e Ceifador (absorvendo fantasmas) ainda vivo na 250; equipamentos 8 e 10, Vanguarda ainda viva na 337. Cada horda leva uns 20 s.
- **Portões** (vitórias em 12; Vanguarda / Ceifador / Arcanista): portão 1, 12/10/5; portão 5, 12/5/12; portão 10, 5/2/1. O robô não absorve fantasmas, o que prejudica o Ceifador.
- **Próximo passo:** ligar o GitHub Pages (ver `README.md`), instalar no celular e jogar até o portão 1.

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
