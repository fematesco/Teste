// ===================== Ilha Viva AI · decisões autônomas dos moradores =====================
// A rotina do dia a dia continua determinística. Decisões importantes (trocar de emprego,
// estudar, mudar de casa, namorar, se aposentar, vender o carro) são escolhidas por no máximo
// 3 moradores por dia, entre opções que o MOTOR montou e conferiu; a IA só escolhe uma opção
// ou "nenhuma". Cada escolha é validada de novo na hora de aplicar. A multidão fora da tela
// segue a simulação agregada (popDay: contratações, demissões, promoções, carros).
var AUTO = {day: -1, roles: [], moves: [], pairs: [], study: [], n: 0}
savePart('autonomia', () => AUTO, d => { AUTO = Object.assign({day: -1, roles: [], moves: [], pairs: [], study: [], n: 0}, d || {}) }, () => { AUTO = {day: -1, roles: [], moves: [], pairs: [], study: [], n: 0} })
const COURSES = ['Administração', 'Inglês', 'Técnico em mecânica', 'Enfermagem', 'Informática', 'Gastronomia', 'Logística']
const AUTO_TYPES = ['trocar_emprego', 'estudar', 'mudar_casa', 'namorar', 'aposentar', 'vender_carro', 'contratar']
// reaplica o que o save guardou (papel, casa) depois que a população existe
subscribe('GAME_LOADED', () => autoReapply())
function autoReapply() {
 let P = POP; if (!P) return
 for (let [r, role] of AUTO.roles) { if (P.rJob[r] >= 0) P.empUsed[P.rJob[r]]--; P.rRole[r] = role; if (role === 5) { P.rJob[r] = JOB_NONE; P.rTitle[r] = -1 } replan(r) }
 for (let [r, j] of AUTO.moves) { P.homeOv.set(r, j); replan(r) }
 for (let s of AUTO.study) if (s.until > CLK.day) npcX(s.r).study = {c: s.c, until: s.until}
}
// empresas com vaga sobrando (lista refeita uma vez por dia)
var AUTO_FREE = {day: -1, l: []}
function autoFree() {
 let P = POP; if (AUTO_FREE.day === CLK.day) return AUTO_FREE.l
 let l = []; for (let e = 0; e < P.En; e++) { if (P.empUsed[e] >= P.empCap[e]) continue; let et = ETK[P.empET[e]]; if (!ET[et] || et === 'fora' || et === 'auto' || et === 'taxi') continue; l.push(e) }
 AUTO_FREE = {day: CLK.day, l}; return l
}
function npcPartner(r) { let p = AUTO.pairs.find(q => q[0] === r || q[1] === r); return p ? (p[0] === r ? p[1] : p[0]) : -1 }
// ---------- opções montadas e conferidas pelo motor ----------
function autoOptions(r) {
 let P = POP, o = [], ji = jobInfo(r), age = P.rAge[r], X = npcX(r), t = npcTraits(r), day = CLK.day, sal = (P.rSal[r] || 0) * 10
 if (P.rRole[r] === 3 && age < 64) {
  // vagas reais com lugar sobrando, perto do salário atual ou melhores
  let cands = [], free = autoFree()
  for (let k = 0; k < 6 && cands.length < 2 && free.length; k++) {
   let e = free[Math.floor(srand('autoE', r, day, k) * free.length)]; if (e === P.rJob[r] || cands.some(c => c.e === e) || P.empUsed[e] >= P.empCap[e]) continue
   cands.push({e, onde: placeName(P.empP[e]), area: ETK[P.empET[e]]})
  }
  for (let c of cands) o.push({id: 'o' + o.length, tipo: 'trocar_emprego', detalhe: 'trabalhar ' + emL(c.onde) + ' (' + c.area + ')', e: c.e})
 }
 if (age >= 18 && age < 50 && !X.study && P.rRole[r] !== 5) { let c = COURSES[Math.floor(srand('autoC', r, Math.floor(day / 7)) * COURSES.length)]; o.push({id: 'o' + o.length, tipo: 'estudar', detalhe: 'começar um curso de ' + c + ' à noite', c}) }
 if (age >= 62 && P.rRole[r] === 3 && P.rJob[r] !== JOB_NONE) o.push({id: 'o' + o.length, tipo: 'aposentar', detalhe: 'se aposentar'})
 if (P.rCar[r] >= 0 && !P.carGone.has(r) && (ji.none || sal < 2200)) o.push({id: 'o' + o.length, tipo: 'vender_carro', detalhe: 'vender o carro para aliviar as contas'})
 if (npcPartner(r) < 0 && age >= 20 && age < 60 && r !== VIDA.spouse) {
  let h = city.homes[homeOf(r)], best = -1
  for (let k = 0; k < 40 && best < 0; k++) { let q = P.workers[Math.floor(srand('autoP', r, day, k) * P.workers.length)]; if (q === r || q === VIDA.spouse || npcPartner(q) >= 0 || Math.abs(P.rAge[q] - age) > 8 || popName(q).fem === popName(r).fem) continue; let hq = city.homes[homeOf(q)]; if (Math.hypot(hq[0] - h[0], hq[1] - h[1]) < 900) best = q }
  if (best >= 0 && t.soc >= 35) o.push({id: 'o' + o.length, tipo: 'namorar', detalhe: 'começar a namorar ' + popName(best).first + ' (' + npcBairro(best) + ')', q: best})
 }
 if (sal > 4500 && srand('autoM', r, Math.floor(day / 7)) < .5) { let j = Math.floor(srand('autoH', r, day) * city.homes.length); o.push({id: 'o' + o.length, tipo: 'mudar_casa', detalhe: 'se mudar para o ' + (districts[city.homes[j][6]] || ['outro bairro'])[0], j}) }
 // sócio da oficina inaugurada pode contratar um ajudante desempregado
 if (EVQ.story.mec === 'inaugurada' && EVQ.story.mecR === r && !(X.hired >= 2)) {
  for (let k = 0; k < 60; k++) { let q = P.workers[Math.floor(srand('autoK', r, day, k) * P.workers.length)]; if (P.rRole[q] === 3 && P.rJob[q] === JOB_NONE && P.rAge[q] >= 18 && P.rAge[q] < 60) { o.push({id: 'o' + o.length, tipo: 'contratar', detalhe: 'contratar ' + popName(q).first + ' (desempregad' + (popName(q).fem ? 'a' : 'o') + ') como ajudante na oficina', q}); break } }
 }
 return o.slice(0, 4)
}
const AI_SYS_AUTO = 'Você decide a vida de moradores de um jogo de simulação na Ilha do Governador (fictício). Para cada morador, escolha UMA opção da lista dele pelo id, ' +
 'ou "nenhuma" — a maioria das pessoas não muda de vida num dia comum. Seja coerente com perfil, objetivos, humor e fatos. motivo: até 100 caracteres em português do Brasil, sem inventar fatos ou números.'
aiTask('autonomia', {
 prio: 'auto', maxOut: 300,
 schema: {type: 'object', required: ['decisoes'], properties: {decisoes: {type: 'array', maxItems: 3, items: {type: 'object', required: ['npcId', 'opcaoId'], properties: {npcId: {type: 'string'}, opcaoId: {type: 'string'}, motivo: {type: 'string', maxLength: 160, nullable: true}}}}}},
 system: () => AI_SYS_AUTO,
 user: c => ({dia: c.dia, moradores: c.moradores.map(m => ({id: m.id, perfil: m.perfil, opcoes: m.opcoes.map(q => ({id: q.id, tipo: q.tipo, detalhe: q.detalhe})).concat([{id: 'nenhuma', tipo: 'nenhuma', detalhe: 'seguir a vida como está'}])}))}),
 cacheKey: c => [c.dia, c.moradores.map(m => m.id + m.opcoes.map(q => q.id + q.tipo).join())],
 check: (d, c) => ({decisoes: (d.decisoes || []).filter(x => { let m = c.moradores.find(q => q.id === x.npcId); return m && (x.opcaoId === 'nenhuma' || m.opcoes.some(q => q.id === x.opcaoId)) }).map(x => ({npcId: x.npcId, opcaoId: x.opcaoId, motivo: aiTxt(x.motivo || '', 120)}))}),
 offline: c => ({decisoes: c.moradores.map(m => {
  let u = srand('autoD', m.r, c.dia), pref = m.opcoes.find(q => q.tipo === 'trocar_emprego' && /Desempregad/.test(m.perfil.profissao)) || m.opcoes.find(q => q.tipo === 'aposentar')
  let x = pref && u < .5 ? pref : u < .15 && m.opcoes.length ? m.opcoes[Math.floor(srand('autoD2', m.r, c.dia) * m.opcoes.length)] : null
  return {npcId: m.id, opcaoId: x ? x.id : 'nenhuma', motivo: ''}
 })})
})
function autoEligible() {
 let day = CLK.day, rel = Object.keys(VIDA.rel).map(Number).filter(r => (npcX(r).lastDec ?? -99) <= day - 6 && POP.rAge[r] >= 18 && r !== VIDA.spouse)
 rel.sort((a, b) => srand('autoS', a, day) - srand('autoS', b, day))
 let l = rel.slice(0, 2)
 // alguém de fora dos seus contatos também vive a vida (vira notícia se for marcante)
 for (let k = 0; k < 20 && l.length < 3; k++) { let r = POP.workers[Math.floor(srand('autoW', day, k) * POP.workers.length)]; if (!l.includes(r) && POP.rRole[r] === 3 && POP.rAge[r] >= 18) l.push(r) }
 return l
}
function autoCtx(list) {
 return {dia: CLK.day, moradores: list.map(r => ({id: 'npc_' + r, r, perfil: {nome: popName(r).first, idade: POP.rAge[r], profissao: jobInfo(r).txt, salario: POP.rSal[r] ? (POP.rSal[r] * 10 < 2500 ? 'baixo' : POP.rSal[r] * 10 < 6000 ? 'médio' : 'alto') : 'sem renda', bairro: npcBairro(r), jeito: traitTxt(r), objetivos: npcGoals(r), humor: npcMood(r), fatos: factsAbout(r, 3).map(f => f.txt)}, opcoes: autoOptions(r)})).filter(m => m.opcoes.length)}
}
// aplica UMA decisão, conferindo de novo o estado atual (vaga ainda livre, pessoa ainda solteira…)
function autoApply(r, opt, motivo) {
 let P = POP, nm = popName(r), fem = nm.fem, a = fem ? 'a' : 'o', key = 'auto:' + CLK.day + ':' + r
 if (!aiOnce(key)) return null
 let X = npcX(r); X.lastDec = CLK.day
 let txt = null, msg = null, cat = 'trabalho'
 switch (opt.tipo) {
  case 'trocar_emprego': {
   if (P.rRole[r] !== 3 || P.empUsed[opt.e] >= P.empCap[opt.e] || P.rJob[r] === opt.e) return null
   let old = jobInfo(r).txt
   if (P.rJob[r] >= 0) P.empUsed[P.rJob[r]]--
   P.empUsed[opt.e]++
   P.setJob(r, opt.e, ETK[P.empET[opt.e]], CLK.day + 1)
   P.changes.set(r, {j: P.rJob[r], ti: P.rTitle[r], sal: P.rSal[r], sh: P.rShift[r]}); replan(r)
   let ji = jobInfo(r)
   txt = nm.full + ' trocou de emprego: agora é ' + lc1(ji.txt) + '.'
   msg = 'Novidade: ' + (/Desempregad/.test(old) ? 'consegui emprego' : 'mudei de emprego') + '! Agora sou ' + lc1(ji.txt) + '.'
   memAdd(r, 'emprego', {t: 'Começou como ' + ji.title, fala: 'Tô no emprego novo, como ' + lc1(ji.title) + '. Tô gostando!', actor: 'npc'}, 2)
   emit('NPC_JOB_CHANGED', {r, j: P.rJob[r], ti: P.rTitle[r], auto: true})
   break
  }
  case 'estudar': {
   if (X.study) return null
   X.study = {c: opt.c, until: CLK.day + 30}; AUTO.study.push({r, c: opt.c, until: CLK.day + 30}); AUTO.study = AUTO.study.filter(s => s.until > CLK.day - 1).slice(-60)
   txt = nm.full + ' começou um curso de ' + opt.c + '.'; msg = 'Me matriculei num curso de ' + opt.c + '! Vai ser puxado, mas bora.'; cat = 'educacao'
   memAdd(r, 'mudou_vida', {t: 'Começou um curso de ' + opt.c, actor: 'npc'}, 2)
   break
  }
  case 'aposentar': {
   if (P.rAge[r] < 62 || P.rRole[r] !== 3) return null
   if (P.rJob[r] >= 0) P.empUsed[P.rJob[r]]--
   P.rJob[r] = JOB_NONE; P.rTitle[r] = -1; P.rRole[r] = 5; P.changes.set(r, {j: JOB_NONE, ti: -1, sal: 0, sh: -1}); replan(r)
   AUTO.roles.push([r, 5])
   txt = nm.full + ' se aposentou.'; msg = 'Me aposentei! Agora é só praia e dominó na praça.'
   memAdd(r, 'mudou_vida', {t: 'Se aposentou', actor: 'npc'}, 3)
   break
  }
  case 'vender_carro': {
   if (P.rCar[r] < 0 || P.carGone.has(r)) return null
   P.carGone.add(r); txt = nm.full + ' vendeu o carro.'; msg = 'Vendi o carro… tava pesando no bolso. Agora é ônibus!'; cat = 'negocios'
   memAdd(r, 'mudou_vida', {t: 'Vendeu o carro', actor: 'npc'}, 1)
   break
  }
  case 'namorar': {
   let q = opt.q; if (npcPartner(r) >= 0 || npcPartner(q) >= 0 || q === VIDA.spouse) return null
   AUTO.pairs.push([r, q]); txt = nm.full + ' e ' + popName(q).full + ' começaram a namorar.'; msg = 'Tenho uma novidade: tô namorando ' + popName(q).first + '! 🥰'; cat = 'familia'
   memAdd(r, 'mudou_vida', {t: 'Começou a namorar ' + popName(q).first, actor: 'npc'}, 3); memAdd(q, 'mudou_vida', {t: 'Começou a namorar ' + nm.first, actor: 'npc'}, 3)
   break
  }
  case 'mudar_casa': {
   let j = opt.j; if (j === homeOf(r)) return null
   P.homeOv.set(r, j); replan(r); AUTO.moves = AUTO.moves.filter(m => m[0] !== r); AUTO.moves.push([r, j])
   txt = nm.full + ' se mudou para o ' + npcBairro(r) + '.'; msg = 'Me mudei! Agora moro no ' + npcBairro(r) + '. Aparece lá!'; cat = 'familia'
   memAdd(r, 'mudou_vida', {t: 'Mudou para o ' + npcBairro(r), actor: 'npc'}, 2)
   break
  }
  case 'contratar': {
   let q = opt.q; if (P.rJob[q] !== JOB_NONE || P.rRole[q] !== 3) return null
   let ti = TT.findIndex(T => /^Mec[aâ]nico/.test(T.n)); if (ti < 0) return null
   P.rJob[q] = JOB_AUTO; P.rTitle[q] = ti; P.rShift[q] = TT[ti].sh[0]; P.rSal[q] = Math.round(TT[ti].sal * .85 / 10)
   P.changes.set(q, {j: JOB_AUTO, ti, sal: P.rSal[q], sh: P.rShift[q]}); replan(q); X.hired = (X.hired || 0) + 1
   txt = nm.full + ' contratou ' + popName(q).full + ' como ajudante na ' + mecShopName() + '.'; msg = 'A oficina tá crescendo: contratei ' + popName(q).first + ' de ajudante!'; cat = 'negocios'
   memAdd(q, 'emprego', {t: 'Começou como ajudante na ' + mecShopName(), actor: 'npc'}, 3)
   break
  }
  default: return null
 }
 AUTO.n++
 let f = logFact('vida_morador', {who: opt.q !== undefined ? [r, opt.q] : [r], cat, bairro: npcBairro(r), txt, key})
 if (VIDA.rel[r]) emit('NPC_LIFE', {r, id: f ? f.id : key, msg, tipo: opt.tipo})
 return f
}
async function autoRun() {
 if (!VIDA.on || AUTO.day === CLK.day) return
 AUTO.day = CLK.day
 let c = autoCtx(autoEligible()); if (!c.moradores.length) return
 let res = await aiRun('autonomia', c)
 let out = []
 for (let d of (res.data && res.data.decisoes) || []) {
  let m = c.moradores.find(q => q.id === d.npcId); if (!m) continue
  npcX(m.r).lastDec = CLK.day
  if (d.opcaoId === 'nenhuma') continue
  let opt = autoOptions(m.r).find(q => q.id === d.opcaoId && q.tipo === m.opcoes.find(z => z.id === d.opcaoId).tipo); if (!opt) continue
  let f = autoApply(m.r, opt, d.motivo); if (f) out.push(f.id)
 }
 // curso concluído: vira fato e conquista do morador
 for (let s of AUTO.study) if (s.until === CLK.day && !s.done) { s.done = true; let X = npcX(s.r); X.study = null; logFact('formatura', {who: [s.r], cat: 'educacao', bairro: npcBairro(s.r), txt: popName(s.r).full + ' concluiu o curso de ' + s.c + '.', key: 'curso:' + s.r + ':' + s.until}); memAdd(s.r, 'conquista', {t: 'Concluiu o curso de ' + s.c, actor: 'npc'}, 3); if (VIDA.rel[s.r]) emit('NPC_LIFE', {r: s.r, id: 'curso' + s.r + s.until, msg: 'Terminei o curso de ' + s.c + '! 🎓'}) }
 return out
}
subscribe('DAY_STARTED', () => { setTimeout(() => { try { autoRun() } catch (e) { console.error(e) } }, 400) })
