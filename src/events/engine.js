// ===================== P1 · motor de acontecimentos e agenda =====================
// Acontecimentos são dados (EV_DEFS): pré-condições, peso, janela, recarga, atores, opções
// e consequências. Estados: available → accepted/declined → resolved, ou expired. Cada um
// é resolvido uma única vez (o id do dinheiro é ev:<id>:<opção>). No máximo 2 importantes
// por dia, e nada abre sozinho na tela: chegam como aviso e ficam na aba Agenda.
// Compromissos (AG) têm lugar e hora: comparecer, faltar ou desmarcar tem consequência.
var EVQ = {list: [], seq: 0, cd: {}, imp: {}, story: {}, next: 0, debts: []}
var AG = {list: [], seq: 0}
const EV_DEFS = {}
const EV_SLOTS = [8 * 60, 13 * 60, 18 * 60]
const EV_MAX_IMP = 2
function evReset() { EVQ = {list: [], seq: 0, cd: {}, imp: {}, story: {}, next: 0, debts: []}; AG = {list: [], seq: 0} }
savePart('events', () => ({q: EVQ, ag: AG}), d => {
 evReset()
 if (d && d.q && Array.isArray(d.q.list)) EVQ = Object.assign(EVQ, d.q)
 if (d && d.ag && Array.isArray(d.ag.list)) AG = d.ag
 evNextSlot(true)
}, evReset)
function evDef(id, def) { def.id = id; EV_DEFS[id] = def }
const absAt = (day, min) => day * 1440 + min
const dayOf = a => Math.floor(a / 1440), minOf = a => ((a % 1440) + 1440) % 1440
function whenTxt(a) { let d = dayOf(a) - CLK.day; return (d === 0 ? 'hoje' : d === 1 ? 'amanhã' : DOW_TXT[dayOf(a) % 7].toLowerCase()) + ' às ' + clockTxt(minOf(a)) }

// ---------- ofertas ----------
function evImpToday() { return EVQ.imp[CLK.day] || 0 }
function evOffer(defId, data, o) {
 let D = EV_DEFS[defId]; if (!D) return null
 o = o || {}
 if (D.imp && !o.force && evImpToday() >= EV_MAX_IMP) return null
 let ev = {id: 'e' + (++EVQ.seq), def: defId, st: 'available', day: CLK.day, at: absNow(), exp: absNow() + (o.exp || D.exp || 24 * 60), r: data && data.r !== undefined ? data.r : -1, data: data || {}, log: [['available', absNow()]]}
 EVQ.list.unshift(ev)
 if (D.imp) EVQ.imp[CLK.day] = evImpToday() + 1
 EVQ.cd[defId] = CLK.day
 // guarda pouco histórico: os resolvidos mais antigos saem
 let old = EVQ.list.filter(e => e.st !== 'available'); if (old.length > 40) { let cut = new Set(old.slice(40)); EVQ.list = EVQ.list.filter(e => !cut.has(e)) }
 for (let k of Object.keys(EVQ.imp)) if (+k < CLK.day - 7) delete EVQ.imp[k]
 emit('EVENT_OFFERED', {id: ev.id, def: defId, r: ev.r})
 if (!o.quiet) setTimeout(() => { try { toast('📌 ' + evTitle(ev) + ' · veja na aba Agenda do celular') } catch (e) {} }, 300)
 evBadge()
 return ev
}
function evTitle(ev) { let D = EV_DEFS[ev.def]; try { return typeof D.title === 'function' ? D.title(ev) : D.title } catch (e) { return ev.def } }
function evText(ev) { let D = EV_DEFS[ev.def]; try { return typeof D.txt === 'function' ? D.txt(ev) : D.txt } catch (e) { return '' } }
function evOpts(ev) { let D = EV_DEFS[ev.def]; try { return (D.opts(ev) || []).filter(Boolean) } catch (e) { console.error(e); return [] } }
function evGet(id) { return EVQ.list.find(e => e.id === id) }
// resolve uma vez só; devolve o texto do resultado ou null se já estava resolvido
function evResolve(id, optId) {
 let ev = evGet(id); if (!ev || ev.st !== 'available') return null
 let op = evOpts(ev).find(o => o.id === optId); if (!op || op.off) return null
 let out = op.fn(ev, optId)
 if (out && out.keep) { if (out.txt) ev.note = out.txt; evBadge(); return out.txt || '' }   // continua disponível (ex.: negociação recusada)
 ev.st = op.decline ? 'declined' : 'accepted'; ev.log.push([ev.st, absNow()])
 ev.st = 'resolved'; ev.choice = optId; ev.res = (out && out.txt) || out || op.t; ev.log.push(['resolved', absNow()])
 emit('EVENT_RESOLVED', {id, def: ev.def, opt: optId, r: ev.r})
 evBadge()
 return ev.res
}
function evExpire(ev) {
 if (ev.st !== 'available') return
 ev.st = 'expired'; ev.log.push(['expired', absNow()])
 let D = EV_DEFS[ev.def]; let txt = null
 try { txt = D.onExpire ? D.onExpire(ev) : null } catch (e) { console.error(e) }
 ev.res = txt || 'Passou do prazo'
 emit('EVENT_EXPIRED', {id: ev.id, def: ev.def, r: ev.r})
 evBadge()
}
function evPending() { return EVQ.list.filter(e => e.st === 'available') }

// ---------- geração nos horários de virada (8h, 13h, 18h) ----------
function evNextSlot(fromNow) {
 let now = absNow(), d = CLK.day
 for (let k = 0; k < 8; k++) for (let s of EV_SLOTS) { let a = absAt(d + k, s); if (a > now || (!fromNow && a === now)) { EVQ.next = a; return } }
}
function evCtx() { return {day: CLK.day, dow: CLK.day % 7, min: CLK.min, V: VIDA, J: VIDA.job} }
function evGenerate(slotAbs) {
 if (!VIDA.on) return
 let ctx = evCtx(), slot = minOf(slotAbs)
 ctx.slot = slot
 // histórias com prioridade (a do mecânico) não contam no sorteio
 for (let D of Object.values(EV_DEFS)) if (D.story && D.gen) { try { if (D.pre(ctx)) { let data = D.gen(ctx); if (data) evOffer(D.id, data) } } catch (e) { console.error('[ev]', D.id, e) } }
 if (srand('evgen', CLK.day, slot) > .6) return
 let el = Object.values(EV_DEFS).filter(D => !D.story && D.gen && D.w && (!D.win || (slot >= D.win[0] && slot <= D.win[1])) &&
  (EVQ.cd[D.id] === undefined || CLK.day - EVQ.cd[D.id] >= (D.cd || 3)) && (!D.imp || evImpToday() < EV_MAX_IMP) &&
  !EVQ.list.some(e => e.def === D.id && e.st === 'available'))
 el = el.filter(D => { try { return D.pre(ctx) } catch (e) { return false } })
 if (!el.length) return
 let tot = el.reduce((a, D) => a + (typeof D.w === 'function' ? D.w(ctx) : D.w), 0), u = srand('evpick', CLK.day, slot) * tot
 for (let D of el) { u -= typeof D.w === 'function' ? D.w(ctx) : D.w; if (u <= 0) { let data = D.gen(ctx); if (data) evOffer(D.id, data); break } }
}
function evTick() {
 if (typeof VIDA === 'undefined' || !VIDA.on) return
 let now = absNow(), n = 0
 if (!EVQ.next || EVQ.next < now - 3 * 1440) evNextSlot(false)
 while (EVQ.next && now >= EVQ.next && n++ < 12) { let s = EVQ.next; evNextSlot(true); if (EVQ.next <= s) EVQ.next = s + 300; evGenerate(s) }
 for (let ev of EVQ.list) if (ev.st === 'available' && now > ev.exp) evExpire(ev)
 for (let a of AG.list) if (a.st === 'marcado' && now > a.at + (a.grace || 60)) agMiss(a)
}
{
 let at = advanceTime
 advanceTime = function () { let r = at.apply(this, arguments); try { evTick() } catch (e) { console.error('[ev]', e) } return r }
}

// ---------- agenda do jogador ----------
function playerBusy(a, dur) {
 let J = VIDA.job, d = dayOf(a), m = minOf(a)
 for (let k of [d - 1, d]) {
  if (J && trabalhaDia(J, k)) { let s = absAt(k, J.sh[0]) - 60, e = absAt(k, J.sh[1] < J.sh[0] ? J.sh[1] + 1440 : J.sh[1]) + 30; if (a < e && a + dur > s) return 'você trabalha (' + clockTxt(J.sh[0]) + '–' + clockTxt(J.sh[1]) + ')' }
 }
 if (m >= 23 * 60 + 30 || m < 6 * 60 + 30 || m + dur > 24 * 60) return 'hora de dormir'
 let o = AG.list.find(q => q.st === 'marcado' && a < q.at + q.dur + 30 && a + dur + 30 > q.at)
 if (o) return 'já tem ' + o.label + ' ' + whenTxt(o.at)
 return null
}
function npcBusySpan(r, a, dur) { return npcBusy(r, dayOf(a), minOf(a)) || npcBusy(r, dayOf(a + dur), minOf(a + dur)) }
function funOpenAt(F, day, min) {
 let h = min / 60, dw = day % 7, okd = !F.d || F.d.includes(dw) || (F.h[1] > 24 && h < F.h[1] - 24 && F.d.includes((dw + 6) % 7))
 return okd && ((h >= F.h[0] && h < Math.min(24, F.h[1])) || (F.h[1] > 24 && h < F.h[1] - 24))
}
// horários candidatos nos próximos dias (mínimo 2h de antecedência)
function agSlots(r, dur, days, F, hours) {
 let out = [], now = absNow()
 for (let k = 0; k <= (days || 2); k++) for (let hr of (hours || [9, 10, 12, 15, 17, 18, 19, 20])) {
  let a = absAt(CLK.day + k, hr * 60); if (a < now + 120) continue
  let pb = playerBusy(a, dur), nb = r >= 0 ? npcBusySpan(r, a, dur) : null, cl = F && !funOpenAt(F, dayOf(a), minOf(a)) ? 'fechado nesse horário' : null
  out.push({a, pb, nb, cl, ok: !pb && !nb && !cl})
 }
 return out
}
function agFirstFree(r, dur, days, F, hours, salt) {
 let l = agSlots(r, dur, days, F, hours).filter(s => s.ok)
 if (!l.length) return null
 if (salt === 'first') return l[0].a
 return l[Math.floor(srand('slot', r, CLK.day, salt || 0) * Math.min(3, l.length))].a
}
function agAdd(o) {
 let a = Object.assign({id: 'a' + (++AG.seq), st: 'marcado', made: absNow(), dur: 60, r: -1}, o)
 AG.list.unshift(a)
 let old = AG.list.filter(q => q.st !== 'marcado'); if (old.length > 30) { let cut = new Set(old.slice(30)); AG.list = AG.list.filter(q => !cut.has(q)) }
 vidaNote('Marcou: ' + a.label + ' · ' + whenTxt(a.at) + '.')
 emit('APPT_SCHEDULED', {id: a.id, r: a.r, kind: a.kind})
 evBadge()
 return a
}
function agActiveFor(r) { let now = absNow(); return AG.list.find(a => a.r === r && a.st === 'marcado' && now >= a.at - 30 && now <= a.at + (a.grace || 60)) || null }
function agNext() { return AG.list.filter(a => a.st === 'marcado').sort((a, b) => a.at - b.at)[0] || null }
function agName(a) { return a.r >= 0 ? popName(a.r).first : '' }
const AG_KIND = {
 encontro: {ic: '☕', txt: a => 'Saindo com ' + agName(a) + ' n' + a.lugar.replace(/^(o|a) /, '') + '…'},
 ajuda: {ic: '🤝', txt: a => 'Ajudando ' + agName(a) + (a.com ? ' ' + a.com : '') + '…'},
 feira: {ic: '🧺', txt: a => 'Ajudando a montar a feira…'},
 horaextra: {ic: '⏱️', txt: a => 'Hora extra no trabalho…'},
 jantar: {ic: '🍽️', txt: a => 'Jantar em família…'}
}
// comparecer: a consequência acontece uma vez só
function agAttend(a) {
 if (!a || a.st !== 'marcado') return false
 let now = absNow(); if (now < a.at - 20 || now > a.at + (a.grace || 60)) { toast('Ainda não é a hora: ' + whenTxt(a.at)); return false }
 a.st = 'feito'; a.done = now
 let K = AG_KIND[a.kind] || {txt: () => a.label + '…'}
 if (a.cost) transact({id: 'ag:' + a.id, amountCents: -Math.round(a.cost * 100), category: a.kind === 'encontro' ? 'lazer' : 'outros', source: 'agenda', note: a.label})
 vidaSkip.noSt = true
 vidaSkip(Math.max(10, a.dur - Math.max(0, now - a.at)), K.txt(a), () => agDone(a))
 return true
}
function agDone(a) {
 let r = a.r, V = VIDA
 if (r >= 0) {
  trustAdd(r, a.kind === 'ajuda' ? 10 : 6, 'compareceu'); vidaAff(r, a.kind === 'ajuda' ? 8 : 10, true)
  if (a.kind === 'ajuda') respAdd(r, 6)
  memAdd(r, a.kind === 'ajuda' ? 'ajudou' : 'compareceu', {lugar: a.lugar || '', com: a.com || ''})
  repAdd(npcBairro(r), null, a.kind === 'ajuda' ? 3 : 1)
  skGain('comunicacao', 1, 'encontro')
 }
 if (a.kind !== 'horaextra') vidaRelax(a.kind === 'ajuda' ? 8 : 18, a.label)
 V.humor = Math.min(100, V.humor + (a.kind === 'horaextra' ? -2 : 8))
 vidaNote((AG_KIND[a.kind] || {ic: '📌'}).ic + ' ' + a.label + ': você foi.' + (r >= 0 ? ' ' + popName(r).first + ' gostou.' : ''))
 emit('APPT_ATTENDED', {id: a.id, r, kind: a.kind, ref: a.ref || null})
 toast('✓ ' + a.label + (r >= 0 ? ' · confiança de ' + popName(r).first + ' subiu' : ''))
}
function agMiss(a) {
 if (a.st !== 'marcado') return
 a.st = 'faltou'
 let r = a.r
 if (r >= 0) {
  trustAdd(r, -12, 'faltou'); vidaAff(r, -8, true); respAdd(r, -4)
  memAdd(r, 'faltou', {lugar: a.lugar || a.label})
  repAdd(npcBairro(r), null, -2)
  vidaNote('Faltou: ' + a.label + '. ' + popName(r).first + ' ficou esperando e você não avisou.')
 } else vidaNote('Faltou: ' + a.label + '.')
 emit('APPT_MISSED', {id: a.id, r, kind: a.kind, ref: a.ref || null})
 evBadge()
}
// desmarcar com antecedência custa pouco; em cima da hora, mais
function agCancel(a, quiet) {
 if (a.st !== 'marcado') return
 let lead = a.at - absNow(); a.st = 'desmarcado'
 if (a.r >= 0) { let late = lead < 180; trustAdd(a.r, late ? -6 : -2, 'desmarcou'); memAdd(a.r, 'desmarcou', {lugar: a.lugar || ''}, late ? -2 : -1) }
 vidaNote('Desmarcou: ' + a.label + (lead < 180 ? ' (em cima da hora)' : '') + '.')
 emit('APPT_CANCELLED', {id: a.id, r: a.r, kind: a.kind, ref: a.ref || null})
 evBadge()
}
// a vida da pessoa mudou (emprego novo, turno novo): compromisso em conflito vira pedido para remarcar
function agCheckConflicts() {
 for (let a of AG.list) if (a.st === 'marcado' && a.r >= 0 && !a.noNpc) {
  let why = npcBusySpan(a.r, a.at, a.dur)
  if (why) { a.st = 'conflito'; a.why = why; evOffer('remarcar', {r: a.r, ag: a.id, why}, {force: true}) }
 }
}
subscribe('NPC_JOB_CHANGED', () => { try { agCheckConflicts() } catch (e) { console.error(e) } })
subscribe('DAY_STARTED', () => { try { agCheckConflicts() } catch (e) { console.error(e) } })
subscribe('GAME_NEW', () => { evReset(); evNextSlot(true) })

// ---------- chegar ao lugar marcado: ação F ----------
{
 let vc = vidaContext
 vidaContext = function (pv) {
  if (VIDA.on && onFoot) {
   let now = absNow()
   for (let a of AG.list) if (a.st === 'marcado' && now >= a.at - 20 && now <= a.at + (a.grace || 60) && Math.hypot(a.X - x, a.Z - t) < 25)
    return {k: 'F', txt: (AG_KIND[a.kind] || {ic: '📌'}).ic + ' ' + a.label, fn: () => agAttend(a)}
  }
  return vc.apply(this, arguments)
 }
 // marcadores no mapa grande
 let ax = atlasExtras
 atlasExtras = function (b, sx, sy, k) {
  let r = ax.apply(this, arguments)
  try {
   if (typeof VIDA !== 'undefined' && VIDA.on) {
    for (let a of AG.list) if (a.st === 'marcado') pin(b, sx(a.X), sy(a.Z), k, (AG_KIND[a.kind] || {ic: '📌'}).ic, a.label + ' · ' + whenTxt(a.at), '#E5B85B')
    for (let s of (EVQ.story.places || [])) pin(b, sx(s.X), sy(s.Z), k, s.ic, s.n, '#319879')
   }
  } catch (e) {}
  return r
 }
 function pin(b, X, Z, k, ic, txt, col) {
  let s = Math.max(1, Math.min(3, k))
  b.save(); b.setTransform(1, 0, 0, 1, 0, 0)
  b.beginPath(); b.arc(X, Z, 13 * s, 0, Math.PI * 2); b.fillStyle = col; b.fill(); b.lineWidth = 2 * s; b.strokeStyle = '#173B45'; b.stroke()
  b.font = 14 * s + 'px sans-serif'; b.textAlign = 'center'; b.textBaseline = 'middle'; b.fillText(ic, X, Z + 1)
  b.font = 'bold ' + 12 * s + 'px Arial'; b.lineWidth = 3 * s; b.strokeStyle = '#173B45'; b.fillStyle = '#F5EAD6'; b.strokeText(txt, X, Z - 20 * s); b.fillText(txt, X, Z - 20 * s)
  b.restore()
 }
}
// ---------- aviso no botão do celular ----------
function evBadge() {
 try {
  let b = $('vTel'); if (!b) return
  let n = evPending().length, nx = agNext(), soon = nx && nx.at - absNow() <= 120 ? 1 : 0
  let v = n + soon ? String(n + soon) : ''
  if (b.dataset.n !== v) { if (v) b.dataset.n = v; else delete b.dataset.n }
 } catch (e) {}
}
{
 let st = document.createElement('style')
 st.textContent = '#vTel[data-n]::after{content:attr(data-n);position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;border-radius:10px;background:#C95C56;color:#fff;font:bold 12px/20px Arial;text-align:center;padding:0 4px;box-sizing:border-box}'
 document.head.appendChild(st)
}
