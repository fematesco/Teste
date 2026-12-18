// ===================== Ilha Viva AI · Diretor de Vida =====================
// No começo de cada dia simulado (com recarga e orçamento), olha a vida real da Ilha e propõe
// 0–2 acontecimentos plausíveis. O motor confere tudo (vaga existe e está aberta, morador é
// elegível, lugar existe, horário livre, recarga) antes de registrar com id único, prazo,
// estado e consequências determinísticas. Chega pelo celular (IlhaChat/Agenda), nunca
// interrompe quem dirige, e o que for ignorado expira.
var DIR = {day: -1, extra: -1, last: [], n: 0}
savePart('diretor', () => DIR, d => { DIR = Object.assign({day: -1, extra: -1, last: [], n: 0}, d || {}) }, () => { DIR = {day: -1, extra: -1, last: [], n: 0} })
const DIR_TYPES = ['job_offer', 'convite', 'pedido_ajuda', 'projeto_comunitario']
const DIR_HELP = ['com a mudança dos móveis', 'a consertar o portão', 'com as compras do mês', 'a pintar a sala', 'a montar um armário', 'a arrumar o quintal']
const AI_SYS_DIR = 'Você é o Diretor de Vida de um jogo de simulação na Ilha do Governador (fictício). Proponha de 0 a 2 acontecimentos para hoje. ' +
 'Use SOMENTE os ids que vieram em moradores_elegiveis, vagas e lugares. Só os tipos de tipos_permitidos. Respeite recursos, horários e a continuidade dos fatos_recentes. ' +
 'Não invente pessoas, lugares, empresas, números ou fatos. Inclua também coisas que acontecem na Ilha independentemente do jogador (projeto_comunitario). ' +
 'Se nada for coerente, devolva events vazio. title até 60 caracteres; reason até 140, em português do Brasil, como a pessoa escreveria a mensagem.'
aiTask('diretor', {
 prio: 'auto', maxOut: 400,
 schema: {type: 'object', required: ['events'], properties: {events: {type: 'array', maxItems: 2, items: {type: 'object', required: ['type', 'title', 'reason', 'expiresInDays'], properties: {
  type: {type: 'string', enum: DIR_TYPES}, npcId: {type: 'string', nullable: true}, locationId: {type: 'string', nullable: true},
  title: {type: 'string', maxLength: 90}, reason: {type: 'string', maxLength: 220}, expiresInDays: {type: 'integer', minimum: 1, maximum: 5}, candidateId: {type: 'string', nullable: true}}}}}},
 system: () => AI_SYS_DIR,
 user: c => c,
 cacheKey: c => [c.dia, c.moradores_elegiveis.map(m => m.id), c.vagas.map(v => v.id)],
 check: (d, c) => dirCheck(d, c),
 offline: c => dirOffline(c)
})
function dirCtx() {
 let rel = VIDA.rel, el = Object.keys(rel).map(Number).filter(r => rel[r].st >= 1 && rel[r].st !== 3 && rel[r].st !== 4 && r !== VIDA.spouse)
  .sort((a, b) => srand('dirE', a, CLK.day) - srand('dirE', b, CLK.day)).slice(0, 8)
 let vg = []; try { vg = vidaVagas().filter(v => temQual(v.q) && VIDA.xp >= v.req).slice(0, 5) } catch (e) {}
 return {
  dia: CLK.day, dia_semana: DOW_TXT[CLK.day % 7],
  jogador: {trabalho: VIDA.job ? VIDA.job.title : 'desempregado', dinheiro: DI.money < 300 ? 'apertado' : DI.money < 3000 ? 'razoável' : 'confortável', estresse: Math.round(VIDA.stress || 0), humor: Math.round(VIDA.humor || 50)},
  fatos_recentes: ELOG.e.slice(0, 8).map(f => ({id: f.id, dia: f.day, fato: f.txt})),
  moradores_elegiveis: el.map(r => ({id: 'npc_' + r, nome: popName(r).first, profissao: jobInfo(r).txt, bairro: npcBairro(r), confianca: npcTrust(r), objetivo: npcGoals(r)[0], ultima_conversa_dias: CLK.day - (rel[r].last ?? rel[r].met ?? CLK.day)})),
  vagas: vg.map(v => ({id: 'vaga_' + v.id, cargo: v.title, local: placeName(v.p !== undefined ? v.p : POP.empP[v.e]), salario: v.sal})),
  lugares: funList().slice(0, 10).map(F => ({id: F.id, nome: F.n})),
  tipos_permitidos: {job_offer: 'um morador indica uma vaga real (npcId + candidateId de vagas)', convite: 'um morador chama para um lugar (npcId + locationId de lugares)', pedido_ajuda: 'um morador pede uma ajuda simples (npcId)', projeto_comunitario: 'mutirão ou feira num lugar (locationId), acontece com ou sem o jogador'}
 }
}
const npcIdOf = s => { let m = /^npc_(\d+)$/.exec(s || ''); return m ? +m[1] : -1 }
// o motor confere cada proposta; o que não fecha é descartado (com motivo, para os testes)
function dirCheck(d, c) {
 let ok = [], rej = [], el = new Set(c.moradores_elegiveis.map(m => m.id)), vg = new Set(c.vagas.map(v => v.id)), lg = new Set(c.lugares.map(l => l.id)), used = new Set()
 for (let e of d.events || []) {
  let why = null
  if (!DIR_TYPES.includes(e.type)) why = 'tipo'
  else if (e.type !== 'projeto_comunitario' && !el.has(e.npcId)) why = 'morador inexistente ou não elegível'
  else if (e.type === 'job_offer' && !vg.has(e.candidateId)) why = 'vaga inexistente'
  else if ((e.type === 'convite' || e.type === 'projeto_comunitario') && !lg.has(e.locationId)) why = 'lugar inexistente'
  else if (/\d/.test((e.reason || '') + (e.title || '')) && !dirNumsOk(e, c)) why = 'número inventado'
  else if (used.has(e.npcId || e.locationId)) why = 'repetido'
  if (why) { rej.push({e, why}); continue }
  used.add(e.npcId || e.locationId)
  ok.push({type: e.type, npcId: e.npcId || null, locationId: e.locationId || null, candidateId: e.candidateId || null, title: aiTxt(e.title, 70), reason: aiTxt(e.reason, 160), expiresInDays: Math.max(1, Math.min(5, e.expiresInDays | 0))})
 }
 DIR.rej = rej.slice(0, 6).map(q => q.why)
 return {events: ok.slice(0, 2)}
}
// números no texto só se existirem no contexto (salário da vaga, dia…)
function dirNumsOk(e, c) { let txt = JSON.stringify(c); return ((e.reason || '') + ' ' + (e.title || '')).match(/\d+/g).every(n => txt.includes(n)) }
function dirOffline(c) {
 let ev = [], els = c.moradores_elegiveis, pick = (l, k) => l[Math.floor(srand('dirO', CLK.day, k) * l.length)]
 if (VIDA.job == null && c.vagas.length && els.length && srand('dirJ', CLK.day) < .6) { let m = pick(els, 1), v = pick(c.vagas, 2); ev.push({type: 'job_offer', npcId: m.id, candidateId: v.id, title: m.nome + ' sabe de uma vaga', reason: 'Fiquei sabendo de uma vaga de ' + v.cargo + ' ' + emL(v.local) + '. Acho que é a sua cara!', expiresInDays: 2}) }
 if (CLK.day % 7 === 5 && srand('dirP', CLK.day) < .7) { let l = pick(c.lugares, 3); ev.push({type: 'projeto_comunitario', locationId: l.id, title: 'Mutirão: ' + l.nome, reason: 'Os moradores estão organizando um mutirão de limpeza e reparos ' + emL(l.nome) + ' amanhã de manhã. Quem puder ajudar, chega junto!', expiresInDays: 1}) }
 if (ev.length < 2 && els.length && srand('dirC', CLK.day) < .45) {
  let m = els.find(q => q.ultima_conversa_dias >= 4) || pick(els, 4), l = pick(c.lugares, 5)
  if (srand('dirH', CLK.day) < .35) ev.push({type: 'pedido_ajuda', npcId: m.id, title: m.nome + ' pediu uma força', reason: 'Será que você consegue me ajudar ' + pick(DIR_HELP, 6) + '? Ia ser uma mão na roda.', expiresInDays: 2})
  else ev.push({type: 'convite', npcId: m.id, locationId: l.id, title: m.nome + ' te chamou para ' + l.nome, reason: (m.ultima_conversa_dias >= 4 ? 'Sumiu, hein! ' : '') + 'Bora ' + emL(l.nome) + '? Tô precisando espairecer.', expiresInDays: 1})
 }
 return dirCheck({events: ev}, c)
}
// registra no motor de acontecimentos (com checagem de novo no momento de aplicar)
function dirApply(list, src) {
 let out = []
 for (let e of list) {
  let r = npcIdOf(e.npcId), key = 'dir:' + CLK.day + ':' + e.type + ':' + (e.npcId || e.locationId)
  if (EVQ.cd['dir:' + e.type + ':' + r] !== undefined && CLK.day - EVQ.cd['dir:' + e.type + ':' + r] < 3) continue
  if (!aiOnce(key)) continue
  let data = {r, t: e.title, why: e.reason, src}, exp = e.expiresInDays * 1440, ev = null
  if (e.type === 'job_offer') {
   let v = vidaVagas().find(q => 'vaga_' + q.id === e.candidateId); if (!v || !temQual(v.q) || VIDA.xp < v.req) continue
   data.v = v; ev = evOffer('dir_vaga', data, {exp})
  } else if (e.type === 'convite') {
   let F = FUN.find(f => f.id === e.locationId); if (!F || AG.list.some(a => a.r === r && a.st === 'marcado')) continue
   let a = agFirstFree(r, 120, Math.min(3, e.expiresInDays + 1), F, [10, 15, 18, 19, 20], 'dir'); if (a == null) continue
   data.f = F.id; data.at = a; ev = evOffer('convite_saida', data, {exp: Math.min(exp, a - absNow() - 60)})
  } else if (e.type === 'pedido_ajuda') {
   if (AG.list.some(a => a.r === r && a.st === 'marcado')) continue
   let a = agFirstFree(r, 120, 3, null, [9, 10, 15, 17, 19], 'dir'); if (a == null) continue
   data.at = a; data.com = DIR_HELP[Math.floor(srand('dirCom', r, CLK.day) * DIR_HELP.length)]; ev = evOffer('dir_ajuda', data, {exp: Math.min(exp, a - absNow() - 60)})
  } else if (e.type === 'projeto_comunitario') {
   let F = FUN.find(f => f.id === e.locationId); if (!F) continue
   let a = absAt(CLK.day + 1, 9 * 60); data.f = F.id; data.at = a; data.r = -1
   ev = evOffer('mutirao', data, {exp: a - absNow() - 30, force: true})
   if (ev) DIR.mut = {id: ev.id, f: F.id, at: a, day: CLK.day + 1}
  }
  if (ev) { EVQ.cd['dir:' + e.type + ':' + r] = CLK.day; out.push(ev.id); DIR.n++ }
 }
 DIR.last = out
 return out
}
async function dirRun(reason) {
 if (!VIDA.on) return
 if (DIR.day === CLK.day && !(reason === 'mudanca' && DIR.extra !== CLK.day)) return
 if (reason === 'mudanca') DIR.extra = CLK.day; else DIR.day = CLK.day
 let c = dirCtx(), res = await aiRun('diretor', c)
 if (!res.data) return
 DIR.src = res.src
 return dirApply(res.data.events, res.src)
}
subscribe('DAY_STARTED', () => { setTimeout(() => { try { dirRun('dia') } catch (e) { console.error(e) } }, 200) })
// ---------- acontecimentos novos (consequências determinísticas) ----------
evDef('dir_vaga', {
 imp: true, title: ev => ev.data.t || evNm(ev.r) + ' indicou uma vaga',
 txt: ev => '"' + ev.data.why + '" · ' + ev.data.v.title + ' · ' + money(ev.data.v.sal) + '/mês',
 opts: ev => [
  {id: 'ir', t: 'Marcar a entrevista', fn: ev => { if (VIDA.job && VIDA.job.e === ev.data.v.e) return 'Você já trabalha lá'; VIDA.indicado = {e: ev.data.v.e, r: ev.r}; vidaApply(ev.data.v); trustAdd(ev.r, 2); memAdd(ev.r, 'conquista', {t: 'Indicou você para uma vaga de ' + ev.data.v.title}); return 'Entrevista marcada (com indicação de ' + evNm(ev.r) + ')' }},
  {id: 'nao', t: 'Agradecer, mas não', decline: true, fn: ev => 'Agradeceu a indicação'}
 ]
})
evDef('dir_ajuda', {
 imp: false, title: ev => ev.data.t || evNm(ev.r) + ' pediu uma força',
 txt: ev => '"' + ev.data.why + '" · ' + whenTxt(ev.data.at) + ' (2 h)' + (playerBusy(ev.data.at, 120) ? ' · conflito: ' + playerBusy(ev.data.at, 120) : ''),
 opts: ev => [
  {id: 'ajudar', t: 'Combinado', off: !!playerBusy(ev.data.at, 120), fn: ev => { let [hx, hz] = doorOf(homeOf(ev.r)); npcX(ev.r).helped = CLK.day; agAdd({kind: 'ajuda', r: ev.r, label: 'Ajudar ' + evNm(ev.r), com: ev.data.com, lugar: 'a casa ' + (popName(ev.r).fem ? 'dela' : 'dele'), X: hx, Z: hz, at: ev.data.at, dur: 120}); return 'Marcado: ajudar ' + evNm(ev.r) + ' ' + whenTxt(ev.data.at) }},
  {id: 'nao', t: 'Não vai dar', decline: true, fn: ev => { trustAdd(ev.r, -1); return 'Você não pôde ajudar' }}
 ]
})
evDef('mutirao', {
 imp: false, title: ev => ev.data.t || 'Mutirão na comunidade',
 txt: ev => { let F = FUN.find(f => f.id === ev.data.f); return ev.data.why + ' · ' + (F ? F.n : '') + ', ' + whenTxt(ev.data.at) + ' (3 h)' },
 opts: ev => [
  {id: 'ir', t: 'Vou participar', off: !!playerBusy(ev.data.at, 180), fn: ev => { let F = FUN.find(f => f.id === ev.data.f); agAdd({kind: 'mutirao', r: -1, noNpc: true, label: 'Mutirão: ' + F.n, lugar: F.n, X: F.X, Z: F.Z, at: ev.data.at, dur: 180, ref: 'mut:' + ev.id}); return 'Você vai ao mutirão ' + whenTxt(ev.data.at) }},
  {id: 'nao', t: 'Dessa vez não', decline: true, fn: () => 'Não foi ao mutirão'}
 ]
})
if (typeof AG_KIND !== 'undefined' && !AG_KIND.mutirao) AG_KIND.mutirao = {ic: '🧹', txt: a => 'No mutirão, ajudando a comunidade…'}
// o mutirão acontece com ou sem você; quem vai ganha reputação no bairro e entra no jornal
subscribe('APPT_ATTENDED', e => {
 let a = AG.list.find(q => q.id === e.id); if (!a || a.kind !== 'mutirao') return
 let F = FUN.find(f => f.n === a.lugar), b = F ? spotBairro(F) : 'Ilha'
 repAdd(b, null, 6); VIDA.stress = Math.max(0, (VIDA.stress || 0) - 8)
 logFact('mutirao', {me: true, pub: true, cat: 'comunidade', bairro: b, place: a.lugar, txt: 'Mutirão ' + emL(a.lugar) + ' teve a sua ajuda; o lugar ficou mais limpo e consertado.', key: 'mut:' + a.id})
 toast('🧹 Mutirão feito! Reputação no ' + b + ' subiu.')
})
subscribe('DAY_STARTED', () => {
 let m = DIR.mut; if (!m || m.day !== CLK.day - 1 || m.logged) return
 m.logged = true
 let F = FUN.find(f => f.id === m.f); if (!F) return
 logFact('mutirao_ilha', {pub: true, cat: 'comunidade', bairro: spotBairro(F), place: F.n, txt: 'Moradores fizeram um mutirão ' + emL(F.n) + '.', key: 'mutI:' + m.id})
})
function spotBairro(F) { try { let best = null, bd = 1e9; for (let d of districts) { let dd = Math.hypot(d[1] - F.X, d[2] - F.Z); if (dd < bd) { bd = dd; best = d[0] } } return best || 'Ilha' } catch (e) { return 'Ilha' } }
// mudança relevante (perdeu o emprego): o Diretor pode olhar de novo, uma vez no dia
{ let q = vidaQuit; vidaQuit = function () { let r = q.apply(this, arguments); setTimeout(() => dirRun('mudanca'), 500); return r } }
