// P3 · Profundidade: clima e noite, calendário de eventos da Ilha com notícias, economia por bairro,
// família e idade (fases, calendário biológico, aposentadoria, sucessão), casa viva (receitas,
// durabilidade, visitas), animais, trabalhos manuais de mecânico e balcão, pesca.
// Rodar: node tests/p3.test.js [arquivo.html]
const {chromium} = require('playwright')
const path = require('path')
const fs = require('fs')
const FILE = path.resolve(process.argv[2] || path.resolve(__dirname, '..', 'index.html'))
const OUT = path.resolve(__dirname, 'out'); fs.mkdirSync(OUT, {recursive: true})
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
const pick = (p, re) => p.evaluate(src => { let b = [...document.querySelectorAll('#vAskO button')].find(b => new RegExp(src).test(b.textContent) && !b.disabled); if (!b) return [...document.querySelectorAll('#vAskO button')].map(b => b.textContent); b.click(); return true }, re)
const man = (p, re) => p.evaluate(src => { let b = [...document.querySelectorAll('#manP button')].find(b => new RegExp(src).test(b.textContent) && !b.disabled); if (!b) return [...document.querySelectorAll('#manP button')].map(b => b.textContent); b.click(); return true }, re)
const waitFor = async (p, fn, arg, ms) => { try { await p.waitForFunction(fn, arg, {timeout: ms || 60000, polling: 250}); return true } catch (e) { return false } }
const btnVis = (p, re) => waitFor(p, src => !document.getElementById('manP').hidden && [...document.querySelectorAll('#manP button')].some(b => new RegExp(src).test(b.textContent)), re, 30000)
const avancaDias = (p, dias) => p.evaluate(n => { let left = n * 1440; while (left > 0) { let m = Math.min(left, 20 * 1440); advanceTime(m, 'teste'); left -= m } }, dias)

;(async () => {
 const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']})
 const p = await b.newPage({viewport: {width: 1100, height: 650}})
 await p.addInitScript(() => Object.defineProperty(window, 'AI_LOCAL', {value: null, writable: false}))
 const errs = []
 p.on('pageerror', e => { errs.push(e.message); if (process.env.STK) console.log(e.stack) })
 await boot(p)

 // ---------- 1) clima e noite ----------
 const quadro = (st, min) => p.evaluate(([st, min]) => {
  CLIMA_FORCE = st; CLK.min = min
  for (let i = 0; i < 60; i++) climaFrame(.5)
  let hemi = scene.children.find(o => o.isHemisphereLight)
  return {sun: +sun.intensity.toFixed(2), hemi: +(hemi ? hemi.intensity : 0).toFixed(2), fog: +scene.fog.density.toFixed(4), grip: +climaGrip().toFixed(2), wet: +CLIMA.wet.toFixed(2), chuva: clRain ? clRain.visible : null, ic: $('clIco') && $('clIco').textContent}
 }, [st, min])
 // o perfil Econômico (escolhido sozinho em GPU por software) usa chuva simples, sem partículas
 await p.evaluate(() => { if (typeof gfxEscolhe === 'function') gfxEscolhe('equilibrado') })
 let dia = await quadro('sol', 13 * 60), chuva = await quadro('chuva', 13 * 60), noite = await quadro('sol', 23 * 60)
 ok(chuva.sun < dia.sun * .55 && chuva.fog > dia.fog * 1.5 && chuva.chuva === true && dia.chuva === false, 'chuva forte: menos sol, mais neblina, partículas de chuva visíveis', {dia, chuva})
 ok(chuva.wet > .5 && chuva.grip < dia.grip && chuva.grip >= .85, 'asfalto molhado: aderência cai de forma moderada (≥ 85%)', {seco: dia.grip, molhado: chuva.grip})
 ok(noite.sun < dia.sun * .2 && noite.hemi < dia.hemi * .5 && /🌙/.test(noite.ic || ''), 'noite bem diferente do dia (luz e ícone 🌙)', {dia: [dia.sun, dia.hemi], noite: [noite.sun, noite.hemi, noite.ic]})
 await p.evaluate(() => { CLIMA_FORCE = 'chuva'; CLK.min = 22 * 60; CLIMA.wet = 1 })
 await p.waitForTimeout(800); await p.screenshot({path: path.join(OUT, 'p3-chuva-noite.png')})
 r = null
 var r = await p.evaluate(() => {
  let [X, Z] = homeDoor(); let s = stops.find(q => Math.hypot(q[1] - X, q[2] - Z) > 900); vidaFoot(s[1], s[2]); VIDA.target = {X, Z, label: 'Casa'}
  CLIMA_FORCE = 'chuva'; GPS.t = 0; return 1
 })
 await waitFor(p, () => GPS.poly && GPS.dist > 0, null, 20000)
 r = await p.evaluate(() => {
  CLIMA_FORCE = 'sol'; let seco = gpsEtaMin(); CLIMA_FORCE = 'chuva'; let molh = gpsEtaMin()
  return {seco: Math.round(seco), molh: Math.round(molh), k: +(molh / seco).toFixed(3), dist: Math.round(GPS.dist), banner: !$('vGps').hidden}
 })
 ok(r.seco > 0 && r.k > 1 && r.k <= 1.12 && isFinite(r.molh), 'chuva e noite não impedem o GPS: ETA só aumenta um pouco', r)
 await p.evaluate(() => { CLIMA_FORCE = null; VIDA.target = null })

 // ---------- 2) calendário de eventos: aparece, muda o movimento na janela e depois tudo volta ----------
 r = await p.evaluate(() => {
  CLK.min = 0; let alvo = 5 - (CLK.day % 7); if (alvo <= 0) alvo += 7      // próximo sábado
  let left = alvo * 1440 + 30; while (left > 0) { let m = Math.min(left, 20 * 1440); advanceTime(m, 'teste'); left -= m }
  let F = calDay(CLK.day).find(I => I.def === 'feira')
  vTab = 'news'; vidaPhone(true); vidaTabs(); let cal = /Calendário da Ilha/.test($('vBody').textContent) && $('vBody').textContent.includes('Feira'); vidaPhone(false)
  return {dow: CLK.day % 7, F: F && {id: F.id, p: F.p, bairro: F.bairro, a0: F.a0}, base: F ? calMovimento(F.p, 9 * 60) : -1, base15: F ? calMovimento(F.p, 15 * 60) : -1, cal}
 })
 ok(r.F && r.cal, 'evento (feira de sábado) aparece no Calendário da Ilha com lugar e bairro', r.F)
 let base = r.base, base15 = r.base15
 r = await p.evaluate(() => { advanceTime(9 * 60 - CLK.min, 'teste'); calTick(); let F = calDay(CLK.day).find(I => I.def === 'feira'); return {st: calSt(F), rec: CAL_RT.on[F.id] ? CAL_RT.on[F.id].rs.length : 0, mov: calMovimento(F.p)} })
 ok(r.mov > base + 10 && r.rec > 10, 'durante a janela do evento chegam moradores (movimento sobe)', {antes: base, durante: r.mov, recrutados: r.rec})
 r = await p.evaluate(() => { advanceTime(15 * 60 - CLK.min, 'teste'); calTick(); let F = calDay(CLK.day).find(I => I.def === 'feira'); return {on: !!CAL_RT.on[F.id], mov: calMovimento(F.p), st: calSt(F)} })
 ok(!r.on && Math.abs(r.mov - base15) <= 3, 'depois do fim a rotina normal volta', {normal15h: base15, depois: r.mov, st: r.st})
 r = await p.evaluate(() => { advanceTime(1440 - CLK.min + 8 * 60, 'teste'); vTab = 'news'; vidaPhone(true); vidaTabs(); let h = $('vBody').innerHTML; vidaPhone(false); return {gps: /Ir com GPS/.test(h), bairro: POP.news.some(q => q.b), data: /Dia \d+/.test(h)} })
 ok(r.gps && r.bairro && r.data, 'notícias com data, bairro e botão de GPS', r)

 // ---------- 3) economia por bairro ----------
 r = await p.evaluate(() => {
  let nomes = baiNomes(), maxd = 0, fora = 0
  for (let d = 0; d < 40; d++) {
   let antes = Object.fromEntries(nomes.map(b => [b, baiIdx(b)]))
   advanceTime(1440, 'teste')
   for (let b of nomes) { maxd = Math.max(maxd, Math.abs(baiIdx(b) / antes[b] - 1)); if (Math.abs(baiIdx(b) / BAI.m0[b] - 1) > BAI_CFG.lim + 1e-6) fora++ }
  }
  return {maxd: +(maxd * 100).toFixed(2), fora, ex: nomes.slice(0, 3).map(b => b + ' ' + baiIdx(b).toFixed(3))}
 })
 ok(r.fora === 0 && r.maxd < 1, 'índice dos bairros anda devagar e respeita o limite mensal (±3%)', r)
 r = await p.evaluate(() => {
  let H = VIDA.home, b = homeInfo(H.i).bairro, old = baiIdx(b)
  H.own = false; H.rent = 1200
  BAI.v[b] = old * 1.025; let preco = homeInfo(H.i).rent
  baiVirouMes(0, 1, {[b]: old})
  return {b, rent: H.rent, esperado: Math.round(1200 * 1.025 / 5) * 5, preco}
 })
 ok(r.rent === r.esperado, 'virada do mês: aluguel do jogador reajustado pelo índice do bairro', r)

 // ---------- 4) família: fases e calendário biológico ----------
 r = await p.evaluate(() => { VIDA.kids.push({name: 'Lia', fem: true, born: CLK.day - 2}); let k = VIDA.kids[VIDA.kids.length - 1]; return {fase: kidFase(k)[1], dias: famDiasAte(k, 3), dpa: FAM.dpa} })
 ok(r.fase === 'bebê' && r.dpa === 28, 'filho recém-nascido é bebê; calendário padrão 28 dias = 1 ano', r)
 await avancaDias(p, r.dias)
 r = await p.evaluate(() => { let k = VIDA.kids.find(q => q.name === 'Lia'); return {fase: kidFase(k)[1], idade: kidAge(k), news: POP.news.some(q => /Lia.*criança/.test(q.txt)), hoje: (() => { vTab = 'familia'; vidaPhone(true); vidaTabs(); let t = $('vBody').textContent; vidaPhone(false); return /Lia/.test(t) && /criança/.test(t) })()} })
 ok(r.fase === 'criança' && r.idade === 3 && r.news && r.hoje, 'passado o tempo configurado a criança muda de fase (notícia e aba Família coerentes)', r)
 r = await p.evaluate(() => { let k = VIDA.kids.find(q => q.name === 'Lia'), a = kidAgeX(k), me = idadeExata(); famSetDpa(56); let b = kidAgeX(k), me2 = idadeExata(); famSetDpa(28); return {a: a.toFixed(2), b: b.toFixed(2), me: me.toFixed(2), me2: me2.toFixed(2)} })
 ok(Math.abs(r.a - r.b) < .05 && Math.abs(r.me - r.me2) < .05, 'mudar o calendário biológico preserva a idade de todos', r)
 r = await p.evaluate(() => { FAM.migr = 0; let k = {name: 'Teo', fem: false, born: CLK.day - 60}; VIDA.kids.push(k); famEnsure(); let x = kidAge(k); VIDA.kids.pop(); return {idade: x, migr: FAM.migr} })
 ok(r.idade === 5 && r.migr === 1, 'save antigo (12 dias = 1 ano): idade dos filhos preservada na migração', r)
 // tarefa em família planejada e remarcada sem punição desproporcional
 r = await p.evaluate(() => {
  VIDA.spouse = 1; let R = vidaRel(1); R.st = 4; R.a = 60; VIDA.fam = 70
  let n0 = AG.list.length; famPlanejar('filme'); let a = AG.list[AG.list.length - 1]
  return {novo: AG.list.length === n0 + 1 && a.kind === 'familia', label: a && a.label, at: a && whenTxt(a.at), fam: VIDA.fam}
 })
 ok(r.novo, 'tarefa em família vai para a Agenda num horário livre de todos', r)
 // sucessão
 r = await p.evaluate(() => {
  let k = VIDA.kids.find(q => q.name === 'Lia'); k.born = CLK.day - 20 * FAM.dpa
  let din = DI.money, nome = VIDA.name, sk = SK.v.mecanica || 0
  gameSave = _save; localStorage.removeItem(SAVE_BAK); famSucessao(k); gameSave = () => {}
  return {nome: VIDA.name, idade: idadeJog(), din: DI.money === din, hist: FAM.hist.length && FAM.hist[FAM.hist.length - 1].nome === nome, gen: FAM.gen, kids: VIDA.kids.length, bk: (saveBackupInfo() || {}).why}
 })
 ok(r.nome === 'Lia' && r.idade === 20 && r.din && r.hist && r.gen === 2, 'sucessão: passa a jogar como a filha adulta, com patrimônio e histórico preservados', r)
 ok(r.bk === 'antes da sucessão', 'sucessão salva um backup antes', r.bk)

 // ---------- 5) casa viva: receita gasta ingredientes uma vez e recupera ----------
 r = await p.evaluate(() => {
  for (let k in CASA2.ing) CASA2.ing[k] = 0
  ingAdd({arroz: 1, feijao: 1, ovos: 1, legumes: 1})
  let R = RECEITAS.find(q => q.id === 'pf'); VIDA.fome = 15; VIDA.pantry.s = 0; VIDA.pantry.r = 0
  cozinhar(R); let depois = JSON.stringify(CASA2.ing)
  cozinhar(R)      // sem ingredientes: não cozinha de novo
  return {depois, pend: Object.keys(CASA2.rec).length}
 })
 await waitFor(p, () => !Object.keys(CASA2.rec).length)
 let rc = await p.evaluate(() => ({fome: Math.round(VIDA.fome), desp: pantryN(), ing: JSON.stringify(CASA2.ing), pend: Object.keys(CASA2.rec).length}))
 ok(r.pend === 1 && rc.pend === 0 && rc.fome >= 50 && /"arroz":0/.test(rc.ing), 'receita caseira consome os ingredientes e recupera a fome', {r, rc})
 ok(rc.desp === 1, 'PF rende 2 porções: 1 comida agora e 1 sobra na despensa (sem duplicar)', rc)
 // durabilidade e conserto
 r = await p.evaluate(() => {
  let I = Object.values(ITEM).find(q => q.act === 'tv'); let it = {id: I.id, x: 1.5, z: 1.5, r: 0}; VIDA.items.push(it)
  DI.money = Math.max(DI.money, 0) + 3000; CASA2.gasto = 1; CASA2.dur[durKey(it)] = 2; durUsar(it); let q = durOf(it)
  let d0 = DI.money; window.__it = it; durConserto(it)
  return {id: it.id, q, d0}
 })
 {
  let c = await pick(p, 'técnico'); await waitFor(p, () => durOf(window.__it) === 100, null, 20000)
  let d = await p.evaluate(() => ({q: durOf(window.__it), gasto: DI.money}))
  ok(r.q === 0 && c === true && d.q === 100 && d.gasto < r.d0, 'móvel desgasta, quebra e o técnico conserta (pago, com aviso claro)', {r, d})
 }

 // ---------- 6) animais ----------
 r = await p.evaluate(() => {
  let o = petOpcoes(CLK.day); petAdotar(o.find(q => q.esp === 'cao') || Object.assign({}, o[0], {esp: 'cao', porte: 'medio', raca: 'vira-lata'}), 0); let pt = PET.list[PET.list.length - 1]
  let rac = PET.racao; advanceTime(1440, 'teste')
  return {nome: pt.nome, esp: pt.esp, comeu: PET.racao < rac, fome: Math.round(pt.fome), news: POP.news.some(q => /ganhou um lar/.test(q.txt))}
 })
 ok(r.nome && r.comeu && r.fome > 50 && r.news, 'adoção responsável: animal em casa, ração do dia, notícia da feira de adoção', r)
 r = await p.evaluate(() => {
  let pt = PET.list.find(q => q.esp === 'cao'); if (!pt) return null
  vidaFoot(...homeDoor()); petPasseioIniciar(pt)
  let W = PET.walk; if (!W) return {sem: 1}
  for (let i = 0; i < 60; i++) { x += 8; petFrame(.1) }
  let d = Math.round(PET.walk.d), vis = petMeshW && petMeshW.visible
  petPasseioFim(true)
  return {d, vis, af: pt.afeto, walk: !!PET.walk}
 })
 ok(r && r.d >= 400 && r.vis && !r.walk, 'passeio com o cachorro: ele segue o jogador e o passeio conta a distância', r)
 r = await p.evaluate(() => { PET.ajuda = -1; let n0 = PET.racao; for (let pt of PET.list) pt.fome = 100; PET.racao = 0; advanceTime(1440 * 2, 'teste'); let pt = PET.list[0]; return {fome: Math.round(pt.fome), vivo: PET.list.length > 0} })
 ok(r.vivo, 'sem ração o animal não some nem sofre explicitamente (só avisos)', r)

 // ---------- 7) trabalhos manuais ----------
 await p.evaluate(() => { CLK.min = 10 * 60; VIDA.sono = 90; window.__d0 = DI.money; manStart('bal', 'bico') })
 r = await p.evaluate(() => { let R = MAN.cur; for (let i = 0; i < 3; i++) { let P = R.peds[R.i]; for (let k in P.it) { if (R.stock[k] < P.it[k]) { P.avisou[k] = 1; continue } R.stock[k] -= P.it[k]; R.tray[k] = P.it[k] } balEntregar() } return R.ok })
 await man(p, 'Continuar'); await btnVis(p, 'Parar o bico')
 // pedido errado de propósito na segunda rodada
 let r2 = await p.evaluate(() => { let R = MAN.cur; for (let i = 0; i < 3; i++) balEntregar(); return R.ok })
 await man(p, 'Continuar'); await btnVis(p, 'Parar o bico')
 await man(p, 'Parar o bico'); await waitFor(p, () => !MAN)
 let bal = await p.evaluate(() => ({ganho: Math.round(DI.money - window.__d0), tot: OFI.tot.bal}))
 ok(r === 3 && r2 === 0 && bal.ganho === 39 && bal.tot === 6, 'balcão: separar pedidos do estoque, avisar falta; só pedido certo é pago', {certos: r, errados: r2, bal})
 r = await p.evaluate(() => {
  manStart('mec', 'bico'); let C = MAN.cur, t0 = C.min
  mecTela(); [...document.querySelectorAll('#manP button')].find(b => /Scanner|scanner/.test(b.textContent)).click()
  let pista = C.testes.length && C.f.t[C.testes[0]]
  mecDiag(); let ops = [...document.querySelectorAll('#manP button')].map(b => b.textContent)
  let certa = ops.indexOf(C.f.fix) >= 0
  mecFim(true, C.f)
  return {defeito: C.f.n, pista, certa, n: ops.length - 1, tempo: C.min > t0 || skLevel('mecanica') >= 25}
 })
 await man(p, 'Continuar'); await btnVis(p, 'Parar o bico'); await man(p, 'Parar o bico'); await waitFor(p, () => !MAN)
 ok(r.pista && r.certa && r.n >= 3 && r.tempo, 'mecânico: sintomas, testes que dão pistas e custam tempo, escolha do reparo', r)
 // turno manual: bônus limitado
 r = await p.evaluate(() => {
  let e = POP.empCap ? 0 : 0
  VIDA.job = {e: VIDA.job ? VIDA.job.e : 0, p: 0, title: 'Mecânico', sal: 2200, sh: [8 * 60, 17 * 60], streak: 0, ti: 0}; VIDA.today = {in: 8 * 60, out: null, late: 0}
  CLK.min = 9 * 60; window.__t0 = DI.money; window.__sd = null; subscribe('MANUAL_SHIFT_DONE', e => { window.__sd = e }); let k = manKind(VIDA.job)
  manStart(k, 'turno'); mecFim(true, MAN.cur.f); manEncerrar(true)
  return {k, dia: Math.round(2200 / 22)}
 })
 await waitFor(p, () => window.__sd, null, 30000)
 await p.waitForTimeout(500)
 Object.assign(r, await p.evaluate(() => ({ganho: Math.round(DI.money - window.__t0), bonus: window.__sd && window.__sd.bonus})))
 ok(r.k === 'mec' && r.bonus > 0 && r.bonus <= r.dia * .2 && r.ganho >= r.dia * .85 && r.ganho <= r.dia * 1.2 + 1, 'turno manual de mecânico paga o dia + bônus de no máximo 20%', r)

 // ---------- 8) pesca ----------
 await p.evaluate(() => { let F = funList().find(f => f.id === 'pier'); vidaFoot(F.X, F.Z); CLK.min = 8 * 60; PESCA_FORCE = 1; pescaIniciar({}) })
 await pick(p, 'Píer')
 let pegou = 0
 for (let i = 0; i < 5; i++) {
  await waitFor(p, () => PS && (PS.st === 'morde' || PS.st === 'nada'), null, 5000)
  if (await p.evaluate(() => PS && PS.st === 'morde')) { await man(p, 'Puxar'); pegou++ }
  await p.waitForTimeout(100); await man(p, 'Lançar de novo|Terminar')
 }
 await waitFor(p, () => !PS)
 await waitFor(p, () => [...document.querySelectorAll('#vAskO button')].some(b => /Levar para casa/.test(b.textContent)), null, 20000)
 let pe0 = await p.evaluate(() => CASA2.ing.peixe || 0)
 await pick(p, 'Levar para casa')
 r = await p.evaluate(() => ({tot: PESCA.tot, rec: PESCA.rec, peixe: CASA2.ing.peixe || 0}))
 ok(pegou >= 3 && r.tot >= 3 && r.peixe > pe0, 'pesca: boia, puxar na hora certa, peixe vira ingrediente de receita', {pegou, r})

 // ---------- 9) save ----------
 let antes = await p.evaluate(() => { _save(false); return JSON.stringify({nome: VIDA.name, gen: FAM.gen, dpa: FAM.dpa, pets: PET.list.map(q => q.nome), ing: CASA2.ing, ofi: OFI.tot, pesca: PESCA.tot, bai: Object.keys(BAI.v).length, cal: Object.keys(CAL.done).length, hist: CLIMA.hist.length}) })
 await boot(p, true)
 let depois = await p.evaluate(() => JSON.stringify({nome: VIDA.name, gen: FAM.gen, dpa: FAM.dpa, pets: PET.list.map(q => q.nome), ing: CASA2.ing, ofi: OFI.tot, pesca: PESCA.tot, bai: Object.keys(BAI.v).length, cal: Object.keys(CAL.done).length, hist: CLIMA.hist.length}))
 ok(antes === depois, 'save guarda família, animais, despensa, trabalhos, pesca, bairros, calendário e clima', {antes, depois})

 ok(errs.length === 0, 'sem erros na página', errs.slice(0, 3))
 await b.close()
 console.log(fails ? '\n' + fails + ' FALHA(S)' : '\nTUDO OK')
 process.exit(fails ? 1 : 0)
})()
