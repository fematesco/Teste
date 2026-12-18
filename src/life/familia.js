// ===================== P3 · família, idade, aposentadoria e sucessão =====================
// Calendário biológico configurável (padrão: 28 dias de jogo = 1 ano de idade). Idade do jogador
// (editável nos 3 primeiros dias), fases dos filhos (bebê, criança, adolescente, adulto) com
// compromissos, gastos e conversas próprios. Agenda e gostos de cada pessoa da família, tarefas
// planejadas juntos na Agenda (remarcar com antecedência quase não pesa). Aposentadoria opcional e
// sucessão: jogar como um filho adulto, mantendo mundo, laços, histórico e patrimônio (com backup).
var FAM = {dpa: 28, idade0: 25, apos: null, aposIdade: 65, gen: 1, hist: [], migr: 1, aniv: -1, irmaos: [], ult: {}}
savePart('familia', () => FAM,
 d => { FAM = Object.assign({dpa: 28, idade0: 25, apos: null, aposIdade: 65, gen: 1, hist: [], migr: 0, aniv: -1, irmaos: [], ult: {}}, d || {}) },
 () => { FAM = {dpa: 28, idade0: 25, apos: null, aposIdade: 65, gen: 1, hist: [], migr: 1, aniv: -1, irmaos: [], ult: {}} })
const FAM_FASE = [[0, 'bebê', '👶'], [3, 'criança', '🧒'], [12, 'adolescente', '🧑'], [18, 'adulto', '🧑‍🦱']]
const FAM_COMIDA = ['feijoada', 'peixe frito', 'macarrão ao molho', 'moqueca', 'frango assado', 'arroz com legumes', 'omelete']
// saves antigos: filhos nasceram no calendário velho (12 dias = 1 ano). Preserva a idade atual.
function famEnsure() {
 if (FAM.migr || typeof VIDA === 'undefined' || !VIDA.on) return
 for (let k of VIDA.kids || []) { let age = (CLK.day - k.born) / 12; k.born = Math.round(CLK.day - age * FAM.dpa) }
 FAM.migr = 1
}
function idadeExata(day) { return FAM.idade0 + (day ?? CLK.day) / FAM.dpa }
function idadeJog() { return Math.floor(idadeExata()) }
function kidAgeX(k) { famEnsure(); return (CLK.day - k.born) / FAM.dpa }
function kidAge(k) { return Math.max(0, Math.floor(kidAgeX(k))) }
function kidFase(k) { let a = kidAgeX(k), f = FAM_FASE[0]; for (let q of FAM_FASE) if (a >= q[0]) f = q; return f }
function famDiasAte(k, anos) { return Math.max(0, Math.ceil(k.born + anos * FAM.dpa - CLK.day)) }
// muda a escala mantendo a idade de todo mundo
function famSetDpa(n) {
 famEnsure()
 let me = idadeExata()
 for (let k of VIDA.kids) { let a = kidAgeX(k); k.born = Math.round(CLK.day - a * n) }
 FAM.dpa = n; FAM.idade0 = me - CLK.day / n
}
// gostos (fixos por pessoa): lugar favorito e comida favorita
function famGosto(seed, fase) {
 let ok = fase === 'criança' ? ['pipa', 'cinepraca', 'clube', 'boliche', 'skate'] : fase === 'adolescente' ? ['skate', 'boliche', 'futevolei', 'palco', 'karaoke', 'clube'] : fase === 'bebê' ? ['mirante', 'clube'] : null
 let l = funList().filter(F => !ok || ok.includes(F.id)), F = l[Math.floor(hh(seed, 1201) * l.length)]
 return {F, comida: FAM_COMIDA[Math.floor(hh(seed, 1202) * FAM_COMIDA.length)]}
}
// onde está agora e a rotina do dia
function famOnde(m) {
 let h = CLK.min, wd = CLK.day % 7 < 5
 if (m.r >= 0) return npcBusy(m.r, CLK.day, h) || (h >= 22 * 60 || h < 6 * 60 ? 'dormindo em casa' : 'livre')
 let f = m.fase
 if (h >= 22 * 60 || h < 6 * 60 + 30) return 'dormindo'
 if (f === 'bebê') return h >= 13 * 60 && h < 15 * 60 ? 'tirando a soneca' : 'em casa'
 if ((f === 'criança' || f === 'adolescente') && wd && h >= 7 * 60 && h < 12 * 60 + 30) return 'na escola até 12h30'
 if (f === 'adulto' && wd && h >= 8 * 60 && h < 17 * 60) return 'trabalhando ou estudando até 17h'
 if (f === 'adolescente' && h >= 16 * 60 && h < 18 * 60 && hh(m.seed, CLK.day, 1203) < .5) return 'com os amigos na praça'
 return 'em casa'
}
function famMembros() {
 famEnsure()
 let V = VIDA, out = []
 if (V.spouse >= 0) { let nm = popName(V.spouse); out.push({r: V.spouse, n: nm.first, quem: nm.fem ? 'esposa' : 'marido', fase: 'adulto', ic: '💑', seed: V.spouse * 13 + 7, idade: POP.rAge[V.spouse]}) }
 for (let k of V.kids) { let f = kidFase(k); out.push({r: -1, k, n: k.name, quem: k.fem ? 'filha' : 'filho', fase: f[1], ic: f[2], seed: k.born * 7 + 3 + k.name.length, idade: kidAge(k)}) }
 return out
}
// ---------- gastos com os filhos por fase ----------
const FAM_CUSTO = {'bebê': 170, 'criança': 130, 'adolescente': 160, 'adulto': 0}
let vidaWeekBills22 = vidaWeekBills
vidaWeekBills = function () {
 let b = vidaWeekBills22.apply(this, arguments)
 try {
  let i = b.findIndex(q => /^(Filhos: escola|Pensão dos filhos)/.test(q[0]))
  if (i >= 0) {
   let k = VIDA.kids.map(kidFase), v = VIDA.pensao ? k.filter(f => f[1] !== 'adulto').length * 190 : k.reduce((a, f) => a + FAM_CUSTO[f[1]], 0)
   let txt = VIDA.pensao ? 'Pensão dos filhos menores' : 'Filhos: ' + [...new Set(k.filter(f => f[1] !== 'adulto').map(f => f[1] === 'bebê' ? 'fraldas e leite' : f[1] === 'criança' ? 'escola e roupa' : 'escola, lanche e passagem'))].join(', ')
   if (v > 0) b[i] = [txt, v]; else b.splice(i, 1)
  }
  if (FAM.apos && VIDA.job == null) { /* aposentadoria entra como renda, não como conta */ }
 } catch (e) { console.error(e) }
 return b
}
// ---------- viradas: aniversários, fases, aposentadoria ----------
function famNews(txt) { try { let b = homeInfo(VIDA.home.i).bairro; POP.news = [{day: CLK.day, txt, b}].concat(POP.news || []).slice(0, 60) } catch (e) {} }
function famDia() {
 if (!VIDA.on) return
 famEnsure()
 let me = idadeJog()
 if (FAM.ult.me !== undefined && me > FAM.ult.me) { VIDA.humor = Math.min(100, VIDA.humor + 10); vidaNote('🎂 Hoje você faz ' + me + ' anos!'); toast('🎂 Feliz aniversário! ' + me + ' anos') }
 FAM.ult.me = me
 for (let k of VIDA.kids) {
  let key = k.name + ':' + k.born, a = kidAge(k), f = kidFase(k)[1], u = FAM.ult[key]
  if (u && a > u.a) { vidaNote('🎂 ' + k.name + ' fez ' + a + ' anos.'); if (temFamilia()) vidaFam(3) }
  if (u && f !== u.f) {
   const T = {'criança': ' já anda, fala tudo e vai começar na escola.', 'adolescente': ' virou adolescente: quer mais liberdade, mesada e sair com os amigos.', 'adulto': ' fez 18 anos: agora é adulto e pode trabalhar, estudar e até assumir a família (sucessão).'}
   vidaNote(kidFase(k)[2] + ' ' + k.name + T[f]); toast(kidFase(k)[2] + ' ' + k.name + ' agora é ' + f)
   famNews('👨‍👩‍👧 ' + k.name + ', ' + (k.fem ? 'filha' : 'filho') + ' de ' + (VIDA.name === 'Você' ? 'um morador' : VIDA.name) + ', agora é ' + f + '.')
   emit('KID_PHASE', {name: k.name, fase: f})
  }
  if (!u) famNews('👶 Nasceu ' + k.name + ', a família de ' + (VIDA.name === 'Você' ? 'um morador' : VIDA.name) + ' cresceu.')
  FAM.ult[key] = {a, f}
 }
 // aposentadoria: entra toda segunda
 if (FAM.apos && CLK.day % 7 === 0 && FAM.apos.pago !== CLK.day) {
  FAM.apos.pago = CLK.day
  transact({id: 'apos:' + CLK.day, amountCents: Math.round(FAM.apos.sem * 100), category: 'salario', source: 'aposentadoria', note: 'Aposentadoria'})
 }
}
subscribe('DAY_STARTED', () => { try { famDia() } catch (e) { console.error(e) } })
setTimeout(() => { try { if (VIDA.on) { famEnsure(); for (let k of VIDA.kids) { let key = k.name + ':' + k.born; if (!FAM.ult[key]) FAM.ult[key] = {a: kidAge(k), f: kidFase(k)[1]} } if (FAM.ult.me === undefined) FAM.ult.me = idadeJog() } } catch (e) {} }, 4000)
function famAposentar() {
 let J = VIDA.job, sal = J ? J.sal : 1500
 let sem = Math.round(Math.min(2500, Math.max(1412, sal * .7)) * 7 / 30)
 if (J) vidaQuit()
 FAM.apos = {day: CLK.day, sem, pago: -1}
 vidaNote('🏖️ Aposentou-se aos ' + idadeJog() + ' anos. Aposentadoria de ' + money(sem) + ' por semana, toda segunda.')
 famNews('🏖️ ' + (VIDA.name === 'Você' ? 'Um morador' : VIDA.name) + ' se aposentou aos ' + idadeJog() + ' anos.')
 emit('RETIRED', {sem})
}
// ---------- sucessão ----------
function famSucessaoResumo(k) {
 let pat = DI.money + (VIDA.props || []).reduce((a, p) => a + p.price, 0) + (VIDA.home && VIDA.home.own ? VIDA.home.price : 0)
 return 'Você passa a jogar como ' + k.name + ' (' + kidAge(k) + ' anos).\n' +
  '• Continua: o mundo, a casa, ' + (VIDA.car ? 'o carro, ' : '') + (typeof NEG !== 'undefined' && NEG.list.length ? 'os negócios, ' : '') + 'o dinheiro e os imóveis (herança: ' + money(pat) + '), os contatos e o diário.\n' +
  '• Muda: nome e idade; ' + k.name + ' começa sem emprego' + (VIDA.spouse >= 0 ? '; ' + popName(VIDA.spouse).first + ' vira ' + (popName(VIDA.spouse).fem ? 'mãe' : 'pai') + ' (e mora com você)' : '') + '; as competências ficam pela metade (aprendeu em casa); os irmãos seguem na família.\n' +
  '• Antes de trocar, o jogo salva um backup (dá para voltar na aba Jogo).'
}
function famSucessao(k) {
 let V = VIDA
 try { gameSave(true); saveBackup('antes da sucessão') } catch (e) {}
 FAM.hist.push({gen: FAM.gen, nome: V.name, idade: idadeJog(), day: CLK.day, dinheiro: Math.round(DI.money), job: V.job ? V.job.title : null, filho: k.name})
 let idade = kidAgeX(k)
 if (V.job) vidaQuit()
 if (V.spouse >= 0) { let R = vidaRel(V.spouse); R.st = 2; R.par = popName(V.spouse).fem ? 'mãe' : 'pai'; V.spouse = -1 }
 FAM.irmaos = FAM.irmaos.concat(V.kids.filter(q => q !== k).map(q => ({name: q.name, fem: q.fem, born: q.born})))
 V.kids = []; V.preg = null
 V.name = k.name
 FAM.idade0 = idade - CLK.day / FAM.dpa; FAM.gen++; FAM.apos = null; FAM.ult = {me: Math.floor(idade)}
 try { if (typeof SK !== 'undefined') for (let id in SK.v) SK.v[id] = Math.floor(SK.v[id] / 2) } catch (e) {}
 vidaNote('🌱 Nova geração: agora você é ' + k.name + ', ' + Math.floor(idade) + ' anos. A história da família continua.')
 famNews('🌱 ' + k.name + ' assumiu a casa da família.')
 emit('SUCCESSION', {gen: FAM.gen, name: k.name})
 try { big('NOVA GERAÇÃO', 'Agora você é ' + k.name) } catch (e) { toast('Agora você é ' + k.name) }
}
// ---------- tarefas em família (na Agenda) ----------
AG_KIND.familia = {ic: '👨‍👩‍👧', txt: a => a.label + '…'}
function famLivre(at, dur) {
 // todos livres? (cônjuge pela rotina real; crianças em horário de escola não)
 let d = dayOf(at), m = minOf(at), wd = d % 7 < 5
 for (let M of famMembros()) {
  if (M.r >= 0 && npcBusySpan(M.r, at, dur)) return false
  if ((M.fase === 'criança' || M.fase === 'adolescente') && wd && m < 12 * 60 + 30 && m + dur > 7 * 60) return false
 }
 return !playerBusy(at, dur)
}
function famProxHorario(dur, horas, dias) {
 for (let dd = 0; dd <= (dias || 3); dd++) for (let h of horas) {
  let at = absAt(CLK.day + dd, h * 60); if (at < absNow() + 60) continue
  if (famLivre(at, dur)) return at
 }
 return null
}
function famPlanejar(tipo, M) {
 let [hx, hz] = homeDoor(), at, o
 if (tipo === 'jantar') { at = famProxHorario(90, [19.5, 20.5]); o = {kind: 'jantar', label: 'Jantar em família', lugar: 'a casa', X: hx, Z: hz, dur: 90, noNpc: true, r: VIDA.spouse >= 0 ? VIDA.spouse : -1} }
 if (tipo === 'filme') { at = famProxHorario(120, [20, 21]); o = {kind: 'familia', label: 'Noite de filme em casa', lugar: 'a casa', X: hx, Z: hz, dur: 120, noNpc: true, fx: 'filme'} }
 if (tipo === 'dever') { at = famProxHorario(60, [15, 18.5, 19.5]); o = {kind: 'familia', label: 'Ajudar ' + M.n + ' no dever de casa', lugar: 'a casa', X: hx, Z: hz, dur: 60, noNpc: true, fx: 'dever', kid: M.n} }
 if (tipo === 'cuidar') { at = famProxHorario(60, [9, 15, 18]); o = {kind: 'familia', label: 'Cuidar de ' + M.n + ' (banho, papinha e colo)', lugar: 'a casa', X: hx, Z: hz, dur: 60, noNpc: true, fx: 'cuidar', kid: M.n} }
 if (tipo === 'passeio') {
  let G = famGosto(M.seed, M.fase), F = G.F; if (!F) return toast('Sem lugar para passear.')
  at = null
  for (let dd = 0; dd <= 6 && at == null; dd++) for (let h of [9, 10, 15, 16, 18, 19]) { let a = absAt(CLK.day + dd, h * 60); if (a < absNow() + 60 || !funOpenAt(F, CLK.day + dd, h * 60) || !funOpenAt(F, CLK.day + dd, h * 60 + 100)) continue; if (famLivre(a, 120)) { at = a; break } }
  let n = famMembros().length + 1, cost = (F.a[0][2] || 0) * n
  o = {kind: 'familia', label: F.n + ' em família (lugar favorito de ' + M.n + ')', lugar: F.n, X: F.X, Z: F.Z, dur: 120, noNpc: true, fx: 'passeio', cost: cost || 0}
 }
 if (at == null) return toast('Não achei um horário em que todos estejam livres nos próximos dias.')
 agAdd(Object.assign(o, {at, ref: 'fam:' + tipo + ':' + at}))
 vidaTabs()
}
subscribe('APPT_ATTENDED', e => {
 let a = AG.list.find(q => q.id === e.id); if (!a || a.kind !== 'familia') return
 let V = VIDA
 if (a.fx === 'filme') { vidaFam(8); vidaRelax(10, 'filme em família') }
 if (a.fx === 'dever') { vidaFam(6); skGain('comunicacao', 1, 'ensinar'); vidaNote('📚 Ajudou ' + a.kid + ' no dever. A nota vai melhorar.') }
 if (a.fx === 'cuidar') { vidaFam(7); V.sono = Math.max(0, V.sono - 5); vidaNote('👶 Cuidou de ' + a.kid + '. Cansa, mas vale.') }
 if (a.fx === 'passeio') { vidaFam(12); V.humor = Math.min(100, V.humor + 6); vidaNote('🌳 Passeio em família: ' + a.lugar + '.') }
})
// remarcar com antecedência quase não pesa; faltar sem avisar pesa mais
subscribe('APPT_CANCELLED', e => { let a = AG.list.find(q => q.id === e.id); if (a && (a.kind === 'familia' || a.kind === 'jantar') && temFamilia()) vidaFam(a.at - absNow() < 180 ? -3 : -1) })
subscribe('APPT_MISSED', e => { let a = AG.list.find(q => q.id === e.id); if (a && a.kind === 'familia' && temFamilia()) { vidaFam(-6); vidaNote('A família esperou por você: ' + a.label + '.') } })

// ---------- conversas por fase (cara a cara em casa) ----------
const FAM_FALA = {
 'bebê': ['(balbucia e ri quando você faz careta)', '(estica os bracinhos pedindo colo)', '(dorme no seu ombro)'],
 'criança': ['Hoje na escola a professora leu uma história de pirata!', 'Posso soltar pipa no fim de semana?', 'Por que o céu fica laranja de tarde?', 'Desenhei você e a nossa casa!'],
 'adolescente': ['Posso ir na praça com o pessoal mais tarde?', 'Tô pensando no que fazer depois da escola… talvez um curso.', 'Me empresta uns trocados? Prometo que devolvo.', 'Hoje foi tranquilo. Valeu por perguntar.'],
 'adulto': ['Tô juntando dinheiro pra ter meu canto.', 'Arrumei umas entrevistas essa semana.', 'Se precisar de ajuda com alguma coisa, é só falar.']
}
function famConversar(M) {
 let l = FAM_FALA[M.fase] || FAM_FALA.adulto, f = l[Math.floor(srand('famF', CLK.day, M.n.length, CLK.min | 0) * l.length)]
 let o = [{t: 'Dar atenção e conversar mais', fn: () => vidaSkip(30, 'Conversando com ' + M.n + '…', () => { vidaFam(4); VIDA.humor = Math.min(100, VIDA.humor + 3) })}]
 if (M.fase === 'adolescente') o.push({t: 'Dar mesada (R$ 30)', fn: () => { if (DI.money < 30) return toast('Dinheiro insuficiente.'); transact({amountCents: -3000, category: 'outros', source: 'familia', note: 'Mesada de ' + M.n}); vidaFam(5); toast(M.n + ' agradeceu.') }})
 o.push({t: 'Depois a gente conversa', fn: () => {}})
 vidaAsk(M.ic + ' ' + M.n + ' (' + M.idade + ' anos)', '"' + f + '"', o)
}

// ---------- celular: aba Família ----------
PH_TABS.push(['familia', 'Família'])
PH_ICON.familia = '👨‍👩‍👧'
PH_EXT.push((tab, h, {btn, acts, row}) => {
 if (tab !== 'familia' || !VIDA.on) return h
 famEnsure()
 let V = VIDA, ms = famMembros(), me = idadeJog()
 h += '<h3>Família</h3><div class=kv>' + row('Você', (V.name !== 'Você' ? V.name + ' · ' : '') + me + ' anos' + (FAM.gen > 1 ? ' · ' + FAM.gen + 'ª geração' : '')) +
  row('Calendário', FAM.dpa + ' dias de jogo = 1 ano de idade') + (temFamilia() ? row('Convivência', Math.round(V.fam) + '/100') : '') +
  (FAM.apos ? row('Aposentadoria', money(FAM.apos.sem) + '/semana') : '') + '</div>'
 if (!ms.length) h += '<p>Ainda é só você. Namoro, casamento e filhos vêm dos contatos (aba Contatos).</p>'
 ms.forEach((M, j) => {
  let G = famGosto(M.seed, M.fase)
  h += '<div class=card>' + (M.r >= 0 ? npcPortrait(M.r, 56) : '') + '<b>' + M.ic + ' ' + M.n + '</b> · ' + M.quem + ', ' + M.idade + ' anos · ' + M.fase + '<br><small>Agora: ' + famOnde(M) +
   (G.F ? '<br>Gosta de: ' + G.F.ic + ' ' + G.F.n + ' · comida favorita: ' + G.comida : '') +
   (M.k && M.fase !== 'adulto' ? '<br>' + (M.fase === 'bebê' ? 'Vira criança' : M.fase === 'criança' ? 'Vira adolescente' : 'Vira adulto') + ' em ' + famDiasAte(M.k, M.fase === 'bebê' ? 3 : M.fase === 'criança' ? 12 : 18) + ' dias de jogo' : '') + '</small><br>' +
   btn('fmC' + j, '💬 Conversar') + btn('fmP' + j, '🌳 Passeio') + (M.fase === 'criança' || M.fase === 'adolescente' ? btn('fmD' + j, '📚 Dever de casa') : '') + (M.fase === 'bebê' ? btn('fmB' + j, '🍼 Cuidar') : '') +
   (M.k && M.fase === 'adulto' ? btn('fmS' + j, '🌱 Passar a vida para ' + M.n) : '') + '</div>'
  acts['fmC' + j] = () => { let [hx, hz] = homeDoor(); if (Math.hypot(hx - x, hz - t) > 60 && !V.inOwn) return toast('Converse em casa (ou ligue pelo contato).'); vidaPhone(false); famConversar(M) }
  acts['fmP' + j] = () => famPlanejar('passeio', M)
  acts['fmD' + j] = () => famPlanejar('dever', M)
  acts['fmB' + j] = () => famPlanejar('cuidar', M)
  acts['fmS' + j] = () => vidaAsk('Sucessão: jogar como ' + M.n + '?', famSucessaoResumo(M.k), [{t: 'Confirmar e passar a vida para ' + M.n, fn: () => { famSucessao(M.k); vidaPhone(true) }}, {t: 'Cancelar', fn: () => vidaPhone(true)}])
 })
 if (ms.length) {
  h += '<h4>Planejar juntos</h4><p><small>O jogo procura um horário em que todo mundo esteja livre (trabalho e escola de verdade) e marca na Agenda. Remarcar com antecedência quase não pesa; faltar sem avisar pesa.</small></p>' +
   btn('fmJ', '🍽️ Jantar em família') + btn('fmF', '🎬 Noite de filme em casa')
  acts.fmJ = () => famPlanejar('jantar'); acts.fmF = () => famPlanejar('filme')
  let ag = AG.list.filter(a => a.st === 'marcado' && (a.kind === 'familia' || a.kind === 'jantar'))
  if (ag.length) h += '<div class=kv>' + ag.map(a => row((AG_KIND[a.kind] || {ic: '📌'}).ic + ' ' + a.label, whenTxt(a.at) + ' ' + clockTxt(minOf(a.at)))).join('') + '</div>'
 }
 h += '<h4>Idade e gerações</h4>'
 if (CLK.day < 3) {
  h += '<p><small>Nos 3 primeiros dias dá para ajustar a sua idade inicial.</small></p>' + btn('fmA-', '− 1 ano') + btn('fmA+', '+ 1 ano')
  acts['fmA-'] = () => { if (me > 18) { FAM.idade0--; FAM.ult.me = idadeJog(); vidaTabs() } }
  acts['fmA+'] = () => { if (me < 60) { FAM.idade0++; FAM.ult.me = idadeJog(); vidaTabs() } }
 }
 h += '<p><small>Velocidade da idade (todos mantêm a idade atual ao trocar):</small></p>'
 for (let n of [14, 28, 56]) { h += btn('fmY' + n, (FAM.dpa === n ? '● ' : '○ ') + n + ' dias = 1 ano'); acts['fmY' + n] = () => { famSetDpa(n); vidaTabs() } }
 if (!FAM.apos && me >= FAM.aposIdade) { h += '<p>Você já pode se aposentar (' + FAM.aposIdade + ' anos). É opcional: dá para continuar trabalhando.</p>' + btn('fmApo', '🏖️ Aposentar-se'); acts.fmApo = () => vidaAsk('Aposentar-se?', 'Você deixa o emprego atual e passa a receber a aposentadoria toda segunda (70% do salário, com piso e teto do jogo). Negócios e imóveis continuam seus.', [{t: 'Aposentar', fn: () => { famAposentar(); vidaPhone(true) }}, {t: 'Ainda não', fn: () => vidaPhone(true)}]) }
 else if (!FAM.apos) h += '<p><small>Aposentadoria opcional a partir dos ' + FAM.aposIdade + ' anos (faltam ' + Math.max(0, Math.ceil((FAM.aposIdade - idadeExata()) * FAM.dpa)) + ' dias de jogo).</small></p>'
 if (FAM.irmaos.length) h += '<p><small>Irmãos: ' + FAM.irmaos.map(q => q.name + ' (' + Math.floor((CLK.day - q.born) / FAM.dpa) + ' anos)').join(', ') + '</small></p>'
 if (FAM.hist.length) h += '<div class=kv>' + FAM.hist.map(g => row(g.gen + 'ª geração', g.nome + ' · até os ' + g.idade + ' anos (dia ' + (g.day + 1) + ')' + (g.job ? ' · ' + g.job : ''))).join('') + '</div>'
 return h
})
