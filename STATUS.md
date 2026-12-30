# Situação atual do projeto

Última atualização: recomeço geral dos jogos salvos, renascimento único e a missão da 3ª classe nos quatro mapas. Relatório e pendências em `docs/AUDITORIA.md`; resumo do código em `MAPA-DO-CODIGO.md`.

## Onde paramos (30/12/2026)

- **Missão da 3ª classe com o robô:** Vigília e Sombra em `SO_RITO=1 node tools/balanceamento.js`; Cervo Oco 78 a 155 s e Viúva de Pedra 36 a 91 s, quase sempre com vitória; a Vigília vence 11 ou 12 em 12 e a Sombra 5 a 12 em 12, conforme a classe. Falta alguém jogar a missão inteira.
- **Falta:** testar num celular de verdade (só houve emulação); teste com gente jogando; conferir as licenças pendentes do `CREDITOS.md`, agora também a das runas.
- **Medição com o robô** (horda em que ele cai, uma partida por caso): sem equipamento 7; equipamento 5, Vanguarda 167, Arcanista 77 e Ceifador (absorvendo fantasmas) ainda vivo na 250; equipamentos 8 e 10, Vanguarda ainda viva na 337. Cada horda leva uns 20 s.
- **Portões** (vitórias em 6, com o conjunto do chefe anterior a partir do 2º; Vanguarda / Ceifador / Arcanista): portão 1, 3/5/3; portões 2, 3, 5 e 7, sempre 6/6/6; portão 10, 5/5/6. Um golpe tira 11 a 22% da vida.
- **Aventuras** (`tools/balanceamento_aventuras.js`, 6 lutas por caso): os chefes finais foram endurecidos. O robô passou de vencer tudo com 3 frascos sobrando para lutas de 70 a 145 s em que quase sempre gasta os frascos, e perde algumas.
- **Próximo passo:** jogar no celular de verdade até o portão 1.

## Resumo

RPG de ação em Phaser 3: uma cidade liga a expedição em hordas, o labirinto dos chefes e duas aventuras (Vale das Runas e Castelo Carmesim), com 16 classes.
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
- Origem e licença de cada arte em `CREDITOS.md`; NPCs da cidade e parte dos monstros ainda precisam de verificação.
- O `inventario.py` lista nomes de itens gerados por template (ex.: `Arma ${tn}`).
- Só o Ceifador cria fantasmas.

## Como trabalhar

1. Edite `src/game/game.js` ou `src/styles/style.css`.
2. Para testar com as pastas: `python -m http.server 8000` e abra `dev.html`.
3. Gere o jogável: `python tools/build.py`.
4. Rode `python tools/smoke_test.py` (precisa de Playwright e Chromium).
5. Se mexeu em cenas, textos ou sprites: `python tools/inventario.py`.
6. Registre no `CHANGELOG.md` e faça commit.
