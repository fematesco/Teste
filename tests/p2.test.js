// P2 · Ação e progressão: entregador com rota GPS, negócios (carrinho e empresa comprada),
// fluxo de caixa, competências — e as melhorias: pedestres no semáforo, compras do jogador no
// faturamento das lojas, contorno em mão única estreita.
// Rodar: node tests/p2.test.js [arquivo.html]
const {chromium, devices} = require('playwright')
const path = require('path')
const FILE = path.resolve(process.argv[2] || path.resolve(__dirname, '..', 'index.html'))
let fails = 0
const ok = (c, msg, extra) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + msg + (extra !== undefined ? ' · ' + JSON.stringify(extra).slice(0, 420) : '')); if (!c) fails++ }
async function boot(p, cont) {
 await p.goto('file://' + FILE, {timeout: 120000, waitUntil: 'domcontentloaded'})
 await p.waitForFunction(() => window.ready, null, {timeout: 150000})
 if (cont) await p.evaluate(() => $('contBtn').click())
 else await p.evaluate(() => { localStorage.clear(); $('vidaBtn').click() })
 await p.waitForTimeout(2500)
 await p.evaluate(() => { window._save = window._save || gameSave; gameSave = () => {}; DI.lines.length = 0; DI.line = null })
}
// responde a pergunta do jogo clicando na opção que contém o texto
const pick = (p, re) => p.evaluate(src => { let b = [...document.querySelectorAll('#vAskO button')].find(b => new RegExp(src).test(b.textContent) && !b.disabled); if (!b) return [...document.querySelectorAll('#vAskO button')].map(b => b.textContent); b.click(); return true }, re)
const waitFor = async (p, fn, arg, ms) => { try { await p.waitForFunction(fn, arg, {timeout: ms || 60000, polling: 250}); return true } catch (e) { return false } }

;(async () => {
 const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']})
 const p = await b.newPage({viewport: {width: 1100, height: 650}})
 await p.addInitScript(() => Object.defineProperty(window, 'AI_LOCAL', {value: null, writable: false}))
 const errs = []
 p.on('pageerror', e => errs.push(e.message))
 await boot(p)

 // ---------- 1) entregador: rota real com GPS ----------
 let r = await p.evaluate(() => {
  CLK.min = 10 * 60; VIDA.sono = 90
  let s = stops.find(q => q[0] === 'Estrada do Galeão'); vidaFoot(s[1], s[2])
  let d0 = skLevel('direcao'), ok = entStart(), R = ENT.route
  return {ok, d0, pick: R && R.pick.label, n: R && R.stops.length, km: R && R.km, homes: R && R.stops.every(q => q.h >= 0 && q.h < city.homes.length), alvo: VIDA.target && VIDA.target.label, hud: !!document.getElementById('entHud') && !$('entHud').hidden, hudTxt: document.getElementById('entHud') && $('entHud').textContent}
 })
 ok(r.ok && r.n >= 3 && r.n <= 5 && r.homes, 'entregas: rota com retirada num comércio real e 3 a 5 casas reais', {pick: r.pick, n: r.n, km: r.km})
 ok(/Retirada/.test(r.alvo) && r.hud && /Retirar/.test(r.hudTxt), 'GPS aponta a retirada e o painel mostra distância e prazo', r.hudTxt)
 // percorre: retirada + entregas (as 2 primeiras no prazo, a última atrasada)
 r = await p.evaluate(() => {
  let R = ENT.route, out = []
  const go = q => { vidaFoot(q.X, q.Z); entTick() }
  go(R.pick); out.push(R.i)
  for (let k = 0; k < R.stops.length; k++) {
   if (k === R.stops.length - 1) R.due = absNow() - 12      // a última chega atrasada
   go(R.stops[k])
  }
  let e = LG.e.find(q => q.src === 'entregas')
  return {fim: !ENT.route, n: ENT.n, ok: ENT.ontime, stops: ENT.stops, pay: e && e.c / 100, note: e && e.note, cat: e && e.cat, hist: ENT.hist[0], dir: skLevel('direcao'), alvo: VIDA.target, hud: $('entHud').hidden}
 })
 let pay = r.hist && r.hist.pay
 ok(r.fim && r.n === 1 && r.cat === 'bico' && r.pay > 0 && r.hud && !r.alvo, 'rota concluída: pagamento único no extrato (Bicos) e GPS limpo', {pay: r.pay, note: r.note})
 ok(r.ok === r.stops - 1 && r.dir > 0, 'pontualidade conta (última atrasada) e Direção sobe', {noPrazo: r.ok, entregas: r.stops, direcao: r.dir})
 // bônus de pontualidade é de no máximo 20% sobre a base
 r = await p.evaluate(() => {
  let R = {km: 3, stops: [1, 2, 3, 4], ok: 4, tips: 0, mode: 'bicicleta'}, a = entPay(R, 4)
  R.ok = 0; let b = entPay(R, 4)
  // comparação com o turno automático (R$ 140 por 4 h): ritmo de uma rota de 3 km de bicicleta, em minutos de jogo
  let min = 3000 * 1.35 / 6.2 * (CLK.scale / SCHED / 60), hora = (a.base + a.bonus) / (min / 60)
  return {base: a.base, bonus: a.bonus, semBonus: b.bonus, pct: a.bonus / a.base, hora: Math.round(hora), auto: 35}
 })
 ok(r.pct <= .2001 && r.pct > .19 && r.semBonus === 0 && r.hora <= r.auto * 1.35, 'bônus de pontualidade de até 20% sobre o turno automático (ritmo por hora parecido)', r)
 // limites
 r = await p.evaluate(() => { CLK.min = 2 * 60; let a = entCanStart(); CLK.min = 10 * 60; ENT.day = CLK.day; ENT.today = ENT_MAX_DIA; let b = entCanStart(); ENT.today = 1; return {a, b} })
 ok(/7h às 23h/.test(r.a) && /rotas hoje/.test(r.b), 'limites: horário e no máximo 4 rotas por dia', r)
 // cancelar paga metade do já entregue
 r = await p.evaluate(() => { entStart(); let R = ENT.route; vidaFoot(R.pick.X, R.pick.Z); entTick(); vidaFoot(R.stops[0].X, R.stops[0].Z); entTick(); let n0 = ENT.n, v = entFinish(true); return {v, n: ENT.n, n0, h: ENT.hist[0]} })
 ok(r.n === r.n0 && r.h.cancel && r.v >= 0, 'cancelar a rota: paga metade do que já foi entregue e não conta como rota feita', r.h)

 // ---------- 2) compras do jogador entram no faturamento da loja ----------
 r = await p.evaluate(() => {
  empInit()
  let P = POP, e = [...Array(P.En).keys()].find(e => EMPM.et[e] === 'padaria' && Math.hypot(P.PX[P.empP[e]] - x, P.PZ[P.empP[e]] - t) < 1400) ?? [...Array(P.En).keys()].find(e => EMPM.et[e] === 'padaria'), pp = P.empP[e]
  vidaFoot(P.PX[pp] + 3, P.PZ[pp] + 3)
  let before = EMP.cli[e] || 0, m0 = EMP.m[e]
  DI.money += 200; transact({amountCents: -4500, category: 'alimentacao', source: 'teste', note: 'Café na padaria'})
  let mid = EMP.cli[e] || 0
  advanceTime(1440, 'teste')
  let f = (EMP.fx[EMP.day] || []).find(q => q.k === 'cliente')
  vTab = 'empresas'; vidaPhone(true); vidaTabs(); EMPUI.q = EMPM.name[e]; empRender()
  let card = $('empL').innerText
  vidaPhone(false)
  return {nome: EMPM.name[e], gasto: mid - before, fato: f && f.txt, card: /Você já gastou aqui/.test(card)}
 })
 ok(r.gasto === 45 && r.card && /Você gastou/.test(r.fato || ''), 'compra do jogador entra no faturamento da loja onde ele está (e vira fato do dia)', r)

 // ---------- 3) carrinho de lanche ----------
 r = await p.evaluate(() => { DI.money = 5000; vTab = 'negocios'; vidaPhone(true); vidaTabs(); return {txt: $('vBody').innerText} })
 ok(/Seus negócios/.test(r.txt) && /Carrinho de lanche/.test(r.txt) && /à venda/.test(r.txt), 'aba Negócios: carrinho para começar e empresas pequenas à venda', r.txt.slice(0, 80))
 await p.evaluate(() => { vidaPhone(false); negCarrinho() })
 let clicked = await pick(p, '^À vista')
 r = await p.evaluate(() => ({n: NEG.list.length, carr: NEG.list[0] && NEG.list[0].k, din: DI.money, tx: LG.e[0] && LG.e[0].cat}))
 ok(clicked === true && r.carr === 'carr' && r.din === 2500 && r.tx === 'negocio', 'comprou o carrinho à vista (R$ 2.500), lançado como Negócios', r)
 r = await p.evaluate(() => {
  let b = NEG.list[0], P = POP
  vidaPhone(false)
  let semEst = (() => { let m = ''; let tt = toast; toast = s => { m = s }; CLK.min = 11 * 60; let id = P.poiIdx.monero, p0 = id; vidaFoot(P.PX[p0] + 5, P.PZ[p0] + 5); negTrabalhar(b.id); toast = tt; return m })()
  negEstoque(b.id, 250)
  return {semEst, est: b.est}
 })
 ok(/Sem estoque/.test(r.semEst) && r.est === 250, 'sem estoque o carrinho não sai; comprou R$ 250 de estoque', r)
 await p.evaluate(() => { vidaPhone(false); negTrabalhar(NEG.list[0].id) })
 await waitFor(p, () => NEG.list[0].vend > 0, null, 90000)
 r = await p.evaluate(() => { let b = NEG.list[0], e = LG.e.find(q => q.src === 'carrinho'); return {vend: b.vend, est: b.est, tx: e && e.c / 100, cul: skLevel('culinaria')} })
 ok(r.vend > 0 && r.tx === r.vend && r.est < 250 && r.cul > 0, 'vendeu no carrinho numa praça: venda no extrato, estoque gasto, Culinária sobe', r)

 // ---------- 4) comprar uma empresa de verdade ----------
 r = await p.evaluate(() => {
  let P = POP, l = []; for (let e = 0; e < P.En; e++) if (negEligible(e) && P.empUsed[e] >= 4 && EMPM.et[e] === 'lanchonete') l.push(e)
  if (!l.length) for (let e = 0; e < P.En; e++) if (negEligible(e) && P.empUsed[e] >= 4) l.push(e)
  let e = l[0]; window._e = e
  DI.money = 900000; vidaPhone(false); negComprar(e)
  return {e, nome: EMPM.name[e], preco: negPreco(e), func: P.empUsed[e], rev: Math.round(empRev(e))}
 })
 clicked = await pick(p, '^À vista')
 r = Object.assign(r, await p.evaluate(() => ({own: negOwns(_e), din: DI.money, n: NEG.list.length, func2: POP.empUsed[_e]})))
 ok(clicked === true && r.own && r.din === 900000 - r.preco && r.func2 === r.func, 'comprou uma empresa da Ilha: a equipe de moradores continua', r)
 r = await p.evaluate(() => {
  let b = negOf(_e), u0 = POP.empUsed[_e]
  negContratar(b.id); let u1 = POP.empUsed[_e], who = [...POP.workers].filter(r => POP.rJob[r] === _e).length
  negDemitir(b.id); let u2 = POP.empUsed[_e], resc = LG.e.find(q => q.src === 'rescisao')
  return {u0, u1, who, u2, resc: resc && resc.c / 100}
 })
 ok(r.u1 === r.u0 + 1 && r.who === r.u1 && r.u2 === r.u0 && r.resc < 0, 'contratar um morador desempregado e demitir (com rescisão)', r)
 // uma semana: vendas limitadas pelo estoque, lucro na segunda
 r = await p.evaluate(() => {
  let b = negOf(_e); negEstoque(b.id, 15000); negSetPreco(b.id, 0)
  let mod0 = negMod(_e); negSetPreco(b.id, 1); let caro = negMod(_e); negSetPreco(b.id, -1); let barato = negMod(_e); negSetPreco(b.id, 0)
  let d = CLK.day, toMon = 7 - d % 7, est0 = b.est
  for (let k = 0; k < toMon; k++) advanceTime(1440, 'teste')
  let tx = LG.e.find(q => q.src === 'lucro'), h = b.hist[0]
  return {mod0, caro, barato, est0, est: Math.round(b.est), hist: h, tx: tx && tx.c / 100, dia: CLK.day % 7}
 })
 ok(r.dia === 0 && r.hist && r.tx === r.hist.luc && r.hist.ven > 0 && r.hist.sal > 0 && r.est < r.est0, 'semana do negócio: vendas, mercadoria, salários e aluguel; lucro/prejuízo cai na conta na segunda', r)
 ok(r.hist.luc / r.hist.ven > -.3 && r.hist.luc / r.hist.ven < .25, 'margem realista (encargos, aluguel, contas e impostos)', {margem: Math.round(r.hist.luc / r.hist.ven * 100) + '%'})
 ok(r.caro < r.mod0 && r.barato > r.mod0, 'preço mexe na tendência (barato atrai, caro afasta)', {caro: r.caro, normal: r.mod0, barato: r.barato})
 r = await p.evaluate(() => {
  let b = negOf(_e); b.est = 0
  advanceTime(1440, 'teste')
  return {falta: b.falta, ven: Math.round(b.sem.ven), mod: negMod(_e), cons: EMP.log.filter(l => l.e === _e).length}
 })
 ok(r.falta && r.ven === 0 && r.mod < 0, 'sem estoque não vende e a empresa perde clientes', r)
 ok(r.cons === 0, 'a simulação das Empresas não demite nem contrata no negócio do jogador')

 // ---------- 5) fluxo de caixa no Banco ----------
 r = await p.evaluate(() => { vTab = 'banco'; vidaPhone(true); vidaTabs(); let t = $('vBody').querySelector('.fluxo'); let txt = t ? t.innerText : ''; vidaPhone(false); return {tab: !!t, neg: /Negócios/.test(txt), bico: /Bicos/.test(txt), saldo: /Saldo/.test(txt), proj: /Sobra prevista/.test($('vBody').innerText)} })
 ok(r.tab && r.neg && r.bico && r.saldo && r.proj, 'Banco: fluxo de caixa de 4 semanas por categoria e projeção da semana', r)

 // ---------- 6) save ----------
 let antes = await p.evaluate(() => { _save(false); return {e: _e, neg: NEG.list.map(b => b.id + ':' + b.k + ':' + Math.round(b.est)).join(','), ent: ENT.n + '/' + ENT.stops, own: negOwns(_e), cap: POP.empCap[_e], cli: JSON.stringify(EMP.cli)} })
 await boot(p, true)
 let depois = await p.evaluate(e => { empInit(); return {neg: NEG.list.map(b => b.id + ':' + b.k + ':' + Math.round(b.est)).join(','), ent: ENT.n + '/' + ENT.stops, own: negOwns(e), cap: POP.empCap[e], cli: JSON.stringify(EMP.cli)} }, antes.e)
 delete antes.e
 ok(antes.neg === depois.neg && antes.ent === depois.ent && depois.own && antes.cap === depois.cap && antes.cli === depois.cli, 'save guarda negócios, carreira de entregas, vagas abertas e gastos do jogador', {antes, depois})

 // ---------- 7) pedestres esperam o sinal ----------
 r = await p.evaluate(() => {
  let S = [...sigInit().values()].find(S => S.ins.some(e => e.r.quality >= 2 && e.r.len > 25)), e = S.ins.find(e => e.r.quality >= 2 && e.r.len > 25)
  vidaFoot(S.X + 6, S.Z + 6); SIG.t = -99; sigNear()
  let u = e.r.len - 6, a = pointOn(e, u, -(e.r.w + 1.5)), c = pointOn(e, u, e.r.w + 1.5)
  let o = {X: a[0], Z: a[1]}, path = {X: c[0], Z: c[1], cross: true}
  let res = {}
  for (let k = 0; k < 80 && !('r' in res && 'g' in res); k++) {
   let st = sigState(S, e), ok = sigPedOk(o, path)
   if (!res[st]) res[st] = ok
   elapsed += 1
  }
  return res
 })
 ok(r.g === false && r.r === true, 'pedestre só atravessa a rua quando o sinal dela está vermelho para os carros', r)

 // ---------- 8) mão única estreita: contorna pelo lado com espaço ----------
 r = await p.evaluate(() => {
  let E = [...junctionGraph.values()].flat().filter(e => e.r.one && e.r.w <= 3.6 && e.r.len > 60), e = E[3]
  let L0 = lane({curb: 0}, e), out = []
  for (let qL of [L0, 0, -1.6]) {
   let [X, Z] = pointOn(e, 30, qL), [ox, oz] = pointOn(e, 16, L0)
   let o = {e, x: ox, z: oz, a: Math.atan2(e.s, e.c), kind: 1}, q = {x: X, z: Z}
   let off = trOneWayOff(o, q), L = L0 + off
   out.push({qL: Math.round(qL * 10) / 10, L: Math.round(L * 10) / 10, gap: Math.round(Math.abs(L - qL) * 10) / 10, dentro: Math.abs(L) <= e.r.w + .95})
  }
  return out
 })
 ok(r.every(q => q.gap >= 2.4 && q.dentro), 'mão única estreita: escolhe um lado com 2,5 m de folga do obstáculo, dentro da rua/calçada', r)

 ok(errs.length === 0, 'sem erros na página', errs.slice(0, 3))
 await b.close()
 console.log(fails ? '\n' + fails + ' FALHA(S)' : '\nTUDO OK')
 process.exit(fails ? 1 : 0)
})()
