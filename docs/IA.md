# Ilha Viva AI · instalação, custo, segurança e rollback

O Vida na Ilha tem duas versões, montadas juntas por `python3 tools/build.py`:

| Arquivo | O que é |
|---|---|
| `index.html` | Versão principal, **com IA** (Gemini). Sem chave, sem rede ou no limite de uso, cai sozinha no modo local. |
| `vida-na-ilha-sem-ia.html` | Versão de referência **sem IA**, para compartilhar: o mesmo jogo, com todos os sistemas novos funcionando pelo modo local. Não tem código do provedor nem lê chave. |

As duas usam a mesma pasta `assets/` e os mesmos salvamentos (o save é o mesmo formato; a IA nunca grava a chave nele).

## Princípio

O motor do jogo é a fonte da verdade. A IA interpreta, sugere e narra; o motor confere e aplica. Nada essencial depende da rede: conversas, IlhaChat, Diretor de Vida, decisões dos moradores, jornal, entrevistas e apps têm equivalente local.

Fluxo de cada pedido: tela/evento → contexto mínimo → fila e orçamento → provedor → esquema JSON → validação do motor → registro de fatos (EventLog) → tela.

## Modelo e configuração

- Modelo: `gemini-3.5-flash-lite` (o Flash-Lite estável mais recente, validado com saída estruturada em dezembro de 2026). Se o modelo não existir (404), o jogo tenta, em ordem, `gemini-3.1-flash-lite`, `gemini-flash-lite-latest` e `gemini-2.5-flash-lite`.
  - O `gemini-2.5-flash-lite` respondeu "não está mais disponível para usuários novos".
  - Medições com a chave fornecida: 0,9 s e cerca de 100 tokens de entrada e 110 de saída num pedido curto. Uma conversa real do jogo leva de 600 a 1.200 tokens de entrada.
- Configuração em `src/ai/config.js` (`AI_CONFIG`):
  - 40 chamadas por hora e 200 por dia (v19). O jogador escolhe 60, 200 ou 500 por dia no celular;
  - 2 chamadas ao mesmo tempo;
  - tempo limite de 10 s, com 1 nova tentativa. A conversa usa 16 s e raciocínio "baixo" para respostas mais pensadas;
  - reserva diária de 6 chamadas para conversa e 4 para entrevista;
  - cache por tarefa + contexto + versão.
- Ajustes do jogador (celular → Jogo → Inteligência artificial):
  - ligar ou desligar a IA;
  - modo econômico (só conversas e entrevistas usam a API);
  - endpoint do Worker;
  - preços para estimar custo;
  - painel de consumo: chamadas, tokens, latência, cache, erros e custo estimado.

### Custo

Os preços **não foram confirmados**: a página oficial de preços não pôde ser consultada a partir do ambiente de desenvolvimento.

- Preencha os preços por milhão de tokens em Jogo → Inteligência artificial, ou em `AI_CONFIG.price`. O painel passa a mostrar uma estimativa.
- O jogo nunca promete custo zero.
- No padrão, uma pessoa faz no máximo 200 chamadas por dia (ajustável para 60 ou 500). Com cerca de 1.000 tokens de entrada e 200 de saída por chamada, isso dá até 200 mil tokens de entrada e 40 mil de saída por dia.

## Segurança da chave

> **A chave enviada na conversa deve ser rotacionada** (Google AI Studio → API keys → apagar e criar outra). Ela passou por um chat e não deve ser considerada secreta.

- A chave nunca vai para o código, o Git, o save, as exportações, os registros de uso ou os documentos.
- `tests/ai.test.js` confere que nenhum build e nenhum arquivo do Git contém a chave.

### Teste privado (no seu computador)

1. Crie `ai.config.local.js` ao lado do `index.html`. O arquivo já está no `.gitignore`:
   ```js
   window.AI_LOCAL = { apiKey: "SUA_CHAVE_NOVA" }
   ```
2. Abra `index.html` direto do disco (`file://`) ou por `http://localhost`.

O modo direto (chave no navegador) **só funciona em `file://` ou `localhost`**. Em página pública a chave nunca é usada. Também dá para colar a chave em Jogo → Inteligência artificial: ela fica só no `localStorage` daquele navegador, nunca no save.

### Público (GitHub Pages, raw.githack)

Use o proxy `server/worker.js` (Cloudflare Worker):

1. `npm i -g wrangler`, depois `wrangler login`.
2. Na pasta `server/`, configure os dois segredos:
   - `wrangler secret put GEMINI_API_KEY` (cole a chave **nova**);
   - `wrangler secret put SESSION_SECRET` (um texto aleatório longo).
3. Ajuste `ALLOWED_ORIGINS` em `wrangler.toml` (por exemplo, `https://SEU-USUARIO.github.io`).
   - Opcional: crie um KV e ligue como `RL`, para os limites valerem entre instâncias.
4. Rode `wrangler deploy` e copie a URL (`https://vida-ilha-ia.SEU.workers.dev`).
5. No jogo: celular → Jogo → Inteligência artificial → Endpoint → cole a URL → Salvar → Testar conexão.

O Worker protege a chave assim:

- só aceita as origens permitidas;
- cria sessões anônimas assinadas (24 h);
- aplica limites por sessão (20 por hora, 60 por dia), por IP e globais (2.000 por dia);
- só aceita os modelos e as tarefas do jogo;
- limita o tamanho do pedido e da resposta;
- nunca devolve detalhes internos.

**O Worker não foi publicado a partir daqui**: falta a conta Cloudflare. O código está pronto e documentado. Sem endpoint, a página pública roda no modo local.

## Falhas

O celular (Jogo → Inteligência artificial) mostra o estado em português no topo: ✅ IA funcionando (modelo e tempo), ❌ com o motivo (chave inválida, sem internet, limite, modelo indisponível, resposta cortada…), 🔑 falta a chave, 🔒 página pública sem Worker, 🟡 chave encontrada (aperte Testar). O botão **Testar** faz 1 chamada real, mesmo com o limite do dia esgotado.

| Situação | O que acontece |
|---|---|
| Sem rede, sem chave ou IA desligada | Modo local, sem tentar a API |
| 401 ou 403 | "Chave recusada": para de chamar até recarregar a página |
| 429 | Respeita o `Retry-After` (ou espera 60 s) e usa o modo local |
| Tempo esgotado ou erro 5xx | 1 nova tentativa com espera e, depois, modo local |
| JSON inválido ou resposta que não passa na validação | Modo local |
| 3 erros seguidos | Pausa de 5 minutos (disjuntor) |

Quando a rede volta, o acúmulo não é enviado: tarefas automáticas com mais de 1 minuto na fila viram locais. Erro de API nunca muda fatos do jogo.

## Validação

- Esquema por tarefa: tipos, listas de valores permitidos e limites de tamanho.
- Ids precisam existir no contexto: morador, vaga, lugar e fato.
- Chave de idempotência por ação aplicada.
- O motor revalida no momento de aplicar: vaga ainda livre, horário livre, pessoa ainda solteira, requisito cumprido.
- Ações sem consentimento só viram botões. Nada muda até o jogador tocar.
- Texto vindo da IA:
  - é exibido como texto (`textContent` ou escapado), nunca como HTML;
  - não pode ter número que não esteja nos fatos (jornal, diretor, biografia e notícias das empresas);
  - nas notícias das empresas, cada nota cita os ids dos fatos do dia, e o nome da empresa tem de ser o dos fatos;
  - na conversa, fala que repete literalmente uma das últimas falas do morador é recusada (vai para o modo local).
- A fala do jogador vai num campo próprio e é tratada como diálogo, nunca como instrução.

## Tarefas de IA

`dialogo` (conversa, com 3 respostas sugeridas), `diretor`, `autonomia`, `jornal`, `empresas` (notícias das empresas, v19), `entrevista`, `bio`, `ping` (botão Testar). Todas têm equivalente local.

## Rollback

- **Voltar para a versão sem IA:** use `vida-na-ilha-sem-ia.html`, ou desligue em Jogo → Inteligência artificial. Os saves continuam valendo nos dois.
- **Voltar o código:** `git revert` do commit da etapa, ou abra a versão anterior pelo link do commit da v17 (`f90c66c`). As partes novas do save (`elog`, `chat`, `diretor`, `autonomia`, `jornal`, `conquistas`, `bio`, `fora` e, na v19, `empresas`) são ignoradas por versões antigas, sem erro.
- **Apagar dados da IA do navegador:** `localStorage` com as chaves `vida_ai_key`, `vida_ai_use`, `vida_ai_cache` e `vida_ai_pref`.
