// ===================== P1 · celular: Agenda, ficha do contato, convites =====================
PH_ICON.agenda = '📌'
var CONT_SEL = null
const TALK_EXT = []            // (w, opções) → acrescenta opções na conversa cara a cara

function agRowTxt(a) {
 let K = AG_KIND[a.kind] || {ic: '📌'}, d = Math.hypot(a.X - x, a.Z - t)
 return K.ic + ' <b>' + a.label + '</b><br><small>' + whenTxt(a.at) + ' · ' + (a.dur >= 60 ? Math.round(a.dur / 6) / 10 + ' h' : a.dur + ' min') + ' · ' + kmTxt(d) + (a.cost ? ' · ' + money(a.cost) : '') + (a.pay ? ' · +' + money(a.pay) : '') + '</small>'
}
const AG_ST = {feito: '✓ foi', faltou: '✗ faltou', desmarcado: 'desmarcou', cancelado: 'cancelado', remarcado: 'remarcado', conflito: 'aguardando remarcar'}

PH_EXT.push((tab, h, {btn, acts, row}) => {
 if (tab !== 'agenda' || !VIDA.on) return h
 let pend = evPending(), ag = AG.list.filter(a => a.st === 'marcado').sort((a, b) => a.at - b.at)
 h += '<h3>Agenda</h3><p><small>Convites, propostas e compromissos. Nada acontece sem você escolher; quem tem prazo expira. No dia e na hora, vá até o lugar e aperte F (ou o botão de ação). Faltar sem avisar quebra a confiança; desmarcar antes custa pouco.</small></p>'
 h += '<h4>Convites e propostas (' + pend.length + ')</h4>'
 if (!pend.length) h += '<p>Nenhum convite agora. Eles chegam às 8h, 13h e 18h, conforme sua vida e a dos seus contatos.</p>'
 pend.forEach((ev, k) => {
  let r = ev.r
  h += '<div class=card>' + (r >= 0 ? npcPortrait(r, 56) : '') + '<b>' + evTitle(ev) + '</b><br><small>' + evText(ev) + '<br>Prazo: ' + whenTxt(ev.exp) + '</small>'
  evOpts(ev).forEach((o, j) => { h += btn('ev' + k + '_' + j, o.t, o.off ? 'dim' : o.decline ? 'warn' : ''); acts['ev' + k + '_' + j] = () => { if (o.off) return toast('Não dá agora: ' + o.t); let res = evResolve(ev.id, o.id); if (res) toast(res); vidaTabs() } })
  h += '</div>'
 })
 h += '<h4>Compromissos (' + ag.length + ')</h4>'
 if (!ag.length) h += '<p>Nenhum compromisso marcado. Convide alguém pela ficha do contato (aba Contatos).</p>'
 ag.forEach((a, k) => {
  let now = absNow(), here = now >= a.at - 20 && now <= a.at + (a.grace || 60)
  h += '<div class=card>' + (a.r >= 0 && !a.noNpc ? npcPortrait(a.r, 56) : '') + agRowTxt(a) + (here ? '<small class=where>É agora! Vá até o lugar e aperte F.</small>' : '') + btn('agG' + k, '🧭 GPS') + (here && Math.hypot(a.X - x, a.Z - t) < 25 ? btn('agF' + k, 'Cheguei') : '') + btn('agX' + k, 'Desmarcar', 'warn') + '</div>'
  acts['agG' + k] = () => gpsSet(a.X, a.Z, a.label)
  acts['agF' + k] = () => { vidaPhone(false); agAttend(a) }
  acts['agX' + k] = () => vidaAsk('Desmarcar?', a.label + ' · ' + whenTxt(a.at) + '. ' + (a.at - absNow() < 180 ? 'Em cima da hora: a confiança cai mais.' : 'Com antecedência: a pessoa entende.'), [{t: 'Desmarcar', fn: () => { agCancel(a); vidaPhone(true) }}, {t: 'Manter', fn: () => vidaPhone(true)}])
 })
 let deb = EVQ.debts.filter(d => !d.done)
 if (deb.length) {
  h += '<h4>Dinheiro a receber</h4>'
  deb.forEach((d, k) => { h += '<div class=card>' + npcPortrait(d.r, 56) + '<b>' + VIDA.rel[d.r].n + '</b> · ' + money(d.v) + '<br><small>devolve até ' + DOW_TXT[d.due % 7].toLowerCase() + (d.tries ? ' (já pediu mais prazo)' : '') + '</small>' + btn('dbF' + k, 'Perdoar a dívida') + '</div>'; acts['dbF' + k] = () => { debtForgive(d); vidaTabs() } })
 }
 let S = EVQ.story
 if (S.mec && S.mecR >= 0) {
  const ST = {contato: 'Você tem o contato. Converse para se aproximar.', galpao: 'Você prometeu ajudar no galpão.', ajudou: 'Você ajudou a arrumar o galpão.', faltou: 'Você faltou à ajuda no galpão.', recusou: 'Você não pôde ajudar no galpão.', socio: 'Vocês são sócios: inauguração em breve.', outro: 'Buscou outro sócio.', aberta: 'Oficina aberta: você é sócio (' + Math.round((S.cota || .3) * 100) + '% do lucro, toda segunda).', aberta_outro: 'Oficina aberta com outro sócio.'}
  h += '<h4>Histórias</h4><div class=card>' + npcPortrait(S.mecR, 56) + '<b>🔧 O sonho d' + (popName(S.mecR).fem ? 'a ' : 'o ') + popName(S.mecR).first + '</b><br><small>' + (ST[S.mec] || '') + (S.lucro ? ' · já rendeu ' + money(S.lucro) : '') + '</small></div>'
 }
 let hist = EVQ.list.filter(e => e.st !== 'available').slice(0, 10), agH = AG.list.filter(a => a.st !== 'marcado').slice(0, 10)
 if (hist.length || agH.length) {
  h += '<h4>Histórico</h4><ul class=log>' + hist.map(e => '<li><i>D' + (e.day + 1) + '</i> ' + evTitle(e) + ': ' + (e.st === 'expired' ? 'expirou' : '') + (e.res && e.st !== 'expired' ? e.res : e.st === 'expired' && e.res !== 'Passou do prazo' ? ' · ' + e.res : '') + '</li>').join('') +
   agH.map(a => '<li><i>D' + (dayOf(a.at) + 1) + ' ' + clockTxt(minOf(a.at)) + '</i> ' + a.label + ': ' + (AG_ST[a.st] || a.st) + '</li>').join('') + '</ul>'
 }
 return h
})
// Hoje: próximo compromisso e convites pendentes
PH_EXT.push((tab, h, {btn, acts}) => {
 if (tab !== 'hoje' || !VIDA.on) return h
 let nx = agNext(), n = evPending().length
 if (!nx && !n) return h
 let b = '<p>📌 ' + (nx ? '<b>Próximo:</b> ' + nx.label + ' · ' + whenTxt(nx.at) : '') + (n ? (nx ? '<br>' : '') + '<b>' + n + ' convite' + (n > 1 ? 's' : '') + ' esperando resposta</b>' : '') + '</p>' + btn('goAg', 'Abrir agenda')
 acts.goAg = () => { vTab = 'agenda'; vidaTabs() }
 let i = h.indexOf('<h4>Diário'); return i >= 0 ? h.slice(0, i) + b + h.slice(i) : h + b
})

// ---------- ficha do contato ----------
PH_EXT.push((tab, h, {btn, acts, row}) => {
 if (tab !== 'cont' || !VIDA.on || CONT_SEL === null) return h
 let r = CONT_SEL, R = VIDA.rel[r]; if (!R) { CONT_SEL = null; return h }
 let X = npcX(r), wn = ondeEsta(r), d = Math.hypot(wn.X - x, wn.Z - t), nm = popName(r), sb = sabeTxt(r), know = (R.know || []).length
 let H = '<h3>' + R.n + '</h3>' + btn('cBack', '◀ Contatos')
 acts.cBack = () => { CONT_SEL = null; vidaTabs() }
 H += '<div class="card ficha">' + npcPortrait(r, 120) + '<b>' + R.n + '</b> · ' + POP.rAge[r] + ' anos<br><small>' + npcBond(r) + ' · mora no ' + npcBairro(r) + '</small><small class=where>📍 ' + wn.txt + ' · ' + kmTxt(d) + '</small></div>'
 const pc = (v, lo, hi) => Math.max(0, Math.min(100, (v - lo) / (hi - lo) * 100))
 H += '<div class=kv>' + row('Afinidade ' + Math.round(R.a), bar(pc(R.a, -100, 100))) + row('Confiança ' + Math.round(X.tr), bar(pc(X.tr, -100, 100))) + row('Respeito ' + Math.round(X.rs), bar(pc(X.rs, -100, 100))) + '</div>'
 H += '<p><small><span class=lb>Rotina:</span> ' + npcRoutineTxt(r) + '<br><span class=lb>Jeito:</span> ' + (know >= 2 || R.a >= 40 ? traitTxt(r) : 'converse mais para descobrir') +
  (X.goal && (know >= 1 || EVQ.story.mecR === r) ? '<br><span class=lb>Sonho:</span> ' + X.goal : '') + '</small></p>'
 H += sb ? '<p><small class=know>Você sabe: ' + sb + '</small></p>' : ''
 // ações
 let busyNow = npcBusy(r, CLK.day, CLK.min)
 H += btn('cTalk', d < 8 ? '💬 Conversar' : '📍 Ir conversar') + (R.st >= 1 ? btn('cCall', '📞 Telefonar' + (busyNow ? ' (' + busyNow.split(' até')[0] + ')' : ''), busyNow || R.called === CLK.day ? 'dim' : '') : '') +
  (R.st >= 1 ? btn('cInv', '🎉 Convidar') + btn('cMeet', '☕ Marcar encontro') + btn('cHelp', '🤝 Oferecer ajuda') : '<p><small>Peça o telefone numa conversa para poder ligar e convidar.</small></p>') + btn('cHome', '🏠 GPS: onde mora') + btn('cMap', '🗺 Ver no mapa')
 acts.cTalk = () => { if (d < 8) { let w = walkers.find(q => q.res === r); if (w) { vidaPhone(false); vidaTalk(w, [[nm.first, 'Oi!']], 'Tudo bem?'); return } } vidaSeguir(r, false) }
 acts.cCall = () => {
  if (R.called === CLK.day) return toast('Vocês já se falaram hoje.')
  if (busyNow) return toast(nm.first + ' não atende: está ' + busyNow + '.')
  R.called = CLK.day; TALKING = r; vidaAff(r, 3); TALKING = null; VIDA.humor = Math.min(100, VIDA.humor + 2); skGain('comunicacao', .5, 'ligação')
  let rm = npcRemember(r); toast('📞 ' + nm.first + ': "' + (rm || 'Que bom que ligou!') + '"'); vidaTabs()
 }
 acts.cInv = () => invFlow(r, 'convite'); acts.cMeet = () => invFlow(r, 'encontro'); acts.cHelp = () => helpFlow(r)
 acts.cHome = () => { let [hx, hz] = doorOf(homeOf(r)); gpsSet(hx, hz, 'Casa de ' + R.n) }
 acts.cMap = () => vidaSeguir(r, true)
 // compromissos com essa pessoa
 let ag = AG.list.filter(a => a.r === r && a.st === 'marcado')
 if (ag.length) H += '<h4>Marcado com ' + nm.first + '</h4>' + ag.map(a => '<div class=card>' + agRowTxt(a) + '</div>').join('')
 // memórias
 H += '<h4>Lembranças (' + X.mem.length + ')</h4>' + (X.mem.length ? '<ul class=log>' + X.mem.slice(0, 10).map(m => '<li><i>D' + (m.day + 1) + '</i> ' + (m.impact > 0 ? '🙂 ' : m.impact < 0 ? '🙁 ' : '') + memText(m) + '</li>').join('') + '</ul>' : '<p><small>Ainda não há lembranças marcantes.</small></p>')
 return H
})
// convite: escolher lugar e horário vendo quem está livre
function invFlow(r, kind) {
 let nm = popName(r), R = VIDA.rel[r]
 if (AG.list.some(a => a.r === r && a.st === 'marcado')) return toast('Vocês já têm algo marcado. Veja na Agenda.')
 let places
 if (kind === 'encontro') { let [hx, hz] = doorOf(homeOf(r)); places = [{n: 'a praça perto da casa ' + (nm.fem ? 'dela' : 'dele'), X: hx, Z: hz, cost: 0, dur: 60}] }
 else {
  let [hx, hz] = doorOf(homeOf(r))
  places = funList().map(F => ({F, n: F.n, ic: F.ic, X: F.X, Z: F.Z, cost: F.a[0][2], dur: Math.max(60, Math.min(150, F.a[0][1])), d: Math.hypot(F.X - hx, F.Z - hz)})).sort((a, b) => a.d - b.d).slice(0, 6)
 }
 const pick = P => {
  let sl = agSlots(r, P.dur, 2, P.F, [10, 12, 15, 18, 19, 20]).slice(0, 12)
  vidaAsk((P.ic || '☕') + ' ' + P.n + ' com ' + nm.first, 'Escolha o horário. ✓ = vocês dois livres.', sl.map(s => ({
   t: (s.ok ? '✓ ' : '✗ ') + whenTxt(s.a) + (s.ok ? '' : ' · ' + (s.cl || (s.nb ? nm.first + ' ' + s.nb : 'você: ' + s.pb))),
   fn: () => {
    if (!s.ok) { toast(s.nb ? nm.first + ' não pode: ' + s.nb + '.' : s.cl ? 'Fechado nesse horário.' : 'Você não pode: ' + s.pb + '.'); return pick(P) }
    let tr = npcX(r).tr, tt = npcTraits(r), p = .2 + R.a / 140 + tr / 220 + tt.soc / 350 + (skLevel('comunicacao') >= 75 ? .25 : 0)
    if (srand('inv', r, s.a, CLK.day) < p) {
     agAdd({kind: 'encontro', r, label: (kind === 'encontro' ? 'Encontro com ' : P.n + ' com ') + nm.first, lugar: P.n, X: P.X, Z: P.Z, at: s.a, dur: P.dur, cost: P.cost})
     say([[nm.first, ['Fechado! ', 'Bora! ', 'Combinado! '][Math.floor(srand('ok', r, s.a) * 3)] + whenTxt(s.a) + ', n' + P.n.replace(/^(o|a) /, '') + '. Não vai me dar bolo, hein!']])
    } else say([[nm.first, ['Ah, nesse dia não vai rolar… quem sabe outra vez.', 'Tô meio sem grana e sem tempo, fica pra próxima.', 'Melhor não, valeu pelo convite!'][Math.floor(srand('no', r, s.a) * 3)]]])
   }
  })).concat([{t: 'Voltar', fn: () => vidaPhone(true)}]))
 }
 if (places.length === 1) return pick(places[0])
 vidaAsk('Convidar ' + nm.first, 'Para onde?', places.map(P => ({t: P.ic + ' ' + P.n + (P.cost ? ' · ' + money(P.cost) : ' · grátis'), fn: () => pick(P)})).concat([{t: 'Voltar', fn: () => vidaPhone(true)}]))
}
// ajudar: a pessoa diz no que precisa (sem inventar segredos) e quando pode
function helpFlow(r) {
 let nm = popName(r)
 if (AG.list.some(a => a.r === r && a.st === 'marcado')) return toast('Vocês já têm algo marcado. Veja na Agenda.')
 let X = npcX(r)
 if (X.helped !== undefined && CLK.day - X.helped < 4) return say([[nm.first, 'Valeu, mas por enquanto tá tudo certo aqui!']])
 let com = ['com a mudança dos móveis', 'a consertar o portão', 'com as compras do mês', 'a pintar a sala', 'a montar um armário'][Math.floor(srand('help', r, Math.floor(CLK.day / 4)) * 5)]
 if (npcX(r).goal && EVQ.story.mecR === r && EVQ.story.mec === 'contato') com = 'a pensar na oficina'
 let a = agFirstFree(r, 120, 3, null, [9, 10, 15, 17, 19], 5)
 if (a == null) return say([[nm.first, 'Essa semana tá corrida, não consigo marcar nada. Mas obrigado!']])
 let [hx, hz] = doorOf(homeOf(r))
 vidaAsk('Ajudar ' + nm.first, nm.first + ': "Se puder me ajudar ' + com + ', ' + whenTxt(a) + ' seria ótimo (2 horas)."', [
  {t: 'Combinado', fn: () => { X.helped = CLK.day; agAdd({kind: 'ajuda', r, label: 'Ajudar ' + nm.first, com, lugar: 'a casa ' + (nm.fem ? 'dela' : 'dele'), X: hx, Z: hz, at: a, dur: 120}); vidaPhone(true) }},
  {t: 'Outro dia', fn: () => vidaPhone(true)}])
}
// conversa cara a cara: convidar dali mesmo
TALK_EXT.push((w, o) => {
 let r = w.res, R = VIDA.rel[r]; if (!R || R.st < 1) return
 o.push({t: '🎉 Convidar para sair', fn: () => invFlow(r, 'convite')})
 if (EVQ.story.mecR === r && EVQ.story.mec === 'contato' && !npcX(r).goalTold) o.push({t: 'Perguntar sobre a oficina', fn: () => { npcX(r).goalTold = true; vidaAff(r, 3, true); say([[popName(r).first, 'Meu sonho é ter a minha própria oficina. Já tenho cliente, falta espaço e ferramenta. Um dia sai!']]) }})
})
// botão "Ficha" em cada contato
{
 let st = document.createElement('style')
 st.textContent = '#vPhone .card.ficha{padding-left:12px!important;min-height:124px}#vPhone .card.ficha>.spr.pt{float:left;margin:0 12px 4px 0}#vBody .lb{color:#E5B85B;font-weight:bold}'
 document.head.appendChild(st)
}
