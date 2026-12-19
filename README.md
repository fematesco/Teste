# Vida na Ilha • Ilha do Governador

Jogo de gerenciamento de vida em mundo aberto (Three.js) na Ilha do Governador, Rio de Janeiro, com ruas e prédios do OpenStreetMap. Abra `index.html` no navegador.

## Como jogar, montar e testar

- **Duas versões:** `index.html` é a versão principal, **com IA** (Gemini; sem chave ela cai no modo local). `vida-na-ilha-sem-ia.html` é a referência **sem IA** para compartilhar: o mesmo jogo, tudo no modo local. Instalação da IA, custo, segurança e rollback: `docs/IA.md`.
- **Jogar:** abra `index.html` num navegador (Chrome, Edge, Firefox ou Safari). Para os retratos e ícones aparecerem, a pasta `assets/` precisa estar ao lado do `index.html`. Funciona do próprio computador, sem servidor, e também pelo GitHub Pages (todos os caminhos são relativos).
- **Montar:** `python3 tools/build.py` gera o `index.html` e o `vida-na-ilha-sem-ia.html` a partir da release de referência `src/base/vida-v15.html` e dos módulos de `src/`. O mesmo `src/` gera sempre o mesmo arquivo.
- **Testar** (Node.js com Playwright e Chromium):
  - `node tests/regressao.test.js`: nova partida, andar, dirigir, trabalhar, comprar comida, celular, dormir, salvar e carregar, no computador e no celular (390 px).
  - `node tests/p0.test.js`: relógio, extrato, salvamentos, eventos e sprites.
  - `node tests/p1.test.js`: moradores, memórias, agenda, acontecimentos e a fatia de 7 dias (duas escolhas).
  - `node tests/ride.test.js`: ônibus e táxi de verdade (esperar, subir, ver o trajeto, descer, taxímetro).
  - `node tests/ai.test.js`: testes de aceitação da IA com provedor simulado (memória, Diretor, jornal, autonomia, entrevistas, falhas da API, 100 dias, celular, build sem chave).
  - `node tests/ai-real.test.js`: 5 chamadas reais ao Gemini, incluindo as notícias das empresas (só roda com `ai.config.local.js`).
  - `node tests/conversa.test.js`: 60 conversas de 10 turnos no modo sem IA (sempre 3 respostas, sem repetição, encadeadas).
  - `node tests/transito.test.js`: carro contorna obstáculo, ninguém fica preso, semáforos abrem e fecham.
  - `node tests/p2.test.js`: entregas com rota, carrinho de lanche, compra de empresa, semana do negócio, fluxo de caixa, save, pedestres no sinal e mão única.
  - `node tests/p3.test.js`: clima e noite, calendário de eventos (movimento sobe e volta), notícias com GPS, índice dos bairros, fases dos filhos, sucessão, receitas, conserto, animais, mecânico, balcão, pesca e save.
  - `node tests/p4.test.js`: filhos pela cidade, visita dentro de casa, cinco espécies de animais, carro do cliente na rua, salário por bairro, perfis gráficos, acessibilidade (texto, contraste, leitor de tela, legendas, teclas), som ambiente e PWA offline.
  - `node tests/empresas.test.js`: aba Empresas (busca, filtros, ordenação), consequências diárias, notícias, save e celular.
  - Todos aceitam o arquivo como argumento, por exemplo `node tests/empresas.test.js $PWD/vida-na-ilha-sem-ia.html`.
  - `node tests/perf.test.js`: compara o desempenho com a v15.
- **Instalar / offline e pacote:** servido por http(s) (GitHub Pages, `python3 -m http.server`), o jogo pode ser instalado e abre sem internet (`manifest.webmanifest`, `sw.js`, `icons/`). `python3 tools/build.py --pacote` gera `dist/vida-na-ilha/` e `dist/vida-na-ilha.zip` para qualquer servidor estático, conferidos sem chave.
- **Manuais:** `docs/MANUAL.md` (jogador) e `docs/DESENVOLVIMENTO.md` (arquitetura, build, módulos, eventos, save, desempenho, testes).
- **Documentos:** `docs/ETAPAS.md` traz o relatório de cada etapa do plano de evolução; `docs/AUDITORIA.md`, a auditoria do código; `assets/CREDITS.md`, os créditos da arte.

## Versão 23: a evolução feita em outra IA, de volta ao repositório

A v22 foi evoluída fora daqui, em outra IA, e publicada para jogar no tablet. Esse HTML virou a nova base do build (`src/base/vida-v23.html`). Assim as próximas etapas partem dele, sem perder nada.

- **🏙️ Visual:**
  - céu e horizonte novos;
  - janelas que acendem à noite e postes de luz;
  - fachadas com moldura, soleira e toldo;
  - lojas com vitrine e letreiro com nome próprio (fictício, estável por endereço);
  - carros com faróis, retrovisores, reflexo no vidro e cor só na lataria;
  - ciclista com os pés nos pedais e mochila de entrega.
- **🚦 Trânsito e ônibus:**
  - colisão entre carros com retângulos orientados;
  - os carros abrem espaço ao passar por quem está parado no meio-fio e não ultrapassam na frente do ônibus;
  - o ônibus contorna curvas fechadas sem varrer a vaga ao lado;
  - o relógio, o trânsito e os passageiros andam no mesmo tempo simulado (a viagem acelerada em 3× fica coerente);
  - os postes e os semáforos ficam sempre na calçada.
- **⌨️ Teclado:**
  - atalhos por tela, com a letra de cada botão aparecendo nele;
  - guia de controles;
  - navegação do celular com Tab e Enter;
  - a troca de teclas continua em Jogo → Acessibilidade.
- **📱 Celular:**
  - ilustrações próprias desenhadas no próprio HTML (não precisam da pasta `assets/`);
  - relógio com segundos;
  - **abrir o celular não pausa mais o jogo** (o botão de pausa continua pausando).

## Versão 22 (P3+ e etapa P4): a família na rua e o polimento

- **👧 Filhos pela cidade:**
  - nos dias de semana as crianças saem de casa e **andam pela calçada até a escola real mais próxima**: Escola Municipal até 14 anos, colégio depois. Ficam lá até 12h30 e voltam a pé;
  - irmãos andam lado a lado e não um em cima do outro;
  - adolescentes encontram amigos na praça no fim da tarde; no fim de semana as crianças brincam na calçada;
  - você vê cada filho na rua com o nome em cima, e ele cumprimenta quando você passa perto;
  - ☰ → Família → "Na rua agora" mostra onde cada um está, com GPS.
- **🏠 Visitas ao vivo:** na hora marcada, com você em casa, a visita **aparece dentro da casa 3D** e anda pelos cômodos. Toque nela para conversar, servir comida da despensa, ver TV juntos ou encerrar.
- **🐾 Mais animais:**
  - além de cão e gato: **coelho, calopsita (na gaiola) e tartaruga**;
  - cães com raça (vira-lata, vira-lata caramelo, salsicha, poodle, pastor e labrador), orelhas, coleira e manchas;
  - cada espécie tem modelo, comida, brincadeira, espaço mínimo e kit de adoção próprios.
- **🔧 Carro do cliente na rua:** no bico de mecânico (ou no turno da oficina), o carro do cliente **fica estacionado no meio-fio** com um cone, e o dono espera ao lado. Depois do conserto ele entra e vai embora dirigindo.
- **🏘️ Salário pelo bairro:**
  - as vagas pagam conforme o índice do bairro da empresa, mostrado como "(Bairro +x%)";
  - na virada do mês o seu salário acompanha a valorização. Ele nunca é reduzido por isso.
- **⚙️ Perfis gráficos** (☰ → Jogo → Gráficos):
  - Automático, Econômico, Equilibrado ou Alto: resolução, sombras, quantidade de carros e pessoas, neblina, distância de visão e chuva;
  - o automático detecta o aparelho e desce um nível sozinho se ficar lento.
- **♿ Acessibilidade** (☰ → Jogo → Acessibilidade):
  - texto 115% ou 130%, alto contraste e menos movimento;
  - legendas dos sons e avisos mais longos, lidos pelo leitor de tela;
  - perguntas pelo teclado (1–9);
  - **todas as teclas remapeáveis**.
- **🔊 Som ambiente:** mar na orla, cidade e gente, pássaros de dia, grilos à noite e batucada nos eventos festivos, com volume próprio.
- **📲 Instalar e jogar offline (PWA)**, **pacote estático** (`--pacote`), **manual do jogador** e **guia de desenvolvimento**.

## Versão 21 (etapa P3): profundidade

- **🌦️ Clima e noite:**
  - quatro estados (sol, nublado, chuva leve, chuva forte) que mudam aos poucos, previstos de 3 em 3 horas;
  - o céu escurece, o sol some à noite, a neblina engrossa, cai chuva de verdade (partículas) e o asfalto fica escuro e molhado;
  - **com chuva o carro derrapa um pouco mais** (até 15% menos aderência) e as viagens demoram até 12% a mais. O GPS continua funcionando;
  - previsão no cartão do clima da aba Hoje; ícone ao lado do relógio (🌙 à noite);
  - em ☰ → Jogo → "Clima e noite" dá para escolher chuva simples ou desligada em aparelhos fracos.
- **🎉 Calendário da Ilha** (☰ → Notícias → Calendário da Ilha):
  - feira do Cocotá aos sábados, torneio de várzea no Luso-Brasileiro, noite na orla da Bica, encontro de carros na Praça do Avião, torneio de pesca na Ribeira, corrida da orla, feira de adoção na Cacuia, quermesse na Freguesia e mutirão na Praia do Zumbi;
  - cada evento tem lugar real, horário e botão de GPS. Na hora, **moradores do bairro vão até lá** e voltam para a rotina depois;
  - durante o evento o comércio em volta vende mais, o carrinho de lanche fatura mais por perto e o trânsito fica lento;
  - chuva forte adia o que é ao ar livre;
  - dá para participar (cada evento tem a sua atividade) ou marcar na Agenda.
- **📰 Notícias** com data, bairro e "Ir com GPS": anúncios dos eventos, resultados, chuva forte, aniversários e fases da família, adoções, o balanço do mês dos bairros.
- **🏘️ Economia de bairros:**
  - cada bairro tem um índice que anda devagar, conforme as empresas, os eventos e a sua reputação, com limite de 3% por mês;
  - o índice mexe no preço e no aluguel dos imóveis e no preço do mercado;
  - na virada do mês o seu aluguel é reajustado e sai a notícia do bairro que mais valorizou;
  - imóvel seu para alugar: com aluguel acima do mercado demora mais para achar inquilino, e há custo de manutenção semanal;
  - tabela "Preços por bairro" na aba Imóveis.
- **👨‍👩‍👧 Família e idade** (aba nova ☰ → Família):
  - **calendário biológico configurável:** 28 dias de jogo = 1 ano (dá para trocar por 14 ou 56 sem mudar a idade de ninguém). A sua idade inicial pode ser editada nos 3 primeiros dias;
  - **fases dos filhos:** bebê → criança (3) → adolescente (12) → adulto (18), com aviso e notícia. Cada fase tem gastos, compromissos (escola, cuidados) e conversas próprios. Filhos de saves antigos mantêm a idade;
  - cada pessoa da família tem agenda e gostos (lugar e comida favoritos). Planeje juntos jantar, filme, dever de casa, cuidar do bebê ou um passeio: vai para a Agenda num horário livre de todos. Remarcar com antecedência quase não pesa;
  - **aposentadoria** opcional (70% do salário, toda segunda);
  - **sucessão:** passe a jogar como um filho adulto. Mundo, casa, dinheiro, imóveis e contatos continuam; as competências ficam pela metade; o jogo salva um backup antes e guarda o histórico das gerações.
- **🏠 Casa viva** (aba Casa):
  - **despensa de ingredientes** (no mercado e na feira) e **9 receitas** de arroz com feijão a feijoada. Cozinhar gasta os ingredientes uma vez só, mata a fome e o que sobra vai para a despensa. Família ganha mais quando é a comida favorita de alguém;
  - **durabilidade dos móveis** (pode desligar): o uso gasta, o móvel quebrado fica escuro e torto na casa; chame um técnico ou conserte você mesmo (com Mecânica 25);
  - **visitas:** convide um contato para vir em casa; com comida feita na hora rende mais;
  - TV, videogame, estudo e trabalho no computador continuam.
- **🐾 Animais** (aba Família → Animais):
  - adoção responsável na feira de adoção, com conversa, termo e doação opcional; cão grande só em casa com espaço;
  - comida, carinho, veterinário (R$ 90) e passeio. O cachorro aparece na casa e **sai de coleira com você** pela rua. Sem tempo? Contrate um passeador por 7 dias;
  - descuido gera avisos, nunca sofrimento explícito.
- **🔧 Trabalhos manuais novos:**
  - **mecânico:** o cliente descreve os sintomas, você faz testes (multímetro, olhar o motor, test drive, scanner), cada um gasta tempo e dá uma pista, e escolhe o reparo;
  - **balcão / cozinha:** três pedidos por rodada, separe do estoque para a bandeja e avise o cliente quando um item acabou;
  - como bico (☰ → Bicos, R$ 34 por carro certo ou R$ 13 por pedido certo) ou no próprio turno, se o emprego é de oficina ou de comida: o turno manual paga o dia normal e mais um bônus de até 20% pela exatidão.
- **🎣 Pesca:** no píer, nas pedras ou na areia, espere a boia afundar e puxe na hora certa. São 5 lançamentos; o peixe vai para a despensa ou é vendido. No torneio da Ribeira, o maior peixe ganha R$ 200.

## Versão 20 (etapa P2): ação e progressão

- **🛵 Entregador de verdade** (celular → Bicos → "Entregas com rota"):
  - você retira o pedido num comércio real perto de você e entrega em 3 a 5 casas reais, seguindo o GPS;
  - um painel no alto mostra a parada, a distância e o prazo;
  - dá para ir a pé, de bicicleta ou de carro (de carro, desconta o combustível).
  - **Pagamento único** no fim, que entra no extrato:
    - base por distância e paradas;
    - **bônus de até 20%** pela pontualidade;
    - gorjetas dos clientes.
  - Se cancelar, recebe metade do que já entregou.
  - **Carreira:** Novato → Entregador (8 rotas) → Experiente (25) → Mestre (50), com +5% a +15% por rota e rotas de até 5 paradas.
  - Sobe Direção (e Comunicação quando todas as entregas saem no prazo). No máximo 4 rotas por dia, das 7h às 23h.
- **💼 Negócios** (aba nova do celular):
  - **Carrinho de lanche** (R$ 2.500), o primeiro negócio:
    - você compra estoque e vende 4 h numa praça ou praia;
    - vende mais no fim de semana e na praia, e com Culinária e Comunicação altas;
    - sem estoque, não sai.
  - **Comprar uma empresa da Ilha** (até 30 funcionários), pela aba Negócios ou pelo detalhe da empresa:
    - o preço é 18 vezes o lucro mensal estimado; dá para financiar;
    - a equipe são os moradores que já trabalham lá. Você contrata desempregados da vizinhança ou demite (com rescisão).
  - **Decisões do dono:**
    - estoque (sem estoque não vende, e os clientes somem);
    - preço barato, normal ou caro;
    - propaganda por 7 dias;
    - "cuidar do negócio" (4 h, sobe Administração).
  - **Todo dia:** vendas limitadas pela equipe e pelo estoque, mercadoria, salários com encargos, aluguel e contas, impostos. Isso dá uma margem perto de 12%.
  - O **lucro ou prejuízo** cai na sua conta toda segunda. Administração 75 rende +10%; Negociação 50 dá 10% de desconto no estoque.
  - As decisões mexem no faturamento da empresa na aba Empresas, e a simulação não demite nem contrata no seu negócio. Dá para vender o negócio.
  - A oficina em sociedade com o mecânico aparece junto.
- **📊 Fluxo de caixa** (Banco):
  - entradas e saídas das últimas 4 semanas por categoria (salário, bicos, negócios, contas…), com saldo de cada semana;
  - projeção até domingo: renda, ritmo dos negócios, contas e o que deve sobrar.
- **Melhorias:**
  - **pedestres esperam o sinal:** nos cruzamentos com semáforo, só atravessam a rua quando os carros dela estão no vermelho;
  - **suas compras entram no faturamento** da loja onde você está: padaria, mercado, bar, oficina, a garagem de ônibus na passagem. A aba Empresas mostra "Você já gastou aqui", e o noticiário cita quando você foi um bom freguês;
  - **mão única estreita:** o carro travado passa pelo lado com mais espaço, subindo um pouco na calçada se precisar, em vez de esperar até sumir.

## Versão 19: conversas de verdade, trânsito que anda e as empresas da Ilha

- **Conversas (com e sem IA):**
  - "💬 Bater papo" agora é uma conversa encadeada. A pessoa fala, e você sempre tem **3 respostas**: 💛 carinhosa, 😄 leve e 🎯 direta. Cada uma leva a outra fala.
  - Há 17 assuntos (trabalho, sonhos, dinheiro, família, bicho, de onde veio, bairro, lembranças da Ilha, futebol, comida, música, fofoca, segredo…).
  - Tudo sai do jeito de cada morador: o time, a comida, o lugar preferido, a preocupação, o sonho e o emprego dele.
  - Centenas de frases. O jogo evita repetir o que a pessoa já te disse, inclusive em conversas de outros dias.
  - Também dá para escrever do seu jeito.
  - Na versão com IA, o Gemini responde com mais profundidade, sem repetir as próprias falas. Ele também propõe as 3 respostas.
  - Um selo mostra de onde veio cada fala: ✨ Gemini, ✨ IA (cache) ou 💬 modo local, com o motivo.
  - Se a IA falhar, a conversa continua na árvore local.
- **Trânsito:**
  - Os carros percebem quando estão travados:
    - contornam carro parado pela contramão, quando ela está livre;
    - dão ré quando ficam de frente com outro carro;
    - desfazem impasses: o mais antigo passa primeiro;
    - em último caso, somem longe da vista.
  - **Semáforos** em cerca de 220 cruzamentos (ruas principais e cruzamentos de quatro vias). Ciclo de 36 s, com postes e luzes visíveis. Fila no vermelho não conta como travado.
  - O ônibus em que você está para no vermelho e desvia de pedestre.
- **Ônibus não tira ponto da sua carteira:** passageiro não leva multa nem pontos. O pedestre pula para o lado.
- **Comprar sem ter o dinheiro todo** (ferro-velho e lojas):
  - pagar usando o limite da conta;
  - pegar o empréstimo que falta e pagar na hora;
  - no ferro-velho, combinar com o Seu Lourival: metade agora e o resto em 4 semanas, sem juros.
- **Rolagem em todas as telas:** celular, configuração da IA, conversas e entrevistas rolam com o dedo. No celular, o menu de abas vira uma faixa horizontal.
- **IA no arquivo baixado:**
  - a tela da IA mostra o estado em português (✅ funcionando, ❌ motivo, 🔑 falta a chave, 🔒 página pública);
  - tem um "Como ligar a IA (2 minutos)" e um botão "Testar" que mostra o modelo usado e o tempo da resposta;
  - funciona aberto do próprio arquivo, inclusive no Android.
- **🏢 Empresas** (aba nova do celular):
  - **Todas as 4.021 empresas da Ilha**, do mercadinho ao aeroporto.
  - Para cada uma:
    - faturamento (ou orçamento, no caso dos órgãos públicos);
    - alta ou queda em 7 dias, com seta e %;
    - minigráfico de 10 dias;
    - valorização;
    - funcionários de verdade (os moradores que trabalham lá) e vagas abertas.
  - Busca, ordenação (faturamento, crescimento, queda, funcionários, valorização, nome) e filtros por setor e bairro. Funciona no celular.
  - **Atualiza todo dia, com consequência:**
    - empresa em crise demite: o morador fica desempregado de verdade;
    - empresa crescendo abre vagas e contrata desempregados da vizinhança.
  - **📰 Notícias das empresas:** feitas só com o que aconteceu no dia (quem demitiu, quem contratou, maiores altas e quedas, o melhor e o pior setor).
    - Na versão com IA, o Gemini redige. O jogo confere ids, números e nomes antes de publicar.
    - Sem IA, um redator local escreve.
    - As duas principais também entram em Notícias. Cortes e contratações viram fatos do Jornal da Ilha.
  - Tudo fica no save. Nomes fictícios ou de lugares, sem marcas reais.

## Versão 18: Ilha Viva AI e viagem de verdade

Voltar à Ilha depois de um tempo e descobrir o que aconteceu com as pessoas que você conheceu.

- **Ônibus de verdade:**
  - no ponto, o ônibus da linha vem pela rua e para;
  - você sobe e paga (com bilhete único);
  - você assiste ao trajeto: o ônibus anda na faixa, respeita o limite, freia nas curvas e para em cada ponto;
  - ao chegar, você desce no ponto. Dá para pedir parada (🔔), acelerar a viagem (3x) ou pular até o destino;
  - o painel mostra a linha, a velocidade, o próximo ponto e quanto falta.
- **Táxi:**
  - botão 🚕 TÁXI (ou a opção "Táxi" no "Como ir"): você espera, e o primeiro táxi que passa encosta;
  - você entra e escolhe o destino tocando numa rua do mapa, com o preço estimado no botão;
  - o taxímetro cobra bandeirada de R$ 5,80 e R$ 0,32 a cada 100 m, e o valor aparece ao vivo;
  - o taxista é um morador (taxista ou motorista de aplicativo) e dá para conversar com ele no caminho;
  - se o dinheiro acaba, ele encosta.
- **Conversa livre com moradores** (hoje dentro de "💬 Bater papo", escrevendo do seu jeito):
  - escreva o que quiser;
  - a pessoa responde do jeito dela, lembra do que vocês viveram, pode recusar, perguntar ou propor um encontro (que vira botão);
  - o segredo dela só aparece com confiança alta;
  - o painel mostra retrato, profissão, humor, amizade, confiança e o histórico.
- **IlhaChat** (💬 no celular):
  - conversas com retrato, mensagens não lidas, hora do jogo e grupo do trabalho;
  - os moradores escrevem quando acontece algo de verdade e respondem depois se estiverem dormindo ou trabalhando;
  - convites com aceitar, recusar ou propor outro horário.
- **Diretor de Vida:** todo dia, olha a vida real da Ilha e propõe até 2 acontecimentos coerentes, conferidos pelo jogo:
  - indicação para vaga real;
  - convite;
  - pedido de ajuda;
  - mutirão no bairro.
- **Moradores com vida própria:** trocam de emprego (as vagas da empresa batem), estudam, namoram, se mudam, se aposentam, vendem o carro, e a oficina do sócio contrata. Tudo vira fato, aparece no jornal e no mural, e quem você conhece conta no IlhaChat.
- **Jornal da Ilha** (Apps → Jornal):
  - uma edição por dia, só com fatos que aconteceram, cada nota com o número do fato;
  - **Rádio** lê as notícias com a voz do aparelho;
  - **Mural** mostra os posts dos moradores.
- **Entrevistas de emprego:**
  - a recrutadora faz perguntas sobre a vaga e você responde por escrito;
  - nota = 50% qualificação + 30% experiência + 20% entrevista;
  - requisito obrigatório não se vence com conversa.
- **Apps:** Jornal, Rádio, Mural, Vagas, Negociar (aumento de até 6%, conforme seu desempenho), Diário (capítulos da semana), Educação, Família, Empresas, Passeios, Restaurantes, Comunidade, Recordações, Conquistas e Novidades.
- **Conquistas que valem algo:**
  - passagem 20% mais barata;
  - desconto no táxi;
  - mais alívio do estresse;
  - mais pontos nas entrevistas;
  - moradores que já te recebem com mais confiança.
- **Enquanto você esteve fora:** ao voltar depois de horas, seus contatos seguiram a vida, e um resumo mostra o que mudou.

## Versão 17 (etapa P1): a Ilha viva

As pessoas da Ilha agora lembram do que você fez, têm horário para tudo e te chamam para coisas.

- **Agenda no celular (📌, logo depois de Hoje):**
  - convites e propostas chegam às 8h, 13h e 18h e nada abre sozinho na tela: aparece um aviso e um número vermelho no botão do celular;
  - cada convite tem prazo; se você não responder, ele expira;
  - compromissos marcados aparecem no mapa. Na hora, vá até o lugar e aperte F;
  - faltar sem avisar machuca a confiança da pessoa; desmarcar com antecedência custa pouco.
- **Ficha de cada contato** (Contatos → 👤 Ficha e convites):
  - retrato, onde a pessoa está, rotina (trabalho, folga, sono), afinidade, confiança, respeito e vínculo;
  - o que você já descobriu e as lembranças que ela tem de você;
  - dali você pode telefonar, convidar para sair, marcar encontro ou oferecer ajuda;
  - o jogo mostra quais horários servem para os dois: ninguém aceita sair no meio do expediente.
- **As pessoas lembram:** quem você ajudou agradece quando te encontra; quem ficou esperando reclama. Até 30 lembranças por pessoa, guardadas no save.
- **Acontecimentos com escolha:**
  - proposta de promoção com turno novo: aceitar, recusar ou negociar, e a família reage ao horário;
  - defeito no carro: oficina, você mesmo (com mecânica) ou ônibus;
  - amigo pedindo dinheiro emprestado, que pode devolver ou dar calote;
  - mutirão da feira do Jardim Guanabara;
  - hora extra ou jantar em família;
  - amigos te chamando para sair.
- **História do mecânico do Cocotá:** um mecânico do bairro sonha com a própria oficina. Ajude a arrumar o galpão e ele te chama para sócio (você recebe parte do lucro toda segunda). Falte, e ele abre com outra pessoa.
- **Competências** (Trabalho → Competências): comunicação, informática, direção, mecânica, administração, culinária e negociação, de 0 a 100. Sobem trabalhando, fazendo bicos, estudando, conversando e dirigindo, e em 25, 50 e 75 liberam vantagens.

## Versão 16 (etapa P0): fundação

Esta etapa não muda o jeito de jogar. Ela deixa o jogo pronto para crescer sem perder nada.

- **Retratos e ícones:** a arte original do pacote de recursos visuais (16 itens e 12 retratos) já aparece no jogo:
  - cada contato tem um retrato fixo, escolhido pela idade, pelo gênero e pelo trabalho, que também aparece quando a pessoa fala com você;
  - bicos, cursos, imóveis, destinos do GPS, lugares de diversão e o banco ganharam ícones;
  - as perguntas (mercado, oficina, banco…) mostram a ilustração do assunto;
  - se uma imagem não carregar, aparece um ícone simples no lugar.
- **Extrato no Banco:** todo real que entra ou sai fica registrado com dia, hora e categoria: salário, bicos, contas, alimentação, ônibus, carro, oficina, imóveis, estudo, lazer, presentes, empréstimos, juros. CELULAR → Banco → Extrato mostra o resumo da semana, os últimos lançamentos e a conferência do saldo ("Saldo conferido ✓").
- **Aba Jogo no celular (⚙️):**
  - salvar agora;
  - exportar a partida para um arquivo, ou copiá-la como texto;
  - importar um arquivo ou um texto colado;
  - restaurar o backup automático, guardado a cada virada de dia.
- **Salvamentos mais seguros:**
  - saves antigos são atualizados para o formato novo sem perder dinheiro, casa, emprego, carro, família e contatos;
  - um save com problema não é mais apagado em silêncio: o jogo avisa, guarda o arquivo e usa o backup.
- **Um relógio só:** andar na rua, dormir, trabalhar pulando o tempo e andar de ônibus passam pela mesma virada de meia-noite. As contas de domingo são cobradas uma única vez, e o resultado é o mesmo pelos dois caminhos.

## Versão 15: ônibus, estresse e diversão

- **Rede de ônibus:** 14 linhas (901 a 914) cobrem a Ilha inteira: Bica, Cocotá, Cacuia, Ribeira, Zumbi, Pitangueiras, Bandeira, Jardim Guanabara, Portuguesa, Ilha Plaza, Dendê, Tauá, Moneró, Bancários, Freguesia e o Galeão. São mais de 120 pontos com abrigo, placa e banco, e os ônibus que você vê na rua rodam as mesmas linhas e horários.
- **Como ir:** ao marcar um destino a mais de 450 m, o jogo pergunta como ir: a pé ou de bicicleta, de carro (se você tiver) ou de ônibus. Cada opção de ônibus mostra quanto andar até o ponto, qual linha pegar e a que horas ela passa, quantos pontos andar, onde descer, se precisa de baldeação e a que horas você chega. No celular, aba GPS, cada destino tem um botão 🚌 Ônibus.
- **A viagem:** o GPS leva você ao ponto; lá, aperte F (EMBARCAR). A viagem passa no relógio e você desce no ponto certo, com o GPS já apontando o próximo trecho. A passagem custa R$ 4,70 e, com o bilhete único, a segunda condução em até 2h30 sai de graça. Em qualquer ponto dá para ver as linhas que passam ali e escolher onde descer (F → PONTO). No mapa, os pontos aparecem como quadradinhos azuis e o trecho de ônibus da viagem fica laranja.
- **Botão de correr:** o botão 🏃 CORRER, abaixo do celular e da bicicleta, deixa você correndo (ou pedalando forte) sem segurar Shift. Correr gasta mais calorias e alivia o estresse.
- **Estresse:** a barra 😣 sobe ao longo da semana com o trabalho, o trânsito, o ônibus cheio, a fome e o sono ruim. Acima de 70, o humor cai e a chance de promoção diminui; em 100 vem a estafa, com um dia inteiro de atestado. Ela baixa com lazer, esporte, conversas, família e descanso. Você acompanha a barra no topo da tela, em CELULAR → Hoje e em Saúde.
- **Diversão na Ilha:** 20 lugares com placa na rua: pelada na quadra do Jardim Guanabara, skate e futevôlei na Bica, academia ao ar livre, pesca no píer da Ribeira (às vezes rende peixe para a despensa), caiaque e stand up na Bandeira, karaokê, escola de dança e shows no Cocotá, roda de samba na Freguesia (sábado e domingo), forró no Tauá, dominó na Praça do Avião, mirante e cinema na praça do Moneró, clube com piscina, biblioteca, feira de artesanato, boliche e fliperama no Ilha Plaza, igreja e pipa no Bancários. Cada lugar tem horário, preço e atividades; várias dá para fazer com a família, e as sociais aproximam os amigos. Chegue na placa e aperte F (CURTIR), ou veja a lista em CELULAR → GPS → Diversão e esporte.
- **Lata-velha de R$ 1.000:** o Ferro-velho do Seu Lourival, na Praça do Avião, vende carros bem velhos: um Besouro 1979 por R$ 1.000, além de outros de R$ 1.200 a R$ 1.900, à vista ou no crediário. Andam, mas não passam de 63 km/h, já vêm um pouco gastos e se desgastam mais rápido: leve ao mecânico de vez em quando.

## Versão 14: o destino não some

- Ao chegar perto do destino, o feixe de luz e o círculo no chão continuam no lugar. Um círculo pulsante marca o ponto exato e o GPS mostra "Você chegou ✓".
- O marcador só sai quando você cancela a rota (CELULAR → GPS → Cancelar rota) ou escolhe outro destino.
- Ao seguir uma pessoa, o marcador continua acompanhando-a mesmo depois de você encontrá-la.

## Versão 13: celular sem rolagem

- O celular agora ocupa a tela em duas colunas: todos os menus ficam fixos à esquerda (com ícones; no celular deitado, em duas colunas) e os detalhes abrem à direita.
- Cada parte de uma aba (resumo, vagas, anúncios, lojas, dívidas…) vira uma sub-aba no topo, e só ela aparece.
- Os cartões ficam lado a lado em grade, e as listas compridas (destinos do GPS, vagas, cursos, imóveis, contatos) viram páginas do tamanho da tela, com ◀ ▶, em vez de rolar.
- As perguntas com muitas opções (como o financiamento) mostram as opções em colunas.

## Versão 12: bicicleta, conversas e nada some

- **Bicicleta desde o começo**: a vida começa pedalando (22 km/h; segurando para correr, 32 km/h). Tecla **B** ou o botão 🚲 para descer e subir. Ela fica exatamente onde você a deixou, aparece no minimapa e no GPS ("Minha bicicleta"). Se você entra em casa, no carro ou no ônibus, ela fica estacionada no lugar; ao sair de casa, você pega a bicicleta de novo. Pedalar gasta calorias e o GPS calcula o tempo de bike.
- **Entrar e sair de casa sem bugs**: ao sair, você aparece na calçada, de frente para a rua, com a câmera atrás de você (nunca mais em cima do telhado). Os controles de toque são zerados, então o boneco não sai andando sozinho, e um toque no "Sair" não te faz entrar de novo.
- **Comer é automático**: quando bate a fome, você come o que comprou no mercado (na proporção do que tem na despensa: rápida ou saudável), em casa ou de marmita. Com a despensa vazia, come na rua conforme o seu padrão de vida: econômico (salgado, R$ 16), médio (prato feito, R$ 28) ou alto (restaurante, R$ 42). Em casa, entre 18h e 21h, o jantar em família acontece sozinho.
- **Conversas que continuam**: cada morador tem uma personalidade fixa (de onde veio, time, comida, lugar preferido da Ilha, passatempo, música, bicho de estimação, irmãos, uma lembrança da Ilha, o que acha do trabalho, uma preocupação, um sonho e um segredo). A pessoa conta no máximo duas coisas novas por dia, e só quando a amizade permite. Depois ela retoma o que já contou ("o Thor comeu meu chinelo"), comenta a sua vida (bicicleta, trabalho, carro, casa, família) e puxa assunto do dia conforme a hora. Ela também pergunta seu time e seu sonho. O celular mostra tudo o que você já sabe de cada um.
- **Onde a pessoa está agora**: nos Contatos, cada pessoa mostra onde está neste momento (em casa, no trabalho, a caminho, no ponto de ônibus) pela rotina real dela. Dá para ir até ela (o GPS acompanha a pessoa enquanto ela anda) ou ver o marcador no mapa grande.
- **Celular sempre à mão**: botão 📱 logo abaixo do minimapa (também no iPad e no celular), botão "📱 CELULAR" dentro de casa e no menu de pausa, e a tecla V funciona em qualquer lugar.
- **Financiamento de carros e imóveis**: carro em até 5 anos (com ou sem entrada; mais entrada, menos juros), imóvel em até 35 anos (entrada a partir de 10%), crediário para móveis. Você escolhe a entrada e o prazo e vê a parcela e o total. A soma das parcelas pode chegar a 35% da renda (salário mais aluguéis); opções fora do limite aparecem bloqueadas com o motivo. Os anúncios já mostram uma simulação.
- **Nada some**: o seu carro estacionado nunca é removido, nem a quilômetros de distância. A posição dele é guardada o tempo todo e salva no jogo. Se você desmaiar dirigindo, o carro fica estacionado onde estava.

## Versão 11: a Ilha é o mundo

O jogo deixou de ser de ação: agora é sobre levar a vida, evoluir e aproveitar oportunidades.

- **Ninguém sai da Ilha**: todos os empregos e estudos estão dentro dela. Grandes lugares empregam muita gente: Aeroporto do Galeão (32 mil vagas), Centro Empresarial do Cocotá e da Cacuia (10 mil cada), Polo Industrial do Tauá e Distrito Industrial do Galeão (9 mil cada), Polo Naval (6 mil), Ilha Plaza (5,2 mil), Universidade da Ilha (4 mil), Base Aérea (4 mil), hospital (3,2 mil), Região Administrativa (2,8 mil), Faculdade Paranapuã, garagem de ônibus, Estádio Luso-Brasileiro e supermercados maiores. São cerca de 158 mil vagas, e o desemprego fica perto de 9%.
- **Escala 5x1** para todo trabalhador (o seu personagem também): 5 dias de trabalho, 1 de folga, que roda pelos dias da semana. Escolas continuam de segunda a sexta.
- **Salário todo dia e contas uma vez por semana**: o dia trabalhado cai na conta ao bater o ponto de saída. Aluguel, luz, água, gás, celular, IPTU, carro, parcelas, filhos, cursos, academia e multas vencem juntos no domingo à meia-noite. É preciso guardar dinheiro durante a semana. Faltou: multa de 2%, juros, nome sujo; duas semanas sem aluguel dão despejo.
- **Banco**: cheque especial (8% ao mês), empréstimo do Banco da Ilha (1,1% por semana, pede emprego e nome limpo), Financeira Rápida (3,5%) e o agiota do beco (10%, e a dívida cresce se atrasar). Parcelas semanais pela tabela Price; dá para quitar antes. Financiamentos de carro e imóvel também viraram semanais.
- **Imóveis para renda**: ao se mudar, você pode manter o imóvel antigo e alugá-lo; também dá para comprar imóveis só para alugar. A renda (menos 10% da imobiliária) entra no domingo.
- **Vender o que comprou**: móveis vão para o brechó na hora (35%) ou para um anúncio que vende em 1 a 3 dias (cerca de 65%); o carro pode ser anunciado.
- **Bicos**: panfletos, lava-jato, mudança, garçom extra, entregas de bicicleta, feira livre, aulas particulares, motorista de aplicativo, freela no computador, consertos e plantões. Rendem dinheiro, mas tomam tempo, energia e tempo com a família.
- **Carreira**: a promoção não tem meta. Todo dia há uma chance pequena, que cresce com o tempo de casa (atrasos e faltas derrubam; hora extra e bom humor ajudam). Cargos melhores pedem formação.
- **Estudo**: supletivo do ensino médio, autoescola, informática, técnicos (mecânica, enfermagem) e faculdades (administração, pedagogia, sistemas, direito, enfermagem, engenharia, medicina) e escola de aviação. As aulas acontecem nas escolas, na faculdade, na universidade ou na autoescola, e algumas também online no computador de casa. Sem carteira, você não dirige.
- **Amigos e presentes**: amigos podem indicar vaga onde trabalham ou ligar oferecendo uma. Flores, chocolate, livro, perfume, relógio e joia aproximam as pessoas.
- **Família**: depois de casar, o laço com a família precisa ser cultivado. Jantar juntos, praia, cinema, jogo no estádio, churrasco, brincar com as crianças e chegar cedo em casa aumentam o laço; hora extra e bicos afastam. Com o laço baixo por muito tempo, vem o divórcio (e a pensão).
- **Lazer**: praia, cinema e praça de alimentação no Ilha Plaza, jogo da Portuguesa no Luso aos domingos, bar, academia, caminhada nas praças e churrasco em casa. Humor alto ajuda nas entrevistas e na promoção.
- **Mercado e peso**: compra da semana ou do mês, econômica (comida rápida) ou saudável (comida caseira). Sem geladeira cabem só 10 refeições. Comida rápida tem mais calorias e engorda aos poucos; a saudável mantém ou emagrece. Tudo gasta caloria: o metabolismo, cada tipo de trabalho, andar, correr, academia. De carro gasta pouco; de ônibus você anda até o ponto. 7.700 kcal = 1 kg. A aba Saúde mostra peso, IMC e o balanço do dia.
- **GPS**: todo destino vira rota no minimapa, a mais rápida considerando a velocidade máxima de cada rua (Linha Vermelha 90 km/h, avenidas principais 60, ruas coletoras 50, orla 40, ruas de bairro 30, vielas da comunidade 20). Mostra a próxima manobra, a distância, o tempo estimado e a hora de chegada. No modo Vida, na rua, o relógio anda no ritmo real do trânsito da Ilha, então a hora prevista é a hora em que você chega.
- **Direção educada**: placa de velocidade máxima na tela (pisca quando você passa do limite), 30 radares pela Ilha com multas de R$ 130, R$ 195 ou R$ 880 e 4, 5 ou 7 pontos; com 20 pontos a carteira fica suspensa por 7 dias. Bater em outro carro custa o conserto dele; atropelar alguém custa caro. O trânsito da Ilha também respeita os limites.
- **Mecânico**: o dano do carro fica no carro. Só se conserta numa oficina (preço e horas conforme o estrago) ou chamando o guincho pelo celular.
- **Sem armas e sem pegar carro dos outros**: a pistola d'água, as missões de doces, os fiscais e o "com licença, me empresta?" saíram. O passeio livre ficou só para explorar.


## Novidades desta versão
- **Aeroporto do Galeão**: pistas 10/28 e 15/33 pintadas no terreno e no mapa; aviões pousando e decolando com luzes de navegação, estroboscópicas, trem de pouso e ronco de turbina.
- **Barca do Cocotá**: barca que atraca no píer da estação e faz a travessia rumo à Praça XV (rota tracejada no mapa).
- **Orla viva**: barcos de pesca coloridos ancorados nas praias da ilha; quiosques (açaí, água de coco, peixe frito, mate e biscoito) e guarda-sóis em todas as praias, não só na Bica; coqueiros do lado do mar.
- **Pontos de ônibus** com abrigo, banco e placa nas avenidas.
- **Fichas dos bairros**: ao entrar em cada um dos 14 bairros e ao passar por pontos de interesse, aparece um cartão com informações sobre o lugar.

## Versão 3
- **Construções com cara de subúrbio carioca**: janelas com grade, venezianas e basculantes; muros com portão na frente das casas; lajes com caixa d'água azul e antenas; casas de tijolo aparente nos morros, com ferros de espera na laje; varandas com gradil; lojas com porta de aço e nomes de comércio de bairro.
- **Carros**: carrocerias mais arredondadas, rodas com calota, placa Mercosul na frente, maçanetas e táxis amarelos com faixa azul no trânsito.
- **Som**: motor passa por filtro que abre com o giro e o acelerador; ruídos de pneu, buraco e derrapagem bem mais baixos; volume geral menor e botão SOM/MUDO (tecla N).

## Versão 4: favelas
- **Morro do Dendê, Guarabu, Parque Royal e Vila Joaniza** aparecem como comunidades: casas mais densas e coladas umas nas outras ao longo dos becos, de tijolo aparente ou reboco pintado em cores fortes, com puxadinhos, lajes com caixa d'água, ferros de espera, antenas, varais e escadas externas. O chão entre as casas é cimentado e quase não há coqueiros.
- Ao entrar em uma comunidade aparece um cartão com informações, e o nome dela vai para o topo da tela. No mapa, as áreas ficam marcadas em tom de tijolo.
- As áreas são aproximadas: o mapa do OpenStreetMap usado no jogo não traz os limites das favelas, então foram desenhadas a partir do relevo e do traçado das ruas.

## Versão 5: ruas, batidas, bairros e alcance
- **Ruas menos quadradas**: cantos de calçada arredondados nos cruzamentos e trechos em curva suavizados (antes eram quinas retas).
- **Trânsito mais natural**: os carros fazem a curva em arco pelos cruzamentos, freiam antes de virar conforme a fechada da curva e inclinam a carroceria.
- **Batidas com arrasto e dano**: ao bater no muro o carro raspa e escorrega ao longo dele, com faíscas e barulho de lataria; contra outros carros o impacto empurra e gira o outro veículo de acordo com o peso (ônibus quase não se mexe). A lataria amassa no ponto da batida, a barra LATARIA mostra o estado, e o carro avariado perde força, puxa para um lado e solta fumaça. Abrir a garagem (G) conserta. Derrapagens deixam marcas de pneu no asfalto.
- **Bairros com mais identidade**: Jardim Guanabara com muros altos, cerca elétrica e piscinas; Bancários com prédios de conjunto iguais e caixa de escada; Cocotá e Cacuia com mais comércio e bancas de jornal; amendoeiras nas ruas residenciais.
- **Lojas e mercados**: toldos listrados inclinados, placas de bandeira (farmácia, padaria, bar, lanches), caixotes na calçada e supermercados de bairro (nomes fictícios) com letreiro, fachada de vidro e marquise.
- **Curvas do trânsito (revisão)**: cada carro tem direção própria e segue um ponto da faixa à frente, com raio mínimo de giro (4,6 m nos carros, 7,5 m nos ônibus) e volante que gira aos poucos; já escolhe a rua seguinte antes de chegar à esquina, então abre e fecha a curva como um motorista.
- **Entradas de rua**: nas junções em T a avenida mantém a linha amarela contínua e a linha de bordo passa tracejada pela boca da rua lateral; a rua que entra ganha faixa de pedestres e linha de parada; nos cruzamentos as linhas de bordo contornam a esquina em curva; cantos de calçada com raio maior nas avenidas.
- **Jardim Guanabara com casas e prédios alternados**: ruas internas de casas térreas e sobrados (telhado de barro ou laje, muro alto, cerca elétrica e piscina), entremeadas por grupos de prédios de 4 a 8 andares; na orla da Bica e nas avenidas, prédios de 6 a 11 andares com pilotis, varandas de vidro e cobertura com pérgola. A versão distante segue a mesma distribuição.
- **Hodômetro** no painel de velocidade (também no celular): quilometragem total do carro, guardada no navegador entre uma sessão e outra, e um contador de trecho que zera ao tocar nele. Agora conta também a distância percorrida raspando em muros.
- **Alcance de visão maior com desempenho melhor**: neblina recuada (vê-se quase o dobro da distância), prédios distantes em versão simplificada num único desenho, chão distante, quarteirões carregados aos poucos em vez de todos de uma vez, redesenho do chão agrupado (engasgo máximo bem menor) e resolução que se ajusta sozinha quando o quadro fica pesado.

## Versão 6: Doce Ilha (mundo aberto a pé)
- **Sair do carro e andar pela Ilha** (F): o personagem anda e corre (Shift; no celular, segure ANDAR), sobe na calçada, atravessa a grama e corta caminho por praças e terrenos. Prédios e o mar bloqueiam a passagem; o carro fica estacionado onde você deixou.
- **“Com licença, me empresta?”**: não existe carro roubado. Perto de um carro parado, F pede emprestado; o motorista responde, entrega a chave e segue a pé. Quem levou um banho, viatura da fiscalização ou motorista assustado com a sua BRONCA pode dizer não.
- **Armas de água** (segure Espaço ou Q, botão ÁGUA): mira assistida no alvo mais alinhado à frente. Veja a Versão 7.
- **Tráfico de doces**: bala, brigadeiro, paçoca, cocada, pé-de-moleque e maria-mole. Compre com a Tia das Balas e a Dona Clacluda, venda para fregueses na rua (marcador rosa sobre a cabeça) e em eventos. A carteira mostra dinheiro, doces, ENERGIA e BRONCA.
- **BRONCA e Fiscais da Glicose**: esguichos e atropelos aumentam a BRONCA; a partir de 2 pontos aparecem viaturas que perseguem pelas ruas e esguicham água de volta pelo canhão do teto (cada gota tira energia e molha a tela). Se pegarem você parado, levam parte dos doces e aplicam multa; ficando longe, a bronca baixa. Energia zerada, você desmaia e acorda ao lado da Tia das Balas.
- **História em 8 encomendas** contra o Barão do Adoçante (vilão fictício), passando pela Praia da Bica, barcas do Cocotá, Freguesia, Cacuia, Praia da Bandeira, Pitangueiras, Estádio Luso-Brasileiro, Estrada do Galeão, Praia da Ribeira, Dendê, Galeão e Praça do Avião, com Tia das Balas, Dona Clacluda, Fábio Júnior e Seu Manel da Barca. O progresso fica salvo no navegador.
- **Eventos pela Ilha** a cada minuto ou dois: barca chegando no Cocotá, festa junina, jogo no Luso-Brasileiro, sol forte na praia (venda de doces), blitz da Glicose (R$ 40 por viatura melada) e caminhão de doces tombado (recolha os doces espalhados). Coluna de luz no destino e marcadores no minimapa e no mapa.
- **Mais carros, cada um com desempenho próprio**: Perua do Doce, Cabrita 2.0 (picape turbodiesel), Besouro 1300, Trovão V8, Baú da Paçoca (caminhão-baú) e a Viatura da Glicose, além dos anteriores. Potência, peso, aderência, esterço, suspensão e som de motor variam; no trânsito cada modelo tem velocidade de cruzeiro e arrancada próprias. A garagem agora percorre 12 modelos (inclusive táxi e ônibus).
- **Trânsito com objetivo**: cada carro sai com um destino (uma casa, um ponto conhecido ou um passeio), escolhe as ruas na direção dele, encosta no meio-fio para estacionar por alguns segundos e depois segue para outro lugar. Em ruas sem saída fazem o retorno. Carros e pedestres só aparecem e somem fora do campo de visão ou além da neblina, nunca na sua frente. Dão passagem para a viatura e param para quem atravessa na frente.
- **Mundo aberto de carro também**: o muro invisível da beira da pista saiu; dá para cortar pela grama (com menos aderência). As batidas agora são contra os prédios de verdade, com o mesmo arrasto e dano.

Personagens inspirados em figuras populares da Ilha são homenagens fictícias e carinhosas: falas, papéis e situações do jogo são inventados e nenhum deles pode ser atingido pela água.

## Versão 7: armas de água

O lançador de tortas virou um arsenal de verão:

- **Pistola d'água** (1): jato fino e contínuo, gasta pouco. Uma pessoa encharcada escorrega e cai, levanta pingando e com a camisa molhada.
- **Super Jato** (2): mangueira de pressão, alcance maior e muito mais água. Dá para parar um carro: o para-brisa fica embaçado, o motorista freia e buzina.
- **Balão d'água** (3): arremesso em arco que estoura numa área e molha todo mundo em volta.
- **Tanque**: barra ÁGUA na carteira. Recarrega devagar sozinho, mais rápido dentro do carro e enche rápido perto do mar (praias e cais).
- Respingos, poças que secam com o tempo, gotas na tela quando você é atingido e o chiado do esguicho no som.
- As viaturas dos Fiscais da Glicose têm canhão de água no teto. Elas aguentam mais água que um carro comum, mas encharcadas ficam paradas por alguns segundos.

## Pessoas mais bonitas

- Corpo articulado: coxa e canela com joelho, braço e antebraço com cotovelo, mãos, pescoço, quadril e tronco mais largo nos ombros.
- Passada natural: o joelho dobra quando a perna vem para a frente, os braços balançam ao contrário das pernas, o corpo sobe e desce e inclina ao correr; o pé mais baixo sempre apoia no chão.
- Rosto com olhos, sobrancelhas e nariz (de perto), e seis estilos de cabelo: curto, comprido, coque, black power, boné e raspado.
- Roupas variadas: regata, manga curta ou comprida; calça, bermuda, saia ou vestido; tênis ou chinelo de dedo. Tons de pele, alturas e corpos diferentes, e gente de cabelo grisalho.
- Sombra suave no chão. A Tia das Balas segura a bandeja com os dois braços e o herói segura a arma de água.

## Ruas vivas

- **Pedestres seguem caminho**: no fim do quarteirão viram a esquina para a rua vizinha em vez de dar meia-volta. Às vezes atravessam: param na beira, olham para os dois lados e só vão quando não vem carro; os carros esperam quem já está atravessando.
- **Grupos conversando**: cerca de um quarto das pessoas fica parado em rodinhas de 2 ou 3 na frente de lojas, mercados, pontos de ônibus e quiosques da orla (ou na calçada de ruas movimentadas), viradas umas para as outras; quem está falando gesticula. Depois de um tempo o grupo se desfaz e cada um segue seu caminho. Na orla, alguns grupos ficam debaixo de um guarda-sol.
- **Objetos**: sacolas de compras, guarda-sol fechado no ombro e prancha de isopor debaixo do braço perto das praias.
- **Câmera livre**: arraste o dedo na metade direita da tela (ou o mouse com o botão esquerdo) para olhar em volta, a pé ou no carro; 1,5 s depois de soltar ela volta para trás do jogador.
- **Celular deitado**: em telas baixas, missão, carteira, minimapa, botões e pedais não se sobrepõem mais. O cartão do bairro some nessas telas (o nome do bairro continua no canto superior esquerdo).

## Ilha viva: moradores e rotinas

- **Cada pessoa mora num lugar**: cada casa tem 4 ou 5 moradores e 1 ou 2 carros; cada prédio tem de 20 a 30 moradores e de 5 a 10 carros. São cerca de 380 mil moradores e 118 mil carros na Ilha, cada um com nome, idade, endereço (rua, número, apartamento e bairro) e ocupação: criança, estudante, universitário, trabalhador, do lar, aposentado ou taxista.
- **Rotina de cada um**: trabalho no comércio, nos mercados, no Galeão, nas barcas do Cocotá ou no Ilha Plaza; escola de manhã ou à tarde; padaria cedinho para os aposentados; praça, praia ou mercado no fim do dia; bar à noite; plantão noturno no Galeão e taxistas da madrugada. Os horários são espalhados (ninguém sai todo mundo junto) e cada um escolhe ir a pé, de carro ou de ônibus conforme a distância e se tem carro.
- **Trânsito com destino**: não existe mais carro aleatório para encher o mapa. Cada carro que aparece é de um morador que está indo de casa para algum lugar (ou voltando). Ele sai da garagem pela rua de casa, pega as vias principais (a rota prefere avenidas e estradas mais rápidas) e, ao chegar, estaciona na porta do destino. Só aparece quem está mesmo a caminho naquela hora; quem sai de perto da câmera volta a aparecer depois no ponto certo da viagem.
- **Ônibus com linha e horário**: os ônibus fazem linhas entre os pontos da Ilha, com saídas a cada 20 minutos de dia e de hora em hora de madrugada, e levam quem está esperando no ponto.
- **Gente nas praças e praias**: quem tem passeio marcado fica em rodinhas na praça, na orla ou na porta da padaria até a hora de voltar, e então vai para casa a pé pelas ruas.
- **Conversar**: chegue perto de alguém a pé e aperte F (ou o botão de ação) para **conversar**. A pessoa para, vira para você e conta nome, idade, onde mora, quantos moram na casa ou no prédio, quais carros a família tem, onde trabalha ou estuda, os horários da rotina e o que está fazendo agora.
- **Carro emprestado tem dono**: ao pedir um carro com licença, quem responde é o dono pelo nome; ele desce e segue a pé até onde ia. Se a missão pede um tipo de carro e não tem nenhum por perto, um vizinho que tem esse carro sai para resolver alguma coisa.
- **Dia de 50 minutos**: um dia inteiro na Ilha dura 50 minutos reais (1 segundo real = 28,8 segundos na Ilha) e todo mundo cumpre a rotina dentro desse ciclo. A hora aparece no alto da tela; no painel inicial dá para escolher manhã, almoço, fim de tarde ou noite. De madrugada as ruas ficam quase vazias; na hora do rush, cheias.
- **Mesmo lugar, mesmo momento, mesmo carro**: a posição de cada carro e de cada pessoa é calculada só pela agenda do dia (saída marcada para chegar na hora). Passando pelo mesmo lugar no mesmo momento do ciclo, em qualquer dia, você encontra os mesmos carros nos mesmos pontos.
- **Onde está o carro de cada um**: quem chega de carro estaciona sempre na mesma vaga perto do destino, desce e entra a pé. O carro fica lá até a hora de voltar (ao passar perto, o jogo mostra de quem é e onde o dono está) e depois sai da vaga para levar o dono para casa.
- **Salvar e continuar depois**: o jogo salva sozinho a cada 30 segundos, ao pausar e ao fechar a página; na pausa há o botão **SALVAR JOGO**. Ao abrir de novo, **CONTINUAR** volta ao mesmo dia e hora, no mesmo lugar, a pé ou no carro, com o carro estacionado onde ficou, a energia, a água e a missão.

## Vida na Ilha (v10)

No menu, **VIDA NA ILHA** começa uma vida nova; **PASSEIO LIVRE** é o modo de antes.

- **Começo humilde**: você começa solteiro, morando num barraco de 16 m² no Morro do Dendê (aluguel R$ 380), sem carro e com R$ 250. O primeiro emprego é simples, numa lanchonete, padaria ou mercado perto de casa, de segunda a sexta.
- **Trabalho com horário**: vá até a porta do trabalho e bata o ponto (F). Chegar mais de 10 minutos depois da hora é atraso, e quatro atrasos valem uma falta. Não aparecer é falta; com três faltas, você é demitido. O salário do dia entra ao bater o ponto de saída; sair mais cedo paga só a parte trabalhada. Oito dias seguidos sem atraso dão promoção (cargo e salário melhores) ou aumento.
- **Pular o tempo**: depois de bater o ponto, **Trabalhar até o fim do turno** pula direto para a saída. Em casa, a cama ou o colchão deixam **dormir até 5h, 6h ou 7h**, ou cochilar 2 horas. Ônibus, açaí com amigos, TV, cursos e refeições também passam o tempo na hora.
- **Fome, sono e humor**: coma na padaria, na lanchonete ou no restaurante, ou compre comida no mercado e coma em casa (precisa de fogão, fogareiro ou geladeira). Quem não dorme acaba desmaiando no meio da rua.
- **Ônibus**: em qualquer ponto de ônibus, F mostra os destinos (casa, trabalho, o marcador verde, bairros). A passagem custa R$ 4,70 e a viagem leva o tempo do trajeto. No modo vida não há teletransporte pelo mapa.
- **Contas todo dia**: aluguel, luz, água e gás (conforme o tamanho da casa), seguro, IPVA e manutenção do carro, parcelas dos financiamentos e despesas dos filhos. O extrato aparece no celular.
- **Celular** (botão no alto da tela ou tecla V), com as abas:
  - **Hoje**: resumo do dia e diário;
  - **Trabalho**: seu emprego e as vagas da Ilha (cargo, salário, turno e experiência pedida). Candidate-se e vá até o lugar, das 8h às 18h, para a entrevista;
  - **Contatos**: amigos e conhecidos;
  - **Carros**: as 3 lojas e os classificados dos moradores;
  - **Imóveis**: casas e apartamentos à venda e para alugar;
  - **Casa**: lojas de móveis e entregas marcadas;
  - **Notícias**: quem foi contratado, demitido ou promovido e quem trocou de carro.
- **Lojas de carros para todo bolso**:
  - **Feirão do Dendê**: populares antigos, a partir de uns R$ 8 mil;
  - **Ilha Veículos Seminovos**: na Estrada do Galeão;
  - **Guanabara Prime Motors**: zero km e esportivos, até uns R$ 680 mil, no Jardim Guanabara.

  Os carros à venda ficam no pátio na frente da loja. Dá para pagar à vista ou financiar com entrada de 20%, e seu carro entra na troca.
- **Carros usados dos moradores**: nos classificados, moradores de verdade anunciam o próprio carro. Vá até a casa do vendedor e negocie: comprar, pechinchar ou trocar pelo seu. O morador passa a andar com o carro que era seu.
- **Imóveis**: o preço do m² muda conforme o bairro, do Jardim Guanabara às comunidades. Visite o imóvel e, na porta, compre (à vista ou financiado) ou alugue. Ao mudar, os móveis vão junto; se o imóvel antigo era seu, ele é vendido.
- **Móveis com entrega marcada**: compre nas lojas (Móveis Popular da Cacuia, Casa & Conforto Paranapuã, Magazine do Ilha Plaza) ou pelo site, e escolha o dia e a hora da entrega. Nessa hora, um caminhão-baú branco sai da loja e para na sua porta. Se você não estiver lá, o vizinho recebe.
- **Casa por dentro**: em casa, a cena vira um cômodo visto de cima, com paredes que somem do lado da câmera. Há 36 móveis modelados, entre eles camas, berço, fogões, geladeiras, sofás, TVs, guarda-roupas, computador, estante, máquina de lavar, plantas, quadros, aquário e churrasqueira.
  - **MODO OBRA**: monta o que está nas caixas, arrasta os móveis, gira, guarda ou vende.
  - **Fora do modo obra**: toque num móvel para usá-lo, por exemplo dormir, comer, ver TV, estudar no computador ou ler.
- **Relacionamentos**: converse com as pessoas na rua. Bater papo e elogiar aumentam a afinidade: primeiro pegue o telefone, depois saia para um açaí até virar amizade, chame para um encontro e namore, e por fim peça em casamento. Quem casa com você muda para a sua casa e passa a sair de lá para trabalhar. Casados podem ter filhos: o bebê nasce em 7 dias e aparece em casa. Provocar alguém ou molhar a pessoa com a pistola de água cria inimigos. No modo vida, só amigos emprestam o carro.
- **Seu carro e sua vaga**: o carro que você compra fica estacionado onde você deixou, mesmo depois de salvar e voltar, e aparece no mapa. Perto de casa, **Estacionar na sua vaga** deixa o carro na porta.

## Empregos, escolas e a vida da Ilha (v10)

- **Vagas de verdade**: a Ilha tem cerca de 4 mil empregadores com número de vagas. São padarias, mercados, farmácias, oficinas, bares, restaurantes, supermercados, clínicas e escolas, além de:
  - o Aeroporto do Galeão (18 mil vagas);
  - o Ilha Plaza;
  - as barcas;
  - o Hospital Municipal Paulino Werneck;
  - o Polo Naval da Ribeira;
  - a Base Aérea.

  Ao todo são cerca de 58 mil vagas na Ilha. Dos 198 mil trabalhadores, uns 55 mil trabalham na Ilha, 99 mil trabalham fora (pela Linha Vermelha ou de barca), 26 mil por conta própria e uns 9% estão desempregados.
- **Cargo, salário e turno**: cada trabalhador tem cargo, salário e turno, por exemplo:
  - padeiro às 5h30;
  - caixa das 6h às 14h;
  - garçom das 13h às 21h30;
  - plantão noturno no aeroporto e no hospital.

  O comércio abre de segunda a sábado; escolas, a Base, o Polo Naval e quem trabalha fora vão de segunda a sexta; quem trabalha todo dia tem uma folga por semana. Quem trabalha fora sai pela Linha Vermelha e o carro some no fim da via.
- **Escolas para todas as crianças**: 236 escolas, criadas conforme a quantidade de crianças em cada região:
  - creches de 1 a 3 anos (7h30 às 16h30);
  - escolas municipais de 4 a 14 anos (manhã das 7h às 11h30 ou tarde das 13h às 17h30);
  - colégios estaduais de 15 a 17 anos;
  - colégios particulares.

  Cada criança tem escola, turno e horários de entrada e saída. As menores de 10 anos que vão a pé vão acompanhadas de um adulto da casa. Sábado e domingo não tem aula.
- **A vida muda todo dia**: na virada do dia há contratações, demissões, promoções e aumentos, e quem ganha bem troca de carro. As rotinas mudam junto: quem é contratado passa a ir para o novo emprego. As mudanças ficam salvas.
- **Estacionamento para todos**: à noite e fora dos horários de saída, os carros dos moradores ficam na porta de casa. Os primeiros ficam junto ao meio-fio e, quando falta vaga, sobem na calçada. Nos destinos também: quando a rua enche, os carros estacionam na calçada. Quem sai de casa leva o mesmo carro que estava parado na porta.

## Controles de toque (iPad e celular)

- **A pé**: joystick analógico. Encoste o polegar em qualquer ponto da metade esquerda da tela e arraste: para cima anda, inclinando vira, empurrando até o fim corre.
- **No carro**: ‹ › e FREIO/GÁS respondem na hora e dá para deslizar o dedo de um botão para o outro sem soltar (de GÁS para FREIO, de ‹ para ›), com área de toque maior que o desenho do botão.
- Sem lupa, menu de seleção ou zoom do iOS ao segurar os botões; os desfoques de fundo saem nos aparelhos de toque para não pesar na GPU.

Controles: WASD/setas (dirige ou anda), F sai, entra, pede carro ou conversa, Espaço/Q (segurar) esguicha, 1-3 ou X troca a arma, Shift corre, C câmera, M mapa, G garagem, P pausa, R reposiciona, N liga/desliga o som.
