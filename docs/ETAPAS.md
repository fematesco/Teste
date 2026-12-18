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
