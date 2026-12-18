# Plano de evolução: relatório por etapa

Este documento segue o "Prompt mestre de evolução" do Vida na Ilha. Cada etapa entrega uma versão jogável (`index.html`), com o que funciona, os arquivos alterados, como rodar e testar, os testes e medições feitos de verdade, as limitações e os próximos passos.

Release de referência: **v15**, commit `0032de7`, guardada sem alterações em `src/base/vida-v15.html`.

---

## P0 · Fundação (versão 16)

### O que funciona

- **Build reproduzível:** `python3 tools/build.py` monta o `index.html` a partir da v15 e dos módulos de `src/`:
  - `src/events`: barramento de eventos e ganchos;
  - `src/engine`: relógio;
  - `src/economy`: extrato;
  - `src/save`: salvamento;
  - `src/ui`: sprites e telas do celular;
  - `src/patches`: ligações exatas no código antigo.
- **Relógio único:** toda passagem de tempo passa por `advanceTime(minutos, motivo)`, e a virada de dia só existe em `dayRollover()`. Isso vale para andar na rua, dormir, trabalhar pulando o tempo e andar de ônibus.
- **Extrato (`transact`):**
  - todo movimento de dinheiro no modo vida vira lançamento em centavos inteiros, com dia, hora, categoria e origem;
  - o código novo usa `transact({id, amountCents, category, source, note})`, que é idempotente;
  - a conferência (abertura + lançamentos = saldo) aparece no Banco e na aba Jogo.
- **Save versionado:**
  - as chaves antigas foram mantidas; as novas são `schemaVersion: 2`, `seed`, `worldDay`, `player`, `ledger`, `portraits`, além de `npcDeltas`, `events` e `progress`, preparadas para a P1;
  - a migração v1 → v2 é uma função pura, e há validação de tipos e limites;
  - um save inválido nunca é descartado em silêncio: o jogo avisa, guarda o arquivo em `ilhagt-save-problema` e usa o backup;
  - há backup automático a cada virada de dia, mais exportação e importação em JSON (arquivo ou texto).
- **Eventos de domínio:** `emit`/`subscribe` com `GAME_NEW`, `GAME_LOADED`, `DAY_STARTED`, `WORK_COMPLETED`, `BILL_PAID`, `NPC_JOB_CHANGED`, `RELATION_CHANGED` e `TX`.
- **Sprites do ZIP:**
  - ficam em `assets/` (PNG originais, manifest, atlas e créditos), com miniaturas WebP de 192 px em `assets/sprites/thumb`;
  - retratos fixos por morador aparecem nos Contatos e nas falas;
  - ícones aparecem em bicos, cursos, imóveis, GPS, lazer, banco e perguntas;
  - se uma imagem faltar, aparece um ícone de texto no lugar.

### Arquivos

- **Novos:**
  - `tools/build.py`
  - `src/base/vida-v15.html`
  - `src/legacy/*`
  - `src/patches/p0.py`
  - `src/events/bus.js`, `src/events/hooks.js`
  - `src/engine/clock.js`
  - `src/economy/ledger.js`
  - `src/save/save.js`
  - `src/ui/sprites.js`, `src/ui/sistema.js`
  - `assets/**`
  - `tests/p0.test.js`, `tests/regressao.test.js`, `tests/perf.test.js`
  - `docs/AUDITORIA.md`, `docs/ETAPAS.md`
- **Alterados:** `index.html` (gerado), `README.md`, `.gitignore`.

### Testes executados (Chromium 1100×650 e iPhone 13 emulado, 390 px)

- `tests/p0.test.js` (24 verificações, todas ok):
  - virada única à meia-noite andando, dormindo e num turno simulado;
  - contas de domingo idênticas por dois caminhos (dormindo e andando, a partir do mesmo save);
  - `transact` idempotente;
  - save novo recarrega dinheiro, emprego, contatos, extrato e semente;
  - save v15 migra sem perder dinheiro, casa e emprego;
  - save corrompido é preservado e o backup é usado;
  - importação válida aceita e inválida recusada;
  - eventos de domínio emitidos;
  - retratos e ícones carregam, e o ícone de texto aparece se a imagem faltar;
  - sem erros de página.
- `tests/regressao.test.js` (desktop e 390 px, todas ok):
  - nova partida, andar, dirigir o próprio carro, trabalhar e receber, comprar comida;
  - as 13 abas do celular abrem;
  - dormir até o dia seguinte;
  - salvar e carregar;
  - sem erros.
- Testes antigos de v12 a v15 (bicicleta, casa, GPS, ônibus, estresse, lazer, ferro-velho): sem erros.

### Medições (`tests/perf.test.js`, mesmo cenário, Chromium sem GPU)

| | v15 | v16 |
|---|---|---|
| Inicialização | 6,1 s | 6,1 s |
| Quadros/s parado / andando | 3,2 / 3,4 | 3,0 / 3,4 |
| Memória JS | 133 MB | 141 MB |
| Draw calls | 143 | 144 |

O ambiente de teste desenha por software (SwiftShader). Os números comparam versões entre si; não dizem quantos quadros um celular real fará. Não houve teste em Safari/iOS real.

### Limitações

- O extrato só existe a partir da primeira sessão na v16. Saves antigos começam com o saldo atual como abertura.
- A categoria dos gastos antigos é deduzida da função que mexeu no dinheiro. Um gasto feito dentro de um temporizador sem origem conhecida cai em "Outros".
- As 15 funções antigas mortas (auditoria) continuam no arquivo; serão removidas quando houver testes equivalentes.
- A exportação por download depende do navegador. Dentro do visualizador do Claude, use "Copiar save".

### Próximos passos

Etapa P1, a Ilha viva: memórias e confiança por contato, agenda e encontros respeitando o expediente dos moradores, motor de eventos com escolhas e consequências, contatos com retrato, fatos e ações, e a vertical slice de 7 dias.
