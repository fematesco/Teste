// ===================== v19 · Papo: conversa em árvore, gerada pelo jeito de cada morador =====================
// Funciona sem internet (versão sem IA) e é o plano B da versão com IA.
//  - Cada fala do morador = reação ao que você disse + conteúdo do assunto + gancho (pergunta).
//  - O conteúdo sai dos dados reais da pessoa: profissão, lugar de trabalho, turno, bairro, origem,
//    time, comida, hobby, música, bicho, irmãos, lembranças, preocupação, sonho, humor do dia,
//    objetivos, fatos que ela sabe da Ilha e memórias com você.
//  - Toda fala oferece SEMPRE 3 respostas: 💛 aprofundar (empatia/curiosidade), 😄 leve (brincadeira)
//    e 🎯 direta (opinião, conselho, mudar de assunto, convite, ajuda ou despedida).
//  - Cada resposta leva a um nó coerente: aprofunda o assunto (até 3 níveis), puxa um assunto
//    vizinho (trabalho → sonhos → dinheiro…), ou encerra.
//  - Nenhuma frase se repete na mesma conversa; entre conversas, as últimas 160 frases ditas por
//    aquela pessoa ficam guardadas (no save) e são evitadas.
//  - O jeito da pessoa muda o tom: brincalhona ri da piada, séria responde seco; prudente gosta
//    de conselho prático; impulsiva discorda; reservada demora a se abrir.
var PAPO = null
const PAPO_TONE = {quente: '💛', leve: '😄', direto: '🎯'}
const PAPO_MAXA = 5, PAPO_MAXT = 5      // ganhos máximos de amizade/confiança por pessoa por dia

// ---------- dados da pessoa (fotografia do momento) ----------
function papoData(r) {
 let C = persona(r), J = jobInfo(r), P = POP, nm = popName(r), X = npcX(r), R = VIDA.rel[r] || {a: 0, st: 0}
 let o = nm.fem ? 'a' : 'o', emp = P.rJob[r] >= 0 ? P.rJob[r] : -1, T = TT[P.rTitle[r]]
 let cargo = J.none || J.kid || !T ? '' : T.n, lugar = emp >= 0 ? placeName(P.empP[emp]) : ''
 let tr = npcTraits(r), min = CLK.min
 let D = {r, C, J, nm, o, X, R, tr, cargo, lugar, nLugar: lugar ? emL(lugar) : '',
  idade: P.rAge[r], kid: !!J.kid || P.rAge[r] < 14, apos: /Aposentad/.test(J.txt), sem: !!J.none,
  turno: J.shift ? clockTxt(J.shift[0]) + ' às ' + clockTxt(J.shift[1]) : '',
  humor: npcMood(r), goals: npcGoals(r), bairro: npcBairro(r),
  fatos: factsKnownBy(r, 6).filter(f => !/^Você/.test(f.txt)),
  mems: aiMemories(r, '', 6).filter(m => m.com_voce && !/se conheceram|^Conversaram|conversaram$/.test(m.o_que)),
  trust: X.tr, amiz: R.a, st: R.st, nome: VIDA.name || '',
  per: min < 12 * 60 ? 'manhã' : min < 18 * 60 ? 'tarde' : 'noite', dow: DOW_TXT[CLK.day % 7].toLowerCase(),
  brinc: hh(r, 905) > .5, soc: tr.soc > 65, res: tr.soc < 35, amb: tr.amb > 65, pru: tr.pru > 65, imp: tr.pru < 30,
  pjob: VIDA.job ? VIDA.job.title : '', busy: npcBusy(r, CLK.day, CLK.min)}
 D.time = C.team; D.lugarPref = C.lugar
 return D
}
const pg = (D, s) => s.replace(/\{o\}/g, D.o).replace(/\{O\}/g, D.o.toUpperCase())
const cap1 = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s
const papoHash = s => aiHash(s.toLowerCase().replace(/[^a-zà-ú0-9]+/g, ' ').trim())

// ---------- assuntos ----------
// s: conteúdo por nível (0 abre, 1 opinião, 2 fundo); q/l/d: rótulos das 3 respostas do jogador;
// lr: reação a brincadeira (ri / seco); dr: reação à fala direta (concorda / discorda);
// ask: como o jogador puxa este assunto; rel: assuntos vizinhos; know: item do "conhecer melhor".
const PT = {}
PT.humor = {
 rel: ['preocupacao', 'lazer', 'trabalho'],
 ask: D => ['E aí, como você tá de verdade?', 'Você tá com uma cara… tudo certo?', 'Como foi seu dia até agora?'],
 s: [
  D => ({animado: ['Tô num dia ótimo, sabia? Acordei com o pé direito.', 'Hoje tô animad{o}, tudo dando certo.', 'Tô feliz da vida hoje, nem sei explicar.', 'Dia bom! Até o trânsito colaborou.'],
   tranquilo: ['Tô tranquil{o}, na paz.', 'Tudo na mesma, do jeito que eu gosto.', 'Tô de boa, um dia de cada vez.', 'Tranquilo. Sem notícia ruim já tá ótimo.'],
   cansado: ['Tô moíd{o}, o dia foi puxado.', 'Cansad{o}, viu… só penso na minha cama.', 'Hoje eu tô no modo economia de energia.', 'Tô só o pó. Mas sobrevivendo.'],
   preocupado: ['Mais ou menos… tô com umas coisas na cabeça.', 'Sinceramente? Meio preocupad{o}.', 'Tô bem, mas tem coisa me tirando o sono.'],
   chateado: ['Já tive dias melhores, sinceramente.', 'Tô chatead{o} com umas coisas, mas vai passar.', 'Hoje não tá fácil, não.'],
   pensativo: ['Tô meio pensativ{o} hoje, sei lá.', 'Tô bem, só com a cabeça longe.', 'Tô naquele dia de pensar na vida.']}[D.humor] || ['Tô bem, e você?']),
  D => D.humor === 'animado' ? ['Acho que é porque ' + pick1(D, ['o fim de semana tá chegando', 'deu tudo certo no ' + (D.kid ? 'colégio' : 'serviço'), 'dormi bem pela primeira vez na semana', 'recebi uma notícia boa da família']) + '.', 'Quando o dia começa bem, eu fico assim, falante.']
   : D.humor === 'cansado' ? ['O ' + (D.kid ? 'colégio' : 'trabalho') + ' tá pesado essa semana.', 'Dormi mal, o vizinho resolveu fazer obra cedo.', 'Correria do começo ao fim, nem almocei direito.']
   : D.humor === 'chateado' || D.humor === 'preocupado' ? ['É que ' + D.C.preocupa + ' tá me tirando do sério.', 'Tô com ' + D.C.preocupa + ' na cabeça direto.', 'Coisa de casa, sabe? Mas não quero te encher.']
   : ['Às vezes a gente precisa parar e pensar no rumo das coisas.', 'Tô pensando em ' + D.goals[0] + ', sabe? Se vale a pena.', 'Nada demais. Só um dia mais calmo.'],
  D => ['Mas conversar ajuda, viu? Já tô melhor.', 'Pra melhorar, nada como ' + D.C.hobby[0] + '.', 'Amanhã é outro dia. É assim que eu penso.', 'Obrigad{o} por perguntar, pouca gente pergunta.']
 ],
 q: D => ['Que bom! E o que fez o dia ser assim?', 'Conta, o que tá acontecendo?', 'Quer desabafar? Tô aqui.', 'E tem alguma coisa que ajudaria?'],
 l: D => ['Então hoje o cafezinho é por sua conta!', 'Com essa cara, só um pastel resolve.', 'Calma, que a Ilha não vai afundar hoje.'],
 d: D => ['Às vezes é só cansaço, descansa hoje.', 'Não guarda tudo pra você, não.', 'Eu acho que você tá exagerando.'],
 dr: D => ({sim: ['É, você tem razão.', 'Pode deixar, vou tentar.', 'Faz sentido.'], nao: ['Ah, é fácil falar, né?', 'Não é bem assim…', 'Hmm, você não sabe da missa a metade.']})
}
PT.trabalho = {
 rel: ['sonhos', 'preocupacao', 'dinheiro'], know: 'trab',
 ask: D => D.kid ? ['E a escola, como tá?'] : D.apos ? ['E a aposentadoria, tá aproveitando?'] : D.sem ? ['E a procura de emprego, alguma novidade?'] : ['E o trabalho, como anda?', 'Tá trabalhando onde agora?'].concat(D.nLugar ? ['E lá ' + D.nLugar + ', como tá?'] : []),
 s: [
  D => D.kid ? ['Tô estudando, né. ' + D.J.txt + '.', 'Escola todo dia. O recreio é a melhor parte.', 'Tô na escola, mas o que eu gosto mesmo é da educação física.']
   : D.apos ? ['Aposentad{o}! Agora o trabalho é cuidar da casa e da pracinha.', 'Já me aposentei. Trabalhei a vida toda, agora é descanso.', 'Aposentadoria é bom, mas às vezes sinto falta da correria.']
   : D.sem ? ['Tô procurando emprego, viu. Tá difícil.', 'Tô desempregad{o}, mandando currículo pra tudo que é lado.', 'Tô sem trabalho fixo, fazendo uns bicos.', 'Saí do último emprego e ainda não achei outro.']
   : ['Tô trabalhando como ' + D.cargo.toLowerCase() + (D.nLugar ? ' ' + D.nLugar : '') + '.', 'Sigo ' + (D.nLugar || 'no mesmo lugar') + ', de ' + D.cargo.toLowerCase() + '.', 'Trabalho de ' + D.cargo.toLowerCase() + (D.turno ? ', das ' + D.turno : '') + '.', 'Lá ' + (D.nLugar || 'no serviço') + ' tá aquela correria de sempre.'],
  D => D.kid ? ['A professora de matemática pega no pé, mas é gente boa.', 'Tem prova semana que vem, minha mãe já tá cobrando.', 'Meu melhor amigo senta do meu lado, a gente ri o tempo todo.']
   : D.apos ? ['O dinheiro da aposentadoria é curto, mas dá pra viver.', 'Agora tenho tempo pra ' + D.C.hobby[0] + ', coisa que nunca tive.', 'Os netos me ocupam mais do que o antigo emprego!']
   : D.sem ? ['O pior é a conta chegando e nada de resposta.', 'Já fiz três entrevistas esse mês. Uma eu acho que vai.', 'Tô aceitando qualquer coisa, desde que seja honesto.', 'Tô pensando até em fazer um curso pra melhorar o currículo.']
   : [pick1(D, ['O melhor é ', 'O que salva é ']) + pick1(D, ['a turma do trabalho', 'os clientes, gente boa', 'aprender coisa nova todo dia', 'a folga no meio da semana', 'o chefe, que é justo']) + '.',
    'O pior é ' + pick1(D, ['o horário', 'o trânsito pra chegar', 'o chefe que cobra demais', 'o salário, que não acompanha o preço das coisas', 'ficar em pé o dia todo']) + '.',
    D.amb ? 'Quero crescer lá dentro. Daqui a pouco viro chefe, você vai ver.' : 'Pra mim tá bom: paga as contas e eu volto cedo pra casa.',
    D.humor === 'cansado' ? 'Essa semana o serviço me sugou, sinceramente.' : 'Essa semana até que tá leve no serviço.'],
  D => D.kid ? ['Quando crescer quero ser ' + pick1(D, ['jogador de futebol', 'médic{o}', 'piloto de avião', 'professor{a}'.replace('{a}', D.o === 'a' ? 'a' : ''), 'veterinári{o}']) + '.', 'Meu sonho é estudar e ajudar minha família.']
   : D.sem ? ['Se aparecer uma vaga, me avisa? Qualquer indicação ajuda.', 'Eu sei que vai dar certo. Só preciso de uma chance.']
   : ['Semana passada ' + pick1(D, ['um cliente apareceu querendo desconto em tudo', 'faltou luz no meio do expediente', 'a gente bateu meta e ganhou um lanche', 'um colega novo chegou perdido, ajudei ele o dia todo', 'o chefe elogiou meu trabalho na frente de todo mundo']) + '.', 'Meu plano é ' + D.goals[0] + '. Um passo de cada vez.', D.amb ? 'Tô de olho numa promoção. Se vier, comemoro com você.' : 'Não quero ficar rico, quero ter paz.']
 ],
 q: D => D.sem ? ['E como você tá se virando?', 'Que tipo de vaga você procura?', 'Já tentou ver as vagas no celular?'] : ['E você gosta de trabalhar lá?', 'Deve ser puxado, né? Como é o seu dia?', 'E o que você mais gosta nesse trabalho?', 'E a turma de lá, é gente boa?'],
 l: D => D.kid ? ['Aposto que a melhor matéria é o recreio!'] : ['Então quando eu passar lá tem desconto, né?', 'Pelo menos tem cafezinho de graça?', 'Se o chefe encher, manda ele falar comigo!', 'Trabalhar é bom… pros outros!'],
 d: D => D.sem ? ['Vai dar certo, não desiste.', 'Às vezes um bico vira emprego fixo.'] : ['Já pensou em pedir um aumento?', 'Você devia procurar coisa melhor.', 'Trabalho é trabalho, tem que aguentar.'],
 dr: D => ({sim: ['Você tem razão, vou pensar nisso com carinho.', 'É, faz sentido.', 'Boa ideia, sinceramente.'], nao: ['Ah, não é tão simples assim.', 'Você fala isso porque não conhece meu chefe.', 'Hmm, prefiro não arriscar agora.']}),
 hook: D => D.pjob ? ['E você, tá gostando de trabalhar de ' + D.pjob.toLowerCase() + '?', 'E o seu trabalho, como tá?'] : ['E você, tá trabalhando?', 'E você, tá procurando alguma coisa?']
}
PT.sonhos = {
 rel: ['trabalho', 'dinheiro', 'segredo'],
 ask: D => ['Você tem algum sonho grande?', 'E o futuro, o que você planeja?', 'Se pudesse fazer qualquer coisa, faria o quê?'],
 s: [
  D => ['Meu sonho mesmo é ' + D.C.sonho + '.', 'Sonho? Ah, eu queria ' + D.C.sonho + '.', 'Desde pequen{o} eu penso em ' + D.C.sonho + '.'],
  D => [D.amb ? 'E eu vou conseguir, nem que leve dez anos.' : 'Sei que é difícil, mas sonhar não custa nada.', 'Por enquanto o plano é ' + D.goals[0] + '. Depois a gente vê.', 'Já até fiz as contas no papel. Falta é o dinheiro, né?', 'Minha família acha besteira, mas eu não desisto.'],
  D => ['Quando eu conseguir, você vai ser um dos primeiros a saber.', 'Às vezes eu fico imaginando como vai ser, sabe? Dá uma paz.', D.imp ? 'Se der na telha, largo tudo amanhã e vou atrás.' : 'Vou devagar, com os pés no chão.']
 ],
 q: D => ['Que lindo! E o que falta pra chegar lá?', 'Como você imagina isso dando certo?', 'E desde quando você pensa nisso?'],
 l: D => ['Quando ficar famos{o}, não esquece de mim!'.replace('{o}', D.o), 'Me chama de sóci{o}, eu topo!'.replace('{o}', D.o), 'Eu também sonho… em acordar tarde!'],
 d: D => ['Começa pequeno, mas começa logo.', 'Precisa de um plano com data, senão não sai.', 'Sonho é bom, mas as contas vêm primeiro.'],
 dr: D => ({sim: ['Você tem razão. Vou anotar isso.', 'É verdade, preciso começar.'], nao: ['Ah, sem sonho a vida fica sem graça.', 'Calma, deixa eu sonhar um pouquinho!']}),
 hook: D => ['E você, qual é o seu sonho?', 'E você, se vê fazendo o quê daqui a uns anos?']
}
PT.dinheiro = {
 rel: ['trabalho', 'preocupacao', 'sonhos'],
 ok: D => !D.kid,
 ask: D => ['E a grana, tá dando?', 'Tá tudo caro, né? Como você faz?'],
 s: [
  D => ['Dinheiro tá curto pra todo mundo, né?', 'Tá tudo caro. Fui no mercado ontem e levei um susto.', 'O mês tá apertado, mas dá pra levar.', D.pru ? 'Eu anoto cada centavo num caderninho.' : 'Confesso que o dinheiro some e eu nem vejo pra onde.'],
  D => ['O aluguel e a luz comem quase tudo.', 'Tô tentando guardar um pouco por mês, nem que seja pouquinho.', 'Cortei umas coisas: menos delivery, mais marmita.', 'O que salva é uma feirinha mais barata lá perto de casa.'],
  D => [D.pru ? 'Aprendi com minha mãe: nunca gastar o que não tem.' : 'Já me enrolei com cartão uma vez. Nunca mais.', 'Um dia eu quero ter uma reserva e dormir tranquil{o}.', 'Se sobrar, vai pro meu sonho: ' + D.C.sonho + '.']
 ],
 q: D => ['E você consegue guardar alguma coisa?', 'Qual conta pesa mais?', 'Como você faz pra economizar?'],
 l: D => ['Bora abrir uma vaquinha pra nós dois!', 'Se achar dinheiro na rua, é meio a meio!', 'Meu cofrinho tá mais vazio que praia em dia de chuva.'],
 d: D => ['Tem que cortar o que não precisa.', 'Banco cobra juros demais, cuidado.', 'Às vezes vale pegar um bico no fim de semana.'],
 dr: D => ({sim: ['Verdade. Vou fazer isso.', 'É o jeito.'], nao: ['Já corto tudo, não tem mais o que cortar!', 'Bico no fim de semana? Aí eu não descanso nunca.']}),
 hook: D => ['E você, tá conseguindo pagar tudo?', 'E aí, tá sobrando ou faltando?']
}
PT.preocupacao = {
 rel: ['dinheiro', 'familia', 'humor'],
 ask: D => ['Tem alguma coisa te preocupando?', 'O que tá tirando seu sono?'],
 s: [
  D => ['O que me preocupa mesmo é ' + D.C.preocupa + '.', 'Ultimamente eu só penso nisso: ' + D.C.preocupa + '.', 'Sabe o que me tira o sono? ' + cap1(D.C.preocupa) + '.'],
  D => ['Já tentei resolver, mas não depende só de mim.', 'Às vezes eu acordo de madrugada pensando nisso.', 'Minha família diz que eu me preocupo demais.', 'Falar disso me alivia um pouco, sabia?'],
  D => ['Mas eu sou teimos{o}. Uma hora resolvo.', 'Se piorar, talvez eu precise de uma ajuda.', 'Pelo menos tenho gente boa por perto. Você, por exemplo.']
 ],
 q: D => ['Puxa… e como você tá lidando com isso?', 'Isso começou quando?', 'Tem alguém te ajudando?'],
 l: D => ['Bora resolver isso com um açaí?', 'Preocupação demais dá ruga, hein!'],
 d: D => ['Faz uma lista e resolve uma coisa por vez.', 'Pede ajuda, não precisa carregar sozinh{o}.', 'Você tá se preocupando à toa.'],
 dr: D => ({sim: ['Uma coisa por vez… gostei.', 'Tá certo. Vou pedir.'], nao: ['Não é à toa, não. É sério.', 'Queria eu que fosse fácil assim.']}),
 hook: D => ['E você, tem alguma coisa te preocupando?', 'Desculpa despejar isso em você, viu?']
}
PT.familia = {
 rel: ['origem', 'pet', 'lembranca'], know: 'familia',
 ask: D => ['E a família, tudo bem?', 'Você tem irmãos?', 'Como tá o pessoal lá da sua casa?'],
 s: [
  D => D.C.irmaos ? ['Tenho ' + D.C.irmaos + ' irm' + (D.C.irmaos > 1 ? 'ãos' : 'ão') + '. ' + (D.C.irmaos > 2 ? 'Natal lá em casa é uma bagunça boa.' : 'A gente briga, mas se ama.'), 'Minha família é grande: ' + D.C.irmaos + ' irm' + (D.C.irmaos > 1 ? 'ãos' : 'ão') + ', fora tio e primo.', 'Meus irmãos vivem me ligando. Um deles mora pertinho.']
   : ['Sou filh{o} únic{o}. Minha mãe me liga três vezes por dia.', 'Não tenho irmãos, então minha mãe concentra o cuidado todo em mim.', 'Filh{o} únic{o}, mas cresci cheio de primo em volta.'],
  D => ['Domingo é dia de almoço com a família. ' + cap1(D.C.comida[0]) + ', se der.', 'Minha mãe é ' + pick1(D, ['durona, mas tem o coração mole', 'a pessoa mais engraçada que eu conheço', 'quem segura a família toda', 'pé de valsa, adora um forró']) + '.', 'A gente tem um grupo da família no celular que não para um minuto.'],
  D => ['Família dá trabalho, mas é o que segura a gente.', 'Meu avô dizia que quem tem família nunca tá sozinho.', 'Quero que meus filhos um dia tenham a família unida que eu tive.']
 ],
 q: D => ['Que bonito! Vocês são próximos?', 'E como é sua mãe?', 'Tem alguma história de família boa?'],
 l: D => ['Me convida pro almoço de domingo, então!', 'Grupo da família é um caos, né? Bom dia com flor todo dia.'],
 d: D => ['Aproveita enquanto todo mundo tá junto.', 'Família às vezes atrapalha mais que ajuda.'],
 dr: D => ({sim: ['Verdade. Vou ligar pra minha mãe hoje.', 'É isso mesmo.'], nao: ['A minha não! A minha é ótima.', 'Ah, não fala assim da família, não.']}),
 hook: D => ['E a sua família, é daqui?', 'E você, tem irmãos?']
}
PT.pet = {
 rel: ['familia', 'lazer'], know: 'pet', ok: D => true,
 ask: D => ['Você tem bicho em casa?', 'Gosta de cachorro ou de gato?'],
 s: [
  D => D.C.pet ? ['Tenho um ' + D.C.pet.k + ', o ' + D.C.pet.n + '. É o xodó da casa.', 'Lá em casa manda o ' + D.C.pet.n + ', meu ' + D.C.pet.k + '.', 'O ' + D.C.pet.n + ' é meu ' + D.C.pet.k + ', o rei da casa.'] : ['Não tenho bicho, mas queria muito um cachorro.', 'Bicho não tenho, o espaço lá em casa é pequeno.', 'Já tive um gato quando era criança. Saudade.'],
  D => D.C.pet ? ['O ' + D.C.pet.n + ' ' + pick1(D, ['comeu meu chinelo de novo', 'agora deu pra dormir na minha cama', 'fica me esperando na porta todo dia', 'tem mais seguidor na internet do que eu']) + '.', 'Levei o ' + D.C.pet.n + ' no veterinário, tá tudo certo com ele.'] : ['Vi uma feira de adoção no fim de semana… quase trouxe um.', 'Meu vizinho tem um vira-lata que vem me visitar todo dia.'],
  D => ['Bicho é terapia. Chega em casa e esquece os problemas.', 'Quem não gosta de bicho boa gente não é, minha avó dizia.']
 ],
 q: D => ['Que fofo! Como ele é?', 'E quem cuida mais dele?', 'Ele apronta muito?'],
 l: D => ['Ele que manda na casa, então!', 'Aposto que ele come melhor que você!'],
 d: D => ['Adotar é a melhor coisa, viu?', 'Bicho dá trabalho, tem que pensar bem.'],
 dr: D => ({sim: ['Com certeza!', 'Concordo demais.'], nao: ['Trabalho nenhum, é só amor.', 'Ah, vale cada minuto.']}),
 hook: D => ['E você, tem bicho?', 'Você é mais de cachorro ou de gato?']
}
PT.origem = {
 rel: ['bairro', 'familia', 'comida'], know: 'origem',
 ask: D => ['Você é daqui da Ilha mesmo?', 'Sempre morou aqui?'],
 s: [
  D => D.C.origem.t === 'ilha' ? ['Nasci e cresci aqui na Ilha, no ' + D.C.bairro + '.', 'Sou cri{o} da Ilha, nunca morei em outro lugar.', 'Ilha da gema! Minha família toda é daqui.']
   : D.C.origem.t === 'uf' ? ['Sou ' + D.C.origem.uf[0] + '. Vim pra Ilha há ' + D.C.origem.anos + ' anos.', 'Vim ' + D.C.origem.uf[0] + ' atrás de trabalho e acabei ficando.', 'Faz ' + D.C.origem.anos + ' anos que troquei ' + D.C.origem.uf[1] + ' pela Ilha.']
   : D.C.origem.t === 'rj' ? ['Eu vim ' + D.C.origem.de[0] + ' há ' + D.C.origem.anos + ' anos.', 'Cresci ' + D.C.origem.de[1] + ', mas hoje sou da Ilha.']
   : ['Meus avós vieram de Portugal e abriram um comércio aqui.', 'Família portuguesa, Ilha desde o tempo do meu avô.'],
  D => D.C.origem.t === 'ilha' ? ['A Ilha parece cidade do interior dentro do Rio.', 'Aqui todo mundo se conhece. Às vezes é bom, às vezes é fofoca demais.', 'Já pensei em sair, mas sempre volto.'] : ['No começo estranhei, mas hoje não troco por nada.', 'Sinto saudade da minha terra, mas a vida tá aqui.', 'O que me conquistou foi o pôr do sol na Bica.'],
  D => [D.C.lembra, 'Quem vem pra Ilha não sai mais, é o que dizem.', 'Minha raiz é uma, meu coração é da Ilha.']
 ],
 q: D => ['E do que você mais sente falta?', 'O que te fez ficar aqui?', 'Como era quando você chegou?'],
 l: D => ['Então você é mais carioca que eu!', 'Já pegou o sotaque da Ilha, hein!'],
 d: D => ['A Ilha tem tudo, né? Não precisa sair.', 'Um dia você devia voltar pra visitar.'],
 dr: D => ({sim: ['Tem tudo mesmo!', 'Quem sabe nas férias.'], nao: ['Tudo não, falta muita coisa ainda.', 'Voltar? Só de visita, e olhe lá.']}),
 hook: D => ['E você, é de onde?', 'E você, sempre morou na Ilha?']
}
PT.bairro = {
 rel: ['lembranca', 'lazer', 'fofoca'], know: 'lugar',
 ask: D => ['E o seu bairro, como tá?', 'Qual seu lugar preferido da Ilha?'],
 s: [
  D => ['Moro no ' + D.bairro + ' faz tempo. ' + pick1(D, ['Gosto daqui, todo mundo se conhece.', 'Tem seus problemas, mas é o meu canto.', 'É tranquilo, dá pra dormir de janela aberta.']), 'Meu lugar preferido da Ilha é ' + D.C.lugar + '.', 'Quando tô cansad{o}, vou pra ' + D.C.lugar.replace(/^a /, '').replace(/^o /, '') + ' e fico lá um tempão.'],
  D => ['A Ilha mudou muito. Tem prédio onde antes era mato.', 'O que falta aqui é mais ônibus à noite.', 'O pôr do sol daqui ninguém tira. Melhor do Rio.', 'Domingo a orla enche, mas eu gosto do movimento.'],
  D => [D.C.lembra, 'Se eu ganhar na loteria, compro uma casa com vista pro mar aqui mesmo.', 'Ilha é Ilha: o Rio todo cabe aqui dentro.']
 ],
 q: D => ['O que você mais gosta daí?', 'E como era antigamente?', 'Me conta um lugar que eu não conheço.'],
 l: D => ['Me leva lá que eu levo o mate!', 'Então você é praticamente prefeit{o} do bairro!'.replace('{o}', D.o)],
 d: D => ['O bairro precisa de mais atenção da prefeitura.', 'A Ilha devia ter mais lazer pro pessoal.'],
 dr: D => ({sim: ['Nem me fala!', 'Concordo, faz falta.'], nao: ['Ah, mas tem muita coisa boa já.', 'Prefeitura? Melhor a gente mesmo fazer.']}),
 hook: D => ['E você, gosta de onde mora?', 'Qual seu canto preferido da Ilha?']
}
PT.lembranca = {
 rel: ['bairro', 'familia', 'nos'], know: 'lembra',
 ask: D => ['Me conta uma lembrança boa daqui.', 'Como era a Ilha quando você era criança?'],
 s: [
  D => [D.C.lembra, 'Quando eu era pequen{o}, a gente brincava na rua até escurecer.', 'Lembro da Ilha com bem menos carro. Dava pra jogar bola na rua.'],
  D => ['Tempo bom… a Ilha mudou muito, mas continua sendo a Ilha.', 'Hoje a criançada fica no celular. Na minha época era pião e pipa.', 'Às vezes passo no lugar e lembro de tudo como se fosse ontem.'],
  D => ['Guardo umas fotos dessa época. Um dia te mostro.', 'Lembrança boa é o que a gente leva da vida.']
 ],
 q: D => ['Que história! E quem tava com você?', 'Sente falta dessa época?', 'Conta mais, adoro essas histórias.'],
 l: D => ['Na sua época tinha dinossauro também?', 'Isso foi antes ou depois da invenção da roda?'],
 d: D => ['Hoje tá melhor em muita coisa, né?', 'Saudade é bom, mas tem que viver o agora.'],
 dr: D => ({sim: ['É, tem coisa que melhorou.', 'Verdade.'], nao: ['Melhor? Duvido!', 'Hmm, nem tudo.']}),
 hook: D => ['E você, tem alguma lembrança boa da infância?']
}
PT.lazer = {
 rel: ['futebol', 'comida', 'musica'], know: 'hobby', conv: true,
 ask: D => ['O que você faz no tempo livre?', 'E no fim de semana, faz o quê?'],
 s: [
  D => ['No tempo livre eu gosto de ' + D.C.hobby[0] + '.', 'Fim de semana é sagrado: ' + D.C.hobby[0] + '.', pg(D, D.C.hobby[1])],
  D => ['Me distrai, sabe? Esqueço do resto.', 'Comecei por acaso e não parei mais.', 'Já chamei metade da Ilha pra ir comigo.'],
  D => ['Qualquer dia você devia ir comigo.', 'É meu jeito de recarregar a bateria.', 'Se eu pudesse, fazia isso todo dia.']
 ],
 q: D => ['Que legal! Como você começou?', 'E onde você costuma fazer isso?', 'Faz isso com alguém?'],
 l: D => ['Me ensina? Prometo não passar vergonha.', 'Já tá em nível profissional ou ainda é amador?'],
 d: D => ['Todo mundo devia ter um hobby.', 'Isso é perda de tempo, não?'],
 dr: D => ({sim: ['Com certeza! Faz bem pra cabeça.', 'Concordo total.'], nao: ['Perda de tempo é ficar parado!', 'Ah, não. Pra mim é remédio.']}),
 hook: D => ['E você, o que faz pra se divertir?', 'Você tem algum hobby?']
}
PT.futebol = {
 rel: ['lazer', 'bairro'], know: 'time', conv: true,
 ask: D => ['Você torce pra quem?', 'Viu o jogo ontem?'],
 s: [
  D => ['Sou ' + D.C.team + ' de coração' + (D.C.port ? ', e ainda vou ver a Portuguesa aqui na Ilha.' : '.'), D.C.team + ' até morrer!', 'Torço pro ' + D.C.team + '. Sofro, mas torço.'],
  D => ['O ' + D.C.team + ' tem que reforçar esse time, não dá.', 'Domingo o ' + D.C.team + ' jogou bem, finalmente.', 'O técnico do ' + D.C.team + ' não sabe o que faz, sinceramente.', 'Se o ' + D.C.team + ' ganhar o próximo, pago um mate.'],
  D => ['Futebol é o que une a Ilha: todo bar com jogo passando.', 'Meu avô me levou no primeiro jogo. Nunca esqueci.']
 ],
 q: D => ['E você vai no estádio?', 'Qual foi o melhor jogo que você viu?', 'E quem é o melhor jogador hoje?'],
 l: D => ['Torcer pro ' + D.C.team + '? Coragem!', 'Esse ano vai, né? Todo ano vai…'],
 d: D => ['Futebol hoje é só negócio.', 'O ' + D.C.team + ' tá jogando muito.'],
 dr: D => ({sim: ['Tá mesmo, que fase!', 'Infelizmente é verdade.'], nao: ['Que nada! Futebol é paixão.', 'Jogando muito? Tá de brincadeira!']}),
 hook: D => ['E você, torce pra quem?']
}
PT.comida = {
 rel: ['lazer', 'familia', 'origem'], know: 'comida', conv: true,
 ask: D => ['Qual sua comida preferida?', 'Algum lugar bom pra comer por aqui?'],
 s: [
  D => ['Coisa que eu mais gosto de comer? ' + cap1(D.C.comida[0]) + '.', cap1(D.C.comida[0]) + ': não tem erro.', D.C.comida[1]],
  D => ['Na Ilha tem cada lugar bom pra comer que ninguém de fora conhece.', 'Comida boa é comida de mãe, o resto é tentativa.', 'Eu cozinho um pouco também. Arroz e feijão eu domino.'],
  D => ['Qualquer dia eu te levo pra provar.', 'Comer bem é o que salva a semana.']
 ],
 q: D => ['Hum! E onde tem o melhor?', 'Você que faz?', 'Qual a melhor que você já comeu?'],
 l: D => ['Fiquei com fome só de ouvir!', 'Então o almoço de amanhã é por sua conta!'],
 d: D => ['Tem que comer mais salada, hein.', 'Comida de rua é a melhor que tem.'],
 dr: D => ({sim: ['Verdade!', 'Concordo, a de rua é imbatível.'], nao: ['Salada? Deixa pra segunda-feira.', 'Hmm, nem toda.']}),
 hook: D => ['E você, qual sua comida preferida?']
}
PT.musica = {
 rel: ['lazer', 'bairro'], know: 'musica', conv: true,
 ask: D => ['Que música você curte?', 'Gosta de show?'],
 s: [
  D => ['Em casa é ' + D.C.musica + ' o dia inteiro.', 'Eu sou do ' + D.C.musica + ', não tem jeito.', 'Música pra mim é ' + D.C.musica + '. O resto eu escuto por educação.'],
  D => ['Tem um show de ' + D.C.musica + ' no Cocotá esse mês, tô pensando em ir.', 'Meus vizinhos que aguentem o volume!', 'Já fui num show que acabou de manhã, voltei a pé feliz.'],
  D => ['Música salva o dia ruim.', 'Se eu soubesse cantar, largava tudo.']
 ],
 q: D => ['Qual a música que mais te marca?', 'E você vai em show?', 'Desde quando você curte isso?'],
 l: D => ['Bora num karaokê? Eu desafino, mas animo!', 'Seus vizinhos merecem um prêmio!'],
 d: D => ['Música boa era a antiga.', 'Tem que ir mais em show ao vivo.'],
 dr: D => ({sim: ['Ao vivo é outra coisa!', 'É verdade.'], nao: ['Antiga nada, tem coisa boa saindo todo dia.', 'Hmm, depende.']}),
 hook: D => ['E você, curte o quê?']
}
PT.fofoca = {
 rel: ['bairro', 'nos'], ok: D => D.fatos.length > 0,
 ask: D => ['Alguma novidade por aí?', 'O que tá rolando na Ilha?'],
 s: [
  D => D.fatos.slice(0, 3).map(f => pick1(D, ['Fiquei sabendo que ', 'Soube que ', 'Me contaram que ']) + lc1(f.txt.replace(/\.$/, '')) + '.'),
  D => D.fatos.slice(1, 5).map(f => 'E tem mais: ' + lc1(f.txt.replace(/\.$/, '')) + '.').concat(['A Ilha é pequena, tudo se sabe.', 'Mas não fui eu que te contei, hein!']),
  D => ['Eu não sou fofoqueir{o}, só bem informad{o}.', 'Essas coisas a gente sabe na fila do pão.']
 ],
 q: D => ['Sério? Quem te contou?', 'E o que você achou disso?', 'Tem mais alguma?'],
 l: D => ['Você é o jornal da Ilha!', 'Vou te chamar de rádio-corredor!'],
 d: D => ['Não gosto muito de fofoca.', 'Isso aí é bom pra Ilha.'],
 dr: D => ({sim: ['É bom mesmo!', 'Você tem razão, chega de fofoca.'], nao: ['Que fofoca, isso é notícia!', 'Bom? Sei não.']}),
 hook: D => ['E você, sabe de alguma novidade?']
}
PT.nos = {
 rel: ['lembranca', 'sonhos', 'lazer'], ok: D => D.mems.length > 0 || D.amiz >= 20,
 ask: D => ['Lembra daquele dia?', 'E a gente, hein? Já tá virando amizade.'],
 s: [
  D => D.mems.length ? D.mems.slice(0, 3).map(m => 'Lembro sim! ' + m.o_que + ', ' + m.quando + '.') : ['A gente se dá bem, né? Gosto de conversar com você.', 'Você é das poucas pessoas que param pra conversar comigo.'],
  D => D.mems.some(m => m.peso < 0) ? ['Teve aquela vez que eu fiquei chatead{o}, mas já passou.', 'Nem tudo foi perfeito, mas a gente se entende.'] : ['Foi bom demais. Precisamos repetir.', 'Fiquei feliz que você lembrou.', 'Você é gente boa, sabia?'],
  D => [D.trust >= 40 ? 'Pode contar comigo pro que precisar.' : 'Tô gostando de te conhecer melhor.', 'Amizade assim é rara hoje em dia.']
 ],
 q: D => ['Também lembro! Foi muito bom.', 'Você é muito gente boa também.', 'Vamos fazer mais coisas juntos?'],
 l: D => ['Já tô te considerando da família!', 'Assim eu fico sem graça!'],
 d: D => ['Precisamos combinar mais coisas.', 'Pode contar comigo também.'],
 dr: D => ({sim: ['Com certeza!', 'Combinado!'], nao: ['Calma, devagar!', 'Hmm, vamos ver.']}),
 hook: D => ['E aí, quando a gente vai sair de novo?']
}
PT.segredo = {
 rel: ['sonhos', 'nos'], ok: D => D.trust >= SECRET_TRUST,
 ask: D => ['Você parece pensativ' + D.o + '… quer me contar alguma coisa?'],
 s: [
  D => ['Vou te contar porque confio em você: ' + D.C.segredo, 'Promete que fica entre a gente? Eu ' + npcSecret(D.r) + '.'],
  D => ['Nunca contei isso pra ninguém, viu?', 'Nossa, falei e já me senti mais leve.'],
  D => ['Obrigad{o} por ouvir sem julgar.', 'Agora você sabe mais de mim do que muita gente.']
 ],
 q: D => ['Fica tranquil' + D.o + ', fica entre nós.', 'Obrigado pela confiança.'],
 l: D => ['Seu segredo tá mais seguro que cofre de banco!'],
 d: D => ['Você devia contar isso pra mais gente.'],
 dr: D => ({sim: ['Quem sabe um dia.'], nao: ['Não! Só você, por enquanto.']})
}
const PAPO_TOPICS = Object.keys(PT)
const PAPO_REACT = {
 quente: D => D.res ? ['Hm… tá bom, vou te contar.', 'Não costumo falar disso, mas vá lá.', 'Pois é.', 'Tá, vou falar.', 'Bom… é assim.', 'Hmm. Deixa eu ver como explico.', 'Sou meio na minha, mas com você eu falo.', 'É… vamos lá.', 'Não sou de falar muito, mas…', 'Tá certo.', 'Hm, pode ser.', 'Bom, já que você quer saber…'] : ['Ah, que bom que você perguntou.', 'Olha, vou te falar…', 'Sabe que pouca gente pergunta isso?', 'Pois é…', 'Boa pergunta.', 'Então…', 'Ai, nem me fala.', 'Vou ser sincer{o} com você.', 'Olha só…', 'Rapaz…'],
 leve: D => D.brinc ? ['Hahaha, você não presta!', 'Kkkk, para!', 'Rapaz, você é uma figura.', 'Hahaha, essa foi boa.', 'Ai, ai, você me mata de rir.', 'Kkkkk, só você mesmo.', 'Hahaha, tô chorando de rir.', 'Você é impossível, sabia?'] : ['Hm, muito engraçado.', 'Ah, tá bom…', 'Sei.', 'Rá, que piada.', 'Tá, tá. Voltando ao assunto.', 'Hmm. Se você diz.'],
 direto: D => [],
 mudar: D => ['Ah, mudando de assunto…', 'Opa, bora falar disso.', 'Boa, esse assunto eu gosto.', 'Hmm, deixa eu pensar…', 'Ih, boa pergunta.', 'Olha, sobre isso eu tenho muito a dizer.', 'Engraçado você perguntar isso.', 'Ah, esse papo é bom.', 'Deixa eu te contar.', 'Hmm, vejamos.']
}

// ---------- escolha sem repetição ----------
function pick1(D, l) { return l[Math.floor(srand('pk', D.r, CLK.day, l.length, (PAPO && PAPO.turn) || 0, l[0].length) * l.length)] }
function papoPick(l) {
 let P = PAPO, X = npcX(P.r), lu = new Set(X.lu || [])
 let c = (l || []).filter(Boolean).map(s => pg(P.D, s))
 const sent = s => s.split(/(?<=[.!?…])\s+/).map(papoHash).filter(Boolean)
 let a = c.filter(s => sent(s).every(h => !P.used.has(h) && !lu.has(h)))
 if (!a.length) a = c.filter(s => sent(s).every(h => !P.used.has(h)))
 if (!a.length) return null
 return a[Math.floor(Math.random() * a.length)]
}
function papoUse(s) {
 if (!s) return
 let P = PAPO, X = npcX(P.r); X.lu = X.lu || []
 for (let q of s.split(/(?<=[.!?…])\s+/)) { let h = papoHash(q); if (!h) continue; P.used.add(h); X.lu.push(h) }
 if (X.lu.length > 160) X.lu.splice(0, X.lu.length - 160)
}
function papoOkTopic(k) { let T = PT[k], D = PAPO.D; return T && (!T.ok || T.ok(D)) && !(D.kid && (k === 'dinheiro' || k === 'segredo')) }

// ---------- nós da conversa ----------
function papoOpen(r, o) {
 o = o || {}
 let D = papoData(r)
 PAPO = {r, D, topic: null, stage: 0, turn: 0, seen: [], used: new Set(), sel: null, inv: false, help: false, sec: false, end: false, canal: o.canal || 'voz'}
 let X = npcX(r)
 // primeira frase: cumprimento conforme hora, relação e última conversa
 let last = (X.lt && Object.entries(X.lt).sort((a, b) => b[1] - a[1])[0]) || null
 let g = D.st === 0 && !(D.amiz > 5) ? ['Oi! Acho que a gente ainda não se conhece direito.', 'Opa, tudo bem? Prazer!', 'Olá! Você mora por aqui?']
  : ['Opa! E aí, tudo certo?', 'Fala! Quanto tempo.', 'Oi! Bom te ver por aqui.', (D.nome && !/^voc/i.test(D.nome) ? 'Ô, ' + D.nome + '! Chegou na hora certa.' : 'Ô! Chegou na hora certa.'), D.per === 'manhã' ? 'Bom dia! Já tomou café?' : D.per === 'tarde' ? 'Boa tarde! Tudo bem?' : 'Boa noite! Ainda de pé?']
 if (last && CLK.day - last[1] <= 7 && PT[last[0]]) g.push('Da última vez a gente falou de ' + PAPO_NOME[last[0]] + ', lembra?')
 if (D.busy && /trabalhando/.test(D.busy)) g = ['Oi! Tô no serviço, mas dá pra trocar uma ideia rapidinho.', 'Opa! Tô trabalhando, mas um minutinho dá.', 'E aí! Correria aqui, mas fala comigo.', 'Oi! Só não repara, tô no meio do expediente.', 'Fala! Rapidinho que o chefe tá de olho.']
 // primeiro assunto: o que está vivo na cabeça da pessoa
 let w = [['humor', 3], ['trabalho', 3], ['lazer', 2], ['bairro', 1]]
 if (D.fatos.length && D.soc) w.push(['fofoca', 3])
 if (D.mems.length) w.push(['nos', 3])
 if (D.humor === 'preocupado' || D.humor === 'chateado') w.push(['preocupacao', 4])
 if (D.sem) w.push(['trabalho', 4])
 let first = papoWeighted(w.filter(([k]) => papoOkTopic(k)))
 let greet = papoPick(g); papoUse(greet)
 return papoNode(first, 0, null, greet)
}
const PAPO_NOME = {humor: 'como a gente tava', trabalho: 'trabalho', sonhos: 'sonhos', dinheiro: 'dinheiro', preocupacao: 'umas preocupações', familia: 'família', pet: 'bicho de estimação', origem: 'de onde a gente veio', bairro: 'o bairro', lembranca: 'lembranças', lazer: 'o que fazer no tempo livre', futebol: 'futebol', comida: 'comida', musica: 'música', fofoca: 'as novidades da Ilha', nos: 'a nossa amizade', segredo: 'um segredo'}
function papoWeighted(w) { let s = w.reduce((a, q) => a + q[1], 0), u = Math.random() * s; for (let [k, v] of w) { u -= v; if (u <= 0) return k } return w[0][0] }
// monta a fala do morador (reação + conteúdo + gancho) e as 3 respostas do jogador
function papoNode(topic, stage, tone, pre) {
 let P = PAPO, D = P.D, T = PT[topic]
 P.topic = topic; P.stage = stage; P.turn++
 if (!P.seen.includes(topic)) P.seen.push(topic)
 let parts = []
 if (pre) parts.push(pre)
 let content = papoPick(T.s[Math.min(stage, T.s.length - 1)](D))
 if (!content) { let alt = papoNext(topic, true); if (alt && alt !== topic) return papoNode(alt, 0, 'mudar', pre); content = papoPick(['É isso.', 'Pois é, a vida segue.', 'Enfim, é isso aí.']) || 'Enfim.' }
 parts.push(content); papoUse(content)
 if (T.hook && stage === T.s.length - 1 && Math.random() < .6) { let h = papoPick(T.hook(D)); if (h) { parts.push(h); papoUse(h) } }
 // o que a pessoa ficou sabendo sobre ela é "conhecer melhor"
 if (T.know && D.R && VIDA.rel[D.r]) { let R = VIDA.rel[D.r]; R.know = R.know || []; if (!R.know.includes(T.know)) R.know.push(T.know) }
 let X = npcX(D.r); X.lt = X.lt || {}; X.lt[topic] = CLK.day
 let speech = parts.join(' ').replace(/\s+/g, ' ').trim()
 let emotion = papoEmo(topic, tone)
 P.node = {speech, emotion, opts: papoOpts()}
 return P.node
}
function papoEmo(topic, tone) {
 let D = PAPO.D
 if (tone === 'leve') return D.brinc ? 'alegre' : 'neutro'
 if (topic === 'preocupacao') return 'preocupado'
 if (topic === 'segredo') return 'preocupado'
 if (topic === 'nos') return 'carinhoso'
 if (topic === 'humor') return {animado: 'alegre', chateado: 'triste', preocupado: 'preocupado', cansado: 'neutro'}[D.humor] || 'neutro'
 return ['futebol', 'lazer', 'comida', 'musica', 'sonhos'].includes(topic) ? 'alegre' : 'neutro'
}
// próximo assunto vizinho ainda não falado (ou qualquer um)
function papoNext(topic, any) {
 let P = PAPO, T = PT[topic]
 let c = (T.rel || []).filter(k => papoOkTopic(k) && !P.seen.includes(k))
 if (!c.length) c = PAPO_TOPICS.filter(k => papoOkTopic(k) && !P.seen.includes(k) && k !== 'segredo')
 if (!c.length && any) c = PAPO_TOPICS.filter(k => papoOkTopic(k) && k !== topic && k !== 'segredo')
 return c.length ? c[Math.floor(Math.random() * c.length)] : null
}
function papoLabel(l) { let P = PAPO, a = (l || []).map(s => pg(P.D, s)).filter(s => !P.used.has('L' + papoHash(s))); return a.length ? a[Math.floor(Math.random() * a.length)] : null }
function papoOpts() {
 let P = PAPO, D = P.D, T = PT[P.topic], last = P.stage >= T.s.length - 1, o = []
 const add = (tone, t, go) => { if (!t) return false; o.push({tone, t, go}); return true }
 // 💛 aprofundar (ou puxar o assunto vizinho com carinho)
 if (!last) add('quente', papoLabel(T.q(D)), {k: 'deep'})
 else { let nx = papoNext(P.topic); if (nx) add('quente', papoLabel(PT[nx].ask(D)), {k: 'topic', topic: nx}) }
 // 😄 leve
 add('leve', papoLabel(T.l(D)), {k: 'leve'})
 // 🎯 direto / especiais
 let sp = null
 if (!P.inv && PT[P.topic].conv && P.stage >= 1 && (D.amiz >= 15 || D.trust >= 20) && !D.kid) { let F = funList()[Math.floor(Math.random() * Math.min(6, funList().length))]; if (F) sp = {tone: 'direto', t: 'Bora sair qualquer dia desses? Pensei em ' + F.ic + ' ' + F.n + '.', go: {k: 'convite', F: F.id}} }
 else if (!P.help && P.topic === 'preocupacao' && P.stage >= 1 && D.trust >= 10) sp = {tone: 'direto', t: 'Posso te ajudar em alguma coisa?', go: {k: 'ajuda'}}
 else if (!P.sec && P.turn >= 5 && D.trust >= SECRET_TRUST && !P.seen.includes('segredo')) sp = {tone: 'direto', t: PT.segredo.ask(D)[0], go: {k: 'topic', topic: 'segredo'}}
 else if (P.turn >= 9 || (D.busy && P.turn >= 4)) sp = {tone: 'direto', t: papoLabel(['Bom, preciso ir. Foi ótimo conversar!', 'Vou nessa, mas a gente se fala!', 'Deixa eu ir, depois continuamos.']) || 'Tchau!', go: {k: 'fim'}}
 if (sp) o.push(sp)
 else if (P.stage >= 1 && T.d && Math.random() < .55) add('direto', papoLabel(T.d(D)), {k: 'opina'})
 if (o.length < 3) { let nx = papoNext(P.topic, true); if (nx) add('direto', papoLabel(PT[nx].ask(D)), {k: 'topic', topic: nx}) }
 if (o.length < 3) add('direto', 'Bom, preciso ir. Até mais!', {k: 'fim'})
 while (o.length < 3) { let nx = papoNext(P.topic, true) || 'humor'; o.push({tone: 'quente', t: PT[nx].ask(D)[0], go: {k: 'topic', topic: nx}}) }
 for (let q of o) P.used.add('L' + papoHash(q.t))
 return o.slice(0, 3)
}
// o jogador escolheu: efeitos e próximo nó
function papoChoose(i) {
 let P = PAPO; if (!P || !P.node) return null
 let op = P.node.opts[i]; if (!op) return null
 let D = P.D, T = PT[P.topic], g = op.go, pre = null
 if (g.k === 'fim') {
  P.end = true
  let bye = papoPick(D.brinc ? ['Falou! Aparece mais, hein.', 'Vai lá! Foi bom demais conversar.', 'Tchau! Volta logo.'] : ['Tchau. Foi bom conversar.', 'Até mais. Se cuida.', 'Valeu pela conversa.']) || 'Tchau!'
  papoUse(bye); papoMemory()
  P.node = {speech: bye, emotion: 'alegre', opts: [], end: true}
  return P.node
 }
 if (g.k === 'deep') { papoGain(1, 1); pre = papoPick(PAPO_REACT.quente(D)); papoUse(pre); return papoNode(P.topic, P.stage + 1, 'quente', pre) }
 if (g.k === 'leve') {
  if (D.brinc) papoGain(2, 0); else papoGain(0, 0)
  pre = papoPick(PAPO_REACT.leve(D)); papoUse(pre)
  if (P.stage >= T.s.length - 1) { let nx = papoNext(P.topic, true); if (nx) { let m = papoPick(PAPO_REACT.mudar(D)); papoUse(m); return papoNode(nx, 0, 'leve', [pre, m].filter(Boolean).join(' ')) } }
  return papoNode(P.topic, P.stage + 1, 'leve', pre)
 }
 if (g.k === 'opina') {
  let agree = D.pru ? Math.random() < .75 : D.imp ? Math.random() < .35 : Math.random() < .55
  let L = T.dr ? T.dr(D) : {sim: ['É.'], nao: ['Hmm.']}
  pre = papoPick(agree ? L.sim : L.nao) || (agree ? 'Verdade.' : 'Sei não.'); papoUse(pre)
  papoGain(agree ? 1 : -1, agree ? 1 : 0)
  if (P.stage >= T.s.length - 1) { let nx = papoNext(P.topic, true); if (nx) return papoNode(nx, 0, 'mudar', pre) }
  return papoNode(P.topic, P.stage + 1, 'direto', pre)
 }
 if (g.k === 'topic') { if (g.topic === 'segredo') P.sec = true; pre = papoPick(PAPO_REACT.mudar(D)); papoUse(pre); papoGain(0, g.topic === 'segredo' ? 1 : 0); return papoNode(g.topic, 0, 'mudar', g.topic === 'segredo' ? null : pre) }
 if (g.k === 'convite') {
  P.inv = true
  let F = FUN.find(f => f.id === g.F)
  pre = D.amiz >= 15 || D.trust >= 20 ? papoPick(['Bora sim! Vê um horário que dá pra gente.', 'Opa, topo! Marca aí.', 'Adorei a ideia! Combina comigo.']) : papoPick(['Ih, quem sabe mais pra frente.'])
  papoUse(pre); papoGain(1, 1)
  let node = papoNode(papoNext(P.topic, true) || 'lazer', 0, 'mudar', pre)
  node.acts = F ? [{type: 'convidar_sair', placeId: F.id}] : []
  return node
 }
 if (g.k === 'ajuda') {
  P.help = true
  pre = papoPick(['Olha… uma ajuda ia cair bem sim. Bora combinar?', 'Você faria isso? Nossa, obrigad{o} de verdade.', 'Se você puder dar uma força, eu agradeço demais.'])
  papoUse(pre); papoGain(1, 2)
  let node = papoNode('nos', 0, 'quente', pre); node.acts = [{type: 'pedir_ajuda'}]; return node
 }
 return null
}
// ganhos pequenos e limitados por dia (conversar é bom, mas não é farm)
function papoGain(a, t) {
 let P = PAPO, X = npcX(P.r)
 if (!X.pg || X.pg.d !== CLK.day) X.pg = {d: CLK.day, a: 0, t: 0}
 if (a > 0 && X.pg.a < PAPO_MAXA) { let v = Math.min(a, PAPO_MAXA - X.pg.a); X.pg.a += v; if (VIDA.rel[P.r]) vidaAff(P.r, v, true) }
 if (a < 0 && VIDA.rel[P.r]) vidaAff(P.r, a, true)
 if (t > 0 && X.pg.t < PAPO_MAXT) { let v = Math.min(t, PAPO_MAXT - X.pg.t); X.pg.t += v; trustAdd(P.r, v, 'conversa') }
}
// uma lembrança da conversa, se foi além do superficial (no máximo uma por dia)
function papoMemory() {
 let P = PAPO; if (!P || P.mem) return
 P.mem = true
 let deep = P.seen.filter(k => k !== 'humor')
 if (P.turn < 4 || !deep.length) return
 let X = npcX(P.r); if (X.mem.find(m => m.type === 'conversa' && m.day === CLK.day)) return
 memAdd(P.r, 'conversa', {s: 'Conversaram sobre ' + deep.slice(0, 3).map(k => PAPO_NOME[k]).join(', ')}, P.sec ? 2 : 1)
}
// texto livre sem IA: entende o assunto e continua pela árvore
const PAPO_KEYS = [['segredo', /segredo|confia em mim|ningu[eé]m sabe/], ['nos', /lembr|aquele dia|daquela vez|nossa amizade|a gente/], ['fofoca', /novidade|not[ií]cia|soube|fofoca|rolando/],
 ['trabalho', /trabalh|emprego|servi[cç]o|turno|chefe|escola|estud/], ['dinheiro', /dinheir|grana|empresta|pix|conta|caro/], ['sonhos', /sonho|plano|futuro|objetivo|quer da vida/],
 ['familia', /fam[ií]lia|m[ãa]e|pai|irm[ãa]o|filh/], ['pet', /cachorr|gato|bicho|pet/], ['origem', /de onde|nasceu|veio de|daqui mesmo/], ['bairro', /bairro|ilha|morar|mora onde|lugar/],
 ['futebol', /futebol|time|jogo|flamengo|vasco|fluminense|botafogo/], ['comida', /comida|comer|fome|almo[cç]|jantar|pastel|a[cç]a[ií]/], ['musica', /m[uú]sica|show|samba|pagode|funk|forr[oó]|cantar/],
 ['lazer', /hobby|tempo livre|fim de semana|divers|praia|passear/], ['preocupacao', /preocup|problema|triste|ansios|medo/], ['humor', /tudo bem|como vai|como (voc[eê]|tu) (t[aá]|est[aá])|beleza|e a[ií]/]]
function papoFree(r, said) {
 let s = (said || '').toLowerCase()
 if (!PAPO || PAPO.r !== r) papoOpen(r)
 let P = PAPO
 if (/tchau|at[eé] mais|falou|fui|preciso ir/.test(s)) { let n = papoChoose(P.node.opts.findIndex(o => o.go.k === 'fim')); if (n) return n; P.end = true; return {speech: 'Tchau! Se cuida.', emotion: 'alegre', opts: [], end: true} }
 let hit = PAPO_KEYS.find(([k, re]) => re.test(s) && papoOkTopic(k))
 if (hit && hit[0] !== P.topic) { let m = papoPick(['Ah, ' + PAPO_NOME[hit[0]] + '? Bora.', 'Boa, gosto desse assunto.', 'Hmm, deixa eu pensar…']); papoUse(m); return papoNode(hit[0], 0, 'mudar', m) }
 let m = hit ? papoPick(PAPO_REACT.quente(P.D)) : papoPick(['É mesmo? Interessante.', 'Entendi.', 'Hmm, pode ser.', 'Olha só.']); papoUse(m)
 if (P.stage >= PT[P.topic].s.length - 1) { let nx = papoNext(P.topic, true); if (nx) return papoNode(nx, 0, 'mudar', m) }
 return papoNode(P.topic, P.stage + 1, 'quente', m)
}
