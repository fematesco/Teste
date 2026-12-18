// Trânsito inteligente: carro contorna obstáculo parado, impasse se resolve, semáforos controlam o fluxo
// Rodar: node tests/transito.test.js [arquivo.html]
const {chromium} = require('playwright')
const path = require('path')
const FILE = process.argv[2] || path.resolve(__dirname, '..', 'index.html')
let fails = 0
const ok = (c, msg, extra) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + msg + (extra !== undefined ? ' · ' + JSON.stringify(extra) : '')); if (!c) fails++ }
const waitFor = async (p, fn, arg, ms) => { try { await p.waitForFunction(fn, arg, {timeout: ms || 60000, polling: 300}); return true } catch (e) { return false } }

;(async () => {
 const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']})
 const p = await b.newPage({viewport: {width: 900, height: 560}})
 await p.addInitScript(() => Object.defineProperty(window, 'AI_LOCAL', {value: null, writable: false}))
 const errs = []
 p.on('pageerror', e => errs.push(e.message))
 await p.goto('file://' + FILE, {timeout: 120000, waitUntil: 'domcontentloaded'})
 await p.waitForFunction(() => window.ready, null, {timeout: 150000})
 await p.evaluate(() => { gameSave = () => {}; localStorage.clear(); $('vidaBtn').click() })
 await p.waitForTimeout(2500)
 await p.evaluate(() => { let s = stops.find(q => q[0] === 'Estrada do Galeão'); vidaFoot(s[1], s[2]); CLK.min = 8 * 60 + 10; clearTraffic() })
 await waitFor(p, () => flow.filter(o => !o.static && o.v > 3 && o.e && o.e.r.len - o.u > 40 && !o.e.r.one && o.kind !== 5).length > 0, null, 90000)

 // 1) carro parado na faixa (quebrado) à frente de um carro andando: o carro de trás contorna
 let r = await p.evaluate(() => {
  let o = flow.filter(o => !o.static && o.v > 3 && o.e && o.e.r.len - o.u > 40 && !o.e.r.one && o.kind !== 5).sort((a, b) => Math.hypot(a.x - x, a.z - t) - Math.hypot(b.x - x, b.z - t))[0]
  if (!o) return null
  let L = lane(o, o.e), [X, Z] = pointOn(o.e, o.u + 14, L)
  window._blk = staticCar(1, 0x777777, X, Z, Math.atan2(o.e.s, o.e.c), {quebrado: true})
  window._car = o
  // sem carros vindo na contramão perto (para o teste não depender da sorte)
  for (let q of flow) if (q !== o && q !== _blk && !q.static && Math.hypot(q.x - X, q.z - Z) < 40 && Math.cos(q.a - o.a) < 0) q.exitOk = true
  return {v: Math.round(o.v), road: o.e.r.name, w: o.e.r.w}
 })
 ok(!!r, 'achou um carro andando numa rua de mão dupla para o teste', r)
 if (!r) { console.log('\n1 FALHA(S)'); process.exit(1) }
 let passed = await waitFor(p, () => { let o = _car, q = _blk; if (!flow.includes(o)) return true; let f = (q.x - o.x) * Math.sin(o.a) + (q.z - o.z) * Math.cos(o.a); return f < -o.len - 2 }, null, 90000)
 r = await p.evaluate(() => ({inFlow: flow.includes(_car), stall: Math.round(_car.stall || 0), curb: Math.round((_car.curb || 0) * 10) / 10, dodge: !!_car.dodge}))
 ok(passed && r.inFlow, 'carro parado na faixa: o de trás contorna pela contramão e segue (não fica travado)', r)
 await p.evaluate(() => { let i = flow.indexOf(_blk); if (i >= 0) flow.splice(i, 1) })

 // 2) depois de alguns minutos, ninguém fica preso para sempre
 await p.waitForTimeout(60000)
 r = await p.evaluate(() => { let m = flow.filter(o => !o.static && o.kind !== 10 && !o.mine && !(o.parkT > 0) && !(o.dwell > 0) && !o.redWait && !o.qWait); return {n: m.length, preso20: m.filter(o => o.stall > 20).length, maxStall: Math.round(Math.max(0, ...m.map(o => o.stall || 0)))} })
 ok(r.n > 0 && r.preso20 === 0, 'tráfego normal por 1 min: nenhum carro parado há mais de 20 s fora de sinal/ponto/vaga', r)

 // 3) semáforos: existem nos cruzamentos das ruas principais, ficam visíveis e os carros param no vermelho
 r = await p.evaluate(() => {
  if (typeof SIG === 'undefined') return {sem: false}
  let N = sigInit()
  // vai para perto do semáforo de rua principal mais próximo (a parada do teste pode não ter um)
  let S = [...N.values()].filter(S => S.ins.some(e => e.r.quality >= 2)).sort((a, b) => Math.hypot(a.X - x, a.Z - t) - Math.hypot(b.X - x, b.Z - t))[0]
  if (S && Math.hypot(S.X - x, S.Z - t) > 60) { vidaFoot(S.X + 8, S.Z + 8); clearTraffic() }
  window._S = S
  return {ok: true}
 })
 await p.waitForTimeout(6000)
 r = await p.evaluate(() => {
  SIG.t = -9; let N = sigInit(), near = sigNear(), st = near.length ? near[0].ins.map(e => sigState(near[0], e)) : []
  return {sem: true, total: N.size, perto: near.length, estados: st, desenhos: SIGM ? SIGM.lamp.count : 0}
 })
 ok(r.sem && r.total >= 20 && r.perto >= 1 && r.desenhos >= 2, 'semáforos nos cruzamentos principais, desenhados perto do jogador', r)
 ok(r.sem && r.estados.includes('r') && (r.estados.includes('g') || r.estados.includes('y')), 'num cruzamento, uma direção fecha enquanto a outra abre', r.estados)
 if (r.sem) {
  // um carro chegando no vermelho para antes da faixa; no verde, passa
  r = await p.evaluate(async () => {
   let stopped = 0, passedGreen = 0, seen = 0
   for (let k = 0; k < 120; k++) {
    await new Promise(q => setTimeout(q, 250))
    for (let o of flow) {
     if (o.static || !o.e) continue
     let N = SIG.nodes.get(o.e.key); if (!N) continue
     let dist = o.e.r.len - o.u, st = sigState(N, o.e); seen++
     if (st === 'r' && dist < 12 && o.v < .5) stopped++
     if (st === 'g' && dist < 6 && o.v > 2) passedGreen++
    }
   }
   return {seen, stopped, passedGreen}
  })
  ok(r.stopped > 0 && r.passedGreen > 0, 'carros param no vermelho e passam no verde', r)
 }
 ok(errs.length === 0, 'sem erros na página', errs.slice(0, 3))
 await b.close()
 console.log(fails ? '\n' + fails + ' FALHA(S)' : '\nTUDO OK')
 process.exit(fails ? 1 : 0)
})()
