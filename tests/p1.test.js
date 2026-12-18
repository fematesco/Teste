// P1 · Ilha viva: memórias, confiança, agenda, acontecimentos e a fatia vertical de 7 dias
// Rodar: node tests/p1.test.js   (Chromium do Playwright)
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
async function fresh(p) {
 const keep = await p.evaluate(() => ({w: window._w}))
 await p.evaluate(() => { gameSave = () => {}; localStorage.clear() })
 await boot(p)
 await p.evaluate(k => { window._w = k.w }, keep)
}
async function reload(p) {
 const keep = await p.evaluate(() => ({w: window._w, ag: window._ag}))
 await p.evaluate(() => { gameSave(false); gameSave = () => {} })
 await boot(p, true)
 await p.evaluate(k => { window._w = k.w; window._ag = k.ag }, keep)
}
const skip = (p, m, sl) => p.evaluate(([m, sl]) => new Promise(res => vidaSkip(m, 'teste', res, sl)), [m, sl])
// avança o relógio único até um minuto absoluto (o motor de eventos roda a cada passo)
const goTo = (p, abs) => p.evaluate(a => { let n = 0; while (absNow() < a && n++ < 2000) advanceTime(Math.min(30, a - absNow()), 'teste'); return absNow() }, abs)
// livre de trabalho para os testes de agenda (faltas não interferem)
const semEmprego = p => p.evaluate(() => { if (VIDA.job) vidaQuit() })

;(async () => {
 const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']})
 const p = await b.newPage({viewport: {width: 1100, height: 650}})
 await p.addInitScript(() => Object.defineProperty(window, 'AI_LOCAL', {value: null, writable: false}))   // testes nunca usam a chave real
 const errs = []
 p.on('pageerror', e => errs.push(e.message))
 await p.goto(URL, {timeout: 120000, waitUntil: 'domcontentloaded'})
 await fresh(p)

 // ---------- moradores: traços, agenda e vínculo ----------
 let r = await p.evaluate(() => {
  let w = POP.workers.find(q => jobInfo(q).shift && !jobInfo(q).kid && jobInfo(q).shift[0] < jobInfo(q).shift[1] && jobInfo(q).shift[0] >= 6 * 60), ji = jobInfo(w)
  let d = CLK.day; while (!trabalha(w, d)) d++
  return {w, tr: npcTraits(w), tr2: npcTraits(w), busy: npcBusy(w, d, ji.shift[0] + 60), night: npcBusy(w, d, 3 * 60), free: npcBusy(w, d, ji.shift[1] + 120 < 23 * 60 ? ji.shift[1] + 120 : 22 * 60), rot: npcRoutineTxt(w)}
 })
 ok(JSON.stringify(r.tr) === JSON.stringify(r.tr2) && 'soc' in r.tr && 'pru' in r.tr, 'traços fixos (sociabilidade, ambição, organização, prudência)', r.tr)
 ok(/trabalhando/.test(r.busy) && /dormindo/.test(r.night) && r.free === null, 'agenda do morador: expediente, sono e horário livre', {busy: r.busy, night: r.night, free: r.free})
 await p.evaluate(w => { window._w = w }, r.w)

 // ---------- convite no horário de trabalho é recusado ----------
 r = await p.evaluate(() => {
  if (VIDA.job) vidaQuit()
  let w = _w, R = vidaRel(w); R.st = 1; R.a = 60
  let s = agSlots(w, 60, 3, null, [10, 12, 15, 19, 20])
  let busy = s.find(q => q.nb && /trabalhando/.test(q.nb)), free = s.find(q => q.ok)
  return {busy: busy && busy.nb, ok: !busy || !busy.ok, free: !!free, n: s.length}
 })
 ok(r.busy && r.ok && r.free, 'convite: horário de trabalho do morador aparece ocupado; há horário livre', r)

 // ---------- ajudar: memória e confiança sobrevivem a salvar e carregar ----------
 r = await p.evaluate(() => {
  let w = _w, a = agFirstFree(w, 120, 3, null, [19, 20], 1), [X, Z] = doorOf(homeOf(w))
  let ag = agAdd({kind: 'ajuda', r: w, label: 'Ajudar no teste', com: 'a montar um armário', lugar: 'a casa', X, Z, at: a, dur: 120})
  window._ag = ag.id; return {a, tr0: npcTrust(w), st: ag.st}
 })
 await goTo(p, r.a)
 r = await p.evaluate(() => { let a = AG.list.find(q => q.id === _ag); x = a.X; t = a.Z; let c = vidaContext(); window._ctx = c && c.txt; return {ctx: c && c.txt} })
 ok(/Ajudar no teste/.test(r.ctx || ''), 'no lugar e na hora: ação F do compromisso aparece', r)
 await p.evaluate(() => new Promise(res => { let off = subscribe('APPT_ATTENDED', () => { off(); setTimeout(res, 50) }); agAttend(AG.list.find(q => q.id === _ag)) }))
 r = await p.evaluate(() => ({tr: npcTrust(_w), mem: npcX(_w).mem.map(m => m.type), st: AG.list.find(q => q.id === _ag).st, log: VIDA.log[0].txt}))
 ok(r.st === 'feito' && r.tr >= 20 && r.mem.includes('ajudou'), 'ajudou: confiança sobe e vira memória', r)
 const trA = r.tr
 await reload(p)
 r = await p.evaluate(() => ({tr: npcTrust(_w), mem: npcX(_w).mem.map(m => m.type), st: (AG.list.find(q => q.id === _ag) || {}).st}))
 ok(r.tr === trA && r.mem.includes('ajudou') && r.st === 'feito', 'depois de recarregar: memória e confiança continuam', r)
 r = await p.evaluate(() => { let w = _w, ok2 = agAttend(AG.list.find(q => q.id === _ag)); return {again: ok2, tr: npcTrust(w)} })
 ok(r.again === false && r.tr === trA, 'compromisso concluído não paga de novo', r)

 // ---------- retorno decrescente: conversar várias vezes no mesmo dia ----------
 r = await p.evaluate(() => {
  let w = _w, R = VIDA.rel[w], g = []
  for (let i = 0; i < 4; i++) { let a0 = R.a; TALKING = w; vidaAff(w, 6); TALKING = null; g.push(Math.round((R.a - a0) * 10) / 10) }
  return g
 })
 ok(r[0] > r[1] && r[1] > r[2] && r[2] >= r[3] && r[3] > 0, 'conversa no mesmo dia rende cada vez menos', r)

 // ---------- mudança de emprego do morador → conflito na agenda ----------
 r = await p.evaluate(() => {
  let w = _w, a = null
  for (let d = CLK.day + 1; d < CLK.day + 8 && a === null; d++) { let c = absAt(d, 19 * 60); if (trabalha(w, d) && !npcBusySpan(w, c, 60) && !playerBusy(c, 60)) a = c }
  if (a === null) return {skip: true}
  let [X, Z] = doorOf(homeOf(w)), ag = agAdd({kind: 'encontro', r: w, label: 'Café de teste', lugar: 'a praça', X, Z, at: a, dur: 60})
  // novo turno que cobre o horário marcado (como uma troca de emprego do popDay)
  let k = SHIFT.findIndex(s => s[1] > s[0] && s[0] <= 18 * 60 && s[1] >= 21 * 60)
  POP.rShift[w] = k
  emit('NPC_JOB_CHANGED', {r: w})
  let ev = EVQ.list.find(e => e.def === 'remarcar' && e.data.ag === ag.id)
  let opts = ev ? evOpts(ev).map(o => o.id) : []
  let res = ev ? evResolve(ev.id, opts.includes('remarcar') ? 'remarcar' : 'cancelar') : null
  let novo = AG.list.find(q => q.label === 'Café de teste' && q.st === 'marcado')
  return {st: ag.st, ev: !!ev, why: ag.why, k, res, novoLivre: novo ? !npcBusySpan(w, novo.at, 60) : null}
 })
 ok(r.k >= 0 && r.st !== 'marcado' && r.ev && /trabalhando|plantão/.test(r.why || '') && (r.novoLivre === null || r.novoLivre === true), 'morador mudou de turno: compromisso vira pedido para remarcar (novo horário livre)', r)

 // ---------- promoção: expira, não reaparece; aceitar muda cargo e a família reage ----------
 await fresh(p)
 r = await p.evaluate(() => {
  let J = VIDA.job; if (!J) return {nojob: true}
  // garante um cargo acima sem exigência de estudo: escolhe um emprego onde há
  let l = promoNext(J)
  vidaPromote()
  let ev = EVQ.list.find(e => e.def === 'promocao')
  return {l: l && l[0], ev: ev && ev.st, title: J.title, exp: ev && ev.exp}
 })
 if (r.nojob || !r.l) console.log('info  sem cargo acima disponível para o emprego inicial: força um emprego com carreira')
 if (r.nojob || !r.l) r = await p.evaluate(() => {
  // procura um tipo de empresa com degrau acima sem exigência e põe o jogador lá
  for (let e = 0; e < POP.En; e++) {
   let et = ET[POP.empET[e]]; if (!et || !et.t) continue
   let base = et.t.slice().sort((a, b) => a[1] - b[1])
   for (let i = 0; i + 1 < base.length; i++) if (!reqOf(base[i][0]) && temQual(reqOf(base[i + 1][0])) && base[i + 1][1] > base[i][1] && base[i + 1][1] < base[i][1] * 1.9) {
    let ti = TT.findIndex(q => q.n === base[i][0]); if (ti < 0) continue
    let s = SHIFT[base[i][2][0]]
    VIDA.job = {e, ti, title: base[i][0], sal: base[i][1], sh: s[1] > s[0] ? [s[0], s[1]] : [8 * 60, 17 * 60], p: POP.empP[e], worked: 10, late: 0, falta: 0, extra: 0, warn: 0, off: 0, streak: 0}
    vidaPromote(); let ev = EVQ.list.find(e2 => e2.def === 'promocao')
    return {l: base[i + 1][0], ev: ev && ev.st, title: VIDA.job.title, exp: ev && ev.exp}
   }
  }
  return {none: true}
 })
 ok(r.ev === 'available', 'proposta de promoção vira acontecimento (aceitar/recusar/negociar)', r)
 const expAt = r.exp
 await reload(p)
 r = await p.evaluate(() => ({n: EVQ.list.filter(e => e.def === 'promocao').length, st: (EVQ.list.find(e => e.def === 'promocao') || {}).st}))
 ok(r.n === 1 && r.st === 'available', 'depois de recarregar: a proposta continua uma só', r)
 await p.evaluate(() => { VIDA.job.falta = -5 })   // os dias pulados não contam como falta aqui
 await goTo(p, expAt + 10)
 r = await p.evaluate(() => ({ev: EVQ.list.filter(e => e.def === 'promocao').map(e => e.st), log: VIDA.log.some(l => /promoção.*expirou/i.test(l.txt)), title: VIDA.job && VIDA.job.title}))
 ok(r.ev.length === 1 && r.ev[0] === 'expired' && r.log, 'promoção não respondida expira e vai para o diário', r)
 await reload(p)
 r = await p.evaluate(() => EVQ.list.filter(e => e.def === 'promocao').map(e => e.st))
 ok(r.length === 1 && r[0] === 'expired', 'depois de recarregar: a promoção expirada não reaparece', r)
 // aceitar, com família
 r = await p.evaluate(() => {
  let sp = POP.workers.find(q => POP.rAge[q] > 25 && POP.rAge[q] < 50 && q !== _w)
  let R = vidaRel(sp); R.st = 4; R.a = 80; VIDA.spouse = sp; VIDA.fam = 60
  EVQ.imp = {}; vidaPromote()
  let ev = EVQ.list.find(e => e.def === 'promocao' && e.st === 'available'); if (!ev) return {noev: true}
  ev.data.sh = [14 * 60, 22 * 60]   // turno novo até tarde: a família sente
  let fam0 = VIDA.fam, t0 = VIDA.job.title, res = evResolve(ev.id, 'aceitar'), res2 = evResolve(ev.id, 'aceitar')
  return {res, res2, t0, t1: VIDA.job.title, sh: VIDA.job.sh, fam: VIDA.fam - fam0, log: VIDA.log.slice(0, 4).map(l => l.txt)}
 })
 ok(r.res && r.res2 === null && r.t1 !== r.t0 && r.sh[1] === 22 * 60, 'aceitar a promoção muda cargo e turno (uma vez só)', r)
 ok(r.fam < 0 && r.log.some(l => /turno novo/.test(l)), 'a família reage ao turno novo (diário)', {fam: r.fam, log: r.log})

 // ---------- resolução idempotente e dinheiro uma vez só ----------
 r = await p.evaluate(() => {
  VIDA.car = VIDA.car || {kind: 1, color: 0xffffff, year: 2010, km: 1000, dmg: 0}
  EVQ.imp = {}; DI.money = Math.max(DI.money, 2000)
  let ev = evOffer('defeito_carro', EV_DEFS.defeito_carro.gen(evCtx()))
  let m0 = DI.money, a = evResolve(ev.id, 'oficina'), m1 = DI.money, b2 = evResolve(ev.id, 'oficina'), m2 = DI.money
  return {a, b2, pago: m0 - m1, depois: m2 - m1, chk: ledgerCheck().ok, cat: LG.e[0].cat}
 })
 ok(r.a && r.b2 === null && r.pago > 0 && r.depois === 0 && r.chk && r.cat === 'oficina', 'acontecimento resolvido duas vezes paga uma vez só (extrato confere)', r)

 // ---------- no máximo 2 importantes por dia ----------
 r = await p.evaluate(() => {
  EVQ.imp = {}; let n = 0
  for (let i = 0; i < 5; i++) if (evOffer('feira_ajuda', {at: absNow() + 3000, X: 0, Z: 0}, {quiet: true})) n++
  let free = evOffer('convite_saida', {r: _w, f: 'domino', at: absNow() + 3000}, {quiet: true})
  return {n, free: !!free}
 })
 ok(r.n === 2 && r.free, 'no máximo 2 acontecimentos importantes por dia (convites simples não contam)', r)

 // ---------- competências ----------
 r = await p.evaluate(() => {
  let v0 = skLevel('direcao'), g = 0; for (let i = 0; i < 10; i++) g += skGain('direcao', 2, 'teste')
  SK.v.mecanica = 62; SK.day = CLK.day; SK.g.mecanica = 0; let h = skGain('mecanica', 2, 'teste')
  return {g: Math.round(g * 10) / 10, cap: SK_CAP, h}
 })
 ok(r.g === r.cap && r.h === 1, 'competências: limite diário e ganho menor acima de 60', r)
 r = await p.evaluate(() => new Promise(res => {
  SK.v.culinaria = 49; SK.day = CLK.day; SK.g = {}; VIDA.pantry.s = 3; CLK.min = 10 * 60 + 30
  let antes = bicosHoje().some(b => b.id === 'quent')
  let off = subscribe('TIME_SKIPPED', () => { off(); setTimeout(() => res({antes, depois: bicosHoje().some(b => b.id === 'quent'), cul: skLevel('culinaria'), unlock: VIDA.log.some(l => /Culinária chegou a 50/.test(l.txt))}), 30) })
  vidaComerCasa('s', false)
 }))
 ok(!r.antes && r.depois && r.cul >= 50 && r.unlock, 'culinária: cozinhar em casa sobe a competência e, em 50, libera o bico de quentinhas', r)

 // ================= fatia vertical: 7 dias, duas escolhas =================
 async function fatia(attend) {
  await fresh(p)
  await semEmprego(p)
  let o = {}
  // dia 1: mercado
  o.mercado = await p.evaluate(() => { let n0 = VIDA.pantry.r; vidaCompra('r', 3, 30); return VIDA.pantry.r - n0 })
  // bico de entregas (de bicicleta): competência de direção sobe
  await p.evaluate(() => { CLK.min = Math.max(CLK.min, 10 * 60 + 5) })
  o.bico = await p.evaluate(() => new Promise(res => {
   let b = BICOS.find(q => q.id === 'entr'), d0 = skLevel('direcao'), m0 = DI.money
   let off = subscribe('GIG_DONE', () => { off(); res({sk: skLevel('direcao') - d0, pago: DI.money - m0}) })
   VIDA.bicos.entr = -1; vidaBico(b); setTimeout(() => res({timeout: true}), 60000)
  }))
  // conhecer o mecânico (acontecimento das 13h)
  await p.evaluate(() => { if (absNow() > absAt(CLK.day, 13 * 60)) advanceTime(absAt(CLK.day + 1, 12 * 60) - absNow(), 'teste') })
  await goTo(p, await p.evaluate(() => absAt(CLK.day, 13 * 60 + 5)))
  o.conhecer = await p.evaluate(() => { let ev = EVQ.list.find(e => e.def === 'mec_conhecer' && e.st === 'available'); if (!ev) return null; let res = evResolve(ev.id, 'contato'); return {r: ev.r, res, st: VIDA.rel[ev.r].st, stage: EVQ.story.mec} })
  if (!o.conhecer) return o
  // conversar pessoalmente (afinidade, comunicação)
  await p.evaluate(r => { TALKING = r; vidaAff(r, 6); TALKING = null; skGain('comunicacao', 1, 'conversa') }, o.conhecer.r)
  // convite para o galpão chega num dos próximos horários
  let g = null
  for (let k = 0; k < 8 && !g; k++) {
   await p.evaluate(() => advanceTime(EVQ.next - absNow() + 1, 'teste'))
   g = await p.evaluate(() => { let ev = EVQ.list.find(e => e.def === 'mec_galpao' && e.st === 'available'); return ev ? {id: ev.id, at: ev.data.at} : null })
  }
  o.convite = g
  if (!g) return o
  o.aceitou = await p.evaluate(id => evResolve(id, 'aceitar'), g.id)
  o.trust0 = await p.evaluate(r => npcTrust(r), o.conhecer.r)
  await goTo(p, g.at)
  if (attend) {
   await p.evaluate(() => new Promise(res => { let a = AG.list.find(q => q.ref === 'mec' && q.st === 'marcado'); x = a.X; t = a.Z; let off = subscribe('APPT_ATTENDED', () => { off(); setTimeout(res, 50) }); vidaContext().fn() }))
  } else await goTo(p, g.at + 90)
  o.depois = await p.evaluate(r => ({trust: npcTrust(r), mem: npcX(r).mem.map(m => m.type), stage: EVQ.story.mec, mec: Math.round(skLevel('mecanica')), diario: VIDA.log.slice(0, 6).map(l => l.txt)}), o.conhecer.r)
  // até o 7º dia: sociedade (se ajudou) e inauguração
  await p.evaluate(() => { DI.money = Math.max(DI.money, 600) })
  for (let k = 0; k < 14; k++) {
   await p.evaluate(() => advanceTime(EVQ.next - absNow() + 1, 'teste'))
   let s = await p.evaluate(() => { let ev = EVQ.list.find(e => e.def === 'mec_sociedade' && e.st === 'available'); return ev ? evResolve(ev.id, 'socio_menor') : null })
   if (s) o.sociedade = s
   if (await p.evaluate(() => CLK.day >= 7)) break
  }
  await goTo(p, await p.evaluate(() => absAt(7, 9 * 60)))
  await reload(p)
  o.fim = await p.evaluate(r => ({day: CLK.day, stage: EVQ.story.mec, trust: npcTrust(r), mem: npcX(r).mem.map(m => m.type), news: (POP.news || []).filter(n => /Inaugurada/.test(n.txt)).map(n => n.txt), chk: ledgerCheck().ok, skills: {...SK.v}}), o.conhecer.r)
  return o
 }
 const A = await fatia(true)
 console.log('info  fatia A (compareceu):', JSON.stringify({conv: A.convite, depois: A.depois && {trust: A.depois.trust, stage: A.depois.stage, mem: A.depois.mem}, soc: A.sociedade, fim: A.fim}))
 ok(A.mercado === 3 && A.bico && A.bico.sk > 0 && A.bico.pago > 0, 'fatia: mercado e bico de entregas (direção sobe)', {mercado: A.mercado, bico: A.bico})
 ok(A.conhecer && A.conhecer.st >= 1 && A.convite && A.aceitou, 'fatia: conhece o mecânico e recebe o convite', {c: A.conhecer, conv: A.convite})
 ok(A.depois && A.depois.stage === 'ajudou' && A.depois.trust > A.trust0 && A.depois.mem.includes('ajudou') && A.depois.mec > 0, 'fatia A: compareceu → confiança, memória, mecânica', A.depois)
 ok(A.fim && A.fim.stage === 'aberta' && A.fim.news.length === 1 && /com você/.test(A.fim.news[0]) && A.fim.chk, 'fatia A: virou sócio e a oficina abriu (notícia, extrato confere)', A.fim)
 const B2 = await fatia(false)
 console.log('info  fatia B (faltou):', JSON.stringify({depois: B2.depois && {trust: B2.depois.trust, stage: B2.depois.stage, mem: B2.depois.mem}, fim: B2.fim}))
 ok(B2.depois && B2.depois.stage === 'faltou' && B2.depois.trust < B2.trust0 && B2.depois.mem.includes('faltou') && B2.depois.diario.some(l => /Faltou|não apareceu|sem você/.test(l)), 'fatia B: faltou → confiança cai, memória e diário', B2.depois)
 ok(B2.fim && B2.fim.stage === 'aberta_outro' && B2.fim.news.length === 1 && /sócio do bairro/.test(B2.fim.news[0]) && B2.fim.mem.includes('faltou'), 'fatia B: oficina abriu com outro sócio; a falta continua lembrada depois de recarregar', B2.fim)
 ok(A.fim && B2.fim && A.fim.trust > B2.fim.trust, 'escolhas diferentes, resultado diferente e persistente', {A: A.fim && A.fim.trust, B: B2.fim && B2.fim.trust})

 // ---------- celular: agenda e ficha abrem sem erro ----------
 r = await p.evaluate(() => {
  vidaPhone(true); vTab = 'agenda'; vidaTabs(); let ag = $('vBody').innerText
  let r0 = +Object.keys(VIDA.rel)[0]; CONT_SEL = r0; vTab = 'cont'; vidaTabs(); let fi = $('vBody').innerText; CONT_SEL = null; vidaPhone(false)
  return {ag: /Agenda/.test(ag), fi: /Confiança/.test(fi) && /Lembranças/.test(fi), tabs: [...$('vTabs').children].map(b => b.dataset.t).slice(0, 3)}
 })
 ok(r.ag && r.fi && r.tabs[1] === 'agenda', 'celular: aba Agenda e ficha do contato', r)

 ok(!errs.length, 'sem erros de página', errs.slice(0, 5))
 await b.close()
 console.log(fails ? fails + ' FALHA(S)' : 'TUDO OK')
 process.exit(fails ? 1 : 0)
})()
