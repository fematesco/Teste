// ===================== P2 · profissão manual completa: entregador com rota =====================
// Pegar uma rota no celular (Bicos): retirar o pedido num comércio de verdade da Ilha e entregar
// em 3 a 5 casas de verdade, guiado pelo GPS. Cada parada tem prazo; o pagamento é único, no
// fim da rota: base por distância e paradas + bônus de pontualidade de até 20% sobre o turno
// automático, mais a gorjeta dos clientes. Sobe a competência Direção, gasta tempo (o relógio
// anda enquanto você pedala ou dirige) e, de carro, combustível. A carreira tem níveis.
var ENT = {route: null, n: 0, stops: 0, ontime: 0, stars: 0, nst: 0, day: -1, today: 0, hist: [], seq: 0}
savePart('entregas', () => ENT, d => { ENT = d && typeof d.n === 'number' ? Object.assign({route: null, hist: [], seq: 0}, d) : {route: null, n: 0, stops: 0, ontime: 0, stars: 0, nst: 0, day: -1, today: 0, hist: [], seq: 0} },
 () => { ENT = {route: null, n: 0, stops: 0, ontime: 0, stars: 0, nst: 0, day: -1, today: 0, hist: [], seq: 0} })
const ENT_RANK = [[0, 'Entregador novato', 1, 4], [8, 'Entregador', 1.05, 5], [25, 'Entregador experiente', 1.1, 5], [50, 'Mestre das entregas', 1.15, 5]]
const ENT_MAX_DIA = 4
const ENT_FOOD = ['lanchonete', 'restaurante', 'padaria', 'mercadinho', 'farmacia', 'hortifruti', 'bar', 'acougue', 'supermercado']
function entRank() { let r = ENT_RANK[0]; for (let q of ENT_RANK) if (ENT.n >= q[0]) r = q; return r }
function entNextRank() { return ENT_RANK.find(q => q[0] > ENT.n) || null }
function entMode() { return !onFoot ? 'carro' : (typeof bikeOn === 'function' && bikeOn()) ? 'bicicleta' : 'a pé' }
function entSpeed() { let m = entMode(); return m === 'carro' ? 11 : m === 'bicicleta' ? 6.2 : 3.9 }
function entMinPerSec() { return (typeof clkRate === 'function' ? clkRate() : CLK.scale) / 60 }
// prazo de um trecho, em minutos de jogo (rota real ~1,35× a linha reta, mais folga)
function entEta(d) { return Math.round(d * 1.35 / entSpeed() * entMinPerSec() + 4) }
function entCanStart() {
 let V = VIDA, h = Math.floor(CLK.min / 60)
 if (!V || !V.on) return 'Só no modo Vida na Ilha.'
 if (ENT.route) return 'Você já está numa rota.'
 if (h < 7 || h >= 23) return 'Os pedidos rodam das 7h às 23h.'
 if (V.sono < 15) return 'Você está cansado demais. Durma antes.'
 if (ENT.day === CLK.day && ENT.today >= ENT_MAX_DIA) return 'Já fez ' + ENT_MAX_DIA + ' rotas hoje. Amanhã tem mais.'
 if (typeof RIDE !== 'undefined' && RIDE) return 'Desça do ônibus ou do táxi antes.'
 return null
}
function entCreate() {
 let P = POP; if (!P || typeof empInit !== 'function' || !empInit()) return null
 let k = ENT.seq + 1, day = CLK.day
 // retirada: comércio de comida/farmácia perto de você
 let c = []
 for (let e = 0; e < P.En; e++) {
  if (!ENT_FOOD.includes(EMPM.et[e])) continue
  let p = P.empP[e], d = Math.hypot(P.PX[p] - x, P.PZ[p] - t)
  if (d < 900) c.push([e, d])
 }
 c.sort((a, b) => a[1] - b[1])
 if (!c.length) return null
 let [e] = c[Math.floor(srand('entP', day, k) * Math.min(6, c.length))], pp = P.empP[e]
 let pick = {X: P.PX[pp], Z: P.PZ[pp], label: EMPM.name[e], e}
 // paradas: casas de verdade entre 150 m e 900 m da retirada
 let rk = entRank(), ns = 3 + Math.floor(srand('entN', day, k) * (rk[3] - 2)), H = city.homes, cand = []
 for (let i = 0; i < 4000 && cand.length < 40; i++) {
  let hi = Math.floor(srand('entH', day, k, i) * H.length), h = H[hi], d = Math.hypot(h[0] - pick.X, h[1] - pick.Z)
  if (d < 150 || d > 900) continue
  let [X, Z] = doorOf(hi); cand.push({X, Z, h: hi})
 }
 if (cand.length < ns) return null
 // ordem: vizinho mais próximo a partir da retirada
 let stops = [], cx = pick.X, cz = pick.Z, used = new Set()
 while (stops.length < ns) {
  let best = null, bd = 1e9
  // a próxima casa fica a pelo menos 120 m (ou a mais perto que houver)
  for (let lim of [120, 40]) { for (let q of cand) { if (used.has(q.h)) continue; let d = Math.hypot(q.X - cx, q.Z - cz); if (d < bd && d > lim) { bd = d; best = q } } if (best) break }
  if (!best) break
  used.add(best.h); let hi = homeInfo(best.h)
  stops.push({X: best.X, Z: best.Z, h: best.h, label: (hi.st || 'Casa') + (hi.bld ? ' (prédio)' : ''), bairro: hi.bairro || '', d: bd})
  cx = best.X; cz = best.Z
 }
 if (stops.length < 3) return null
 let km = (Math.hypot(pick.X - x, pick.Z - t) * 0 + stops.reduce((a, s) => a + s.d, 0)) / 1000
 return {id: 'r' + day + '_' + k, day, pick, stops, i: -1, km: Math.round(km * 10) / 10, ok: 0, tips: 0, stars: [], t0: absNow(), due: 0, mode: entMode()}
}
function entStart() {
 let why = entCanStart(); if (why) { toast(why); return false }
 let R = entCreate(); if (!R) { toast('Nenhum pedido perto de você agora. Tente noutra rua.'); return false }
 ENT.seq++; ENT.route = R
 if (ENT.day !== CLK.day) { ENT.day = CLK.day; ENT.today = 0 }
 ENT.today++
 R.due = absNow() + entEta(Math.hypot(R.pick.X - x, R.pick.Z - t))
 entGps()
 vidaNote('Pegou uma rota de entregas: retirar em ' + R.pick.label + ' e entregar em ' + R.stops.length + ' casas (' + String(R.km).replace('.', ',') + ' km).')
 toast('🛵 Rota aceita: retire o pedido em ' + R.pick.label)
 try { vidaPhone(false) } catch (e) {}
 emit('DELIVERY_STARTED', {id: R.id, stops: R.stops.length})
 entHud()
 return true
}
function entCur() { let R = ENT.route; if (!R) return null; return R.i < 0 ? R.pick : R.stops[R.i] }
function entGps() {
 let q = entCur(); if (!q) return
 VIDA.target = {X: q.X, Z: q.Z, label: (ENT.route.i < 0 ? 'Retirada: ' : 'Entrega ' + (ENT.route.i + 1) + '/' + ENT.route.stops.length + ': ') + q.label, gps: true, ent: true}
 try { GPS.t = 0 } catch (e) {}
}
// pagamento da rota: base por km e paradas (na mesma faixa do bico automático por hora de jogo)
function entPay(R, done) {
 let base = R.km * 11 + done * 3
 let mult = entRank()[2] * (typeof skBicoMult === 'function' ? skBicoMult('entr') : 1)
 let bonus = done ? .2 * R.ok / R.stops.length : 0
 let fuel = R.mode === 'carro' ? Math.round(R.km * .6) : 0
 return {base: Math.round(base * mult), bonus: Math.round(base * mult * bonus), tips: R.tips, fuel}
}
function entArrive() {
 let R = ENT.route; if (!R) return
 let now = absNow(), late = now - R.due
 if (R.i < 0) {
  toast('📦 Pedido retirado em ' + R.pick.label + '. Agora, entrega 1/' + R.stops.length + '.')
  R.i = 0
 } else {
  let on = late <= 0, st = on ? 5 : late <= 5 ? 4 : 3
  if (on) { R.ok++; R.tips += 2 + Math.floor(srand('entTip', R.id, R.i) * 7) }
  R.stars.push(st)
  toast((on ? '✅ Entregue no prazo' : '⏱️ Entregue com ' + Math.round(late) + ' min de atraso') + ' · ' + '★'.repeat(st) + ' (' + (R.i + 1) + '/' + R.stops.length + ')')
  try { sfx('coin') } catch (e) {}
  R.i++
  if (R.i >= R.stops.length) return entFinish(false)
 }
 let q = entCur(), px = R.i === 0 ? R.pick.X : R.stops[R.i - 1].X, pz = R.i === 0 ? R.pick.Z : R.stops[R.i - 1].Z
 R.due = now + entEta(Math.hypot(q.X - px, q.Z - pz))
 R.mode = R.mode === 'carro' || entMode() === 'carro' ? 'carro' : entMode()
 entGps(); entHud()
}
function entFinish(cancel) {
 let R = ENT.route; if (!R) return
 let done = Math.max(0, R.i), pay = entPay(R, done), V = VIDA
 let total = cancel ? Math.round(pay.base * done / R.stops.length * .5) : pay.base + pay.bonus + pay.tips - pay.fuel
 ENT.route = null
 if (VIDA.target && VIDA.target.ent) VIDA.target = null
 if (total > 0) transact({id: 'ent:' + R.id, amountCents: total * 100, category: 'bico', source: 'entregas', note: (cancel ? 'Rota cancelada (' + done + ' entregas)' : 'Rota de ' + R.stops.length + ' entregas')})
 let stars = R.stars.length ? R.stars.reduce((a, b) => a + b, 0) / R.stars.length : 0
 if (cancel) { ENT.stars += 1 * Math.max(1, R.stops.length - done); ENT.nst += Math.max(1, R.stops.length - done) }
 ENT.stars += R.stars.reduce((a, b) => a + b, 0); ENT.nst += R.stars.length
 ENT.stops += done; ENT.ontime += R.ok
 let r0 = entRank()
 if (!cancel) ENT.n++
 let r1 = entRank()
 ENT.hist.unshift({day: CLK.day, n: R.stops.length, done, ok: R.ok, pay: total, km: R.km, cancel: !!cancel, mode: R.mode}); if (ENT.hist.length > 12) ENT.hist.length = 12
 if (!cancel) {
  if (typeof skGain === 'function') { skGain('direcao', Math.min(3, 1 + Math.floor(done / 2)), 'entregas'); if (R.ok === R.stops.length) skGain('comunicacao', 1, 'entregas') }
  if (R.mode !== 'carro' && typeof vidaBurn === 'function') vidaBurn(done * 90)
  if (R.mode === 'carro' && V.car) V.car.km = (V.car.km || 0) + R.km
  V.today.bico = true
  emit('GIG_DONE', {id: 'entr_manual', day: CLK.day})
 }
 vidaNote(cancel ? 'Cancelou a rota de entregas (' + done + ' de ' + R.stops.length + ' entregues): + ' + money(total) + '.' : 'Rota de entregas concluída: ' + R.ok + '/' + R.stops.length + ' no prazo, nota ' + stars.toFixed(1).replace('.', ',') + ' · + ' + money(total) + (pay.bonus ? ' (bônus de pontualidade ' + money(pay.bonus) + ', gorjetas ' + money(pay.tips) + ')' : '') + '.')
 toast(cancel ? 'Rota cancelada · + ' + money(total) : '🛵 Rota concluída · + ' + money(total) + (r1 !== r0 ? ' · agora você é ' + r1[1] + '!' : ''), 4200)
 if (r1 !== r0 && !cancel) { vidaNote('Carreira de entregas: agora você é ' + r1[1] + ' (+' + Math.round((r1[2] - 1) * 100) + '% por rota).'); emit('DELIVERY_RANK', {rank: r1[1]}) }
 emit('DELIVERY_DONE', {id: R.id, done, ok: R.ok, pay: total, cancel: !!cancel})
 entHud()
 return total
}
function entCancel() { if (ENT.route) entFinish(true) }
function entTick() {
 try {
  let R = ENT.route
  if (!R || typeof VIDA === 'undefined' || !VIDA.on) { entHud(); return }
  let q = entCur(), d = Math.hypot(q.X - x, q.Z - t)
  // chegou: a pé/bicicleta perto da porta; de carro, parado ou devagar perto
  if (d < 16 && (onFoot || Math.hypot(vx, vt) < 4)) entArrive()
  else entHud(d)
  if (!VIDA.target || !VIDA.target.ent) entGps()
 } catch (e) { console.error(e) }
}
setInterval(entTick, 350)
function entHud(d) {
 let el = document.getElementById('entHud')
 if (!ENT.route) { if (el) el.hidden = true; return }
 if (!el) {
  el = document.createElement('div'); el.id = 'entHud'
  el.innerHTML = '<span></span><button>Cancelar</button>'
  el.querySelector('button').onclick = e => { e.stopPropagation(); if (confirm('Cancelar a rota? Você recebe só metade das entregas já feitas.')) entCancel() }
  document.body.appendChild(el)
 }
 let R = ENT.route, q = entCur(); if (d === undefined) d = Math.hypot(q.X - x, q.Z - t)
 let left = Math.round(R.due - absNow())
 el.querySelector('span').textContent = '🛵 ' + (R.i < 0 ? 'Retirar em ' + q.label : 'Entrega ' + (R.i + 1) + '/' + R.stops.length + ' · ' + q.label) + ' · ' + (d >= 1000 ? (d / 1000).toFixed(1).replace('.', ',') + ' km' : Math.round(d) + ' m') + ' · ' + (left >= 0 ? '⏱ ' + left + ' min' : '⏱ atrasado ' + (-left) + ' min')
 el.className = left < 0 ? 'late' : ''
 el.hidden = false
}
// ---------- celular: aba Bicos ----------
PH_EXT.push((tab, h, {row}) => {
 if (tab !== 'bicos' || !VIDA.on) return h
 let rk = entRank(), nx = entNextRank(), nota = ENT.nst ? (ENT.stars / ENT.nst).toFixed(1).replace('.', ',') : '—', why = entCanStart()
 let card = '<div class="card entC"><b>🛵 Entregas com rota (você pilota)</b><br><small>Retire o pedido num comércio perto de você e entregue em 3 a ' + rk[3] + ' casas seguindo o GPS. Pagamento único no fim: distância e paradas, <b>bônus de até 20%</b> pela pontualidade e gorjetas. De bicicleta, a pé ou de carro (de carro desconta o combustível).</small>' +
  '<div class=kv>' + row('Carreira', rk[1] + (rk[2] > 1 ? ' · +' + Math.round((rk[2] - 1) * 100) + '% por rota' : '')) + row('Rotas feitas', ENT.n + (nx ? ' · faltam ' + (nx[0] - ENT.n) + ' para ' + nx[1] : '')) +
  row('Entregas', ENT.stops + ' · ' + (ENT.stops ? Math.round(ENT.ontime / ENT.stops * 100) : 0) + '% no prazo') + row('Nota dos clientes', nota + ' ★') + row('Hoje', (ENT.day === CLK.day ? ENT.today : 0) + ' de ' + ENT_MAX_DIA + ' rotas') + '</div>'
 if (ENT.route) card += '<p>Em rota: ' + (ENT.route.i < 0 ? 'retirar em ' + aiEsc(ENT.route.pick.label) : 'entrega ' + (ENT.route.i + 1) + ' de ' + ENT.route.stops.length) + '.</p><button onclick="event.stopPropagation();entGps();vidaPhone(false)">🧭 Ver no GPS</button><button onclick="event.stopPropagation();if(confirm(\'Cancelar a rota?\'))entCancel();vidaTabs()">Cancelar rota</button>'
 else card += why ? '<p><small>' + aiEsc(why) + '</small></p>' : '<button onclick="event.stopPropagation();entStart()">Pegar uma rota agora</button>'
 if (ENT.hist.length) card += '<p><small>Últimas: ' + ENT.hist.slice(0, 4).map(q => 'dia ' + (q.day + 1) + ' · ' + q.done + '/' + q.n + (q.cancel ? ' (cancelada)' : '') + ' · ' + money(q.pay)).join(' · ') + '</small></p>'
 return card + '</div>' + h
})
;(function () {
 let st = document.createElement('style')
 st.textContent = '#entHud{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 180px);transform:translateX(-50%);z-index:30;background:#102a1ee8;color:#dfffe9;border:1px solid #5fe08a;border-radius:12px;padding:7px 10px;font:600 13px system-ui,sans-serif;display:flex;gap:10px;align-items:center;max-width:94vw;box-shadow:0 4px 18px #0008}' +
  '#entHud[hidden]{display:none}#entHud.late{background:#3a1a14e8;border-color:#ff8b6b;color:#ffe2d8}#entHud button{background:#0000;border:1px solid currentColor;color:inherit;border-radius:8px;padding:4px 8px;font-size:12px}#entHud span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
  '@media (max-width:700px){#entHud{left:auto;right:8px;transform:none;top:calc(env(safe-area-inset-top,0px) + 150px);max-width:calc(100vw - 132px);flex-wrap:wrap;gap:6px;font-size:12px}#entHud span{white-space:normal}}'
 document.head.appendChild(st)
})()
