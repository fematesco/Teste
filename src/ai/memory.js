// ===================== Ilha Viva AI · memória persistente dos moradores =====================
// Três coisas separadas, todas no save (NPCX, parte npcDeltas):
//  - fatos canônicos: ELOG (o que aconteceu de verdade)
//  - memórias subjetivas: X.mem (P1) + memórias de conversa ('conversa')
//  - histórico de conversa: X.conv (últimos 8 turnos) e X.sum (resumo curto do que é antigo)
// O morador só sabe o que viveu ou o que virou público; segredo só com confiança alta.
MEM_T.conversa = {imp: 1, txt: m => m.d && m.d.s ? m.d.s : 'Vocês conversaram'}
MEM_T.mudou_vida = {imp: 2, txt: m => m.d && m.d.t ? m.d.t : 'Mudou de vida'}
const AI_MOODS = ['animado', 'tranquilo', 'cansado', 'preocupado', 'chateado', 'pensativo']
const SECRETS = [
 'está juntando dinheiro escondido para abrir um negócio próprio',
 'pensa em largar o emprego, mas ainda não contou para ninguém',
 'está fazendo um curso à noite sem a família saber',
 'tem medo de não conseguir pagar o aluguel este mês',
 'quer se mudar da Ilha um dia, mas não tem coragem',
 'está apaixonado por alguém do trabalho',
 'escreve músicas escondido e sonha em tocar no karaokê',
 'deve dinheiro para um parente e tem vergonha'
]
const SECRET_TRUST = 50
function npcSecret(r) { let s = SECRETS[Math.floor(srand('secret', r) * SECRETS.length)]; return popName(r).fem ? s.replace('apaixonado', 'apaixonada') : s }
function npcMood(r) {
 let X = npcX(r), m = X.mem.filter(q => CLK.day - q.day <= 5), s = m.reduce((a, q) => a + q.impact, 0) + (X.tr - 10) / 25
 let busy = npcBusy(r, CLK.day, CLK.min)
 if (X.mood && X.moodDay === CLK.day) return X.mood
 let k = s <= -3 ? 'chateado' : s >= 4 ? 'animado' : busy && /trabalhando/.test(busy) && CLK.min > 16 * 60 ? 'cansado' : ['tranquilo', 'pensativo', 'tranquilo', 'animado'][Math.floor(srand('mood', r, CLK.day) * 4)]
 return k
}
function npcGoals(r) {
 let X = npcX(r), ji = jobInfo(r), g = []
 if (X.goal) g.push(X.goal)
 if (ji.none) g.push('conseguir um emprego')
 if (X.study) g.push('terminar o curso de ' + X.study.c)
 if (EVQ.story.mecR === r && EVQ.story.mec && EVQ.story.mec !== 'inaugurada') g.push('abrir a própria oficina')
 if (!g.length) g.push(['ganhar um aumento', 'passar mais tempo com a família', 'viajar nas férias', 'reformar a casa', 'aprender algo novo'][Math.floor(srand('goal', r) * 5)])
 return g.slice(0, 3)
}
// modelo de memória (formato da especificação), montado do estado real
function aiNpcModel(r) {
 let X = npcX(r), t = npcTraits(r)
 return {npcId: 'npc_' + r, traits: t, goals: npcGoals(r), mood: npcMood(r), relationships: {player: {trust: X.tr}},
  memories: X.mem.slice(0, 30).map(m => ({eventId: m.id, day: m.day, summary: memText(m), importance: m.impact})), lastDecisionDay: X.lastDec ?? -1, version: AIV.ver}
}
// até 6 memórias relevantes: importância, recência e palavras da fala do jogador
function aiMemories(r, query, n) {
 let X = npcX(r), w = (query || '').toLowerCase().split(/[^a-zà-ú0-9]+/).filter(s => s.length > 3)
 return X.mem.map(m => { let t = memText(m), s = Math.abs(m.impact) * 2 - (CLK.day - m.day) * .3 + w.filter(k => t.toLowerCase().includes(k)).length * 3 + (m.actor !== 'npc' ? 1 : 0); return {m, t, s} })
  .sort((a, b) => b.s - a.s).slice(0, n || 6).map(q => ({id: q.m.id, dia: q.m.day, quando: q.m.day === CLK.day ? 'hoje' : (CLK.day - q.m.day) + ' dias atrás', o_que: q.t, peso: q.m.impact, com_voce: q.m.actor !== 'npc'}))
}
function convAdd(r, who, txt) {
 let X = npcX(r); X.conv = X.conv || []
 X.conv.push({w: who, t: aiTxt(txt, 300), d: CLK.day})
 // conversa longa: o que é antigo vira um resumo curto (sem mudar fatos)
 if (X.conv.length > 8) {
  let old = X.conv.splice(0, X.conv.length - 8), topics = convTopics(old.map(q => q.t).join(' '))
  if (topics.length) X.sum = aiTxt(((X.sum || '') + ' Dia ' + old[0].d + ': falaram de ' + topics.join(', ') + '.').slice(-380), 400)
 }
}
const TOPICS = {trabalho: /trabalh|emprego|chefe|salári|turno|vaga/, família: /famíl|filh|mãe|pai|espos|marid|casa/, dinheiro: /dinheir|grana|pagar|dívida|emprest/, lazer: /praia|futebol|festa|bar|karaok|cinema|pesca/, bairro: /bairro|ilha|rua|vizinh/, estudo: /curso|estud|faculdade|escola/, sonhos: /sonho|plano|futuro|oficina|negócio/}
function convTopics(s) { s = (s || '').toLowerCase(); return Object.keys(TOPICS).filter(k => TOPICS[k].test(s)) }
// contexto mínimo e sem dados pessoais reais para a conversa com um morador
function aiNpcCtx(r, said) {
 let X = npcX(r), ji = jobInfo(r), nm = popName(r), R = VIDA.rel[r] || {a: 0, st: 0}, tr = X.tr
 let c = {
  morador: {id: 'npc_' + r, nome: nm.first, genero: nm.fem ? 'f' : 'm', idade: POP.rAge ? POP.rAge[r] : null, profissao: ji.txt, bairro: npcBairro(r), jeito: traitTxt(r), humor: npcMood(r), objetivos: npcGoals(r), agora: npcBusy(r, CLK.day, CLK.min) || 'livre'},
  relacao_com_jogador: {confianca: tr, amizade: R.a, status: ['conhecido', 'amigo', 'melhor amigo', 'inimigo', 'ex', 'namorando', 'cônjuge'][R.st] || 'conhecido', conhece_desde_dia: R.met ?? CLK.day},
  memorias: aiMemories(r, said),
  fatos_que_sabe: factsKnownBy(r, 6).map(f => ({id: f.id, dia: f.day, fato: f.txt})),
  resumo_conversas_antigas: X.sum || '',
  ultimas_falas: (X.conv || []).slice(-8).map(q => ({quem: q.w === 'p' ? 'jogador' : nm.first, fala: q.t})),
  frases_ja_ditas: (X.conv || []).filter(q => q.w === 'n').slice(-8).map(q => q.t.replace(/^\S+\s/, '').slice(0, 140)),
  assunto_atual: typeof PAPO !== 'undefined' && PAPO && PAPO.r === r && PAPO.topic ? PAPO_NOME[PAPO.topic] : '',
  jogador: {nome: VIDA.name || 'você', trabalho: VIDA.job ? VIDA.job.title : 'sem emprego', dia: CLK.day, hora: clockTxt(CLK.min), dia_da_semana: DOW_TXT[CLK.day % 7]},
  lugares_para_convite: funList().slice(0, 8).map(F => ({id: F.id, nome: F.n}))
 }
 if (typeof persona === 'function') { let C = persona(r); c.morador.gostos = {time: C.team, comida: C.comida[0], lugar_preferido: C.lugar, hobby: C.hobby[0], musica: C.musica, bicho: C.pet ? C.pet.k + ' chamado ' + C.pet.n : 'nenhum', origem: C.origem.t === 'ilha' ? 'nasceu na Ilha' : C.origem.t === 'uf' ? 'veio ' + C.origem.uf[0] : C.origem.t === 'rj' ? 'veio ' + C.origem.de[0] : 'família portuguesa', irmaos: C.irmaos, lembranca_da_ilha: C.lembra, preocupacao: C.preocupa, sonho: C.sonho} }
 if (tr >= SECRET_TRUST) c.morador.segredo_pode_contar = npcSecret(r)
 return c
}
