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

---

## P1 · Ilha viva (versão 17)

### O que funciona

- **Moradores com jeito e rotina:**
  - cada morador tem quatro traços fixos (sociabilidade, ambição, organização, prudência), derivados da identidade dele, então o mesmo morador é sempre igual;
  - a agenda do morador (`npcBusy`) conhece o expediente e a folga da escala 5x1, a escola das crianças, o plantão noturno e o sono;
  - a ficha mostra a rotina: horário de trabalho, local, folga e quando dorme.
- **Relações em quatro medidas:**
  - **afinidade** é a que já existia (−100 a 100);
  - **confiança** sobe quando você cumpre o combinado e cai quando falta sem avisar;
  - **respeito** sobe quando você ajuda ou é promovido entre colegas;
  - **vínculo** pode ser conhecido, contato, amizade, colega de trabalho (mesmo emprego), parceiro ou desafeto.
- **Conversas no mesmo dia rendem cada vez menos:** a sequência de ganho é 100%, 60%, 35% e 20%. A competência de comunicação aumenta o ganho.
- **Reputação lenta por bairro e por profissão:** sobe ajudando na feira e em compromissos, cai faltando.
- **Memórias por contato:**
  - até 30 por pessoa, no formato `{id, type, day, actor, target, impact, textKey}`;
  - quando passa de 30, o jogo esquece primeiro o que é antigo e pequeno;
  - os tipos são: conheceu, compareceu, ajudou, faltou, desmarcou, recusou, emprestou, pagou, calote, perdoou, sociedade, emprego e conquista;
  - a fala de reencontro usa uma lembrança real e recente, como "Fiquei te esperando e você nem avisou…" ou "Valeu de novo pela força…";
  - quando um morador conhecido muda de emprego, ele conta a novidade.
- **Ficha do contato** (Contatos → 👤 Ficha e convites):
  - retrato grande, idade, vínculo, bairro e onde a pessoa está agora;
  - barras de afinidade, confiança e respeito, mais a rotina;
  - o jeito da pessoa só aparece depois de conversar o bastante, e o sonho dela só depois de você descobrir;
  - fatos descobertos e as últimas 10 lembranças;
  - ações: conversar (ou ir até a pessoa), telefonar (não atende no trabalho), convidar para sair, marcar encontro, oferecer ajuda, GPS de casa e mapa.
- **Convites que respeitam a vida real:**
  - ao convidar, o jogo mostra os horários dos próximos dias com ✓ (os dois livres) ou ✗ e o motivo: "trabalhando até 17h", "dormindo", "fechado nesse horário", "você trabalha (10h–18h)" ou "já tem outro compromisso";
  - a chance de aceitar depende de afinidade, confiança, sociabilidade e comunicação, num sorteio reproduzível pela semente.
- **Agenda (nova aba 📌, logo depois de Hoje):**
  - convites e propostas com prazo, compromissos marcados (GPS, "Cheguei", desmarcar), dinheiro a receber, histórias e histórico;
  - os compromissos aparecem no mapa grande como alfinetes;
  - um número vermelho no botão do celular avisa o que está pendente;
  - na hora marcada, perto do lugar, a ação F mostra o compromisso;
  - **faltar** custa −12 de confiança, uma memória e uma linha no diário; **desmarcar** com 3 horas ou mais de antecedência custa pouco (−2); em cima da hora, −6.
- **Motor de acontecimentos orientado a dados** (`EV_DEFS`):
  - cada acontecimento tem pré-condições, peso, janela, recarga, atores, opções, custos, consequências, prazo e o que acontece ao expirar;
  - os estados são available → accepted/declined → resolved, ou expired, e cada um é resolvido uma vez só (o dinheiro usa o id `ev:<id>:<opção>`);
  - o sorteio acontece às 8h, 13h e 18h e é reproduzível pela semente;
  - entram no máximo 2 acontecimentos importantes por dia (o que passar fica para o dia seguinte);
  - nada abre sozinho na tela, nem dirigindo: chega um aviso e a escolha fica na Agenda.
- **Acontecimentos do catálogo:**
  - **promoção com turno novo:**
    - aceitar, recusar ou negociar; negociar sobe a competência de negociação e pode dar mais 8%;
    - se a negociação falhar, a proposta continua de pé;
    - a proposta expira em 2 dias e não reaparece ao carregar;
    - ao aceitar, mudam cargo, salário e turno, e a família reage ao horário novo (com linha no diário).
  - **defeito no carro:** levar na oficina, diagnosticar você mesmo (pede mecânica 25) ou ir de ônibus e deixar piorar.
  - **amigo pede dinheiro:** emprestar, dar uma parte sem volta ou recusar. A devolução depende da confiança e da prudência da pessoa: paga, pede mais prazo ou dá calote. Você pode perdoar a dívida.
  - **feira do Jardim Guanabara:** ajudar a montar no sábado (reputação no bairro).
  - **compromissos concorrentes:** hora extra ou jantar em família. Com negociação 25, dá para conciliar os dois.
  - **convite de amigo para sair:** só em horários livres para os dois.
  - **remarcar:** quando um morador muda de emprego ou de turno e o encontro bate com o trabalho dele, o compromisso vira um pedido para remarcar, com novo horário livre ou cancelamento sem multa.
- **História do mecânico do Cocotá** (exemplo do documento):
  - um mecânico de verdade da simulação, que mora no Cocotá, sonha abrir a própria oficina;
  - você salva o contato, conversa, e ele pede ajuda para arrumar o galpão;
  - se você ajuda, ganha confiança, memória e mecânica, e ele propõe sociedade (R$ 1.500 por 30% do lucro, ou R$ 500 por 10%);
  - a oficina inaugura com notícia, alfinete 🔧 no mapa e lembrança, e o sócio recebe a parte do lucro toda segunda no extrato (categoria Negócios);
  - se você falta ou recusa, ele arruma tudo sem você e abre com outro sócio do bairro, e a falta continua lembrada.
- **Competências 0–100** (adiantadas da P2, porque a fatia vertical precisa delas):
  - são sete: comunicação, informática, direção, mecânica, administração, culinária e negociação;
  - sobem de 1 a 3 pontos por tarefa de verdade (turno, bico, aula, conversa, km rodados), com limite de 4 pontos por dia em cada uma e ganho pela metade acima de 60;
  - culinária sobe cozinhando comida caseira em casa;
  - os marcos 25, 50 e 75 liberam vantagens reais, todas implementadas: entregas, aplicativo e freela pagam mais; conserto 25% mais barato e diagnóstico próprio; bicos novos de quentinhas (culinária 50) e buffet (75); aviso no sábado quando o saldo não cobre as contas (administração 25); mais chance em entrevistas, promoções e convites; sociedades rendem 10% a mais (administração 75);
  - aparecem em Trabalho → Competências.

### Arquivos

- **Novos:**
  - `src/patches/p1.py`
  - `src/careers/skills.js`
  - `src/population/npc.js`
  - `src/events/engine.js`, `src/events/catalog.js`
  - `src/ui/agenda.js`
  - `tests/p1.test.js`
- **Alterados:**
  - `src/events/hooks.js` (evento `TIME_SKIPPED`)
  - `tools/build.py`
  - `index.html` (gerado)
  - `README.md`, `docs/ETAPAS.md`
- **Save:** as partes novas são `npcDeltas` (traços derivados não são gravados; confiança, respeito, memórias e reputação são), `events` (acontecimentos, agenda, dívidas, histórias) e `skills`. Saves da v16 e da v15 carregam normalmente: as partes que faltam começam vazias.

### Como rodar e testar

- Jogar: abrir `index.html` (com a pasta `assets/` ao lado).
- Montar: `python3 tools/build.py`.
- Testes: `node tests/p1.test.js`, `node tests/p0.test.js`, `node tests/regressao.test.js`.

### Testes executados (Chromium 1100×650 e iPhone 13 emulado, 390 px)

- **`tests/p1.test.js`** (28 verificações, todas ok; rodou três vezes seguidas, com sementes diferentes, sem falhas):
  - **moradores e agenda:**
    - traços fixos;
    - a agenda do morador reconhece expediente, sono e horário livre;
    - um convite no horário de trabalho aparece ocupado, e há horário livre;
    - na hora e no lugar, a ação F do compromisso aparece.
  - **memória e confiança:**
    - ajudar sobe a confiança e vira memória, e as duas continuam iguais depois de salvar e carregar;
    - um compromisso concluído não paga de novo;
    - a conversa no mesmo dia rende 6 → 3,6 → 2,1 → 1,2.
  - **mudança de turno do morador:** o compromisso vira pedido para remarcar, e o novo horário está livre.
  - **promoção:**
    - vira acontecimento e continua uma só depois de recarregar;
    - expira em 2 dias com linha no diário e não reaparece ao recarregar;
    - aceitar muda cargo e turno uma vez só, e a família reage ao turno até 22h.
  - **acontecimentos:**
    - resolvido duas vezes, paga uma vez só, e o extrato confere;
    - no máximo 2 importantes por dia; convites simples não contam no limite.
  - **competências:**
    - limite diário e ganho pela metade acima de 60;
    - cozinhar sobe culinária, e em 50 libera o bico de quentinhas.
  - **fatia vertical de 7 dias, rodada duas vezes:**
    - comum às duas rodadas: mercado, bico de entregas (direção +2, R$ 140), o mecânico do Cocotá (contato salvo), conversa e convite para o galpão às 19h;
    - **A (compareceu):** confiança 20, memória "ajudou", mecânica 3, sociedade, oficina inaugurada no dia 6 com a notícia "em sociedade com você";
    - **B (faltou):** confiança −2, memórias "faltou" e "conheceu", diário "ficou esperando e você não avisou", oficina inaugurada "com um sócio do bairro";
    - as duas rodadas recarregam no dia 7 com a diferença preservada (confiança A 26 × B −2), e o extrato confere.
  - **celular:** a aba Agenda vem logo depois de Hoje, e a ficha mostra Confiança e Lembranças.
  - sem erros de página.
- **`tests/p0.test.js`:** 24 verificações, todas ok.
- **`tests/regressao.test.js`:** desktop e 390 px, todas ok (14 abas, incluindo a Agenda).
  - Na primeira rodada, "dirige o próprio carro" falhou no desktop: velocidade 0,7 contra o mínimo de 1 depois de 6 s.
  - Motivo: a 2 quadros/s, 6 s dão uns 12 quadros. O teste foi ajustado para esperar até 15 s pela velocidade e passou nos dois aparelhos (1,9 e 1,1).
- **Conferência visual** (capturas a 390 px):
  - Agenda: convite com retrato, conflito de horário e botão apagado;
  - ficha: retrato de 120 px, barras, rotina, jeito e ações;
  - Competências;
  - alfinete do compromisso no mapa.

### Medições (`tests/perf.test.js`, Chromium sem GPU)

| | v15 | v17 |
|---|---|---|
| Inicialização | 5,8 s | 6,2 s |
| Quadros/s parado / andando | 3,2 / 3,4 | 3,0 / 3,2 |
| Memória JS | 125 MB | 133 MB |
| Draw calls | 143 | 144 |

As diferenças de quadros e de inicialização estão dentro da variação entre rodadas (na P0, a v16 mediu 3,0 / 3,4 e 6,1 s). O motor de acontecimentos roda a cada passo do relógio, mas só percorre listas curtas: no máximo 40 acontecimentos guardados e 30 compromissos.

### Limitações

- O morador não vai fisicamente até o lugar do encontro: a localização dele (`ondeEsta`) mostra "te esperando no …" na hora marcada, mas o boneco na rua continua a rotina normal.
- A ajuda e a conversa nos encontros passam o tempo com a tela de "pulando o tempo"; não há cena própria.
- Os traços influenciam convites, devolução de empréstimos e lugares escolhidos, mas ainda não mudam as falas.
- A história do mecânico é a única história com etapas. As outras situações são acontecimentos avulsos.
- A oficina inaugurada aparece no mapa, nas notícias e no extrato (lucro semanal do sócio), mas ainda não abre vagas de emprego nem tem estoque. Isso fica para os negócios da P2.
- A reputação por profissão já é guardada, mas só a reputação por bairro aparece na interface.

### Próximos passos (P2)

- Entregas manuais com GPS de 3 a 5 paradas: pagamento único, sobe direção, gasta tempo e combustível; bônus de até 20% sobre o turno automático.
- Negócios (lanchonete, oficina, entregas) com estoque, capacidade e vagas, integrando a oficina do mecânico.
- Painel de fluxo de caixa no Banco.

---

## v19 · Correções pedidas: conversas, trânsito, ônibus, ferro-velho, rolagem, IA no arquivo baixado e Empresas (versão 19)

### O que funciona

- **Conversa sem IA (árvore encadeada):**
  - "💬 Bater papo" abre uma conversa com 17 assuntos e 3 estágios cada.
  - Cada fala traz sempre 3 respostas (💛 carinhosa, 😄 leve, 🎯 direta), e cada resposta leva à próxima fala do mesmo assunto ou a um assunto ligado.
  - As falas saem da persona do morador: time, comida, lugar, hobby, música, bicho, origem, irmãos, lembrança, preocupação, sonho, segredo e emprego.
  - O jogo não repete frases já ditas, nem entre conversas (as últimas 160 ficam no save).
  - Opções especiais aparecem quando fazem sentido: convite (com amizade), ajuda (com confiança), segredo (confiança 50+), despedida.
  - Ganho de amizade e confiança limitado por dia.
- **Conversa com IA:**
  - o Gemini recebe os gostos do morador, as últimas 8 falas, as frases que não pode repetir e o assunto atual;
  - devolve uma resposta mais longa e 3 opções para o jogador;
  - repetição literal é recusada;
  - um selo mostra a fonte da fala (✨ Gemini / ✨ cache / 💬 local e o motivo).
- **Trânsito (`src/transit/transito.js`):**
  - carro travado espera a contramão abrir e contorna o obstáculo parado;
  - de frente com outro carro, dá ré;
  - num impasse, um dos dois atravessa por 2,6 s;
  - em último caso, some fora da vista;
  - 218 semáforos de 2 fases (verde 15 s, amarelo 3 s) com postes e luzes;
  - fila no vermelho não conta como travado.
- **Ônibus:** como passageiro, você não leva multa nem pontos. O pedestre pula para o lado, e o ônibus para no vermelho.
- **Compra sem dinheiro suficiente:**
  - limite da conta;
  - empréstimo exato do que falta;
  - no ferro-velho, fiado do Seu Lourival (metade agora, 4 parcelas sem juros).
- **Rolagem com o dedo:** celular, IA, conversa e entrevista. No celular, as abas ficam numa faixa horizontal.
- **IA no arquivo baixado:**
  - cartão de estado em português e botão Testar (1 chamada real, mostra modelo e tempo);
  - troca de modelo em caso de 404;
  - detecção de resposta cortada (`MAX_TOKENS`, que antes fazia o teste falhar sempre com "formato inválido");
  - chave inválida reconhecida (HTTP 400 `API_KEY_INVALID`);
  - funciona em `file://` e em `content://` (Android).
- **🏢 Empresas (`src/economy/empresas.js`):**
  - as 4.021 empregadoras da Ilha, com faturamento ou orçamento mensal, variação de 1, 3, 7 e 9 dias (seta e %), minigráfico, valorização, valor estimado, funcionários (`POP.empUsed`, os moradores que trabalham lá), vagas e cargos;
  - busca, 6 ordenações e filtros por setor e bairro.
  - Todo dia o faturamento anda (tendência própria + setor + bairro + quadro de funcionários), com consequência:
    - queda de mais de 9% na semana, ainda caindo → demite (o morador fica sem emprego de verdade);
    - alta de mais de 9% com a casa cheia → abre vagas e contrata desempregados próximos.
  - Notícias das empresas só com fatos do dia. Na versão com IA, o Gemini redige, e o jogo confere ids, números e nomes. Sem IA, há um redator local.
  - Cortes e contratações viram fatos do Jornal da Ilha. Apps → Empresas tem atalho para a aba.
  - Tudo no save (parte `empresas`, cerca de 170 KB).

### Arquivos

- **Novos:**
  - `src/ai/conversa.js`
  - `src/transit/transito.js`
  - `src/economy/empresas.js`
  - `src/fix/compra.js`, `src/fix/rolagem.js`
  - `src/patches/v19.py`
  - `tests/conversa.test.js`, `tests/transito.test.js`, `tests/empresas.test.js`
- **Alterados:**
  - `src/ai/config.js`, `service.js`, `gemini.js`, `settings.js`, `dialog.js`, `memory.js`, `apps.js`
  - `src/transit/ride.js`
  - `tests/ai.test.js`, `tests/ai-real.test.js`
  - `tools/build.py`
  - `index.html` e `vida-na-ilha-sem-ia.html` (gerados)
  - `README.md`, `docs/IA.md`, `docs/ETAPAS.md`

### Como rodar e testar

- Montar: `python3 tools/build.py` (aborta se algo parecido com chave aparecer no resultado).
- Testes: `node tests/<nome>.test.js [arquivo.html]`. Sem argumento, usam o `index.html`.

### Testes executados (Chromium sem GPU, 1100×650 e Pixel 7 emulado)

- **`conversa.test.js`** (sem IA e com IA sem chave): 60 conversas, 473 turnos, sempre 3 opções. Resultado:
  - 0 frases repetidas e 0 incoerências;
  - 440 frases e 173 respostas diferentes, 16 assuntos;
  - 24 conversas terminaram em convite ou ajuda;
  - repetição entre conversas: 0. Tudo ok.
- **`transito.test.js`:** tudo ok.
  - Carro quebrado a 14 m: o de trás contorna pela contramão.
  - 1 minuto de tráfego: 0 carros parados há mais de 20 s (máximo de 2 s).
  - 218 semáforos, 14 luzes desenhadas perto do jogador.
  - Num cruzamento, uma direção vermelha e outra verde.
  - 96 leituras de carro parado no vermelho e 16 passando no verde.
  - Na 1ª rodada, só havia 52 semáforos e nenhum perto da parada do teste: o critério foi ampliado (rua principal cruzando outra rua, ou cruzamento de 4 vias).
- **`empresas.test.js`** (sem IA e com IA): 17 verificações, tudo ok.
  - Lista as 4.021 empresas; 30 tipos, do mercadinho ao aeroporto.
  - Funcionários do aeroporto = moradores que trabalham lá (28.297).
  - Busca, filtros por setor e bairro e ordenações funcionam.
  - Em 20 dias: 50 demissões por crise e 70 contratações por crescimento, todas coerentes.
  - As notícias citam só fatos do dia.
  - O save guarda tudo (ao recarregar, mesmos valores).
  - No celular, sem rolagem lateral.
  - Na 1ª rodada, o save "falhou" porque o teste chamava a virada de dia direto e deixava a hora negativa. O teste passou a usar `advanceTime`.
- **`ai-real.test.js`** (5 chamadas reais ao Gemini): tudo ok.
  - A conversa respondeu em 2,6 s com a persona.
  - Injeção recusada.
  - O Diretor usou só ids válidos.
  - As notícias das empresas vieram do Gemini, 6 notas, todas validadas.
  - A chave não aparece no registro nem no save.
- **Teste de ponta a ponta da IA em `file://`, com a chave digitada no formulário e nunca impressa:**
  - 🔑 falta a chave;
  - ❌ chave inválida;
  - 🟡 chave encontrada;
  - ✅ IA funcionando (`gemini-3.5-flash-lite`, 518 ms).
- **`ai.test.js`** (provedor simulado): 34 verificações, tudo ok.
  - Na 1ª rodada, o teste do Diretor falhou: escolhia o 1º morador elegível, que depois de 30 dias simulados estava com o horário ocupado.
  - O jogo recusou o convite corretamente. O teste passou a escolher um morador livre.
- **`ride.test.js`, `p0.test.js`, `p1.test.js`, `regressao.test.js`:** tudo ok.
- **Ferro-velho:** com R$ 250 e um empréstimo, o fiado do Seu Lourival compra o carro.
- **Rolagem** (Pixel 7, toque real via CDP): a tela da IA rola até o fim. Na v18, ficava parada.
- **Conferência visual** (Pixel 7): aba Empresas com notícias, filtros e cartões; detalhe com cargos e GPS.

### Medições (`tests/perf.test.js`, Chromium sem GPU)

| | v15 | v19 |
|---|---|---|
| Inicialização | 5,8 s | 6,3 s |
| Quadros/s parado / andando | 3,2 / 3,4 | 3,0 / 3,2 |
| Memória JS | 125 MB | 133 MB |
| Draw calls | 143 | 146 |

Os semáforos usam 2 malhas instanciadas (+2 draw calls). A virada de dia das empresas percorre 4.021 empresas em poucos milissegundos.

### Limitações

- Os semáforos não têm faixa de pedestre própria. Os pedestres não esperam o verde.
- O "contornar" usa a contramão. Em rua estreita de mão única, o último recurso ainda é o carro sumir fora da vista.
- O faturamento das empresas é uma estimativa fictícia por tipo e tamanho. O dinheiro que o jogador gasta numa loja ainda não entra no faturamento dela.
- A árvore de conversa local é grande, mas finita. Depois de muitas conversas com a mesma pessoa, os assuntos se repetem (com frases diferentes enquanto houver variações).

### Próximos passos

- Ligar as compras do jogador ao faturamento da loja.
- Pedestres respeitando os semáforos.
- Investir em empresas e abrir o próprio negócio (P2).

---

## P2 · Ação e progressão (versão 20)

Esta etapa traz três novidades: uma profissão jogada de verdade (entregador), negócios próprios e o fluxo de caixa no Banco. Também entram as três melhorias que ficaram da v19.

### O que funciona

#### Entregas (profissão manual completa)

- **Como começar:** no celular, aba **Bicos → Entregas**.
- **A rota:**
  - a retirada é num comércio real perto de você (padaria, lanchonete, farmácia…);
  - depois vêm de 3 a 5 casas reais da Ilha, em ordem de vizinho mais próximo.
- **Durante a rota:**
  - o GPS guia parada por parada;
  - um painel mostra o destino, a distância e o prazo, com botão **Cancelar**.
- **Chegada:** a entrega conta ao chegar a menos de 16 m. A pé ou de bicicleta, basta chegar. De carro, é preciso estar parado ou devagar.
- **Pontualidade:**
  - dentro do prazo: 5 ★ e gorjeta de R$ 2 a R$ 8;
  - atrasado: 4 ★ ou 3 ★.
- **Pagamento:**
  - um único lançamento no extrato (categoria **Bicos**);
  - a base é por km e por entrega, multiplicada pela patente e pela competência de bicos;
  - o bônus de pontualidade chega a no máximo **20%** da base;
  - de carro, o combustível é descontado.
- **Custo da rota:** gasta tempo de jogo (o relógio anda enquanto você dirige ou caminha), combustível de carro e energia a pé ou de bicicleta.
- **Progressão:**
  - sobe **Direção**, e **Comunicação** quando todas as entregas saem no prazo;
  - patentes: *Entregador novato → Entregador → Entregador experiente → Mestre das entregas*, que aumentam o pagamento e o número de paradas.
- **Limites:** das 7h às 23h, no máximo 4 rotas por dia, e não com sono baixo nem dentro do ônibus ou táxi.
- **Cancelar:** paga metade da base do que já foi entregue e não conta como rota feita.
- **Ritmo:** o ganho por hora fica perto do turno automático (no teste: R$ 41/h contra R$ 35/h). Jogar à mão compensa, mas não quebra a economia.

#### Negócios

Nova aba **💼 Negócios** no celular.

- **Para começar:** um **carrinho de lanche** por R$ 2.500.
  - Você compra estoque e vai vender das 8h às 19h numa praça ou praia (a praia vende mais, o fim de semana também).
  - Cada saída leva 4 horas; o que entra vai para o extrato.
  - Treina **Culinária**, **Comunicação** e **Negociação**.
- **Comprar uma empresa da Ilha:**
  - só as pequenas (até 30 vagas): padaria, lanchonete, bar, mercadinho, salão, academia, oficina…;
  - o preço sai do faturamento estimado;
  - a equipe de moradores continua trabalhando lá.
  - Na aba Empresas há um filtro **"Só as que estão à venda"** e um botão **"Comprar este negócio"** no detalhe.
- **O que o dono decide:**
  - comprar estoque (10% de desconto com Negociação ≥ 50);
  - preço barato, normal ou caro (mexe na demanda e na tendência);
  - propaganda (R$ 250 por 7 dias);
  - trabalhar no negócio por 4 horas (treina Administração e Negociação);
  - contratar morador desempregado; demitir paga rescisão e a pessoa passa a confiar menos em você;
  - vender o negócio (empresa por 90% do valor, carrinho por 60%).
- **Conta diária:**
  - vendas, limitadas pela equipe e pelo estoque;
  - menos mercadoria, salários com encargos, aluguel e contas, e impostos;
  - no teste, a margem ficou entre 10% e 13%;
  - sem estoque, nada vende e a empresa perde clientes.
- **Pagamento:** o resultado da semana (lucro ou prejuízo) cai na conta toda **segunda-feira**, com lançamento na categoria **Negócios**.
- **Na simulação de Empresas:** o negócio do jogador não sofre demissões nem contratações automáticas.
- **Oficina do mecânico:** a sociedade que já existia aparece na mesma aba.

#### Fluxo de caixa

- No **Banco → 📊 Fluxo de caixa**: tabela das últimas 4 semanas por categoria, com o que entrou, o que saiu e o saldo.
- **Projeção da semana:** renda + negócios − contas = sobra prevista.

#### Melhorias que ficaram da v19

- **Pedestres esperam o sinal.**
  - Perto de um semáforo, o pedestre só atravessa quando o sinal da rua que ele cruza está vermelho para os carros.
  - Espera até 45 s. Depois, atravessa só se a rua estiver vazia.
- **Seus gastos entram no faturamento da loja.**
  - Cada compra vai para a empresa onde você está (num raio de 80 m e do tipo certo); transporte vai para a garagem de ônibus.
  - No dia seguinte, isso dá um empurrão no crescimento dela (até +2%) e vira fato no jornal das empresas.
  - O cartão da empresa mostra "Você já gastou aqui R$ X", e há a ordenação **"Onde você mais gasta"**.
- **Mão única estreita:**
  - o carro travado procura um lado com 2,5 m de folga do obstáculo, dentro da rua ou subindo na calçada, e passa;
  - só se não houver espaço nenhum continua o desencalhe antigo.

### Arquivos

- **Novos:**
  - `src/careers/entregas.js` (rotas, pagamento, patentes, painel);
  - `src/economy/negocios.js` (carrinho, compra de empresa, conta diária, pagamento semanal, aba Negócios, fluxo de caixa);
  - `tests/p2.test.js` (25 verificações).
- **Alterados:**
  - `src/transit/transito.js` (desvio lateral em mão única; pedestre no sinal);
  - `src/economy/empresas.js` (gastos do jogador, negócio do jogador, ordenação e fatos);
  - `tools/build.py`, `README.md`, este arquivo;
  - `index.html` e `vida-na-ilha-sem-ia.html` (gerados).

### Como rodar e testar

```
python3 tools/build.py
node tests/p2.test.js                          # versão com IA
node tests/p2.test.js vida-na-ilha-sem-ia.html # versão sem IA
```

Para jogar: abra o HTML.

- **Entregas:** ☰ → Bicos → Entregas.
- **Carrinho ou empresa:** ☰ → Negócios.
- **Fluxo de caixa:** ☰ → Banco.

### Testes executados nesta etapa

- **`p2.test.js`:** 25 de 25 ok nos dois builds (com e sem IA).
- **Suíte completa, versão com IA:** `ai`, `ride`, `p0`, `p1`, `regressao`, `perf`, `conversa`, `transito` e `empresas`, todos ok.
- **Suíte completa, versão sem IA:** `conversa`, `p2` e `empresas`, todos ok.
- **Conferência visual** (Pixel 7):
  - painel da entrega abaixo do aviso do GPS (antes ficava por cima);
  - aba Negócios;
  - Banco com fluxo de caixa.
- **Chave:** a chave do `ai.config.local.js` não aparece em nenhum arquivo do repositório, no histórico do Git nem nos dois HTML. O build agora também aborta se essa chave (em qualquer formato, não só `AIza…`) for parar num HTML.

### Medições (`tests/perf.test.js`, Chromium sem GPU)

| | v19 | v20 |
|---|---|---|
| Inicialização | 6,3 s | 6,7 s |
| Quadros/s parado / andando | 3,0 / 3,2 | 3,0 / 3,2 |
| Memória JS | 133 MB | 150 MB |
| Draw calls | 146 | 146 |

O painel de entregas atualiza a cada 350 ms. A conta dos negócios roda uma vez por dia de jogo.

### Limitações

- **Entregas:**
  - no painel, a distância é em linha reta; o aviso do GPS mostra a distância pela rua;
  - não há moto própria: a entrega é feita a pé, de bicicleta ou de carro.
- **Negócios:**
  - só empresas pequenas podem ser compradas;
  - não há reforma, filial nem fornecedores diferentes;
  - o carrinho vende em qualquer praça ou praia, sem ponto fixo nem disputa de clientes.
- **Pedestres:** param pelo sinal, mas ainda não há faixa de pedestre desenhada nem semáforo de pedestre.
- **Mão única:** se a rua estiver tomada de lado a lado (calçada incluída), continua valendo o desencalhe antigo.

### Próximos passos (P3 · Profundidade)

- Segundo e terceiro trabalhos manuais.
- Economia de bairros.
- Família e idade.
- Casa viva.
- Clima, calendário e notícias do dia.
