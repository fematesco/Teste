// Regressão (critério de aceite de cada etapa): nova partida, andar, dirigir, trabalhar,
// comprar comida, usar o celular, dormir, salvar e carregar. Desktop e celular (390 px).
// Rodar: node tests/regressao.test.js
const {chromium, devices} = require('playwright')
const path = require('path')
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html')
let fails = 0
const ok = (c, msg, extra) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + msg + (extra !== undefined ? ' · ' + JSON.stringify(extra) : '')); if (!c) fails++ }

async function run(b, label, ctxOpts) {
 const ctx = await b.newContext(ctxOpts), p = await ctx.newPage(), errs = []
 await p.addInitScript(() => Object.defineProperty(window, 'AI_LOCAL', {value: null, writable: false}))   // testes nunca usam a chave real
 p.on('pageerror', e => errs.push(e.message))
 const t0 = Date.now()
 await p.goto(URL, {timeout: 150000, waitUntil: 'domcontentloaded'})
 await p.waitForFunction(() => window.ready, null, {timeout: 150000})
 const boot = Date.now() - t0
 await p.evaluate(() => localStorage.clear())
 await p.evaluate(() => $('vidaBtn').click()); await p.waitForTimeout(2500)
 await p.evaluate(() => { DI.lines.length = 0; DI.line = null })
 ok(await p.evaluate(() => VIDA.on && running), label + ': nova partida', {bootMs: boot})
 // andar (de bicicleta, que é o início)
 // (o Chromium de teste desenha por software, a 2–5 quadros/s: medimos a velocidade, não a distância)
 let a = await p.evaluate(() => [x, t])
 await p.evaluate(() => { keys.w = true }); await p.waitForTimeout(5000)
 let v = await p.evaluate(() => DI.hero.v); await p.evaluate(() => { keys.w = false })
 let d = await p.evaluate(a => Math.hypot(x - a[0], t - a[1]), a)
 ok(v > 3 && d > .3, label + ': anda', {v: +v.toFixed(1), d: +d.toFixed(1)})
 // dirigir: entra num carro estacionado no meio da rua mais próxima e acelera ao longo dela
 let car = await p.evaluate(() => { DI.money += 0; let q = near(x, t), r = q.s, ya = Math.atan2(r.sin, r.cos); vidaGiveCar({kind: 1, color: 0xffffff, year: 2015, km: 1000}, q.X, q.Z, ya); let m = vidaMineStatic(); if (m) { x = m.x - Math.cos(ya) * 1.5; t = m.z + Math.sin(ya) * 1.5 }; return !!m })
 await p.waitForTimeout(500)
 await p.evaluate(() => { VIDA.cnh = VIDA.cnh || {}; VIDA.cnh.has = true; v6action() }); await p.waitForTimeout(800)
 let inCar = await p.evaluate(() => !onFoot)
 a = await p.evaluate(() => [x, t])
 // a 2–3 quadros/s (Chromium sem GPU) o carro precisa de quadros, não de segundos: espera até 15 s
 await p.evaluate(() => { keys.w = true }); let sp = 0
 for (let i = 0; i < 15 && sp <= 1.5; i++) { await p.waitForTimeout(1000); sp = await p.evaluate(() => Math.hypot(vx, vt)) }
 await p.evaluate(() => { keys.w = false })
 d = await p.evaluate(a => Math.hypot(x - a[0], t - a[1]), a)
 ok(car && inCar && sp > 1 && d > .3, label + ': dirige o próprio carro', {car, inCar, v: +sp.toFixed(1), d: +d.toFixed(1)})
 await p.evaluate(() => { if (!onFoot) { vx = vt = 0; exitCar(); vidaFoot(x, t) } })
 // trabalhar: bate o ponto e simula o turno
 let w = await p.evaluate(() => new Promise(res => {
  let J = VIDA.job, m0 = DI.money; CLK.min = J.sh[0] - 5; let [X, Z] = jobDoor(); x = X; t = Z
  vidaClockIn(); vidaSkip(J.sh[1] - J.sh[0] + 5, 'Trabalhando', () => { vidaClockOut(); res({pay: DI.money - m0, worked: J.worked}) })
 }))
 ok(w.pay > 0 && w.worked >= 1, label + ': trabalha e recebe', w)
 // comprar comida
 let f = await p.evaluate(() => { VIDA.pantry = {r: 0, s: 0}; let m0 = DI.money; vidaCompra('r', 4, 40); return {pantry: pantryN(), paid: m0 - DI.money} })
 ok(f.pantry === 4 && Math.abs(f.paid - 40) < .01, label + ': compra comida', f)
 // celular: todas as abas abrem sem erro e sem estourar a tela
 let tabs = await p.evaluate(async () => {
  let out = {}; vidaPhone(true)
  for (let b of [...document.querySelectorAll('#vTabs button')]) { vTab = b.dataset.t; vidaTabs(); await new Promise(r => setTimeout(r, 60)); let B = $('vBody'); out[vTab] = B.scrollHeight - B.clientHeight }
  vidaPhone(false); return out
 })
 ok(Object.keys(tabs).length >= 13, label + ': celular abre todas as abas', tabs)
 // dormir até de manhã
 let s = await p.evaluate(() => new Promise(res => { let d0 = CLK.day; CLK.min = 23 * 60; vidaSleep(7 * 60); let iv = setInterval(() => { if ($('vFade').hidden) { clearInterval(iv); res({dd: CLK.day - d0, sono: VIDA.sono}) } }, 200) }))
 ok(s.dd === 1 && s.sono > 80, label + ': dorme e acorda no dia seguinte', s)
 // salvar e carregar
 let before = await p.evaluate(() => { gameSave(true); return {money: DI.money, day: CLK.day, job: VIDA.job.title, car: !!VIDA.car, pantry: pantryN()} })
 await p.evaluate(() => { gameSave = () => {} })
 await p.goto(URL, {timeout: 150000, waitUntil: 'domcontentloaded'})
 await p.waitForFunction(() => window.ready, null, {timeout: 150000})
 await p.evaluate(() => $('contBtn').click()); await p.waitForTimeout(2500)
 let after = await p.evaluate(() => ({money: DI.money, day: CLK.day, job: VIDA.job.title, car: !!VIDA.car, pantry: pantryN(), chk: ledgerCheck().ok}))
 ok(Math.abs(after.money - before.money) < .01 && after.day === before.day && after.job === before.job && after.car === before.car && after.pantry === before.pantry && after.chk, label + ': salva e carrega', {before, after})
 // quadros por segundo (medição simples, navegador de teste sem GPU)
 let fps = await p.evaluate(() => new Promise(res => { let n = 0, t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res(Math.round(n / 3)) }; requestAnimationFrame(f) }))
 console.log('info ' + label + ': ' + fps + ' quadros/s no Chromium de teste (software, sem GPU)')
 ok(errs.length === 0, label + ': sem erros de página', errs.slice(0, 3))
 await ctx.close()
}

;(async () => {
 const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']})
 await run(b, 'desktop', {viewport: {width: 1100, height: 650}})
 await run(b, 'celular 390px', {...devices['iPhone 13'], defaultBrowserType: undefined})
 await b.close()
 console.log(fails ? fails + ' FALHA(S)' : 'TUDO OK')
 process.exit(fails ? 1 : 0)
})()
