// P0 · fundação: relógio único, extrato, salvamento versionado, eventos e sprites
// Rodar: node tests/p0.test.js   (Chromium do Playwright)
const {chromium} = require('playwright')
const path = require('path')
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html')
let fails = 0
const ok = (c, msg, extra) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + msg + (extra !== undefined ? ' · ' + JSON.stringify(extra) : '')); if (!c) fails++ }

async function boot(p, cont) {
 await p.goto(URL, {timeout: 120000, waitUntil: 'domcontentloaded'})
 await p.waitForFunction(() => window.ready, null, {timeout: 150000})
 if (cont) await p.evaluate(() => $('contBtn').click())
 else await p.evaluate(() => $('vidaBtn').click())
 await p.waitForTimeout(2500)
 await p.evaluate(() => { DI.lines.length = 0; DI.line = null })
}
const skip = (p, m, sl) => p.evaluate(([m, sl]) => new Promise(res => vidaSkip(m, 'teste', res, sl)), [m, sl])

;(async () => {
 const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']})
 const p = await b.newPage({viewport: {width: 1100, height: 650}})
 await p.addInitScript(() => Object.defineProperty(window, 'AI_LOCAL', {value: null, writable: false}))   // testes nunca usam a chave real
 const errs = []
 p.on('pageerror', e => errs.push(e.message))
 await p.goto(URL, {timeout: 120000, waitUntil: 'domcontentloaded'})
 await p.evaluate(() => localStorage.clear())
 await boot(p)

 // --- extrato ---
 let r = await p.evaluate(() => ({live: LG.live, open: LG.open, money: DI.money, seed: SAVE_X.seed, chk: ledgerCheck()}))
 ok(r.live && r.open === 25000 && r.chk.ok && r.seed > 0, 'nova vida abre o extrato com R$ 250 e semente', r)
 r = await p.evaluate(() => { VIDA.pantry = {r: 0, s: 0}; vidaCompra('r', 4, 40); return {e: LG.e[0], chk: ledgerCheck()} })
 ok(r.e && r.e.cat === 'alimentacao' && r.e.c < 0 && r.chk.ok, 'compra no mercado vira lançamento de Alimentação', r.e)
 r = await p.evaluate(() => { let a = transact({id: 't-1', amountCents: 1234, category: 'evento', note: 'teste'}); let b2 = transact({id: 't-1', amountCents: 1234, category: 'evento'}); return {a: !!a, b: b2, chk: ledgerCheck()} })
 ok(r.a && r.b === false && r.chk.ok, 'transact é idempotente (mesmo id lança uma vez só)', r)

 // --- relógio único ---
 r = await p.evaluate(() => { CLK.min = 1439.5; let r0 = CLOCK.rolls, d0 = CLK.day; for (let i = 0; i < 40; i++) popClock(.25); return {rolls: CLOCK.rolls - r0, dd: CLK.day - d0, why: CLOCK.lastReason} })
 ok(r.rolls === 1 && r.dd === 1 && r.why === 'rua', 'meia-noite andando: uma virada só', r)
 await p.evaluate(() => { CLK.min = 22 * 60; window._r0 = CLOCK.rolls; window._d0 = CLK.day })
 await skip(p, 8 * 60, true)
 r = await p.evaluate(() => ({rolls: CLOCK.rolls - _r0, dd: CLK.day - _d0, min: CLK.min}))
 ok(r.rolls === 1 && r.dd === 1 && Math.abs(r.min - 360) < 1, 'meia-noite dormindo: uma virada só', r)
 await p.evaluate(() => { CLK.min = 20 * 60; window._r0 = CLOCK.rolls })
 await skip(p, 10 * 60, false)
 r = await p.evaluate(() => ({rolls: CLOCK.rolls - _r0}))
 ok(r.rolls === 1, 'meia-noite num turno simulado: uma virada só', r)
 r = await p.evaluate(() => BUS.count.DAY_STARTED)
 ok(r >= 3, 'evento de domínio DAY_STARTED emitido a cada virada', r)

 // --- mesma semente e estado → mesmas contas, por caminhos diferentes ---
 const sunday = await p.evaluate(() => { CLK.day = 6; CLK.min = 23 * 60; VIDA.today = {}; DI.money = 2000; gameSave(false); return localStorage.getItem(SAVE_KEY) })
 await skip(p, 120, true)
 const A = await p.evaluate(() => ({money: DI.money, contas: LG.e.filter(e => e.cat === 'contas' && e.day === 7).map(e => e.c), day: CLK.day}))
 await p.evaluate(s => { gameSave = () => {}; localStorage.setItem(SAVE_KEY, s) }, sunday)
 await boot(p, true)
 await p.evaluate(() => { for (let i = 0; i < 400 && CLK.day < 7; i++) popClock(5) })
 const B = await p.evaluate(() => ({money: DI.money, contas: LG.e.filter(e => e.cat === 'contas' && e.day === 7).map(e => e.c), day: CLK.day}))
 ok(A.contas.length > 0 && JSON.stringify(A.contas) === JSON.stringify(B.contas), 'contas de domingo iguais dormindo ou andando', {A: A.contas, B: B.contas})

 // --- save novo e recarga ---
 r = await p.evaluate(() => { let r = POP.workers.find(q => POP.rAge[q] > 20); vidaRel(r); vidaAff(r, 30); gameSave(false); let st = JSON.parse(localStorage.getItem(SAVE_KEY)); return {r, sv: st.schemaVersion, seed: st.seed, led: !!st.ledger, keys: Object.keys(st).filter(k => ['player', 'npcDeltas', 'events', 'progress', 'worldDay', 'portraits'].includes(k)), money: DI.money, job: VIDA.job && VIDA.job.title, rel: Object.keys(VIDA.rel).length} })
 ok(r.sv === 2 && r.seed > 0 && r.led, 'save tem schemaVersion 2, semente e extrato', r)
 const before = r
 await boot(p, true)
 r = await p.evaluate(() => ({money: DI.money, job: VIDA.job && VIDA.job.title, rel: Object.keys(VIDA.rel).length, chk: ledgerCheck(), seed: SAVE_X.seed, ajuste: LG.e.filter(e => e.cat === 'ajuste').length}))
 ok(Math.abs(r.money - before.money) < .01 && r.job === before.job && r.rel === before.rel && r.chk.ok && r.seed === before.seed && r.ajuste === 0, 'carregar preserva dinheiro, emprego, contatos, extrato e semente', r)

 // --- save antigo (v15, sem as chaves novas) ---
 await p.evaluate(() => { gameSave(false); let st = JSON.parse(localStorage.getItem(SAVE_KEY)); for (let k of ['schemaVersion', 'seed', 'worldDay', 'player', 'ledger', 'npcDeltas', 'events', 'progress', 'portraits']) delete st[k]; st.vida.money = 777.5; gameSave = () => {}; localStorage.setItem(SAVE_KEY, JSON.stringify(st)) })
 await boot(p, true)
 r = await p.evaluate(() => ({money: DI.money, open: LG.open, chk: ledgerCheck(), from: BUS.log.find(e => e.type === 'GAME_LOADED'), job: !!VIDA.job, home: VIDA.home && VIDA.home.i, car: VIDA.car}))
 ok(r.money === 777.5 && r.open === 77750 && r.chk.ok && r.from && r.from.from === 1 && r.job, 'save antigo migra e preserva dinheiro, casa e emprego', r)

 // --- save corrompido não é descartado ---
 const good = await p.evaluate(() => { gameSave(false); saveBackup('teste'); return localStorage.getItem(SAVE_KEY) })
 r = await p.evaluate(() => { localStorage.setItem(SAVE_KEY, '{"v":1,"min":"quebrado"'); let s = savedGame(); return {got: !!s, fromBak: s && s.day, err: SAVE_X.err, kept: localStorage.getItem(SAVE_KEY + '-problema')} })
 ok(r.got && r.err && r.kept && r.kept.startsWith('{"v":1'), 'save corrompido: avisa, guarda o arquivo e usa o backup', {got: r.got, err: !!r.err})
 r = await p.evaluate(g => { gameSave = () => {}; return saveImport(g) }, good)
 ok(r === null, 'importar um save válido funciona', r)
 r = await p.evaluate(() => saveImport('{"v":1,"min":5000}'))
 ok(typeof r === 'string', 'importar um save inválido é recusado sem mexer em nada', r)

 // --- eventos de domínio da população ---
 await boot(p, true)
 await p.evaluate(() => { CLK.min = 23 * 60 })
 await skip(p, 120, true)
 r = await p.evaluate(() => BUS.count.NPC_JOB_CHANGED)
 ok(r > 0, 'NPC_JOB_CHANGED emitido quando moradores mudam de emprego', r)

 // --- sprites: contatos e bicos, sem imagem quebrada ---
 await p.evaluate(() => { vTab = 'cont'; vidaPhone(true) })
 await p.waitForTimeout(1500)
 r = await p.evaluate(() => [...document.querySelectorAll('#vBody .spr img')].map(i => ({w: i.naturalWidth, src: i.getAttribute('src'), vis: i.offsetParent !== null})))
 ok(r.length > 0 && r.filter(i => i.vis).every(i => i.w > 0), 'retratos carregam nos contatos', r.slice(0, 2))
 await p.screenshot({path: path.join(__dirname, 'out', 'p0_contatos.png')})
 await p.evaluate(() => { vTab = 'bicos'; vidaTabs() })
 await p.waitForTimeout(1200)
 r = await p.evaluate(() => [...document.querySelectorAll('#vBody .spr img')].filter(i => i.offsetParent).map(i => i.naturalWidth))
 ok(r.length >= 3 && r.every(w => w > 0), 'ícones de itens nos bicos', r)
 await p.screenshot({path: path.join(__dirname, 'out', 'p0_bicos.png')})
 await p.evaluate(() => { vTab = 'banco'; vidaTabs() })
 await p.waitForTimeout(500)
 r = await p.evaluate(() => [...document.querySelectorAll('#vPhone .sub button')].map(b => b.textContent))
 ok(r.includes('Extrato'), 'Banco tem a sub-aba Extrato', r)
 await p.evaluate(() => { let b = [...document.querySelectorAll('#vPhone .sub button')].find(b => b.textContent === 'Extrato'); b && b.click() })
 await p.waitForTimeout(300)
 await p.screenshot({path: path.join(__dirname, 'out', 'p0_extrato.png')})
 await p.evaluate(() => { vTab = 'jogo'; vidaTabs() })
 await p.waitForTimeout(500)
 r = await p.evaluate(() => $('vBody').textContent)
 ok(/Formato do save/.test(r) && /conferido/.test(r), 'aba Jogo mostra save, backup e conferência')
 await p.screenshot({path: path.join(__dirname, 'out', 'p0_jogo.png')})
 // v23: as ilustrações do celular são SVG embutidos (não dependem da pasta assets/); se mesmo assim a
 // imagem falhar, o ícone de texto continua aparecendo no lugar
 r = await p.evaluate(() => new Promise(res => {
  let h = sprImg('wallet', 48), d = document.createElement('div'); d.innerHTML = h.replace(/src="[^"]*"/, 'src="nao-existe/x.png"'); document.body.appendChild(d)
  setTimeout(() => res({embutida: /src="data:image\/svg\+xml/.test(h), retrato: /data:image\/svg/.test(sprImg('cook_m', 48)), fail: d.firstChild.classList.contains('fail')}), 1500)
 }))
 ok(r.embutida && r.retrato && r.fail, 'ilustrações embutidas no HTML; se uma imagem falhar, aparece o ícone de texto no lugar', r)

 // --- trabalho, contas e relações viram eventos de domínio ---
 await p.evaluate(() => vidaPhone(false))
 r = await p.evaluate(() => new Promise(res => { let J = VIDA.job; CLK.min = J.sh[0] - 5; let [X, Z] = jobDoor(); x = X; t = Z; vidaClockIn(); vidaSkip(J.sh[1] - J.sh[0] + 5, 'Trabalhando', () => { vidaClockOut(); let w = BUS.log.find(e => e.type === 'WORK_COMPLETED'); res({w, sal: LG.e[0]}) }) }))
 ok(r.w && r.w.pay > 0 && r.sal.cat === 'salario', 'WORK_COMPLETED com o pagamento, e o salário no extrato', {w: r.w && r.w.pay, cat: r.sal.cat})
 r = await p.evaluate(() => { let r = +Object.keys(VIDA.rel)[0]; vidaAff(r, 5, true); return {rel: BUS.log.find(e => e.type === 'RELATION_CHANGED'), bill: BUS.count.BILL_PAID || 0, notes: LG.e.filter(e => e.cat === 'contas').map(e => e.note).slice(0, 3)} })
 ok(r.rel && r.rel.d === 5, 'RELATION_CHANGED ao mudar a afinidade', r.rel)
 await p.evaluate(() => { CLK.day = 13; CLK.min = 23 * 60 + 50 })
 await skip(p, 30, true)
 r = await p.evaluate(() => ({bill: BUS.count.BILL_PAID || 0, notes: LG.e.filter(e => e.cat === 'contas').map(e => e.note).slice(0, 3)}))
 ok(r.bill >= 1 && r.notes.length && r.notes.every(n => n), 'BILL_PAID no domingo, e cada conta com o nome no extrato', r)
 ok(errs.length === 0, 'sem erros de página', errs.slice(0, 3))
 await b.close()
 console.log(fails ? fails + ' FALHA(S)' : 'TUDO OK')
 process.exit(fails ? 1 : 0)
})()
