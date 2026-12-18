# Auditoria do código (base v15, antes da etapa P0)

Feita sobre `src/base/vida-v15.html` (commit `0032de7`, 9,85 MB, release de referência). O jogo roda inteiro em um HTML único, sem CDN: Three.js r160 embutido, dados do OpenStreetMap embutidos (ODbL), carro-conceito glTF da Khronos (CC BY 4.0). Não há dependência de rede depois que a página carrega.

## Como a v15 era montada

Cada versão anterior aplicava, em ordem, patches de texto (`patchN.py`) e acrescentava módulos JS (`vida10.js`, `vida11.js`, …) a um HTML original. Esses fontes estão em `src/legacy/` só para consulta. A partir da v16, `tools/build.py` parte da v15 empacotada e aplica os módulos novos de `src/`. O resultado é reproduzível.

## Funções redefinidas (v10 → v15)

Cada evolução renomeava a função antiga com sufixo e declarava uma nova. Das 579 funções do jogo, 23 têm versões antigas:

| Função efetiva | Versão antiga | Situação da antiga |
|---|---|---|
| busCands | busCands10 | chamada (fallback sem rede de ônibus) |
| casaOpen | casaOpen10 | chamada (wrapper da bicicleta) |
| dealerStock | dealerStock10 | chamada (ferro-velho usa a própria) |
| gpsSet | gpsSet11 | chamada (8 lugares) |
| vidaContext | vidaContext11 | chamada; vidaContext10 morta |
| vidaNeeds | vidaNeeds10 | chamada (estresse e comida automática) |
| vidaSkip | vidaSkip10 | chamada (estresse do lazer) |
| vidaTabs | vidaTabs11 | chamada; vidaTabs10 morta |
| casaClose, vidaApply, vidaBar, vidaBusMenu, vidaClockOut, vidaDay, vidaHomeDeal, vidaInterview, vidaMakeJob, vidaObj, vidaPay (10 e 11), vidaPromote, vidaTalkMenu, vidaVagas, workday | …10 | **mortas**: nunca chamadas |

As versões mortas continuam no arquivo. Elas só serão removidas quando houver testes equivalentes, como pede o plano. Na P0 elas não foram tocadas.

## Estado global

| Objeto | Conteúdo | Salvo em |
|---|---|---|
| `CLK` | minuto do dia, dia, escala | save `min`, `day` |
| `DI` | estado do herói, dinheiro operacional (`DI.money`), linhas de fala | `vida.money` |
| `VIDA` | vida do jogador: necessidades, emprego, casa, carro, contatos (`rel`), família, dívidas, diário | save `vida` |
| `POP` | moradores em typed arrays; só as mudanças vão para o save (`pop`) | save `pop` |
| `NET` | rede de ônibus (recalculada, não salva) | — |

## Pontos sensíveis encontrados

- **Relógio:** havia dois caminhos de virada de dia, com código copiado: `popClock()` (tempo real na rua) e `vidaSkip10()` (pular tempo). Na P0 os dois passaram a usar `advanceTime()` e `dayRollover()`.
- **Dinheiro:** 57 lugares alteram `DI.money` diretamente, em 46 funções, e não havia extrato. A P0 não reescreveu esses lugares (risco alto). Um acessor em `DI.money` registra cada mudança no extrato, com a categoria lida da função que a fez. O código novo usa `transact()`.
- **Save:** `savedGame()` descartava em silêncio qualquer save que não fosse `v:1` ou que não abrisse. Não havia backup nem exportação.
- **Aleatoriedade:** a população usa hash determinístico (`hh`) por dia. `Math.random` aparece só em detalhes visuais e em falas. O mundo é o mesmo em toda partida; a P0 acrescentou uma semente por partida para os sistemas novos (`srand`).
