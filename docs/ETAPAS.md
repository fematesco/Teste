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

## P3 · Profundidade (versão 21)

Pedido: segundo e terceiro trabalhos manuais, economia por bairro, família e idade, casa viva, clima, calendário de eventos e notícias (plano mestre, seções 7 e 8).

### O que funciona

- **Clima e noite** (`world/clima.js`):
  - **Estados:**
    - sol, nublado, chuva leve e chuva forte, numa cadeia de 3 em 3 horas;
    - a sequência é determinística: o mesmo dia tem o mesmo tempo em qualquer aparelho;
    - transição gradual de 30 min.
  - **Visual:**
    - o céu ganha tom e cinza;
    - sol e luz ambiente seguem o dia (nascer 5h30–6h40, pôr 17h45–18h50);
    - neblina e cor mudam com a chuva e a noite;
    - chuva com partículas na GPU (1.600 no computador, 700 no celular), que vira modo simples sem gotas ou desligado;
    - asfalto escurece quando molhado e seca devagar.
  - **Som:** chuva com ruído filtrado.
  - **Jogo:**
    - aderência × (1 − 0,15 · molhado);
    - ETA do GPS e das entregas +8% a pé ou +12% de carro na chuva forte;
    - humor cai devagar a pé na chuva forte.
  - **Telas e histórico:** previsão das próximas horas na aba Hoje e ícone ao lado do relógio; histórico diário guardado no save.
- **Calendário da Ilha** (`world/calendario.js`):
  - **Eventos:**
    - 9 eventos em lugares reais;
    - semanais: feira, várzea, orla, encontro de carros, pesca, corrida;
    - quinzenais: adoção, quermesse, mutirão.
  - **Movimento:**
    - uma hora antes, moradores a até 2,2 km que têm uma saída livre e não estão ocupados ganham uma ida ao evento, com chegada e volta espalhadas;
    - se o jogador pula o tempo para o meio do evento, parte deles já está lá;
    - no fim, todos voltam ao plano normal (`replan`).
  - **Economia e trânsito:**
    - empresas do tipo certo a até 700 m ganham clientes;
    - o carrinho de lanche vende ×1,7 perto do evento;
    - os carros andam mais devagar em volta.
  - **Chuva:** chuva forte adia o que é ao ar livre.
  - **Participação:** cada evento tem uma atividade (comprar na feira, jogar a várzea, mostrar o carro, torneio de pesca, adotar…) e pode ser marcado na Agenda.
  - **Notícias:**
    - anúncio 3 dias antes, resultado no dia seguinte, previsão do dia e chuva forte;
    - a aba Notícias mostra data, bairro e "Ir com GPS".
- **Bairros** (`world/bairros.js`):
  - **Índice diário:** média do momento das empresas do bairro, mais eventos, mais reputação, mais um ruído pequeno; limitado a ±3% da base do mês.
  - **O que ele afeta:**
    - preço e aluguel dos imóveis (`homeInfo`) e o preço do mercado;
    - aluguel do jogador reajustado na virada do mês, com nota e notícia;
    - imóvel vago passa a pedir o aluguel de mercado;
    - acima do mercado, mais vacância;
    - manutenção semanal nas contas.
- **Família e idade** (`life/familia.js`, `patches/p3.py`):
  - **Calendário:**
    - `FAM.dpa` dias de jogo por ano (padrão 28);
    - os 3 trechos que calculavam a idade com 12 fixo agora usam `kidAge`;
    - saves antigos são migrados mantendo a idade atual.
  - **Fases:**
    - bebê, criança, adolescente e adulto;
    - cada uma tem gasto semanal próprio, conversas, onde está agora (creche, escola, faculdade) e tarefas;
    - aniversário e troca de fase geram nota e notícia.
  - **Planejar juntos:**
    - jantar, filme, dever, cuidar ou passeio ao lugar favorito, no primeiro horário livre de todos (Agenda);
    - cancelar com antecedência custa 1 ponto de convivência; perto da hora, 3; faltar, 6.
  - **Aposentadoria:** opcional, 70% do salário (de R$ 1.412 a R$ 2.500 por mês), paga toda segunda.
  - **Sucessão:**
    - mostra um resumo antes e salva um backup;
    - registra a geração anterior no histórico;
    - o cônjuge vira pai ou mãe, e os irmãos seguem na família;
    - competências caem pela metade;
    - nada do mundo é apagado.
- **Casa viva** (`life/casa.js`):
  - **Receitas:**
    - 9 ingredientes e 9 receitas por nível de Culinária;
    - os ingredientes são gastos uma vez, na hora de começar, e a receita fica marcada até ser servida, então não dá para duplicar;
    - quem come na casa conta, a sobra vai para a despensa até o limite;
    - comida favorita de alguém dá bônus de convivência.
  - **Durabilidade:**
    - o uso gasta mais os móveis baratos;
    - móvel quebrado não pode ser usado, fica escuro e torto na casa 3D;
    - técnico (15% do preço, 1 h) ou conserto próprio com Mecânica 25;
    - pode ser desligada.
  - **Visitas:** convite pela Agenda; rende mais com comida feita na hora.
- **Animais** (`life/pets.js`):
  - **Adoção:**
    - opções do dia na feira de adoção;
    - termo de adoção responsável; cão médio ou grande só com casa de 25 m² ou mais.
  - **Cuidado diário:** comida, carinho, cuidado e energia; avisos gentis.
  - **Ações:** veterinário R$ 90 (categoria Saúde e animais), ração R$ 65 por 30 porções, passeador R$ 120 por 7 dias.
  - **Visual e passeio:**
    - modelo procedural leve de cão ou gato;
    - aparece na casa;
    - no passeio segue o jogador com patas e rabo animados, e 400 m completam o passeio.
- **Trabalhos manuais** (`careers/oficio.js`):
  - **Mecânico:**
    - 8 defeitos com sintomas;
    - 4 testes com tempo e pista; o primeiro é grátis com Mecânica 25;
    - a escolha do reparo tem 4 opções, ou 3 com Mecânica 50.
  - **Balcão:** 8 itens; 3 pedidos por rodada; estoque com um item em falta que precisa ser avisado.
  - **Como bico:** até 4 tarefas, pago por acerto.
  - **Como turno** (empregos de oficina ou comida):
    - paga o dia normal mais um bônus de até 20%, proporcional à exatidão e à parte jogada;
    - simular o resto a qualquer momento.
- **Pesca** (`life/pesca.js`):
  - 3 lugares com chance e tamanho diferentes;
  - boia que afunda e janela de 1,3 s para puxar;
  - 5 lançamentos de 20 min de jogo;
  - o peixe vira ingrediente ou é vendido;
  - no torneio da Ribeira, o maior peixe ganha R$ 200 e sai notícia.
- **Correção na base:** o cache de rotas da população era por vaga de saída sem conferir se a rota era de carro ou a pé. Quando o modo da vaga mudava, uma rota de carro podia voltar para uma caminhada e dar erro em `spawnWalkLeg`. Agora o tipo é conferido, e o calendário limpa o cache das vagas que altera.

### Arquivos

- **Novos:**
  - `src/world/clima.js`, `src/world/calendario.js`, `src/world/bairros.js`;
  - `src/life/familia.js`, `src/life/casa.js`, `src/life/pets.js`, `src/life/pesca.js`;
  - `src/careers/oficio.js`;
  - `src/patches/p3.py` (idade pelo calendário configurável; cache de rotas);
  - `tests/p3.test.js` (29 verificações).
- **Alterados:**
  - `src/economy/empresas.js` (efeito dos eventos nas empresas);
  - `src/economy/negocios.js` (demanda do evento e da chuva);
  - `tools/build.py` (módulos da P3 e checagem extra da chave);
  - `README.md`, este arquivo;
  - `index.html` e `vida-na-ilha-sem-ia.html` (gerados).

### Como rodar e testar

```
python3 tools/build.py
node tests/p3.test.js                          # versão com IA
node tests/p3.test.js vida-na-ilha-sem-ia.html # versão sem IA
```

Para jogar: abra o HTML.

- **Família:** ☰ → Família.
- **Receitas, móveis e visitas:** ☰ → Casa.
- **Eventos:** ☰ → Notícias → Calendário da Ilha.
- **Bicos manuais:** ☰ → Bicos.
- **Pesca:** vá até uma praia ou o píer da Ribeira; o atalho aparece na aba Hoje.
- **Clima:** ☰ → Jogo → Clima e noite.

### Testes executados nesta etapa

- **`p3.test.js`:** 29 de 29 ok nos dois builds (com e sem IA). Cobre os critérios de aceite do plano:
  - uma criança muda de fase depois do tempo configurado, e a aba Família e as notícias ficam coerentes;
  - receita caseira gasta os ingredientes uma vez só, recupera a fome e não duplica comida;
  - evento aparece no calendário, o movimento no lugar sobe durante a janela e volta ao normal depois;
  - chuva e noite são distinguíveis (luz, neblina, partículas, ícone) e o GPS continua calculando a rota.
  - Também verifica:
    - limite do índice dos bairros e reajuste do aluguel;
    - migração de saves antigos e troca do calendário biológico;
    - sucessão com backup;
    - conserto de móvel;
    - adoção e passeio;
    - balcão, mecânico e turno manual (bônus ≤ 20%);
    - pesca;
    - save e carregamento;
    - nenhum erro na página.
- **Suíte completa, versão com IA:** `p0` (24), `p1` (28), `p2` (24), `regressao` (18), `transito` (7), `empresas` (17), `conversa` (11), `ai` (34), `ride` (21) e `perf`, todos ok.
- **Suíte completa, versão sem IA:** `p0`, `p1`, `p2`, `regressao`, `conversa` e `empresas`, todos ok.
- **Conferência visual** (Pixel 7 e 1100×650):
  - aba Família;
  - painel do balcão, com o item em falta e o aviso;
  - oficina;
  - pesca (boia afundando);
  - rua com chuva à noite.
- **Chave:** a chave do `ai.config.local.js` não aparece em nenhum arquivo do repositório, no histórico do Git nem nos dois HTML; 0 ocorrências de `AIza`.

### Medições (`tests/perf.test.js`, Chromium sem GPU)

| | v20 | v21 |
|---|---|---|
| Inicialização | 6,7 s | 6,6 s |
| Quadros/s parado / andando | 3,0 / 3,2 | 2,8 / 3,0 |
| Memória JS | 150 MB | 141 MB |
| Draw calls | 146 | 145 |

- **Chuva:** é um único objeto desenhado pela GPU, então custa uma chamada de desenho.
- **Calendário:** verifica os eventos a cada 1,5 s.
- **Bairros e família:** a conta roda uma vez por dia de jogo.
- **Medição:** o Chromium sem GPU varia ±0,2 quadros/s entre execuções.

### Limitações

- **Clima:** não há relâmpago, vento nem poças desenhadas; a chuva não molha os carros.
- **Calendário:** os eventos são fixos (9 tipos); a IA ainda não cria eventos novos.
- **Visitas:** ainda não entram na casa 3D como figuras (resolvido na P3+).
- **Família:** os filhos não saem pela cidade como moradores visíveis (resolvido na P3+).
- **Sucessão:** só para filho adulto; não há herança dividida entre irmãos.
- **Animais:** só cão e gato, com um modelo simples de blocos; o gato não sai de casa (resolvido na P3+: cinco espécies).
- **Mecânico:** o carro do cliente não aparece na rua; o diagnóstico é por painel (o carro na rua foi resolvido na P3+).
- **Bairros:** o índice não muda o salário das vagas (resolvido na P3+).

### Próximos passos (P4 · Polimento)

- Acessibilidade.
- Perfis gráficos.
- Áudio ambiente.
- Otimização.
- PWA e pacote estático.
- Documentação final.

---

## P3+ · O que faltava da P3 (versão 22)

### O que funciona

- **Filhos pela cidade** (`src/life/familia-cidade.js`):
  - cada filho tem um plano do dia reproduzível, calculado pela semente, pelo dia e pela fase;
  - **dia de semana:** sai de casa entre 6h e 7h, anda pela calçada até a escola real mais próxima (Escola Municipal até 14 anos, colégio depois, ou escola particular), fica até 12h30 e volta;
  - **adolescentes:** encontram amigos na praça das 16h às 18h em alguns dias;
  - **fim de semana:** as crianças brincam na calçada das 16h às 17h30;
  - a rota é a rota a pé real, deslocada para a calçada; irmãos andam lado a lado com saídas escalonadas;
  - a figura aparece até 260 m do jogador, com o nome em cima, e cumprimenta ao passar perto (uma vez por dia, com ganho de convívio);
  - "Onde está" e ☰ → Família → "Na rua agora" mostram o trecho do plano, com GPS.
- **Visitas ao vivo:**
  - na hora da visita, com o jogador em casa, a casa abre e a visita entra na cena 3D como figura que anda pelos cômodos, com o nome;
  - tocar nela abre conversar, servir comida da despensa, ver TV juntos ou encerrar;
  - a visita termina no horário ou se o jogador sair;
  - a agenda marca o compromisso como cumprido.
- **Animais:**
  - cinco espécies: cão (seis raças conforme o porte), gato, coelho, calopsita e tartaruga;
  - cada espécie tem modelo 3D procedural próprio (orelhas, cauda, coleira e manchas por raça), nome, comida, brincadeira, espaço mínimo e kit;
  - a calopsita fica numa gaiola fixa;
  - as geometrias são compartilhadas entre os animais.
- **Carro do cliente do mecânico:**
  - um carro da frota (modelo pelo nome do carro do cliente) estaciona no meio-fio da rua mais próxima, do lado certo e alinhado à rua, com o dono ao lado e um cone atrás;
  - depois do conserto o carro acelera e some em até 7 s ou 70 m;
  - o carro é removido se o trabalho for abandonado.
- **Salário pelo bairro** (`src/world/bairros.js`):
  - as vagas recebem o fator `1 + (índice − 1) × 0,5` do bairro da empresa;
  - na virada do mês o salário atual sobe com o bairro e nunca desce por causa do índice; quando o índice cai, o jogo só avisa.

### Arquivos

- **Novo:** `src/life/familia-cidade.js`.
- **Alterados:** `src/life/pets.js`, `src/careers/oficio.js`, `src/world/bairros.js`, `tools/build.py`.

---

## P4 · Polimento (versão 22)

### O que funciona

- **Perfis gráficos** (`src/ui/graficos.js`, `src/patches/p4.py`):

  | | Econômico | Equilibrado | Alto |
  |---|---|---|---|
  | Pixel ratio máximo | 1 | 1,5 | 2 |
  | Sombras | desligadas | 1024 | 2048 |
  | Carros / pessoas | 20 / 24 | 32 / 40 | 44 / 56 |
  | Distância de visão | 650 m | 950 m | 1200 m |
  | Raio dos blocos de detalhe | 180 m | 235 m | 285 m |
  | Chuva | simples | normal | normal |

  - **Automático:** detecta GPU (WebGL), memória e núcleos. GPU por software ou aparelho fraco começa no Econômico.
  - **Vigia de fps:** desce um nível depois de 3 janelas seguidas de 4 s abaixo de 17 fps (24 fps no Alto). Só age no automático.
- **Acessibilidade** (`src/ui/acessibilidade.js`):
  - texto 115% ou 130%, alto contraste e menos movimento (sem animações e chuva simples);
  - região aria-live: avisos, notas e títulos de perguntas são lidos;
  - avisos mais longos (6 s);
  - legendas para efeitos e som ambiente;
  - perguntas com foco no primeiro botão e teclas 1–9;
  - rótulos ARIA nos painéis;
  - **remapeamento de teclas** para andar, ação, celular, mapa, pausa, câmera e som.
- **Som ambiente** (`src/audio/ambiente.js`):
  - mar com ondas perto da água (amostra o terreno a 35, 80 e 140 m);
  - cidade conforme os carros e pessoas por perto, e gente nos eventos;
  - pássaros de manhã e à tarde, grilos à noite, batucada (104 bpm) nos eventos festivos;
  - tudo sintetizado, sem arquivos de áudio;
  - volume próprio;
  - silêncio dentro de casa, na pausa ou com o som desligado.
- **PWA** (`src/pwa/`, `tools/icones.py`):
  - `manifest.webmanifest`, `sw.js` (cache versionado pelo hash dos builds; rede primeiro para as páginas, cache para o resto) e ícones originais;
  - só liga em http(s) e quando o manifest existe; em `file://` e no artefato não faz nada;
  - botão de instalação na aba Jogo;
  - o `ai.config.local.js` nunca vai para o cache.
- **Pacote estático:** `python3 tools/build.py --pacote` gera `dist/vida-na-ilha/` (os dois HTML, manifest, sw.js, ícones, assets, manual e LEIAME) e o `.zip`. O build recusa `AIza`, a chave local ou qualquer `*.local.js`.
- **Documentação:** `docs/MANUAL.md` (jogador) e `docs/DESENVOLVIMENTO.md` (arquitetura, build, ganchos, save, eventos, convenções do mundo, desempenho, acessibilidade, testes, publicação).

### Arquivos

- **Novos:**
  - `src/patches/p4.py`;
  - `src/ui/graficos.js`, `src/ui/acessibilidade.js`;
  - `src/audio/ambiente.js`;
  - `src/pwa/pwa.js`, `src/pwa/sw.js`, `src/pwa/manifest.webmanifest`;
  - `tools/icones.py`, `icons/`, `manifest.webmanifest`, `sw.js`;
  - `docs/MANUAL.md`, `docs/DESENVOLVIMENTO.md`;
  - `tests/p4.test.js`.
- **Alterados:** `src/world/clima.js` (chuva simples), `tools/build.py` (PWA e `--pacote`), `README.md`, `.gitignore` (`dist/`).

### Como rodar e testar

```
python3 tools/build.py --pacote
node tests/p4.test.js
node tests/p4.test.js $PWD/vida-na-ilha-sem-ia.html
cd dist/vida-na-ilha && python3 -m http.server   # http://localhost:8000 → instalar / offline
```

### Testes executados (P3+ e P4)

- **`p4.test.js`:** 26 de 26 ok nos dois builds. Cobre:
  - build sem chave e arquivos do PWA;
  - plano do dia da filha (ida → escola → volta) e escola certa por idade;
  - figura da criança na rua;
  - carro do cliente estacionado, saindo e sumindo;
  - salário pelo bairro (sobe, não desce);
  - cinco espécies com modelos diferentes;
  - visita na cena 3D e o menu dela;
  - três perfis gráficos, detecção automática e vigia de fps;
  - classes de acessibilidade, aria-live, legenda, foco e tecla 2 nas perguntas, tecla remapeada;
  - aba Jogo;
  - som ambiente com mar na orla e silêncio no interior;
  - configurações mantidas depois de recarregar;
  - service worker com cache e **o jogo abrindo offline**;
  - nenhum erro na página.
- **Suíte completa, versão com IA:** `p0` (24), `p1` (28), `p2` (24), `p3` (29), `regressao` (18), `transito` (7), `empresas` (17), `conversa` (11), `ai` (34), `ride` (21) e `perf`, todos ok.
- **Suíte completa, versão sem IA:** `p4`, `p0`, `p1`, `p2`, `p3`, `regressao`, `transito`, `conversa` e `empresas`, todos ok.
- **Falha intermitente:** o `p3` foi rodado 7 vezes na versão com IA, depois do ajuste. Em 6 passou inteiro e em 1 teve uma verificação falhando, que não foi registrada no log. A causa não foi identificada.
- **Dois testes antigos ajustados:**
  - **`p3`:** escolhe o perfil Equilibrado antes de conferir as partículas de chuva, porque o Econômico, escolhido sozinho na GPU por software, usa chuva simples de propósito;
  - **`regressao`:** o carro de teste agora nasce no meio da rua mais próxima. Com mais quadros/s o jogador andava mais longe e o carro nascia na calçada, contra a parede, e chegava a atropelar um pedestre (multa de R$ 2.935, regra antiga do jogo).
- **Chave:** a chave do `ai.config.local.js` não aparece em nenhum arquivo do repositório, no histórico do Git, nos dois HTML nem no `dist/`; 0 ocorrências de `AIza`.

### Medições (`tests/perf.test.js`, Chromium sem GPU)

| | v21 | v22 |
|---|---|---|
| Inicialização | 6,6 s | 5,8 s |
| Quadros/s parado / andando | 2,8 / 3,0 | 4,0 / 4,6 |
| Memória JS | 141 MB | 133 MB |
| Draw calls | 145 | 143 |

- **Perfil usado:** na v22 o automático escolhe Econômico nessa máquina (GPU por software). O ganho vem do perfil: sem sombras, menos carros e pessoas, visão mais curta.
- **Medição:** o Chromium sem GPU varia ±0,2 quadros/s entre execuções.
- **Aparelhos reais:** não houve medição em celular ou em GPU de verdade nesta etapa.

### Limitações

- **Filhos:**
  - andam pela calçada, mas não atravessam na faixa nem esperam o sinal;
  - dentro da escola não são desenhados;
  - não pegam ônibus.
- **Visitas:** a visita anda pela casa, mas não senta nem usa os móveis.
- **Animais:**
  - os modelos são procedurais e simples, sem esqueleto;
  - só o cão sai à rua.
- **Carro do cliente:** é desenhado parado; ninguém o dirige até a oficina.
- **Acessibilidade:**
  - o leitor de tela lê avisos e perguntas, mas não descreve a cena 3D;
  - o celular não tem navegação completa só por Tab.
- **Som ambiente:** é sintetizado, não há gravações; não há som de chuva nem de motor dos outros carros.
- **PWA:**
  - não funciona em `file://` nem dentro do artefato do Claude;
  - a IA continua precisando de internet;
  - o Worker da IA ainda não foi publicado: precisa de uma conta Cloudflare.

### Próximos passos

- **Para jogar com IA pelo GitHub Pages:**
  1. publicar o Worker (`server/`);
  2. pôr o segredo `GEMINI_API_KEY` nele;
  3. configurar o endpoint.
- **Desempenho:** medir num celular de verdade e ajustar os limites dos perfis.
- **Mundo:** dar uso de móveis às visitas, deixar os filhos atravessarem na faixa e acrescentar som de chuva.

---

## v23 · Evolução feita em outra IA, trazida para o repositório

### O que aconteceu

- A v22 foi evoluída em outra IA e publicada na web para jogar no tablet.
- O HTML resultante (≈ 10,5 MB) foi trazido de volta e virou a **nova base do build**, para que as próximas etapas partam dele.

### Como foi integrado

1. **Separação:** o HTML foi dividido pelos marcadores `// ===== módulo: … =====`:
   - os **7 módulos alterados** voltaram para `src/`: `ui/sprites`, `transit/ride`, `transit/transito`, `world/clima`, `ui/graficos`, `ui/acessibilidade` e `pwa/pwa`;
   - o acréscimo de 488 linhas no fim do `pwa.js` foi separado em **`src/ui/teclado.js`**;
   - o restante (código-base com os patches da v15 já aplicados e as mudanças da outra IA) virou **`src/base/vida-v23.html`**.
2. **Build:** `tools/build.py` usa a base nova com `PATCHES_NA_BASE = True`, isto é, os patches não rodam de novo. A v15 continua guardada para referência.
3. **Conferência:** o `index.html` montado é **idêntico ao arquivo publicado**. As únicas diferenças são o marcador e o cabeçalho de comentário do módulo `ui/teclado.js`.
4. **Chave:** o arquivo recebido não contém chave nenhuma (0 `AIza`, 0 ocorrências da chave local).

### O que a outra IA mudou

- **Visual:**
  - céu e horizonte;
  - janelas acesas à noite, postes e poças de luz;
  - fachadas com entrada (moldura, soleira, toldo);
  - lojas com vitrine e letreiro com nome fictício estável por endereço;
  - detalhes dos carros (faróis, retrovisores, reflexo, cor só na lataria);
  - bicicleta com pedais e mochila de entrega.
- **Simulação:**
  - relógio, trânsito e passageiros no mesmo tempo simulado;
  - colisão entre carros com retângulos orientados;
  - ultrapassagem e passagem por carros parados;
  - ônibus em curvas fechadas;
  - semáforos e postes posicionados pela máscara da calçada.
- **Interface:**
  - teclado por tela, com rótulos de tecla nos botões, guia de controles (H ou ?) e Tab/Enter no celular;
  - ilustrações SVG próprias no celular;
  - o celular **não pausa mais o jogo**.
- **Acessibilidade:** a troca de teclas e a escolha por número nas perguntas passaram do `acessibilidade.js` para o módulo de teclado. Continuam funcionando, conferido pelo `p4`.

### Testes executados (v23)

- **Suíte completa, versão com IA:**
  - `p1` (28), `p2` (24), `regressao` (18), `transito` (7), `empresas` (17), `conversa` (11), `ai` (34), `ride` (21), `perf`;
  - `p0` (24) e `p3` (29) depois dos ajustes abaixo;
  - todos ok.
- **Suíte completa, versão sem IA:**
  - `p4` (26), `p0` (24), `p2` (24), `p3` (29), `regressao` (18), `transito` (7), `conversa` (11), `empresas` (17), todos ok;
  - `p1`: 27 de 28 na primeira rodada e 28 de 28 na segunda. A verificação que falhou foi pulada porque o sorteio não achou horário livre para o morador do teste.
- **Tablet:** abertura no iPad emulado (paisagem), andar e celular, sem erros.
- **Ajustes nos testes:**
  - **`p0`:** as imagens do celular agora são SVG embutido e nunca faltam. O teste passou a conferir que são embutidas e que o ícone de texto continua aparecendo se uma imagem falhar;
  - **`p3`:** a feira de adoção sorteia cinco espécies, e em cerca de 1/6 das vezes não havia cachorro para o teste do passeio. Era a falha intermitente registrada na P4. Agora o teste usa um cachorro quando o sorteio não traz nenhum.

### Medições (`tests/perf.test.js`, Chromium sem GPU, perfil automático = Econômico)

| | v22 | v23 |
|---|---|---|
| Inicialização | 5,8 s | 5,7 s |
| Quadros/s parado / andando | 4,0 / 4,6 | 5,4 / 6,0 |
| Memória JS | 133 MB | 133 MB |
| Draw calls | 143 | 104 |

### Limitações

- **Base:** a base nova é um HTML grande, montado à mão. Mudanças futuras no código-base devem ir de preferência para módulos ou patches novos, não direto nela.
- **Patches antigos:** os `src/patches/*.py` só valem para a base v15.
- **Fonte das mudanças:** o código da outra IA foi incorporado como veio. Foi conferido pelos testes, mas não revisado linha a linha.
