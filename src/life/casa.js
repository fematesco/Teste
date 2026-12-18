// ===================== P3 · casa viva =====================
// Despensa de ingredientes (mercado e feira) e receitas simples no fogão: cozinhar gasta os
// ingredientes uma vez só, você come uma porção na hora e o resto vira refeições caseiras na
// despensa. Comida favorita de alguém da família vale mais convivência. Móveis se desgastam com o
// uso (opcional) e têm conserto claro: chamar um técnico ou consertar você mesmo (Mecânica ≥ 25).
// Receber visitas em casa pela Agenda. O estado do móvel aparece na casa (gasto/quebrado).
var CASA2 = {ing: {}, dur: {}, gasto: true, cozinhou: 0, rec: {}}
savePart('casa2', () => CASA2, d => { CASA2 = Object.assign({ing: {}, dur: {}, gasto: true, cozinhou: 0, rec: {}}, d || {}) }, () => { CASA2 = {ing: {}, dur: {}, gasto: true, cozinhou: 0, rec: {}} })
const ING = {arroz: ['🍚', 'arroz'], feijao: ['🫘', 'feijão'], legumes: ['🥕', 'legumes'], frutas: ['🍊', 'frutas'], ovos: ['🥚', 'ovos'], peixe: ['🐟', 'peixe'], carne: ['🥩', 'carne'], farinha: ['🌾', 'farinha'], leite: ['🥛', 'leite']}
const RECEITAS = [
 {id: 'pf', n: 'Arroz, feijão e ovo', ing: {arroz: 1, feijao: 1, ovos: 1}, p: 2, min: 35, hu: 4, st: 4, kc: 750},
 {id: 'omelete', n: 'Omelete com legumes', ing: {ovos: 2, legumes: 1}, p: 1, min: 15, hu: 3, st: 2, kc: 450},
 {id: 'salada', n: 'Salada de frutas', ing: {frutas: 2}, p: 2, min: 10, hu: 4, st: 3, kc: 300},
 {id: 'peixefrito', n: 'Peixe frito com arroz', ing: {peixe: 1, arroz: 1, legumes: 1}, p: 2, min: 40, hu: 8, st: 6, kc: 800, nome: 'peixe frito'},
 {id: 'bolo', n: 'Bolo caseiro', ing: {farinha: 1, ovos: 2, leite: 1}, p: 6, min: 60, hu: 10, st: 8, kc: 400, lv: 15},
 {id: 'moqueca', n: 'Moqueca de peixe', ing: {peixe: 2, legumes: 2, arroz: 1}, p: 4, min: 60, hu: 12, st: 10, kc: 750, lv: 25, nome: 'moqueca'},
 {id: 'frango', n: 'Frango assado com legumes', ing: {carne: 2, legumes: 2}, p: 4, min: 75, hu: 10, st: 8, kc: 800, lv: 20, nome: 'frango assado'},
 {id: 'feijoada', n: 'Feijoada caseira', ing: {feijao: 2, carne: 2, arroz: 1, legumes: 1}, p: 6, min: 120, hu: 15, st: 12, kc: 1000, lv: 40, nome: 'feijoada'},
 {id: 'macarrao', n: 'Macarrão ao molho', ing: {farinha: 1, legumes: 1, ovos: 1}, p: 3, min: 40, hu: 7, st: 5, kc: 700, lv: 10, nome: 'macarrão ao molho'}
]
function ingAdd(o) { for (let k in o) CASA2.ing[k] = (CASA2.ing[k] || 0) + o[k] }
function ingTem(r) { for (let k in r.ing) if ((CASA2.ing[k] || 0) < r.ing[k]) return false; return true }
function ingTxt(o) { return Object.entries(o).filter(e => e[1] > 0).map(([k, q]) => q + ' ' + ING[k][0] + ' ' + ING[k][1]).join(', ') || 'nada' }
const ING_PACOTES = [
 {n: 'Básico (arroz, feijão, ovos e legumes)', o: {arroz: 3, feijao: 3, ovos: 4, legumes: 3}, v: 48},
 {n: 'Hortifrúti (legumes e frutas)', o: {legumes: 4, frutas: 4}, v: 32},
 {n: 'Açougue e peixaria (carne e peixe)', o: {carne: 3, peixe: 2}, v: 75},
 {n: 'Padaria (farinha, ovos e leite)', o: {farinha: 2, ovos: 4, leite: 2}, v: 30}
]
// mercado: compra de ingredientes para cozinhar (preço do bairro)
let vidaMercado23 = vidaMercado
vidaMercado = function (nm, small) {
 let ask = vidaAsk
 vidaAsk = function (title, txt, opts) {
  let k = typeof baiAqui === 'function' ? baiAqui() : 1
  let extra = ING_PACOTES.map(P => ({t: '🧺 Ingredientes · ' + P.n + ' · ' + money(Math.round(P.v * k)), fn: () => {
   let v = Math.round(P.v * k); if (DI.money < v) return toast('Sem dinheiro: ' + money(v) + '.')
   transact({amountCents: -v * 100, category: 'alimentacao', source: 'mercado', note: 'Ingredientes: ' + P.n}); ingAdd(P.o); toast('Na despensa: ' + ingTxt(P.o)); sfx('coin')
  }}))
  return ask.call(this, title, txt + ' Ingredientes em casa: ' + ingTxt(CASA2.ing) + '.', (opts || []).concat(extra))
 }
 try { return vidaMercado23.apply(this, arguments) } finally { vidaAsk = ask }
}
// ---------- cozinhar ----------
function cozinhar(r) {
 let V = VIDA, lv = skLevel('culinaria')
 if (r.lv && lv < r.lv) return toast('Precisa de Culinária ' + r.lv + ' (você tem ' + lv + ').')
 if (!ingTem(r)) return toast('Faltam ingredientes: ' + ingTxt(Object.fromEntries(Object.entries(r.ing).map(([k, q]) => [k, Math.max(0, q - (CASA2.ing[k] || 0))]))) + '.')
 // gasta os ingredientes agora (uma vez só) e marca a receita como em preparo
 for (let k in r.ing) CASA2.ing[k] -= r.ing[k]
 let id = 'coz' + (++CASA2.cozinhou)
 CASA2.rec[id] = {r: r.id, day: CLK.day}
 let fam = temFamilia() && !V.pensao, fav = []
 if (fam && r.nome) for (let M of famMembros()) if (famGosto(M.seed, M.fase).comida === r.nome) fav.push(M.n)
 vidaSkip(Math.max(10, Math.round(r.min * (1 - Math.min(.3, lv / 250)))), 'Cozinhando: ' + r.n + '…', () => {
  if (!CASA2.rec[id]) return           // já servido (não duplica)
  delete CASA2.rec[id]
  let comem = 1 + (fam ? famMembros().length : 0), sobra = Math.max(0, r.p - comem)
  V.fome = Math.min(100, V.fome + 40); vidaEatK(r.kc); V.humor = Math.min(100, V.humor + r.hu); vidaRelax(r.st, 'comida caseira')
  let cap = pantryCap(), cabe = Math.max(0, Math.min(sobra, cap - pantryN())); V.pantry.s += cabe
  skGain('culinaria', r.lv >= 25 ? 2 : 1, 'cozinhou ' + r.n)
  if (fam) vidaFam(4 + fav.length * 5)
  vidaNote('🍳 Cozinhou ' + r.n + (comem > 1 ? ' para ' + comem : '') + '.' + (fav.length ? ' Era a comida favorita de ' + fav.join(' e ') + '!' : '') + (cabe ? ' Sobrou ' + cabe + ' porç' + (cabe > 1 ? 'ões' : 'ão') + ' na despensa.' : ''))
  toast('🍳 ' + r.n + ' · humor +' + r.hu + (fav.length ? ' · família adorou' : ''))
  emit('RECIPE_COOKED', {r: r.id, sobra: cabe, fam: comem})
 })
}
function receitasOpts() {
 let lv = skLevel('culinaria')
 return RECEITAS.map(r => ({t: '🍳 ' + r.n + ' · ' + r.p + ' porções · ' + r.min + ' min' + (r.lv && lv < r.lv ? ' · Culinária ' + r.lv : ingTem(r) ? '' : ' · falta ingrediente'), dis: (r.lv && lv < r.lv) || !ingTem(r), fn: () => cozinhar(r)}))
}
// ---------- desgaste e conserto dos móveis ----------
function durKey(it) { return it.id + ':' + Math.round((it.x || 0) * 10) + ':' + Math.round((it.z || 0) * 10) }
function durOf(it) { let v = CASA2.dur[durKey(it)]; return v === undefined ? 100 : v }
function durUsar(it) {
 if (!CASA2.gasto) return
 let I = ITEM[it.id], k = durKey(it), w = I && I.price > 2500 ? 1.2 : I && I.price > 900 ? 2 : 3
 CASA2.dur[k] = Math.max(0, durOf(it) - w)
 if (CASA2.dur[k] === 0) toast('⚠️ ' + (I ? I.name : 'O móvel') + ' quebrou. Dá para consertar.')
}
function durConserto(it) {
 let I = ITEM[it.id], p = I && I.price || 300, tecnico = Math.max(40, Math.round(p * .15 * (1 - durOf(it) / 100) / 5) * 5), lv = skLevel('mecanica')
 let o = [{t: '🧰 Chamar um técnico · ' + money(tecnico) + ' · 1h', fn: () => { if (DI.money < tecnico) return toast('Sem dinheiro.'); transact({amountCents: -tecnico * 100, category: 'casa', source: 'conserto', note: 'Conserto: ' + (I ? I.name : 'móvel')}); vidaSkip(60, 'O técnico está consertando…', () => { CASA2.dur[durKey(it)] = 100; toast('✓ Consertado como novo'); try { casaMarcar() } catch (e) {} }) }}]
 if (lv >= 25) o.push({t: '🔧 Consertar você mesmo · peças ' + money(Math.round(tecnico * .35)) + ' · 2h (Mecânica ' + lv + ')', fn: () => { let v = Math.round(tecnico * .35); if (DI.money < v) return toast('Sem dinheiro.'); transact({amountCents: -v * 100, category: 'casa', source: 'conserto', note: 'Peças: ' + (I ? I.name : 'móvel')}); vidaSkip(120, 'Consertando…', () => { CASA2.dur[durKey(it)] = 90; skGain('mecanica', 1, 'conserto em casa'); toast('✓ Consertado (90%)'); try { casaMarcar() } catch (e) {} }) }})
 else o.push({t: 'Consertar você mesmo (precisa de Mecânica 25)', dis: true})
 o.push({t: 'Agora não', fn: () => {}})
 vidaAsk('Conserto: ' + (I ? I.name : 'móvel'), 'Estado: ' + Math.round(durOf(it)) + '%. ' + (durOf(it) <= 0 ? 'Quebrado: não dá para usar até consertar.' : 'Gasto, mas funciona.'), o)
}
// casa 3D: móvel gasto fica mais apagado; quebrado fica escuro e inclinado
function casaMarcar() {
 if (typeof CASA === 'undefined' || !CASA || !CASA.scene) return
 CASA.scene.traverse(m => {
  let it = m.userData && m.userData.it; if (!it || m.userData.durOk) return
  let d = durOf(it); if (d >= 60) return
  m.traverse(q => { if (q.material && q.material.color && !q.userData.dur0) { q.material = q.material.clone(); q.userData.dur0 = 1; q.material.color.multiplyScalar(d <= 0 ? .45 : .75) } })
  if (d <= 0) m.rotation.z = .06
  m.userData.durOk = 1
 })
}
if (typeof casaBuild === 'function') { let cb = casaBuild; casaBuild = function () { let r = cb.apply(this, arguments); try { casaMarcar() } catch (e) {} return r } }
// usar um móvel: mostra o estado, gasta um pouco, quebrado só conserta; fogão ganha as receitas
let casaUse23 = casaUse
casaUse = function (it) {
 let I = ITEM[it.id], d = durOf(it)
 if (CASA2.gasto && d <= 0 && I && I.act) return durConserto(it)
 let ask = vidaAsk
 vidaAsk = function (title, txt, opts) {
  opts = (opts || []).map(o => o && o.fn && !o.dis ? Object.assign({}, o, {fn: function () { durUsar(it); return o.fn.apply(this, arguments) }}) : o)
  if (I && I.act === 'cook') { opts = receitasOpts().map(o => Object.assign({}, o, {fn: function () { durUsar(it); return o.fn.apply(this, arguments) }})).concat(opts); txt = 'Ingredientes: ' + ingTxt(CASA2.ing) + '. ' + txt }
  if (I && I.act === 'rest' || I && I.act === 'tv') opts.push({t: '🏠 Receber visita em casa', fn: () => casaVisitaMenu()})
  if (CASA2.gasto && I && I.act) { opts.push({t: '🔧 Estado: ' + Math.round(d) + '% · consertar', fn: () => durConserto(it)}); title = title + ' · ' + Math.round(d) + '%' }
  return ask.call(this, title, txt, opts)
 }
 try { return casaUse23.apply(this, arguments) } finally { vidaAsk = ask }
}
// ---------- visitas ----------
AG_KIND.visita = {ic: '🏠', txt: a => 'Recebendo ' + agName(a) + ' em casa…'}
function casaVisitaMenu() {
 let l = Object.keys(VIDA.rel).map(Number).filter(r => VIDA.rel[r].st >= 1 && VIDA.rel[r].st !== 3 && r !== VIDA.spouse).sort((a, b) => VIDA.rel[b].a - VIDA.rel[a].a).slice(0, 6)
 if (!l.length) return toast('Você ainda não tem contatos para convidar (converse com as pessoas na rua).')
 vidaAsk('Convidar quem para vir em casa?', 'O jogo procura um horário em que a pessoa esteja livre e marca na Agenda. Se você cozinhar no dia, a visita gosta mais.', l.map(r => ({t: popName(r).first + ' (' + Math.round(VIDA.rel[r].a) + ')', fn: () => {
  let [hx, hz] = homeDoor(), at = agFirstFree(r, 120, 3, null, [12, 15, 18, 19, 20], 'first')
  if (at == null) return toast(popName(r).first + ' não tem horário livre nos próximos dias.')
  agAdd({kind: 'visita', r, label: 'Visita de ' + popName(r).first, lugar: 'a sua casa', X: hx, Z: hz, at, dur: 120})
 }})).concat([{t: 'Cancelar', fn: () => {}}]))
}
subscribe('APPT_ATTENDED', e => {
 let a = AG.list.find(q => q.id === e.id); if (!a || a.kind !== 'visita') return
 let cozinhou = (AG.list.length, CASA2.cozinhou), r = a.r
 // cozinhou nas últimas horas? a visita gosta mais
 let boa = typeof BUS !== 'undefined' && BUS.log && BUS.log.slice(-40).some(q => q.type === 'RECIPE_COOKED')
 if (r >= 0) { vidaAff(r, boa ? 6 : 2, true); trustAdd(r, boa ? 5 : 2, 'visita'); if (boa) memAdd(r, 'presente', {}) }
 VIDA.humor = Math.min(100, VIDA.humor + 5)
 vidaNote('🏠 ' + (r >= 0 ? popName(r).first : 'A visita') + ' veio em casa.' + (boa ? ' Elogiou a comida!' : ''))
})
// ---------- celular: aba Casa ganha despensa, receitas e estado dos móveis ----------
PH_EXT.push((tab, h, {btn, acts, row}) => {
 if (tab !== 'casa' || !VIDA.on) return h
 h += '<h4>Despensa e receitas</h4><p><small>Ingredientes: ' + ingTxt(CASA2.ing) + '. Compre no mercado ou na Feira livre do Cocotá (sábado). Para cozinhar, use o fogão ou o fogareiro dentro de casa. Culinária: ' + skLevel('culinaria') + '.</small></p><div class=kv>'
 for (let r of RECEITAS) h += row(r.n, (r.lv ? 'Culinária ' + r.lv + ' · ' : '') + r.p + ' porções · ' + ingTxt(r.ing) + (ingTem(r) ? ' ✓' : ''))
 h += '</div>'
 let its = VIDA.items.filter(it => ITEM[it.id] && ITEM[it.id].act)
 if (its.length) {
  h += '<h4>Estado dos móveis</h4><p><small>Os móveis gastam com o uso. Quebrado não funciona até consertar. ' + (CASA2.gasto ? '' : 'Desgaste desligado.') + '</small></p>'
  its.forEach((it, j) => { let d = durOf(it); h += '<div class=card><b>' + ITEM[it.id].name + '</b> · ' + (d <= 0 ? '<b style="color:#ff8b8b">quebrado</b>' : d < 60 ? '<b style="color:#ffc457">' + Math.round(d) + '% (gasto)</b>' : Math.round(d) + '%') + (d < 100 ? '<br>' + btn('dur' + j, '🔧 Consertar') : '') + '</div>'; acts['dur' + j] = () => durConserto(it) })
  h += btn('durOnOff', CASA2.gasto ? 'Desligar desgaste dos móveis' : 'Ligar desgaste dos móveis')
  acts.durOnOff = () => { CASA2.gasto = !CASA2.gasto; vidaTabs() }
 }
 h += '<h4>Visitas</h4>' + btn('visita', '🏠 Convidar alguém para vir em casa'); acts.visita = () => casaVisitaMenu()
 return h
})
