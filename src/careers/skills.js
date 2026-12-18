// ===================== P1/P2 · competências 0–100 =====================
// Ganho por tarefa significativa (1–3 pontos), limite diário por competência, ganho menor
// acima de 60 e marcos em 25, 50 e 75 que liberam ações.
const SK_LIST = [
 ['comunicacao', 'Comunicação', '🗣️'], ['informatica', 'Informática', '💻'], ['direcao', 'Direção', '🚗'],
 ['mecanica', 'Mecânica', '🔧'], ['administracao', 'Administração', '📊'], ['culinaria', 'Culinária', '🍳'], ['negociacao', 'Negociação', '🤝']
]
const SK_NAME = Object.fromEntries(SK_LIST.map(s => [s[0], s[1]]))
const SK_CAP = 4                            // pontos por competência por dia
const SK_UNLOCK = {
 comunicacao: {25: 'conversas rendem mais amizade', 50: 'chance maior em entrevistas', 75: 'convites raramente são recusados'},
 informatica: {25: 'freela no computador paga +10%', 50: 'vagas de escritório valorizam você', 75: 'freela paga +25%'},
 direcao: {25: 'entregas e aplicativo pagam +10%', 50: 'menos desgaste no carro em bicos', 75: 'entregas pagam +20%'},
 mecanica: {25: 'diagnosticar defeitos você mesmo', 50: 'conserto 25% mais barato', 75: 'consertar carros de vizinhos paga +30%'},
 administracao: {25: 'aviso no sábado se o saldo não cobre as contas', 50: 'promoção mais provável', 75: 'sociedades rendem 10% a mais'},
 culinaria: {25: 'comida caseira sacia mais e alegra', 50: 'bico: vender quentinhas no Cocotá', 75: 'bico: cozinhar para festas'},
 negociacao: {25: 'pode negociar promoções', 50: 'descontos em compras grandes', 75: 'sociedades em condições melhores'}
}
var SK = {v: {}, day: -1, g: {}}
savePart('skills', () => SK, d => { SK = d && d.v ? d : {v: {}, day: -1, g: {}} }, () => { SK = {v: {}, day: -1, g: {}} })
function skLevel(id) { return SK.v[id] || 0 }
// devolve os pontos realmente ganhos
function skGain(id, pts, why) {
 if (typeof VIDA === 'undefined' || !VIDA.on || !SK_NAME[id]) return 0
 if (SK.day !== CLK.day) { SK.day = CLK.day; SK.g = {} }
 let cur = SK.v[id] || 0, used = SK.g[id] || 0
 let p = Math.min(pts, SK_CAP - used); if (p <= 0) return 0
 if (cur >= 60) p *= .5
 let nv = Math.min(100, Math.round((cur + p) * 10) / 10); p = nv - cur; if (p <= 0) return 0
 SK.v[id] = nv; SK.g[id] = used + Math.min(pts, SK_CAP - used)
 for (let m of [25, 50, 75]) if (cur < m && nv >= m) {
  vidaNote('Competência: ' + SK_NAME[id] + ' chegou a ' + m + ' · ' + SK_UNLOCK[id][m] + '.')
  setTimeout(() => toast('⭐ ' + SK_NAME[id] + ' ' + m + ': ' + SK_UNLOCK[id][m]), 400)
  emit('SKILL_MILESTONE', {id, m})
 }
 if (pts >= 1) emit('SKILL_GAINED', {id, p, why: why || ''})
 return p
}
// competências que contam para cada tipo de cargo
const SK_JOB = [
 [/mec[âa]n|borrach|funilei|eletricista de auto/i, ['mecanica', 'mecanica', 'negociacao']],
 [/motorista|entregador|motoboy|cobrador|taxista|piloto|manobrista/i, ['direcao', 'comunicacao']],
 [/cozinh|chef|padeir|confeit|salgad|lanch|pizza|churrasq|merend/i, ['culinaria', 'comunicacao']],
 [/vended|caixa|atendent|recepcion|corretor|garç|balconist|operador de telemarketing/i, ['comunicacao', 'negociacao']],
 [/gerente|administr|supervis|coordenad|diretor|contad|auxiliar administrativo|secret|analista/i, ['administracao', 'informatica', 'comunicacao']],
 [/program|desenvolv|técnico de informática|suporte|TI\b|sistemas/i, ['informatica', 'administracao']],
 [/professor|pedagog|advogad|enfermei|médic|engenhei/i, ['comunicacao', 'administracao']]
]
function skForJob(title) { for (let [re, l] of SK_JOB) if (re.test(title || '')) return l; return ['comunicacao', 'administracao'] }
function skJobBonus(title) { let l = skForJob(title); return (skLevel(l[0]) + (skLevel(l[1]) || 0) * .5) / 1000 }  // até ~+0,15
function skTxt(id) { let v = skLevel(id); return v < 25 ? 'iniciante' : v < 50 ? 'básico' : v < 75 ? 'bom' : 'especialista' }

// ---------- ganhos ----------
subscribe('WORK_COMPLETED', e => {
 let J = VIDA.job; if (!J) return
 let l = skForJob(J.title); skGain(l[0], e.early ? 1 : 2, 'trabalho'); if (l[1] && !e.early) skGain(l[1], 1, 'trabalho')
})
const SK_BICO = {quent: ['culinaria', 2], buffet: ['culinaria', 3], panf: ['comunicacao', 1], lava: ['mecanica', 1], mud: ['direcao', 1], garc: ['comunicacao', 2], entr: ['direcao', 2], feira: ['negociacao', 2],
 aula: ['comunicacao', 2], app: ['direcao', 3], free: ['informatica', 3], cons: ['mecanica', 3], plant: ['administracao', 1]}
const SK_CURSO = {medio: ['comunicacao', 1], cnh: ['direcao', 2], info: ['informatica', 3], mec: ['mecanica', 3], tecenf: ['administracao', 1], adm: ['administracao', 3],
 ped: ['comunicacao', 2], prog: ['informatica', 3], dir: ['negociacao', 2], enf: ['comunicacao', 1], eng: ['administracao', 2], med: ['comunicacao', 1], piloto: ['direcao', 2]}
// bônus dos bicos pela competência (aplicado no pagamento, dentro do extrato do próprio bico)
function skBicoMult(id) {
 let d = skLevel('direcao'), i = skLevel('informatica'), m = skLevel('mecanica')
 if (id === 'entr' || id === 'app') return d >= 75 ? 1.2 : d >= 25 ? 1.1 : 1
 if (id === 'free') return i >= 75 ? 1.25 : i >= 25 ? 1.1 : 1
 if (id === 'cons') return m >= 75 ? 1.3 : 1
 return 1
}
{
 let vb = vidaBico
 vidaBico = function (b) {
  let k = b && SK_BICO[b.id], before = VIDA.bicos[b.id], mult = skBicoMult(b.id)
  let b2 = mult > 1 ? Object.assign({}, b, {pay: Math.round(b.pay * mult)}) : b
  let r = vb.call(this, b2)
  if (VIDA.bicos[b.id] === CLK.day && before !== CLK.day) {
   // o bico começou: a competência sobe quando ele termina
   let day = CLK.day, off = subscribe('TIME_SKIPPED', e => { if (e.txt && e.txt.indexOf(b.n) >= 0) { off(); if (b.car && VIDA.car && skLevel('direcao') >= 50) VIDA.car.dmg = Math.max(0, (VIDA.car.dmg || 0) - .005); if (k) skGain(k[0], k[1], 'bico'); emit('GIG_DONE', {id: b.id, day}) } })
  }
  return r
 }
 let va = vidaAula
 vidaAula = function (c, ead) {
  let before = c.done, r = va.apply(this, arguments), k = SK_CURSO[c.id]
  if (k) { let off = subscribe('TIME_SKIPPED', e => { off(); if (c.done > before || VIDA.edu.includes(c.id)) skGain(k[0], k[1], 'aula') }) }
  return r
 }
 // diagnóstico e desconto do mecânico
 let cp = consertoPreco
 consertoPreco = function () { let p = cp.apply(this, arguments); return skLevel('mecanica') >= 50 ? Math.round(p * .75 / 10) * 10 : p }
 let pc = vidaPromoChance
 vidaPromoChance = function (J) { let p = pc.apply(this, arguments); return p * (1 + skJobBonus(J.title) * 3) * (skLevel('administracao') >= 50 ? 1.15 : 1) }
}
// culinária: cozinhar comida caseira em casa
const SK_EXTRA_BICOS = [
 {id: 'quent', n: 'Vender quentinhas no Cocotá', h: 3, pay: 190, kc: 380, from: 9, to: 12, sk: 50},
 {id: 'buffet', n: 'Cozinhar para uma festa (buffet)', h: 5, pay: 420, kc: 600, from: 12, to: 17, sk: 75}
]
{
 let bh = bicosHoje
 bicosHoje = function () { let l = bh.apply(this, arguments); for (let b of SK_EXTRA_BICOS) if (skLevel('culinaria') >= b.sk) l = l.concat([b]); return l }
 let cc = vidaComerCasa
 vidaComerCasa = function (kind, fam) {
  let n0 = VIDA.pantry[kind], r = cc.apply(this, arguments)
  if (kind === 's' && VIDA.pantry.s < n0) { let off = subscribe('TIME_SKIPPED', () => { off(); skGain('culinaria', fam ? 2 : 1, 'cozinhar'); if (skLevel('culinaria') >= 25) { VIDA.fome = Math.min(100, VIDA.fome + 8); VIDA.humor = Math.min(100, VIDA.humor + 2) } }) }
  return r
 }
}
// administração 25: aviso no sábado quando o saldo não cobre as contas de domingo
subscribe('DAY_STARTED', () => {
 if (!VIDA.on || CLK.day % 7 !== 5 || skLevel('administracao') < 25) return
 let tot = vidaWeekBills().reduce((a, b) => a + b[1], 0)
 if (DI.money < tot) { vidaNote('Planejamento: faltam ' + money(tot - DI.money) + ' para as contas de domingo (' + money(tot) + ').'); setTimeout(() => toast('📊 Faltam ' + money(tot - DI.money) + ' para as contas de amanhã'), 800) }
})
// direção: cada 15 km rodados no seu carro conta como prática
var SK_KM = null
subscribe('DAY_STARTED', () => {
 if (!VIDA.on || !VIDA.car) { SK_KM = null; return }
 let km = VIDA.car.km || 0
 if (SK_KM !== null && km - SK_KM >= 15) skGain('direcao', Math.min(3, Math.floor((km - SK_KM) / 15)), 'direção')
 SK_KM = km
})

// ---------- aba Trabalho: competências ----------
PH_EXT.push((tab, h, {row}) => {
 if (tab !== 'trab' || !VIDA.on) return h
 h += '<h4>Competências</h4><p><small>Sobem com tarefas de verdade: trabalho, bicos, aulas, conversas e direção. No máximo ' + SK_CAP + ' pontos por dia em cada uma; acima de 60 o ganho cai pela metade. Em 25, 50 e 75 você libera coisas novas.</small></p>'
 h += '<div class=kv>' + SK_LIST.map(([id, n, ic]) => {
  let v = skLevel(id), nx = [25, 50, 75].find(m => v < m)
  return row(ic + ' ' + n, Math.floor(v) + ' · ' + skTxt(id) + ' ' + bar(v) + (nx ? '<br><small>' + nx + ': ' + SK_UNLOCK[id][nx] + '</small>' : ''))
 }).join('') + '</div>'
 return h
})
