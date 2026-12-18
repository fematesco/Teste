// Viagem real: ônibus (vem até o ponto, você sobe, assiste ao trajeto e desce) e táxi (chamar, esperar, escolher destino, taxímetro)
// Rodar: node tests/ride.test.js   (Chromium do Playwright)
const {chromium} = require('playwright')
const path = require('path')
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html')
let fails = 0
const ok = (c, msg, extra) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + msg + (extra !== undefined ? ' · ' + JSON.stringify(extra) : '')); if (!c) fails++ }
const waitFor = async (p, fn, arg, ms) => { try { await p.waitForFunction(fn, arg, {timeout: ms || 60000, polling: 250}); return true } catch (e) { return false } }

;(async () => {
 const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']})
 const p = await b.newPage({viewport: {width: 1100, height: 650}})
 await p.addInitScript(() => Object.defineProperty(window, 'AI_LOCAL', {value: null, writable: false}))   // testes nunca usam a chave real
 const errs = []
 p.on('pageerror', e => errs.push(e.message))
 await p.goto(URL, {timeout: 120000, waitUntil: 'domcontentloaded'})
 await p.waitForFunction(() => window.ready, null, {timeout: 150000})
 await p.evaluate(() => { gameSave = () => {}; localStorage.clear(); $('vidaBtn').click() })
 await p.waitForTimeout(2500)
 await p.evaluate(() => { DI.lines.length = 0; DI.line = null; DI.money = 500; if (VIDA.job) vidaQuit() })

 // ---------- ônibus ----------
 let r = await p.evaluate(() => {
  let N = netBuild(), L = N.lines.find(L => L.stops.length >= 6 && L.len > 2500), i = 1, j = 4, n = N.nodes[L.stops[i].n]
  vidaFoot(n.X, n.Z)
  // chega um pouco antes do ônibus passar
  let dep = busAt(L, 0, i, absNow()); while (absNow() < dep - 1) advanceTime(Math.min(30, dep - 1 - absNow()), 'teste')
  window._bus = {li: L.li, i, j, to: L.stops[j].n, money: DI.money}
  busRideStart(L, 0, i, j)
  return {ph: RIDE && RIDE.ph, spawned: RIDE && RIDE.spawned, num: L.num, hud: !$('rideHud').hidden, txt: $('rideHud').textContent}
 })
 ok(r.ph === 'wait' && r.hud && /Esperando/.test(r.txt), 'ônibus: esperando no ponto, painel mostra a espera', r)
 let got = await waitFor(p, () => RIDE && RIDE.ph === 'ride', null, 150000)
 r = await p.evaluate(() => ({real: RIDE && RIDE.took, ph: RIDE && RIDE.ph, onFoot, kind: carIndex, onBus: VIDA.onBus, paid: _bus.money - DI.money, stops: RIDE && RIDE.stops.length, len: RIDE && Math.round(RIDE.path.len), inOwn: VIDA.inOwn}))
 ok(got && !r.onFoot && r.kind === 5 && r.onBus && r.paid > 4.6 && r.paid < 4.8 && r.stops === 3 && !r.inOwn, 'o ônibus chegou, você subiu e pagou a passagem', r)
 const a0 = await p.evaluate(() => { RIDE.dwell = 0; return {x, t, d: RIDE.d, min: absNow()} })
 await p.waitForTimeout(12000)
 r = await p.evaluate(a0 => {
  let N = NET, L = N.lines[_bus.li], best = 1e9
  for (let d = 0; d < L.len; d += 4) { let q = lineAt(L, d); best = Math.min(best, Math.hypot(q[0] - x, q[1] - t)) }
  return {moved: Math.round(Math.hypot(x - a0.x, t - a0.t)), d: Math.round(RIDE.d), off: Math.round(best * 10) / 10, cam: Math.round(Math.hypot(cam.position.x - x, -cam.position.z - t)), txt: $('rideHud').textContent}
 }, a0)
 ok(r.moved > 1 && r.d > 1 && r.off < 6, 'você assiste ao trajeto: o ônibus anda pela linha (faixa da direita)', r)
 ok(r.cam < 30 && /km\/h|parado no ponto/.test(r.txt), 'câmera acompanha o ônibus; painel com velocidade e próximo ponto', r)
 // não dá para sair dirigindo nem descer no meio da rua
 r = await p.evaluate(() => { exitCar(); let a = onFoot; v6action(); let m = !$('vAsk') || true; return {onFoot: a, menu: document.body.textContent.includes('Descer no próximo ponto')} })
 ok(!r.onFoot && r.menu, 'durante a viagem: não sai do ônibus andando; F abre o menu da viagem', r)
 await p.evaluate(() => { if (typeof vidaAskClose === 'function') vidaAskClose(); document.querySelectorAll('#vAsk button').forEach(b => { if (/Velocidade|Acelerar/.test(b.textContent)) b.click() }) })
 // salvar no meio da viagem: o save guarda o jogador a pé, com o carro dele
 r = await p.evaluate(() => { let st = saveEnvelope({v: 1, x, t, yaw, onFoot, car: carIndex, color: 1, park: null}); return {onFoot: st.onFoot, car: st.car} })
 ok(r.onFoot === true && r.car !== 5, 'salvar durante a viagem: o save não guarda o jogador dentro do ônibus', r)
 // acelera e espera a chegada de verdade (ou pula o finalzinho)
 await p.evaluate(() => { RIDE.fast = 3 })
 got = await waitFor(p, () => !RIDE, null, 45000)
 if (!got) await p.evaluate(() => rideSkip())
 await waitFor(p, () => !RIDE && running, null, 20000)
 r = await p.evaluate(() => { let n = NET.nodes[_bus.to]; return {real: !!window._busReal, onFoot, kind: carIndex, onBus: VIDA.onBus, dist: Math.round(Math.hypot(n.X - x, n.Z - t)), min: absNow(), log: VIDA.log[0].txt, hud: $('rideHud').hidden} })
 ok(r.onFoot && r.kind !== 5 && !r.onBus && r.dist < 30 && r.hud && /Desceu/.test(r.log), 'chegou: desce do ônibus no ponto escolhido', r)
 ok(r.min > a0.min, 'o relógio andou durante a viagem', {antes: a0.min, depois: r.min})

 // ---------- descer no próximo ponto ----------
 r = await p.evaluate(() => {
  let N = NET, L = N.lines[_bus.li], n = N.nodes[L.stops[1].n]; vidaFoot(n.X, n.Z); RIDE = null
  RIDE = {id: 99, kind: 'bus', ph: 'wait', saved: {kind: carIndex, color: 0xffffff}, L: L.li, line: L.num, dir: 0, i: 1, j: 5, t0: elapsed, free: true, toNode: L.stops[5].n}
  busBoard(null); RIDE.dwell = 0; RIDE.si = 0; RIDE.d = 2
  RIDE.fast = 3; rideCancel()
  return {alight: RIDE.alight, next: L.stops[2].n}
 })
 ok(r.alight, 'pediu parada: desce no próximo ponto', r)
 const nextNode = r.next
 got = await waitFor(p, () => !RIDE, null, 120000)
 r = await p.evaluate(n => { let q = NET.nodes[n]; return {dist: Math.round(Math.hypot(q.X - x, q.Z - t)), onFoot, R: RIDE && {d: RIDE.d, v: RIDE.v, bl: RIDE.block, si: RIDE.si, st: RIDE.stops.map(s => s.d)}, run: running, ask: !$('vAsk').hidden} }, nextNode)
 if (!got) await p.evaluate(() => { if (RIDE) rideSkip() }), await waitFor(p, () => !RIDE && running, null, 20000)
 ok(got && r.onFoot && r.dist < 30, 'desceu no ponto seguinte', r)

 // ---------- táxi ----------
 r = await p.evaluate(() => {
  let s = spot('cocota'); let q = near(s.X, s.Z, true); vidaFoot(q.X + 6, q.Z); DI.money = 300; window._m0 = DI.money; window._tx0 = LG.seq
  taxiCall(null)
  return {ph: RIDE && RIDE.ph, key: RIDE && RIDE.key, btn: $('vTaxi') ? 1 : 0, txt: $('rideHud').textContent}
 })
 ok(r.ph === 'wait' && /táxi/.test(r.txt), 'chamar táxi: esperando o primeiro que passar', r)
 got = await waitFor(p, () => RIDE && RIDE.ph === 'pick', null, 150000)
 r = await p.evaluate(() => ({real: RIDE && RIDE.took, ph: RIDE && RIDE.ph, kind: carIndex, onFoot, driver: RIDE && RIDE.driver, job: RIDE && TT[POP.rTitle[RIDE.driver]].n, fare: RIDE && RIDE.fare, txt: $('rideHud').textContent}))
 ok(got && r.kind === 2 && !r.onFoot && /Taxista|Motorista/.test(r.job), 'o táxi encostou e você entrou; o motorista é um morador taxista', r)
 // escolhe o destino no mapa: toque numa rua e no botão
 r = await p.evaluate(() => {
  taxiPickMap(); let s = spot('jg'), q = near(s.X, s.Z, true)
  selectedRoad = q; $('jump').hidden = false; $('jump').textContent = 'Ir para ' + (q.s.name || 'via local') + ' →'; taxiMapHint(q)
  let jt = $('jump').textContent; $('jump').click()
  return {jt, ph: RIDE.ph, len: Math.round(RIDE.path.len), map: inMap, label: RIDE.label}
 })
 ok(/🚕/.test(r.jt) && /R\$/.test(r.jt) && r.ph === 'ride' && r.len > 300 && !r.map, 'destino escolhido no mapa (com preço estimado); o táxi parte', r)
 const len = r.len
 await p.waitForTimeout(7000)
 r = await p.evaluate(() => ({d: Math.round(RIDE.d), v: Math.round(RIDE.v * 3.6), fare: RIDE.fare, txt: $('rideHud').textContent, edge: Math.round(near(x, t, true).edge * 10) / 10}))
 ok(r.d > 1 && r.v > 0 && r.edge < 0, 'o táxi dirige pela cidade (na pista)', r)
 // taxímetro: bandeirada + R$ 0,32 a cada 100 m
 r = await p.evaluate(() => { RIDE.d = 450; RIDE.m100 = -1; rideStep(0); return {fare: RIDE.fare} })
 ok(Math.abs(r.fare - (5.8 + 4 * .32)) < .001, 'taxímetro: R$ 5,80 + R$ 0,32 por 100 m (450 m → R$ 7,08)', r)
 // conversar com o taxista
 r = await p.evaluate(() => { rideTalk(RIDE.driver); return {talk: document.body.textContent.length > 0} })
 await p.evaluate(() => { document.querySelectorAll('#vAsk button').forEach(b => { if (/Tchau|Sair|Fechar|Voltar/.test(b.textContent)) b.click() }) })
 ok(r.talk, 'dá para conversar com o taxista durante a corrida', r)
 await p.evaluate(() => rideSkip())
 await waitFor(p, () => !RIDE && running, null, 30000)
 r = await p.evaluate(len => {
  let tx = LG.e.filter(q => q.n > _tx0 && q.src === 'taxi'), s = spot('jg'), q = near(s.X, s.Z, true)
  return {onFoot, kind: carIndex, paid: Math.round((_m0 - DI.money) * 100) / 100, tx: tx.length, amt: tx[0] && tx[0].c, dist: Math.round(Math.hypot(q.X - x, q.Z - t)), exp: Math.round((5.8 + Math.floor(len / 100) * .32) * 100) / 100}
 }, len)
 ok(r.onFoot && r.kind !== 2 && r.tx === 1 && Math.abs(r.paid - r.exp) < .02 && r.dist < 40, 'chegou: desce do táxi no destino e paga o taxímetro (um lançamento no extrato)', r)

 // ---------- táxi sem dinheiro suficiente para no limite ----------
 r = await p.evaluate(() => { DI.money = 9; RIDE = null; taxiCall({X: spot('galeao').X, Z: spot('galeao').Z, label: 'Galeão'}); RIDE.t0 -= 60; return {ph: RIDE && RIDE.ph} })
 got = await waitFor(p, () => RIDE && RIDE.ph === 'ride', null, 30000)
 r = await p.evaluate(() => { RIDE.d = 1200; RIDE.m100 = -1; rideStep(1 / 120); return {broke: RIDE.broke, fare: RIDE.fare, stops: RIDE.stops[0].d} })
 ok(got && r.broke && r.fare <= 9, 'o dinheiro acabou: o taxista encosta (não fica negativo)', r)
 await p.evaluate(() => rideSkip())
 await waitFor(p, () => !RIDE && running, null, 30000)
 r = await p.evaluate(() => ({money: DI.money, onFoot}))
 ok(r.onFoot && r.money >= -0.001, 'saldo não fica negativo', r)

 // ---------- botão do táxi no HUD ----------
 r = await p.evaluate(() => { taxiBtnTick(); let b = $('vTaxi'), rc = b.getBoundingClientRect(); return {hidden: b.hidden, w: rc.width, h: rc.height} })
 ok(!r.hidden && r.w >= 44 && r.h >= 44, 'botão 🚕 TÁXI visível a pé (≥ 44 px)', r)

 ok(!errs.length, 'sem erros de página', errs.slice(0, 5))
 await b.close()
 console.log(fails ? fails + ' FALHA(S)' : 'tudo ok')
 process.exit(fails ? 1 : 0)
})()
