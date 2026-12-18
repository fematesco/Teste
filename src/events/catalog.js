// ===================== P1 · catálogo de acontecimentos =====================
// Cada definição: imp (importante, conta no limite de 2 por dia), w (peso), win (janela em
// minutos do dia), cd (recarga em dias), pre(ctx), gen(ctx) → dados, title/txt, opts(ev),
// exp (prazo em minutos) e onExpire(ev).
const evNm = r => popName(r).first
const lc1 = s => s ? s.charAt(0).toLowerCase() + s.slice(1) : ''
const evEle = r => popName(r).fem ? 'ela' : 'ele'
function evFriends(min) { return Object.keys(VIDA.rel).map(Number).filter(r => VIDA.rel[r].st >= 1 && VIDA.rel[r].st !== 3 && VIDA.rel[r].st !== 4 && VIDA.rel[r].a >= (min || 30) && r !== VIDA.spouse) }
function evPickFriend(min, salt) { let l = evFriends(min); return l.length ? l[Math.floor(srand('fr', CLK.day, salt || 0) * l.length)] : -1 }

// ---------- promoção: aceitar, recusar ou negociar (com o turno novo) ----------
function promoNext(J) {
 let T = TT[J.ti]
 return ET[T.et].t.filter(a => a[1] > J.sal && temQual(reqOf(a[0]))).sort((a, b) => a[1] - b[1])[0] || null
}
var PROMO_DIRECT = false
{
 let vp = vidaPromote
 vidaPromote = function () {
  let J = VIDA.job; if (!J) return
  let l = promoNext(J)
  if (PROMO_DIRECT || !l || l[1] >= J.sal * 1.9) return vp.apply(this, arguments)          // só aumento: como antes
  if (EVQ.list.some(e => e.def === 'promocao' && e.st === 'available')) return
  let s = SHIFT[l[2][0]], sh = s[1] > s[0] ? [s[0], s[1]] : J.sh.slice()
  let ev = evOffer('promocao', {e: J.e, ti: l.id, title: l[0], sal: Math.max(l[1], Math.round(J.sal * 1.08)), sh, from: J.title, sh0: J.sh.slice()}, {exp: 2 * 1440})
  if (!ev) EVQ.promoLater = true                                                          // limite do dia: a proposta vem amanhã cedo
 }
}
subscribe('DAY_STARTED', () => { if (EVQ.promoLater && VIDA.job) { EVQ.promoLater = false; vidaPromote() } })
function promoApply(ev, bonus) {
 let J = VIDA.job, d = ev.data
 if (!J || J.e !== d.e) return 'Você não está mais nesse emprego'
 J.ti = d.ti; J.title = d.title; J.sal = Math.round(d.sal * (bonus || 1)); J.sh = d.sh.slice()
 VIDA.humor = Math.min(100, VIDA.humor + 15); sfx('ok')
 big('PROMOÇÃO!', 'Agora você é ' + d.title + ' · ' + money(J.sal) + ' por mês')
 vidaNote('Aceitou a promoção: ' + d.title + ' (' + money(J.sal) + '/mês, ' + clockTxt(J.sh[0]) + '–' + clockTxt(J.sh[1]) + ').')
 for (let r in VIDA.rel) if (POP.rJob[r] === J.e) respAdd(+r, 5)
 // a família reage ao turno novo
 if (temFamilia()) {
  let late = J.sh[1] > 19 * 60 || J.sh[0] < 6 * 60, changed = J.sh[0] !== d.sh0[0] || J.sh[1] !== d.sh0[1]
  let who = VIDA.spouse >= 0 ? evNm(VIDA.spouse) : 'As crianças'
  if (changed && late) { vidaFam(-6); vidaNote(who + ' ficou preocupad' + (VIDA.spouse >= 0 && popName(VIDA.spouse).fem ? 'a' : 'o') + ' com o turno novo: menos tempo em casa.'); setTimeout(() => toast(who + ': "Esse horário novo vai apertar aqui em casa…"'), 2200) }
  else { vidaFam(4); vidaNote(who + ' comemorou a promoção com você.'); setTimeout(() => toast(who + ': "Parabéns! Vamos comemorar!"'), 2200) }
  if (VIDA.spouse >= 0) memAdd(VIDA.spouse, 'conquista', {t: 'Comemoraram sua promoção a ' + d.title, actor: 'voce'})
 }
 emit('PROMOTION_ACCEPTED', {title: d.title})
 return 'Promovido a ' + d.title
}
evDef('promocao', {
 imp: true, title: ev => 'Proposta de promoção: ' + ev.data.title,
 txt: ev => { let d = ev.data; return 'A chefia oferece o cargo de ' + d.title + ' por ' + money(d.sal) + '/mês (hoje ' + money(VIDA.job ? VIDA.job.sal : 0) + '). Turno: ' + clockTxt(d.sh[0]) + '–' + clockTxt(d.sh[1]) + (d.sh[0] !== d.sh0[0] || d.sh[1] !== d.sh0[1] ? ' (muda do atual ' + clockTxt(d.sh0[0]) + '–' + clockTxt(d.sh0[1]) + ')' : ' (mesmo horário)') + '. Prazo: ' + whenTxt(ev.exp) + '.' + (ev.note ? ' ' + ev.note : '') },
 opts: ev => [
  {id: 'aceitar', t: 'Aceitar', fn: ev => promoApply(ev)},
  ev.data.negFail ? null : {id: 'negociar', t: 'Negociar salário (sua negociação: ' + Math.floor(skLevel('negociacao')) + ')', fn: ev => {
   let p = .3 + skLevel('negociacao') / 120 + VIDA.xp * .002
   skGain('negociacao', 2, 'promoção')
   if (srand('neg', ev.id) < p) return promoApply(ev, 1.08) + ' com 8% a mais (negociado)'
   ev.data.negFail = true; vidaNote('Tentou negociar a promoção: a chefia manteve a proposta.')
   return {keep: true, txt: 'A chefia não aumentou a oferta, mas ela continua de pé.'}
  }},
  {id: 'recusar', t: 'Recusar', decline: true, fn: ev => { vidaNote('Recusou a promoção para ' + ev.data.title + '.'); return 'Você preferiu continuar como ' + ev.data.from }}
 ],
 onExpire: ev => { vidaNote('A proposta de promoção para ' + ev.data.title + ' expirou.'); return 'A proposta expirou' }
})

// ---------- defeito no carro ----------
evDef('defeito_carro', {
 imp: true, w: 3, win: [7 * 60, 9 * 60], cd: 6,
 pre: c => VIDA.car && (VIDA.car.dmg || 0) < .5,
 gen: c => { let k = ['a embreagem patinando', 'um barulho estranho na suspensão', 'a bateria fraca', 'o radiador esquentando'][Math.floor(srand('def', c.day) * 4)]; VIDA.car.dmg = Math.min(1, (VIDA.car.dmg || 0) + .08); return {k, cost: 180 + Math.round(srand('defc', c.day) * 24) * 10} },
 title: 'Defeito no carro', txt: ev => 'De manhã o carro apareceu com ' + ev.data.k + '. Na oficina sai ' + money(ev.data.cost) + '.',
 exp: 16 * 60,
 opts: ev => [
  {id: 'oficina', t: 'Levar na oficina · ' + money(ev.data.cost), off: DI.money < ev.data.cost, fn: ev => { transact({id: 'ev:' + ev.id + ':oficina', amountCents: -ev.data.cost * 100, category: 'oficina', source: 'evento', note: 'Defeito: ' + ev.data.k}); if (VIDA.car) VIDA.car.dmg = Math.max(0, VIDA.car.dmg - .1); vidaNote('Consertou ' + ev.data.k + ' (' + money(ev.data.cost) + ').'); return 'Consertado na oficina' }},
  {id: 'diagnosticar', t: 'Diagnosticar você mesmo · peças ' + money(40) + (skLevel('mecanica') < 25 ? ' (pede mecânica 25)' : ''), off: skLevel('mecanica') < 25, fn: ev => {
   transact({id: 'ev:' + ev.id + ':pecas', amountCents: -4000, category: 'oficina', source: 'evento', note: 'Peças'})
   skGain('mecanica', 2, 'diagnóstico')
   if (srand('diag', ev.id) < .45 + skLevel('mecanica') / 150) { if (VIDA.car) VIDA.car.dmg = Math.max(0, VIDA.car.dmg - .1); vidaNote('Você mesmo resolveu ' + ev.data.k + '.'); return 'Você achou o problema e resolveu' }
   vidaNote('Tentou consertar ' + ev.data.k + ', mas não resolveu.'); return 'Não deu: vai precisar da oficina'
  }},
  {id: 'onibus', t: 'Ir de ônibus hoje e ver depois', decline: true, fn: ev => { vidaNote('Deixou o carro com ' + ev.data.k + ' para depois.'); return 'O defeito continua (avaria maior)' }}
 ],
 onExpire: ev => { if (VIDA.car) VIDA.car.dmg = Math.min(1, VIDA.car.dmg + .04); return 'O defeito piorou' }
})

// ---------- amigo pede dinheiro: emprestar, ajudar sem volta ou recusar ----------
evDef('amigo_emprestimo', {
 imp: true, w: 2, win: [13 * 60, 18 * 60], cd: 5,
 pre: c => evFriends(40).length && DI.money > 400,
 gen: c => { let r = evPickFriend(40, 1); if (r < 0) return null; return {r, v: 150 + Math.round(srand('loanv', c.day, r) * 7) * 50, why: ['pagar o aluguel atrasado', 'consertar a moto de trabalho', 'comprar remédio para a mãe', 'fechar o mês'][Math.floor(srand('loanw', r) * 4)]} },
 title: ev => evNm(ev.r) + ' pede dinheiro emprestado',
 txt: ev => evNm(ev.r) + ' precisa de ' + money(ev.data.v) + ' para ' + ev.data.why + '. Promete devolver em uma semana.',
 opts: ev => [
  {id: 'emprestar', t: 'Emprestar ' + money(ev.data.v), off: DI.money < ev.data.v, fn: ev => {
   transact({id: 'ev:' + ev.id + ':emp', amountCents: -ev.data.v * 100, category: 'social', source: 'evento', note: 'Empréstimo a ' + evNm(ev.r)})
   EVQ.debts.push({id: ev.id, r: ev.r, v: ev.data.v, due: CLK.day + 7, tries: 0}); trustAdd(ev.r, 8, 'emprestou'); vidaAff(ev.r, 6, true); memAdd(ev.r, 'emprestou', {v: ev.data.v * 100})
   vidaNote('Emprestou ' + money(ev.data.v) + ' para ' + VIDA.rel[ev.r].n + ' (devolve até ' + DOW_TXT[(CLK.day + 7) % 7].toLowerCase() + ').'); return 'Emprestado: devolve em 7 dias'
  }},
  {id: 'ajudar', t: 'Dar ' + money(Math.round(ev.data.v / 3)) + ' sem precisar devolver', off: DI.money < ev.data.v / 3, fn: ev => {
   let v = Math.round(ev.data.v / 3); transact({id: 'ev:' + ev.id + ':dar', amountCents: -v * 100, category: 'social', source: 'evento', note: 'Ajuda a ' + evNm(ev.r)})
   trustAdd(ev.r, 6); vidaAff(ev.r, 8, true); memAdd(ev.r, 'ajudou', {com: 'com ' + money(v)}); return 'Ajudou com ' + money(v)
  }},
  {id: 'recusar', t: 'Recusar', decline: true, fn: ev => { vidaAff(ev.r, -2, true); memAdd(ev.r, 'recusou', {o: 'emprestar dinheiro'}); return 'Você recusou' }}
 ],
 onExpire: ev => { memAdd(ev.r, 'recusou', {o: 'emprestar dinheiro'}); return 'Você não respondeu' }
})
// devolução: depende da confiança e da prudência da pessoa (sorteio reprodutível)
subscribe('DAY_STARTED', () => {
 for (let d of EVQ.debts) if (!d.done && CLK.day >= d.due) {
  let tr = npcTrust(d.r), pru = npcTraits(d.r).pru
  if (srand('repay', d.id, d.tries) < .45 + tr / 200 + pru / 250) {
   d.done = 'pago'; transact({id: 'debt:' + d.id, amountCents: d.v * 100, category: 'social', source: 'evento', note: evNm(d.r) + ' devolveu'})
   memAdd(d.r, 'pagou', {}); trustAdd(d.r, 4); vidaNote(VIDA.rel[d.r].n + ' devolveu os ' + money(d.v) + '.'); toast(evNm(d.r) + ' devolveu ' + money(d.v))
  } else if (d.tries++ < 1) { d.due = CLK.day + 4; vidaNote(evNm(d.r) + ' pediu mais 4 dias para devolver os ' + money(d.v) + '.') }
  else { d.done = 'calote'; memAdd(d.r, 'calote', {actor: 'npc'}); vidaAff(d.r, -6, true); vidaNote(VIDA.rel[d.r].n + ' não devolveu os ' + money(d.v) + '.') }
 }
 EVQ.debts = EVQ.debts.filter(d => !d.done || CLK.day - d.due < 14)
})
function debtForgive(d) { if (d.done) return; d.done = 'perdoado'; memAdd(d.r, 'perdoou', {}); trustAdd(d.r, 10); vidaAff(d.r, 8, true); vidaNote('Perdoou a dívida de ' + VIDA.rel[d.r].n + ' (' + money(d.v) + ').') }

// ---------- feira do bairro precisa de ajuda (sábado de manhã) ----------
evDef('feira_ajuda', {
 imp: true, w: 3, win: [8 * 60, 18 * 60], cd: 6,
 pre: c => (c.dow === 3 || c.dow === 4) && !playerBusy(absAt(c.day + 5 - c.dow, 7 * 60), 180),
 gen: c => { let F = funList().find(f => f.id === 'feira'); return F ? {at: absAt(c.day + 5 - c.dow, 7 * 60), X: F.X, Z: F.Z} : null },
 title: 'A feira do Jardim Guanabara precisa de ajuda',
 txt: ev => 'A associação de moradores pede voluntários para montar as barracas ' + whenTxt(ev.data.at) + ' (3 horas). Quem ajuda fica conhecido no bairro.',
 exp: 36 * 60,
 opts: ev => [
  {id: 'ajudar', t: 'Topo ajudar', off: !!playerBusy(ev.data.at, 180), fn: ev => { agAdd({kind: 'feira', label: 'Montar a feira do Jardim Guanabara', lugar: 'a feira', X: ev.data.X, Z: ev.data.Z, at: ev.data.at, dur: 180, ref: ev.id}); return 'Marcado na agenda' }},
  {id: 'recusar', t: 'Não posso', decline: true, fn: () => 'Você recusou'}
 ]
})
subscribe('APPT_ATTENDED', e => { if (e.kind === 'feira') { repAdd('Jardim Guanabara', null, 6); skGain('comunicacao', 2, 'feira'); vidaNote('A feira ficou pronta. O pessoal do Jardim Guanabara agradeceu.') } })
subscribe('APPT_MISSED', e => { if (e.kind === 'feira') repAdd('Jardim Guanabara', null, -4) })

// ---------- compromissos concorrentes: hora extra × jantar em família ----------
evDef('compromisso_concorrente', {
 imp: true, w: 3, win: [8 * 60, 13 * 60], cd: 5,
 pre: c => c.J && temFamilia() && trabalhaDia(c.J, c.day) && c.J.sh[1] <= 18 * 60 && c.J.sh[1] > c.min,
 gen: c => { let J = c.J, [hx, hz] = homeDoor(), [jx, jz] = jobDoor(); return {pay: Math.round(J.sal / 25 * .45), hx, hz, jx, jz, at: absAt(c.day, J.sh[1]), din: absAt(c.day, 19 * 60 + 30)} },
 title: 'Hora extra ou jantar em família?',
 txt: ev => 'A chefia pede 2 horas extras hoje depois do turno (+' + money(ev.data.pay) + '). Mas ' + (VIDA.spouse >= 0 ? evNm(VIDA.spouse) : 'a família') + ' marcou um jantar em casa às 19h30.',
 exp: 6 * 60,
 opts: ev => [
  {id: 'extra', t: 'Fazer a hora extra (+' + money(ev.data.pay) + ')', fn: ev => { agAdd({kind: 'horaextra', label: 'Hora extra', lugar: 'o trabalho', X: ev.data.jx, Z: ev.data.jz, at: ev.data.at, dur: 120, pay: ev.data.pay, ref: ev.id, grace: 20}); vidaFam(-6); if (VIDA.spouse >= 0) memAdd(VIDA.spouse, 'recusou', {o: 'o jantar em família'}); return 'Hora extra marcada; a família ficou chateada' }},
  {id: 'jantar', t: 'Ir ao jantar em família', fn: ev => { agAdd({kind: 'jantar', label: 'Jantar em família', lugar: 'a casa', X: ev.data.hx, Z: ev.data.hz, at: ev.data.din, dur: 90, ref: ev.id, r: VIDA.spouse >= 0 ? VIDA.spouse : -1, noNpc: true}); return 'Jantar marcado; a chefia entendeu' }},
  skLevel('negociacao') >= 25 ? {id: 'os_dois', t: 'Negociar: só 1 hora extra e jantar às 20h30', fn: ev => { agAdd({kind: 'horaextra', label: 'Hora extra (1h)', lugar: 'o trabalho', X: ev.data.jx, Z: ev.data.jz, at: ev.data.at, dur: 60, pay: Math.round(ev.data.pay / 2), ref: ev.id, grace: 20}); agAdd({kind: 'jantar', label: 'Jantar em família', lugar: 'a casa', X: ev.data.hx, Z: ev.data.hz, at: ev.data.din + 60, dur: 90, ref: ev.id, r: VIDA.spouse >= 0 ? VIDA.spouse : -1, noNpc: true}); skGain('negociacao', 1); return 'Deu para conciliar os dois' }} : null
 ]
})
subscribe('APPT_ATTENDED', e => {
 let a = AG.list.find(q => q.id === e.id); if (!a) return
 if (a.kind === 'horaextra' && a.pay) { transact({id: 'ag:pay:' + a.id, amountCents: a.pay * 100, category: 'salario', source: 'agenda', note: 'Hora extra'}); if (VIDA.job) VIDA.job.extra = (VIDA.job.extra || 0) + 1 }
 if (a.kind === 'jantar') { vidaFam(12); vidaNote('Jantar em família: todo mundo gostou.') }
})
subscribe('APPT_MISSED', e => { let a = AG.list.find(q => q.id === e.id); if (a && a.kind === 'jantar') { vidaFam(-10); vidaNote('Você não apareceu no jantar em família.') } })

// ---------- convite de um amigo para sair ----------
evDef('convite_saida', {
 imp: false, w: 4, win: [8 * 60, 18 * 60], cd: 2,
 pre: c => evFriends(25).length,
 gen: c => {
  let r = evPickFriend(25, 2); if (r < 0) return null
  let soc = npcTraits(r).soc, l = funList().filter(F => soc > 55 ? F.k === 'social' || F.k === 'diversao' : F.k !== 'social')
  let F = l[Math.floor(srand('convF', r, c.day) * l.length)]; if (!F) return null
  let a = agFirstFree(r, 120, 2, F, [10, 15, 18, 19, 20], 7); if (a == null) return null
  return {r, f: F.id, at: a}
 },
 title: ev => evNm(ev.r) + ' te chamou para sair',
 txt: ev => { let F = FUN.find(f => f.id === ev.data.f); return '"Bora no ' + F.ic + ' ' + F.n + ' ' + whenTxt(ev.data.at) + '?"' + (playerBusy(ev.data.at, 120) ? ' · conflito: ' + playerBusy(ev.data.at, 120) : '') },
 exp: 10 * 60,
 opts: ev => [
  {id: 'aceitar', t: 'Combinado!', off: !!playerBusy(ev.data.at, 120), fn: ev => { let F = FUN.find(f => f.id === ev.data.f); agAdd({kind: 'encontro', r: ev.r, label: F.n + ' com ' + evNm(ev.r), lugar: F.n, X: F.X, Z: F.Z, at: ev.data.at, dur: 120, cost: F.a[0][2], ref: ev.id}); return 'Marcado' }},
  {id: 'recusar', t: 'Não vai dar', decline: true, fn: ev => { trustAdd(ev.r, -1); memAdd(ev.r, 'recusou', {o: 'sair'}); return 'Você recusou' }}
 ]
})

// ---------- pessoa com compromisso em conflito (mudou de emprego ou de turno) ----------
evDef('remarcar', {
 imp: false, title: ev => evNm(ev.r) + ' precisa remarcar',
 txt: ev => { let a = AG.list.find(q => q.id === ev.data.ag); return evNm(ev.r) + ': "Não vou conseguir ' + (a ? whenTxt(a.at) : '') + ', agora estou ' + ev.data.why + '. Remarca?"' },
 exp: 20 * 60,
 opts: ev => {
  let a = AG.list.find(q => q.id === ev.data.ag); if (!a) return [{id: 'ok', t: 'Ok', fn: () => 'Ok'}]
  let F = FUN.find(f => f.n === a.lugar), na = ev.data.na ?? (ev.data.na = agFirstFree(ev.r, a.dur, 3, F, null, 9))
  return [
   na != null ? {id: 'remarcar', t: 'Remarcar para ' + whenTxt(na), fn: ev => { let c = Object.assign({}, a, {st: 'marcado', at: na, made: absNow()}); delete c.id; let b = agAdd(c); a.st = 'remarcado'; return 'Remarcado para ' + whenTxt(b.at) }} : null,
   {id: 'cancelar', t: 'Cancelar (sem problema)', decline: true, fn: ev => { a.st = 'cancelado'; vidaNote('Encontro com ' + evNm(ev.r) + ' cancelado: ' + ev.data.why + '.'); return 'Cancelado' }}
  ]
 },
 onExpire: ev => { let a = AG.list.find(q => q.id === ev.data.ag); if (a) a.st = 'cancelado'; return 'Cancelado' }
})

// ===================== história: o mecânico do Cocotá que quer a própria oficina =====================
// Etapas (EVQ.story.mec): conhecer → contato → galpão (ajuda marcada) → ajudou | faltou | recusou →
// sociedade (sócio | outro) → aberta. Toda escolha deixa rastro: memória, confiança, diário, notícia.
function mecPick() {
 let S = EVQ.story
 if (S.mecR !== undefined && S.mecR >= 0) return S.mecR
 let P = POP, l = []
 for (let r of P.workers) { let T = TT[P.rTitle[r]]; if (T && /^Mecânico$/.test(T.n) && P.rAge[r] >= 25 && P.rAge[r] <= 55) l.push(r) }
 if (!l.length) for (let r of P.workers) { let T = TT[P.rTitle[r]]; if (T && /mecân/i.test(T.n)) l.push(r) }
 let pref = l.filter(r => /Cocot/i.test(npcBairro(r))); if (pref.length) l = pref
 l.sort((a, b) => a - b)
 return S.mecR = l.length ? l[Math.floor(srand('mec') * l.length)] : -1
}
function mecShopName() { let r = EVQ.story.mecR; return 'Oficina d' + (popName(r).fem ? 'a ' : 'o ') + popName(r).first }
function mecStage(s) { EVQ.story.mec = s; EVQ.story.t = CLK.day; emit('STORY_STEP', {story: 'mec', stage: s}) }
evDef('mec_conhecer', {
 story: true, imp: false,
 pre: c => !EVQ.story.mec && c.slot === 13 * 60 && mecPick() >= 0 && (EVQ.story.retry || 0) <= c.day,
 gen: c => ({r: mecPick()}),
 title: ev => 'Um mecânico do Cocotá',
 txt: ev => 'No grupo do bairro, ' + popName(ev.r).full + ', ' + lc1(jobInfo(ev.r).txt) + ', se ofereceu para olhar carros de vizinhos. Dizem que ' + evEle(ev.r) + ' sonha abrir a própria oficina.',
 exp: 30 * 60,
 opts: ev => [
  {id: 'contato', t: 'Salvar o contato', fn: ev => {
   let R = vidaRel(ev.r); if (R.st < 1) R.st = 1; vidaAff(ev.r, 8, true); memAdd(ev.r, 'conheceu', {lugar: 'grupo do bairro'})
   npcX(ev.r).goal = 'abrir a própria oficina'; mecStage('contato')
   vidaNote('Salvou o contato de ' + R.n + ', mecânic' + (popName(ev.r).fem ? 'a' : 'o') + ' do Cocotá.'); return evNm(ev.r) + ' está nos seus contatos'
  }},
  {id: 'depois', t: 'Agora não', decline: true, fn: () => { EVQ.story.retry = CLK.day + 2; return 'Fica para outra hora' }}
 ],
 onExpire: () => { EVQ.story.retry = CLK.day + 2 }
})
evDef('mec_galpao', {
 story: true, imp: true,
 pre: c => EVQ.story.mec === 'contato' && c.day >= EVQ.story.t + 1 && c.slot !== 18 * 60 && !EVQ.list.some(e => e.def === 'mec_galpao' && e.st === 'available') && evImpToday() < EV_MAX_IMP,
 gen: c => { let r = mecPick(), a = agFirstFree(r, 150, 3, null, [9, 10, 15, 17, 19], 'first'); if (a == null) return null; let [X, Z] = doorOf(homeOf(r)); return {r, at: a, X, Z} },
 title: ev => evNm(ev.r) + ' pede uma força',
 txt: ev => evNm(ev.r) + ': "Achei um galpão perto de casa para a oficina! Me ajuda a arrumar ' + whenTxt(ev.data.at) + '? Umas duas horas e meia."' + (playerBusy(ev.data.at, 150) ? ' · conflito: ' + playerBusy(ev.data.at, 150) : ''),
 exp: 12 * 60,
 opts: ev => [
  {id: 'aceitar', t: 'Prometo que vou', off: !!playerBusy(ev.data.at, 150), fn: ev => { agAdd({kind: 'ajuda', r: ev.r, label: 'Ajudar ' + evNm(ev.r) + ' no galpão', com: 'a arrumar o galpão', lugar: 'o galpão', X: ev.data.X, Z: ev.data.Z, at: ev.data.at, dur: 150, ref: 'mec'}); mecStage('galpao'); return 'Prometido: está na agenda' }},
  {id: 'recusar', t: 'Não vou poder', decline: true, fn: ev => { memAdd(ev.r, 'recusou', {o: 'ajudar no galpão'}); trustAdd(ev.r, -3); mecStage('recusou'); EVQ.story.open = CLK.day + 4; return evNm(ev.r) + ' vai procurar outra pessoa' }}
 ],
 onExpire: ev => { mecStage('recusou'); EVQ.story.open = CLK.day + 4; return 'Ficou sem resposta' }
})
subscribe('APPT_ATTENDED', e => { if (e.ref === 'mec' && EVQ.story.mec === 'galpao') { skGain('mecanica', 3, 'galpão'); mecStage('ajudou'); vidaNote('O galpão de ' + evNm(e.r) + ' ficou pronto para virar oficina.') } })
subscribe('APPT_MISSED', e => { if (e.ref === 'mec' && EVQ.story.mec === 'galpao') { mecStage('faltou'); EVQ.story.open = CLK.day + 4; vidaNote(evNm(e.r) + ' arrumou o galpão sem você e vai buscar outro sócio.') } })
subscribe('APPT_CANCELLED', e => { if (e.ref === 'mec' && EVQ.story.mec === 'galpao') { mecStage('recusou'); EVQ.story.open = CLK.day + 4 } })
evDef('mec_sociedade', {
 story: true, imp: true,
 pre: c => EVQ.story.mec === 'ajudou' && c.day >= EVQ.story.t + 1 && npcTrust(mecPick()) >= 20 && !EVQ.list.some(e => e.def === 'mec_sociedade' && e.st === 'available') && evImpToday() < EV_MAX_IMP,
 gen: c => ({r: mecPick(), v: skLevel('negociacao') >= 75 ? 1200 : 1500}),
 title: ev => evNm(ev.r) + ' quer você de sócio',
 txt: ev => evNm(ev.r) + ': "Depois daquela ajuda, confio em você. Entra comigo na ' + mecShopName() + '? Preciso de ' + money(ev.data.v) + ' para as ferramentas; você fica com 30% do lucro."',
 exp: 3 * 1440,
 opts: ev => [
  {id: 'socio', t: 'Entrar como sócio · ' + money(ev.data.v), off: DI.money < ev.data.v, fn: ev => {
   transact({id: 'ev:' + ev.id + ':socio', amountCents: -ev.data.v * 100, category: 'negocio', source: 'evento', note: 'Sociedade na ' + mecShopName()})
   memAdd(ev.r, 'sociedade', {o: 'a ' + mecShopName()}); trustAdd(ev.r, 10); respAdd(ev.r, 8); mecStage('socio'); EVQ.story.open = CLK.day + 3; EVQ.story.cota = .3
   vidaNote('Virou sócio de ' + VIDA.rel[ev.r].n + ' na ' + mecShopName() + ' (' + money(ev.data.v) + ').'); return 'Sociedade fechada: inauguração em 3 dias'
  }},
  {id: 'socio_menor', t: 'Entrar com ' + money(500) + ' (10% do lucro)', off: DI.money < 500, fn: ev => {
   transact({id: 'ev:' + ev.id + ':socio', amountCents: -50000, category: 'negocio', source: 'evento', note: 'Cota pequena na ' + mecShopName()})
   memAdd(ev.r, 'sociedade', {o: 'a ' + mecShopName()}); trustAdd(ev.r, 6); respAdd(ev.r, 4); mecStage('socio'); EVQ.story.open = CLK.day + 3; EVQ.story.cota = .1
   vidaNote('Entrou com uma cota pequena na ' + mecShopName() + ' (' + money(500) + ').'); return 'Sociedade fechada (10%): inauguração em 3 dias'
  }},
  {id: 'nao', t: 'Não, obrigado', decline: true, fn: ev => { memAdd(ev.r, 'sem_socio', {}); mecStage('outro'); EVQ.story.open = CLK.day + 4; return evNm(ev.r) + ' vai buscar outro sócio' }}
 ],
 onExpire: ev => { memAdd(ev.r, 'sem_socio', {}); mecStage('outro'); EVQ.story.open = CLK.day + 4; return 'Sem resposta: ' + evNm(ev.r) + ' buscou outro sócio' }
})
// inauguração: notícia, lugar no mapa, lembrança; sócio recebe a parte do lucro toda segunda
subscribe('DAY_STARTED', () => {
 let S = EVQ.story, r = S.mecR
 if (r === undefined || r < 0 || S.open === undefined || CLK.day < S.open || S.opened) return
 if (!['socio', 'outro', 'recusou', 'faltou'].includes(S.mec)) return
 S.opened = CLK.day; let sock = S.mec === 'socio'
 let [X, Z] = doorOf(homeOf(r)); S.places = (S.places || []).filter(p => p.id !== 'mec').concat([{id: 'mec', ic: '🔧', n: mecShopName(), X, Z}])
 let txt = 'Inaugurada a ' + mecShopName() + ' no ' + npcBairro(r) + '. ' + popName(r).full + ' realizou o sonho' + (sock ? ' em sociedade com você' : ' com um sócio do bairro') + '.'
 POP.news = [{day: CLK.day, txt}].concat(POP.news || []).slice(0, 60)
 memAdd(r, 'conquista', {t: 'Abriu a ' + mecShopName(), actor: 'npc'})
 vidaNote(txt); mecStage(sock ? 'aberta' : 'aberta_outro')
 setTimeout(() => toast('📰 ' + txt), 600)
})
subscribe('DAY_STARTED', () => {
 let S = EVQ.story; if (S.mec !== 'aberta' || CLK.day % 7 !== 0) return
 let wk = Math.floor(CLK.day / 7), lucro = 500 + Math.round(srand('mecLucro', wk) * 60) * 10, parte = Math.round(lucro * (S.cota || .3) * (skLevel('administracao') >= 75 ? 1.1 : 1))
 if (transact({id: 'mec:div:' + wk, amountCents: parte * 100, category: 'negocio', source: 'oficina', note: Math.round((S.cota || .3) * 100) + '% do lucro da ' + mecShopName()})) { vidaNote('Sua parte na ' + mecShopName() + ': ' + money(parte) + '.'); S.lucro = (S.lucro || 0) + parte }
})
