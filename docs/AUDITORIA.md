# Consolidação e qualidade — relatório técnico

Ciclo guiado pelas Diretrizes Técnicas de Desenvolvimento. Nenhum conteúdo, sistema ou arte foi removido, e os saves antigos continuam valendo.

## Dependências entre sistemas

`sf` (sessão) é a dona do perfil: XP (`is`), classe (`nc`), itens (`al`), ouro (`ul`) e portais (`cu`) só gravam por ela. `dm` simula a luta sem conhecer tela, som ou save; `dh` e `AvCena` desenham; os menus (`da`) chamam a sessão. O som só observa a simulação (`criaOuvido`), então não a altera.

## Registro de problemas

| Gravidade | Problema | Causa | Correção | Validação |
|---|---|---|---|---|
| Crítica | Save danificado era trocado por um jogo novo, sem aviso | Leitura que rejeitava o perfil inteiro | `perfil.js` conserta campo a campo; cópia de segurança e resgate por slot | `testar_sessao.js`, `testar_saves.py` |
| Crítica | Um campo inválido travava a abertura | Falta de validação | idem | idem |
| Alta | Armazenamento cheio escondia o save | Exigia gravar para poder ler | Leitura separada da gravação | `testar_sessao.js` |
| Alta | Duas abas apagavam o progresso uma da outra | Sem controle de concorrência | A aba antiga para de gravar e avisa | `testar_saves.py` |
| Alta | Trocar de classe com a mochila cheia deixava o herói sem arma | Equipamento sem lugar para ir | Excedente vai para o banco | `testar_sessao.js` |
| Alta | Vanguarda, Arcanista e Templário paravam na horda 7 no começo do jogo | Primeiro chefe Colossal forte demais | Primeiro chefe mais leve; Arcanista com +2 de Vitalidade | Tabela abaixo |
| Média | Portão travava se a recompensa única já existisse | Erro tratado como falha total | Recompensa repetida é ignorada | `testar_sessao.js` |
| Média | Fechar o app perdia o progresso desde a última horda | Só salvava no fim da horda | Salva e pausa ao sair da tela | `testar_saves.py` |
| Média | Toque rápido de tecla se perdia com o jogo lento | `JustDown` do Phaser | Fila de teclas e `tocou()` | `testar_cidade.py` |
| Média | "Encerrar expedição" sem confirmação; Esc fechava todas as janelas | — | Pergunta antes; Esc fecha só a de cima | Teste de fumaça |
| Média | Empurrão dos monstros consumia 38% do cálculo | Comparação de todos com todos | Varredura ordenada: passo de 1,40 para 0,50 ms | `testar_resistencia.js` |
| Média | Jogo sem nenhum som | Não existia | `som.js`: 27 efeitos gerados na hora, com volume e mudo | `testar_som.js` |
| Média | Celular em pé: abas cortadas; frasco sobre a ação; logotipo sob o botão Jogar | CSS | Corrigidos | `testar_telas.js`, 6 tamanhos |
| Baixa | Números sem milhar, comprar só com o botão direito, letras de 10 px | — | Corrigidos | `testar_telas.js` |

## Balanceamento (robô, 15 partidas por classe, nível 0 e sem equipamento)

Horda em que a partida típica termina, limitada à 30. Com o tempo de medição menor na segunda coluna, foram 4 a 7 partidas por classe.

| Classe | Antes | Depois |
|---|---|---|
| Vanguarda | 9 | 14 |
| Arcanista | 7 | 14 |
| Templário | 7 | 20 |
| Caçador | 14 | 18 |
| Paladino, Druida, Ceifador | 28 a 31 | não medidos de novo |

Do nível 20 com equipamento 5 em diante, as sete classes passam da horda 55 (limite de tempo da medição). Nos portões com o conjunto do chefe anterior, as lutas medidas duram de 68 a 129 s; o caso mais difícil é o Ceifador no portão 10 (7 vitórias em 14).

## Pendências

- Teste com pessoas e em aparelhos de verdade: aqui só houve emulação.
- Ceifador, Druida e Paladino seguem mais fortes no começo.
- Economia de fim de jogo (acima da horda 60) não foi medida.
- Não há música, só efeitos.
