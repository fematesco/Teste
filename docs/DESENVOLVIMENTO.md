# Vida na Ilha · guia de desenvolvimento

## 1. Visão geral

- O jogo é **um arquivo HTML** (Three.js embutido) montado a partir de uma base em `src/base/` e de **módulos** em `src/`.
- **Base atual, desde a v23:** `src/base/vida-v23.html`, o HTML que foi evoluído em outra IA sem os módulos e com os patches já aplicados.
- **Trazer de volta uma versão editada fora do repositório:** separe-a pelos marcadores `// ===== módulo: … =====`. Cada trecho volta para o seu arquivo em `src/`, e o resto vira a nova base. Retire a linha `<script src="ai.config.local.js" …>`, porque o build a acrescenta sozinho.
- O build é determinístico: o mesmo `src/` gera sempre os mesmos bytes.
- Não há bundler nem npm no jogo. Node e Playwright servem apenas para os testes.

```
src/base/vida-v23.html     base atual (v22 evoluída em outra IA, com os patches já aplicados; não editar à mão)
src/base/vida-v15.html     release de referência antiga
src/patches/*.py           trocas exatas no código da v15 (R(a, b): a precisa existir uma única vez);
                           com a base v23 elas não rodam mais (PATCHES_NA_BASE = True)
src/<área>/*.js            módulos inseridos antes do âncora, na ordem de STEPS
tools/build.py             monta index.html (com IA) e vida-na-ilha-sem-ia.html (sem IA)
tools/icones.py            gera icons/icone-192.png e icone-512.png
server/worker.js           proxy da IA (Cloudflare Worker) com o segredo GEMINI_API_KEY
tests/*.test.js            testes de navegador (Playwright + Chromium)
docs/                      ETAPAS (relatório por etapa), IA, AUDITORIA, MANUAL, este guia
```

## 2. Build

```
python3 tools/build.py            # index.html, vida-na-ilha-sem-ia.html, manifest.webmanifest, sw.js
python3 tools/build.py --pacote   # + dist/vida-na-ilha/ e dist/vida-na-ilha.zip
```

- **Ordem de montagem:** a lista `STEPS` define a ordem. Os tipos são:
  - `patch`: executa um `.py` com `R(a, b)` e `R_after(âncora, a, b)`;
  - `js`: insere o arquivo inteiro;
  - `js-ia`: entra só na versão com IA.
- **Dependências:** um módulo pode usar tudo o que foi definido antes dele, mas nada do que vem depois.
- **Travas de segurança:**
  - o build aborta se a saída contém `AIza` ou a chave do `ai.config.local.js`;
  - o `--pacote` também recusa qualquer `*.local.js` e varre todos os arquivos do `dist/`.
- **Versões:**
  - `index.html` é a principal (com IA). Para teste privado, carrega `ai.config.local.js` se ele estiver ao lado; esse arquivo é ignorado pelo Git;
  - `vida-na-ilha-sem-ia.html` não tem o código do provedor;
  - para publicar a IA, use o Worker (`docs/IA.md`) e nunca o modo direto.
- **PWA:**
  - `src/pwa/manifest.webmanifest` e `src/pwa/sw.js` são copiados para a raiz;
  - a versão do cache é o hash dos dois builds, então todo build novo invalida o cache antigo;
  - o `sw.js` nunca guarda `ai.config.local.js` nem requisições de outra origem.

## 3. Como os módulos se ligam ao jogo

- **Embrulhar funções:** é a forma preferida.

  ```js
  { let f0 = vidaVagas; vidaVagas = function () { let L = f0.apply(this, arguments); /* ajusta */ return L } }
  ```

  - Use isso para `v6Draw` (quadro a quadro), `toast`, `sfx`, `casaBuild`, `agAttend`, `famOnde` e outras.
  - Dê um nome único ao embrulho de `v6Draw` (`v6Draw25`, `v6Draw40`…) e sempre chame o original primeiro.
- **Patches (`src/patches/*.py`):** só quando é preciso mudar uma expressão no meio do código da v15, por exemplo os limites de carros e pessoas lidos de `window.GFX_*`.
- **Celular:** `PH_EXT.push((aba, html, {btn, acts, row}) => html)` acrescenta conteúdo a qualquer aba. Registre os cliques em `acts[id]`.
- **Salvamento:**
  - `savePart(chave, save, load, reset)` registra o estado do módulo no save (`localStorage 'ilhagt-save'`, `schemaVersion: 2`);
  - mudar o formato exige uma migração pura em `SAVE_MIGRATIONS`;
  - configurações do aparelho, que não entram no save, ficam em chaves próprias: `vidaGfx`, `vidaA11y`, `vidaAmb`, `vidaClimaFx`.
- **Eventos:** `emit(tipo, dados)` e `subscribe(tipo, fn)`. Os principais:

| Área | Eventos |
| --- | --- |
| Partida | `GAME_NEW`, `GAME_LOADED`, `DAY_STARTED`, `TIME_SKIPPED` |
| Dinheiro | `TX`, `BILL_PAID`, `BUSINESS_BOUGHT`, `BUSINESS_SALES` |
| Trabalho | `WORK_COMPLETED`, `GIG_DONE`, `DELIVERY_*`, `MANUAL_STARTED`, `MANUAL_SHIFT_DONE`, `SKILL_GAINED`, `SKILL_MILESTONE`, `PROMOTION_ACCEPTED`, `RETIRED` |
| Pessoas | `NPC_MET`, `NPC_LIFE`, `NPC_JOB_CHANGED`, `RELATION_CHANGED`, `TRUST_CHANGED`, `MEMORY_ADDED` |
| Agenda | `APPT_SCHEDULED`, `APPT_ATTENDED`, `APPT_MISSED`, `APPT_CANCELLED`, `VISIT_ENDED` |
| Mundo | `CAL_STARTED`, `CAL_ENDED`, `CAL_ATTENDED`, `EVENT_OFFERED`, `EVENT_RESOLVED`, `EVENT_EXPIRED`, `PLAYER_IN_NEWS` |
| Família | `KID_PHASE`, `SUCCESSION`, `PET_ADOPTED`, `PET_WALK`, `RECIPE_COOKED`, `FISHING_DONE` |
| Sistema | `RIDE_STARTED`, `RIDE_DONE`, `GFX_PROFILE`, `PWA_READY`, `FACT_LOGGED`, `STORY_STEP` |

## 4. Convenções do mundo

- **Coordenadas:** o jogador está em `(x, t)` e o mundo em Three.js é `(x, y, −t)`.
  - `H(X, Z)` dá a altura do terreno; `base(X, Z)` dá o terreno cru (água abaixo de cerca de −0,25).
  - A frente do jogador é `(sin yaw, cos yaw)`.
- **Ruas:** segmentos `{x, z, sin, cos, len, w}`.
  - `near(X, Z)` dá a rua mais próxima.
  - `walkRoute(A, B)` dá a rota a pé.
  - Ponto lateral: `(r.x + r.sin·u + r.cos·L, r.z + r.cos·u − r.sin·L)`.
- **Tempo:** `advanceTime(min, motivo)` é o único jeito de passar o tempo, e `dayRollover()` vira o dia. `CLK.day` e `CLK.min` (minutos desde a meia-noite) dão a data e a hora.
- **Dinheiro:**
  - `transact({id, amountCents, category, source, note})` é idempotente pelo `id`;
  - nunca altere `VIDA.money` direto num módulo novo.
- **Aleatório reproduzível:** `srand(...chaves)` usa a semente da partida. Use-o em tudo o que precisa ser igual depois de carregar o save, como planos do dia, sorteios e aparência.
- **População:** `POP` (moradores, lugares, escolas, `nearPlaces`), `flow` (carros e pessoas na rua) e `staticCar(kind, cor, X, Z, ângulo, extra)` (carro parado; `keep: true` para não sumir longe).
- **Casa:** `CASA.scene`, `CASA.fam` (figuras que andam pela casa), `casaOpen()`, `casaClose()`, `casaBuild()`.

## 5. Desempenho

- **Perfis** (`src/ui/graficos.js`): Econômico, Equilibrado e Alto controlam:
  - o limite do pixel ratio e o piso da qualidade adaptativa;
  - as sombras e o tamanho do shadow map;
  - os limites de carros e pessoas;
  - a neblina, `cam.far`, o raio dos blocos de detalhe e a chuva.
  O modo automático detecta o aparelho (GPU, memória, núcleos) e desce um nível depois de 3 janelas de 4 s abaixo de 17 fps (ou de 24 fps no Alto).
- **Regras para código novo:**
  - nada de alocação por quadro: reaproveite vetores e geometrias, como `PET_GEO` em `pets.js`;
  - recalcule coisas caras em intervalos (0,5 a 1 s), não a cada quadro;
  - esconda malhas distantes (`visible = false`) em vez de removê-las e recriá-las.
- **Medição:** `node tests/perf.test.js` compara o tempo de abertura, os fps, a memória e as draw calls com a v15.

## 6. Acessibilidade e áudio

- **Acessibilidade** (`src/ui/acessibilidade.js`):
  - classes no `body`: `a11y-t115`, `a11y-t130`, `a11y-alto`, `a11y-calma`;
  - região `#a11yLive` (aria-live) e caixa de legendas `#a11yLeg`;
  - textos novos devem passar por `toast`, `vidaNote` ou `big`, que já são lidos pelo leitor de tela;
  - sons novos devem ganhar legenda em `A11Y_SONS` ou chamar `a11yLegenda(txt)`;
  - o remapeamento de teclas gera um `KeyboardEvent` sintético (`__a11y`) com a tecla original.
- **Som ambiente** (`src/audio/ambiente.js`):
  - camadas de ruído filtrado (mar, cidade, gente) no barramento `AMB.bus`, ligado ao `mix`;
  - sons curtos sintetizados: pássaros, grilos e batucada;
  - fica em silêncio com o som desligado, com o jogo pausado e dentro de casa.

## 7. Testes

- Todos os testes aceitam o HTML como argumento. Testes que abrem por caminho precisam de caminho absoluto:

  ```
  node tests/p4.test.js
  node tests/p4.test.js $PWD/vida-na-ilha-sem-ia.html
  ```

- Os testes usam Chromium com SwiftShader. Os fps medidos são de CPU, servem para comparar versões e não representam um aparelho real.

| Teste | Cobre |
| --- | --- |
| `regressao` | nova partida, andar, dirigir, trabalhar, comprar, dormir, salvar e carregar, celular em 390 px |
| `p0` … `p4` | uma etapa do plano cada (`docs/ETAPAS.md`) |
| `transito`, `ride`, `empresas`, `conversa` | sistemas específicos |
| `ai` | IA com provedor simulado; `ai-real` só roda com chave local |
| `perf` | desempenho comparado com a v15 |

## 8. Publicar

1. Rode `python3 tools/build.py` e os testes.
2. Faça o commit de `index.html`, `vida-na-ilha-sem-ia.html`, `manifest.webmanifest`, `sw.js` e `icons/`.
3. No GitHub Pages, a raiz do repositório já é o site: todos os caminhos são relativos.
4. Para a IA pública, publique o Worker (`server/`, `docs/IA.md`) e configure o endpoint. A chave fica só no segredo `GEMINI_API_KEY` do Worker.
5. Para outro servidor, use `python3 tools/build.py --pacote` e envie `dist/vida-na-ilha/`.
