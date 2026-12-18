// Empresas da Ilha: todas as empresas, faturamento, crescimento, valorização, funcionários reais,
// consequências diárias (crise demite, crescimento contrata), notícias, busca/filtros, save e celular.
// Rodar: node tests/empresas.test.js [arquivo.html]
const {chromium, devices} = require('playwright')
const path = require('path')
const FILE = path.resolve(process.argv[2] || path.resolve(__dirname, '..', 'index.html'))
let fails = 0
const ok = (c, msg, extra) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + msg + (extra !== undefined ? ' · ' + JSON.stringify(extra) : '')); if (!c) fails++ }

async function boot(p, cont) {
 await p.goto('file://' + FILE, {timeout: 120000, waitUntil: 'domcontentloaded'})
 await p.waitForFunction(() => window.ready, null, {timeout: 150000})
 if (cont) await p.evaluate(() => $('contBtn').click())
 else await p.evaluate(() => { localStorage.clear(); $('vidaBtn').click() })
 await p.waitForTimeout(2500)
}
;(async () => {
 const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']})
 const p = await b.newPage({viewport: {width: 1100, height: 650}})
 await p.addInitScript(() => Object.defineProperty(window, 'AI_LOCAL', {value: null, writable: false}))   // nunca usa a chave real
 const errs = []
 p.on('pageerror', e => errs.push(e.message))
 await boot(p)
 await p.evaluate(() => { window._save = gameSave; gameSave = () => {} })

 // 1) aba com todas as empresas
 let r = await p.evaluate(async () => {
  vidaPhone(true); vTab = 'empresas'; vidaTabs()
  await new Promise(q => setTimeout(q, 300))
  let P = POP, tipos = new Set(); for (let e = 0; e < P.En; e++) tipos.add(ETK[P.empET[e]])
  let cards = document.querySelectorAll('#empL .empC').length, cnt = $('empL').querySelector('.empCnt').textContent
  let usedOk = true; for (let e = 0; e < P.En; e++) if (P.empUsed[e] < 0) usedOk = false
  let names = EMPM.name.join('|')
  return {En: P.En, cnt, cards, tipos: tipos.size, merc: tipos.has('mercadinho'), aero: tipos.has('aeroporto'), usedOk,
   marca: /Atacadão|Ilha Plaza/.test(names), card0: document.querySelector('#empL .empC').innerText.slice(0, 160)}
 })
 ok(r.cnt.replace(/\D/g, '') == r.En && r.cards >= 40, 'aba Empresas lista todas as empresas da Ilha', {En: r.En, cnt: r.cnt, cards: r.cards})
 ok(r.merc && r.aero && r.tipos >= 25, 'do mercadinho ao aeroporto (todos os tipos de empregador)', {tipos: r.tipos})
 ok(/Faturamento|Orçamento/.test(r.card0) && /Funcionários/.test(r.card0) && /Valorização/.test(r.card0) && /[▲▼■]/.test(r.card0), 'cartão mostra faturamento, crescimento (seta e %), funcionários e valorização', r.card0)
 ok(!r.marca, 'sem marcas reais nos nomes')

 // 2) funcionários vêm da população real
 r = await p.evaluate(() => {
  let P = POP, e = [...Array(P.En).keys()].find(e => ETK[P.empET[e]] === 'aeroporto'), n = 0
  for (let r of P.workers) if (P.rJob[r] === e) n++
  return {used: P.empUsed[e], contados: n, nome: EMPM.name[e]}
 })
 ok(r.used === r.contados && r.used > 50, 'funcionários do aeroporto = moradores que trabalham lá (POP)', r)

 // 3) busca, ordenação e filtros
 r = await p.evaluate(async () => {
  const txt = () => [...document.querySelectorAll('#empL .empC b')].filter(b => b.parentElement.className === 'empT').map(b => b.textContent)
  empSet('q', 'aeroporto'); let a = txt()
  empSet('q', ''); empSet('f', 'Transporte'); let t = [...document.querySelectorAll('#empL .empC small')].map(s => s.textContent)
  empSet('f', ''); empSet('s', 'cres'); let L = empRows(), cres = L.slice(0, 30).every((e, i, l) => i === 0 || empChg(l[i - 1], 7) >= empChg(e, 7) - 1e-9)
  empSet('s', 'func'); let F = empRows(), func = F.slice(0, 30).every((e, i, l) => i === 0 || POP.empUsed[l[i - 1]] >= POP.empUsed[e])
  let bai = EMPM.bairro[F[0]]; empSet('b', bai); let B = empRows(), soB = B.every(e => EMPM.bairro[e] === bai)
  empSet('b', ''); empSet('s', 'fat')
  return {a, t: t.slice(0, 4), tOk: t.length > 0 && t.every(s => /Transporte/.test(s)), cres, func, soB, nB: B.length, bai}
 })
 ok(r.a.some(n => /Aeroporto/.test(n)), 'busca por nome acha o aeroporto', r.a.slice(0, 3))
 ok(r.tOk, 'filtro por setor (Transporte)', r.t)
 ok(r.cres && r.func, 'ordenar por crescimento e por funcionários')
 ok(r.soB && r.nB > 0, 'filtro por bairro', {bairro: r.bai, n: r.nB})

 // 4) atualização diária com consequências coerentes
 r = await p.evaluate(() => {
  let d0 = EMP.day, e0 = [...Array(POP.En).keys()].find(e => ETK[POP.empET[e]] === 'aeroporto'), h0 = empRev(e0)
  let log0 = EMP.log.length
  for (let k = 0; k < 20; k++) advanceTime(1440, 'teste')
  let L = EMP.log.slice(0, EMP.log.length - log0), bad = []
  for (let l of L) if (l.k === 'demite' && !(l.pct < 0) || l.k === 'contrata' && !(l.pct > 0)) bad.push(l)
  let usedNeg = false; for (let e = 0; e < POP.En; e++) if (POP.empUsed[e] < 0 || POP.empUsed[e] > POP.empCap[e] + 2) usedNeg = true
  // demitidos de verdade: alguém demitido por empresa aparece sem emprego nas mudanças salvas
  let ch = [...POP.changes.values()].filter(c => c.j === -1).length
  return {d0, d1: EMP.day, mudou: empRev(e0) !== h0, demite: L.filter(l => l.k === 'demite').length, contrata: L.filter(l => l.k === 'contrata').length, bad: bad.length, usedNeg, ch,
   ex: L.slice(0, 3).map(l => EMPM.name[l.e] + ' ' + l.k + ' ' + l.n + ' (' + l.pct.toFixed(1) + '%)')}
 })
 ok(r.d1 === r.d0 + 20 && r.mudou, 'atualiza a cada dia (20 dias simulados)', {de: r.d0, ate: r.d1})
 ok(r.demite > 0 && r.contrata > 0, 'empresas em crise demitem e as que crescem contratam', {demite: r.demite, contrata: r.contrata, ex: r.ex})
 ok(r.bad === 0 && !r.usedNeg, 'coerência: só demite quem caiu, só contrata quem cresceu; quadro dentro das vagas', {bad: r.bad})

 // 5) notícias das empresas ligadas aos fatos do dia
 r = await p.evaluate(async () => {
  let ed = await empEdicao(), facts = EMP.fx[EMP.day] || [], ids = new Set(facts.map(f => f.id))
  vTab = 'empresas'; vidaTabs(); await new Promise(q => setTimeout(q, 200))
  return {n: ed.items.length, src: ed.src, citam: ed.items.every(it => it.f.length && it.f.every(id => ids.has(id))), painel: $('empN').innerText.slice(0, 200),
   noFeed: POP.news.some(q => q.emp === EMP.day), h: ed.items.map(i => i.h).slice(0, 4)}
 })
 ok(r.n >= 2 && r.citam, 'notícias das empresas citam só fatos reais do dia', {n: r.n, src: r.src, h: r.h})
 ok(/redação/.test(r.painel) && r.noFeed, 'painel de notícias na aba e destaque no feed de Notícias', r.painel.slice(0, 90))

 // 6) persistência no save
 let antes = await p.evaluate(() => { _save(false); let e = POP.empP.length - 1; return {day: EMP.day, lv: Array.from(EMP.lv.slice(0, 50)).map(v => v.toFixed(4)).join(','), add: EMP.add.reduce((a, b) => a + b, 0), cap: POP.empCap.reduce((a, b) => a + b, 0), news: Object.keys(EMP.ed).length, log: EMP.log.length} })
 await boot(p, true)
 let depois = await p.evaluate(() => { empInit(); return {day: EMP.day, lv: Array.from(EMP.lv.slice(0, 50)).map(v => v.toFixed(4)).join(','), add: EMP.add.reduce((a, b) => a + b, 0), cap: POP.empCap.reduce((a, b) => a + b, 0), news: Object.keys(EMP.ed).length, log: EMP.log.length} })
 ok(antes.day === depois.day && antes.lv === depois.lv && antes.add === depois.add && antes.cap === depois.cap && antes.log === depois.log && depois.news >= 1, 'save guarda faturamento, histórico, vagas novas e notícias', {antes: {...antes, lv: undefined}, depois: {...depois, lv: undefined}})
 await p.close()

 // 7) celular: cabe na tela e rola
 const ctx = await b.newContext({...devices['Pixel 7']})
 const m = await ctx.newPage()
 await m.addInitScript(() => Object.defineProperty(window, 'AI_LOCAL', {value: null, writable: false}))
 m.on('pageerror', e => errs.push(e.message))
 await boot(m)
 r = await m.evaluate(async () => {
  gameSave = () => {}
  vidaPhone(true); vTab = 'empresas'; vidaTabs(); await new Promise(q => setTimeout(q, 400))
  let B = $('vBody'), over = B.scrollWidth - B.clientWidth, cs = getComputedStyle(B).overflowY
  B.scrollTop = 400; let st = B.scrollTop
  let q = $('empQ').getBoundingClientRect()
  return {over, cs, st, inputW: Math.round(q.width), vw: innerWidth}
 })
 ok(r.over <= 2 && r.st > 0 && r.inputW > 150 && r.inputW <= r.vw, 'no celular: sem rolagem lateral, lista rola, busca cabe na tela', r)
 await ctx.close()

 ok(errs.length === 0, 'sem erros na página', errs.slice(0, 3))
 await b.close()
 console.log(fails ? '\n' + fails + ' FALHA(S)' : '\nTUDO OK')
 process.exit(fails ? 1 : 0)
})()
