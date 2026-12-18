// Conversa em árvore (sem IA): variedade, 3 respostas sempre, coerência do assunto e sem repetição
// Rodar: node tests/conversa.test.js [arquivo.html]   (padrão: vida-na-ilha-sem-ia.html)
const {chromium} = require('playwright')
const path = require('path')
const FILE = process.argv[2] || path.resolve(__dirname, '..', 'vida-na-ilha-sem-ia.html')
let fails = 0
const ok = (c, msg, extra) => { console.log((c ? 'ok   ' : 'FALHA') + ' ' + msg + (extra !== undefined ? ' · ' + JSON.stringify(extra) : '')); if (!c) fails++ }

;(async () => {
 const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']})
 const p = await b.newPage({viewport: {width: 1100, height: 650}})
 await p.addInitScript(() => Object.defineProperty(window, 'AI_LOCAL', {value: null, writable: false}))
 const errs = []
 p.on('pageerror', e => errs.push(e.message))
 await p.goto('file://' + FILE, {timeout: 120000, waitUntil: 'domcontentloaded'})
 await p.waitForFunction(() => window.ready, null, {timeout: 150000})
 await p.evaluate(() => { gameSave = () => {}; localStorage.clear(); $('vidaBtn').click() })
 await p.waitForTimeout(2500)

 let r = await p.evaluate(() => {
  AI_CONFIG.enabled = false
  const split = s => s.split(/(?<=[.!?…])\s+/).map(q => q.trim()).filter(q => q.length > 3)
  let people = POP.workers.filter(q => POP.rAge[q] >= 18).slice(0, 400), out = {convs: 0, turns: 0, dupIn: 0, dupEx: [], noThree: 0, incoh: 0, all: new Set(), ends: 0, topics: new Set(), sample: [], acts: 0, labels: new Set()}
  for (let c = 0; c < 60; c++) {
   let rr = people[(c * 37) % people.length]
   vidaRel(rr); VIDA.rel[rr].a = c % 3 === 0 ? 40 : 10; npcX(rr).tr = c % 5 === 0 ? 60 : 20
   let n = papoOpen(rr), seen = new Set(), log = []
   const add = s => { for (let q of split(s)) { let k = q.toLowerCase(); if (seen.has(k)) { out.dupIn++; if (out.dupEx.length < 5) out.dupEx.push(q) } seen.add(k); out.all.add(k) } }
   add(n.speech); log.push('NPC: ' + n.speech)
   out.convs++
   for (let t = 0; t < 10 && !n.end; t++) {
    if (!n.opts || n.opts.length !== 3) { out.noThree++; break }
    for (let o of n.opts) out.labels.add(o.t)
    let i = Math.floor(Math.random() * 3), op = n.opts[i], before = PAPO.topic
    log.push('Você: ' + op.t)
    n = papoChoose(i); out.turns++
    if (!n) { out.incoh++; break }
    if (n.acts && n.acts.length) out.acts++
    out.topics.add(PAPO.topic)
    // coerência: aprofundar mantém o assunto; puxar assunto leva àquele assunto
    if (op.go.k === 'deep' && PAPO.topic !== before) out.incoh++
    if (op.go.k === 'topic' && PAPO.topic !== op.go.topic) out.incoh++
    add(n.speech); log.push('NPC: ' + n.speech)
    if (n.end) out.ends++
   }
   if (c < 2) out.sample.push(log)
  }
  out.all = out.all.size; out.topics = [...out.topics]; out.labels = out.labels.size
  return out
 })
 console.log('\n--- exemplo de conversa ---\n' + r.sample[0].join('\n') + '\n---\n' + r.sample[1].join('\n') + '\n---')
 delete r.sample
 ok(r.convs === 60 && r.turns >= 400, '60 conversas com até 10 turnos cada', {convs: r.convs, turns: r.turns})
 ok(r.noThree === 0, 'toda fala oferece exatamente 3 respostas', {sem3: r.noThree})
 ok(r.dupIn === 0, 'nenhuma frase repetida dentro da mesma conversa', {dup: r.dupIn, ex: r.dupEx})
 ok(r.incoh === 0, 'coerência: aprofundar mantém o assunto; puxar assunto leva ao assunto escolhido', {incoh: r.incoh})
 ok(r.all >= 400 && r.labels >= 150, 'centenas de frases diferentes do morador e de respostas do jogador', {frases: r.all, respostas: r.labels})
 ok(r.topics.length >= 12, 'a conversa passeia por muitos assuntos', r.topics)
 ok(r.acts > 0 && r.ends > 0, 'conversas levam a convites/ajuda e a despedidas', {acts: r.acts, ends: r.ends})

 // entre conversas: a mesma pessoa evita repetir o que já disse
 r = await p.evaluate(() => {
  let rr = POP.workers.filter(q => POP.rAge[q] >= 25)[7]; vidaRel(rr); VIDA.rel[rr].a = 30
  const run = () => { let n = papoOpen(rr), s = [n.speech]; for (let t = 0; t < 6 && !n.end; t++) { n = papoChoose(0); if (!n) break; s.push(n.speech) } return s.join(' ') }
  let a = run(), b2 = run(), sa = new Set(a.split(/(?<=[.!?…])\s+/)), rep = b2.split(/(?<=[.!?…])\s+/).filter(q => q.length > 25 && sa.has(q))
  return {rep: rep.length, ex: rep.slice(0, 3), saved: (npcX(rr).lu || []).length}
 })
 ok(r.rep <= 1 && r.saved > 5, 'a mesma pessoa, em outra conversa, não repete as frases (memória das últimas frases no save)', r)

 // painel: abre com a fala da pessoa e 3 botões; clicar segue a conversa
 r = await p.evaluate(() => {
  let rr = POP.workers.filter(q => POP.rAge[q] >= 25)[11]; vidaRel(rr); VIDA.rel[rr].a = 30
  aiTalkOpen(rr, {}); let q = $('aiTalk').querySelector('.atQ'), b0 = [...q.querySelectorAll('button')].map(b => b.textContent), h0 = $('aiTalk').querySelector('.atH').children.length
  q.querySelector('button').click()
  let b1 = [...q.querySelectorAll('button')].map(b => b.textContent), h1 = $('aiTalk').querySelector('.atH').children.length, src = $('aiTalk').querySelector('.atS').textContent
  aiTalkClose()
  return {b0, b1: b1.length, h0, h1, src}
 })
 ok(r.b0.length === 3 && r.b1 === 3 && r.h1 >= r.h0 + 2 && /modo local/.test(r.src), 'painel: fala inicial + 3 botões; clicar mostra sua fala, a resposta e 3 novas opções', r)
 // texto livre sem IA continua a árvore pelo assunto
 r = await p.evaluate(async () => {
  let rr = POP.workers.filter(q => POP.rAge[q] >= 25)[13]; vidaRel(rr)
  aiTalkOpen(rr, {}); await aiTalkSend('E o seu time, como tá?'); let t = PAPO.topic, n = AITALK.opts.length, last = npcX(rr).conv.slice(-1)[0].t; aiTalkClose(); return {t, n, last}
 })
 ok(r.t === 'futebol' && r.n === 3, 'texto livre sem IA: entende o assunto (futebol) e segue com 3 opções', r)
 ok(errs.length === 0, 'sem erros na página', errs.slice(0, 3))
 await b.close()
 console.log(fails ? '\n' + fails + ' FALHA(S)' : '\nTUDO OK')
 process.exit(fails ? 1 : 0)
})()
