// ===================== P3 · calendário de eventos da Ilha =====================
// Eventos com dia, hora, duração e lugar de verdade no mapa (as praças, praias, o estádio e a igreja
// que já existem). Na janela do evento, moradores do entorno que estão livres mudam a rotina e vão
// até lá (mesma simulação de rotinas do jogo); quando acaba, todo mundo volta à rotina normal.
// Eventos mexem no movimento das empresas próximas, no carrinho de lanche do jogador e no trânsito
// em volta (os carros passam devagar). Chuva forte adia os eventos ao ar livre. Tudo vira notícia.
const CAL_DEFS = {
 feira: {n: 'Feira livre do Cocotá', ic: '🧺', p: 'paranapua', dow: [5], h0: 7 * 60, h1: 13 * 60, gente: 70, coberto: true, et: ['hortifruti', 'mercadinho', 'padaria', 'lanchonete', 'acougue'],
  txt: 'Barracas de frutas, verduras, peixe e pastel na praça da Paranapuã. Ingredientes mais baratos para cozinhar em casa.'},
 varzea: {n: 'Torneio de várzea no Luso-Brasileiro', ic: '⚽', p: 'luso', dow: [6], h0: 9 * 60, h1: 12 * 60 + 30, gente: 65, et: ['bar', 'lanchonete'],
  txt: 'Times dos bairros se enfrentam no Estádio Luso-Brasileiro. Quem chega cedo entra num time.'},
 orla: {n: 'Som na orla da Bica', ic: '🎶', p: 'bica', dow: [4], h0: 19 * 60, h1: 22 * 60 + 30, gente: 60, et: ['bar', 'restaurante', 'lanchonete', 'sorveteria'],
  txt: 'Música ao vivo na Praia da Bica no fim de tarde de sexta.'},
 carros: {n: 'Encontro de carros na Praça do Avião', ic: '🚗', p: 'aviao', dow: [4], h0: 19 * 60 + 30, h1: 23 * 60, gente: 50, carros: true, et: ['bar', 'lanchonete', 'oficina'],
  txt: 'Carros antigos e de passeio expostos na praça, no Galeão. Quem tem carro pode mostrar o seu.'},
 pesca: {n: 'Torneio de pesca da Ribeira', ic: '🎣', p: 'ribeira', dow: [6], h0: 6 * 60, h1: 10 * 60 + 30, gente: 35, et: ['restaurante', 'bar'],
  txt: 'Pescadores na Praia da Ribeira desde cedo. Dá para pescar junto, concorrer ao prêmio e levar o peixe para casa.'},
 corrida: {n: 'Corrida da orla', ic: '🏃', p: 'bica', dow: [6], h0: 7 * 60, h1: 9 * 60, gente: 70, et: ['lanchonete', 'padaria', 'academia'],
  txt: 'Corrida aberta de 5 km pela orla do Jardim Guanabara, saindo da Praia da Bica.'},
 adocao: {n: 'Feira de adoção de animais', ic: '🐾', p: 'cacuia', each: 14, off: 5, h0: 9 * 60, h1: 14 * 60, gente: 45, coberto: true, et: ['clinica'],
  txt: 'Cães e gatos vacinados esperando um lar, na praça da Cacuia. Adoção responsável: com conversa e termo.'},
 quermesse: {n: 'Quermesse da Ajuda', ic: '🎪', p: 'ajuda', each: 14, off: 13, h0: 17 * 60, h1: 21 * 60 + 30, gente: 75, coberto: true, et: ['lanchonete', 'padaria', 'bar'],
  txt: 'Barraquinhas de comida, bingo e quadrilha na igreja de N. Sra. da Ajuda, na Freguesia.'},
 mutirao: {n: 'Mutirão na Praia do Zumbi', ic: '🧤', p: 'zumbi', each: 14, off: 12, h0: 8 * 60, h1: 11 * 60, gente: 40, et: ['lanchonete'],
  txt: 'Moradores se juntam para limpar a areia e pintar os bancos da orla do Zumbi.'}
}
var CAL = {done: {}, ann: {}, res: {}}
savePart('calendario', () => CAL, d => { CAL = Object.assign({done: {}, ann: {}, res: {}}, d || {}) }, () => { CAL = {done: {}, ann: {}, res: {}} })
const CAL_RT = {on: {}}          // em memória: quem foi recrutado para cada evento ativo
MEM_T.evento = {imp: 2, txt: m => 'Vocês se encontraram ' + (m.d && m.d.ev ? 'n' + (/^(Feira|Corrida|Quermesse|Som)/.test(m.d.ev) ? 'a ' : 'o ') + m.d.ev : 'num evento')}
AG_KIND.evento = {ic: '🎉', txt: a => 'No evento: ' + a.label + '…'}

function calPoi(D) { let p = POP.poiIdx[D.p]; return p >= 0 ? p : -1 }
function calInst(id, day) {
 let D = CAL_DEFS[id], p = calPoi(D); if (p < 0) return null
 let I = {id: id + ':' + day, def: id, day, a0: day * 1440 + D.h0, a1: day * 1440 + D.h1, p, X: POP.PX[p], Z: POP.PZ[p], n: D.n, ic: D.ic}
 I.bairro = districts[areaID(I.X, I.Z)]?.[0] || 'Ilha'
 // chuva forte na hora de começar adia o que é ao ar livre (a previsão é a mesma do celular)
 let w = typeof climaAt === 'function' ? climaAt(I.a0) : 'sol'
 I.adiado = !D.coberto && w === 'chuva'
 I.k = w === 'chuva' ? .55 : w === 'garoa' ? .75 : 1
 return I
}
function calDay(day) {
 let out = []
 for (let id in CAL_DEFS) {
  let D = CAL_DEFS[id]
  let ok = D.each ? day % D.each === D.off : D.dow.includes(day % 7)
  if (ok) { let I = calInst(id, day); if (I) out.push(I) }
 }
 return out.sort((a, b) => a.a0 - b.a0)
}
function calRange(d0, d1) { let l = []; for (let d = d0; d <= d1; d++) l.push(...calDay(d)); return l }
function calSt(I, now) {
 now = now ?? absNow()
 if (I.adiado) return now > I.a1 ? 'adiado' : now >= I.a0 ? 'adiado' : 'anunciado'
 return now < I.a0 ? 'anunciado' : now <= I.a1 ? 'ativo' : 'fim'
}
function calAtivos() { return calDay(CLK.day).filter(I => calSt(I) === 'ativo') }
function calAtivoPerto(R, X0, Z0) {
 X0 = X0 ?? x; Z0 = Z0 ?? t
 return calAtivos().find(I => Math.hypot(I.X - X0, I.Z - Z0) < R) || null
}
function calQuando(I) { return whenTxt(I.a0) + ' · ' + clockTxt(I.a0 % 1440) + '–' + clockTxt(I.a1 % 1440) }

// ---------- moradores vão ao evento (e voltam à rotina depois) ----------
function calOuting(o, P, m0, m1) {
 if (P.oPlace[o] < 0 || !today(o)) return false
 let g = P.oGo[o], b = P.oBack[o]
 if (b < g) b += 1440
 return !(b < m0 - 30 || g > m1 + 30)
}
// o cache de rotas da população é por vaga de saída (vaga*2+perna; +.5 no ônibus): ao trocar o destino
// ou o meio de transporte de uma vaga, a rota antiga não pode ser reaproveitada
function calRotaLimpa(o) { let R = POP.routes; for (let k of [o * 2, o * 2 + 1, o * 2 + .5, o * 2 + 1.5]) R.delete(k) }
function calRecruit(I) {
 let P = POP, D = CAL_DEFS[I.def], want = Math.round(D.gente * I.k), got = [], now = CLK.min
 let m0 = I.a0 % 1440, m1 = I.a1 % 1440, bit = 1 << (I.day % 7), N = P.N, OUT = P.OUT
 let start = Math.floor(srand('calR', I.day, I.p) * N), step = 7919
 for (let k = 0; k < N && got.length < want; k++) {
  let r = (start + k * step) % N
  if (P.rAge[r] < 8 || (VIDA.rel && VIDA.rel[r] && VIDA.rel[r].st === 4)) continue
  let h = city.homes[homeOf(r)], d = Math.hypot(h[0] - I.X, h[1] - I.Z)
  if (d > 2200) continue
  if (D.carros && !(P.rCar[r] >= 0) && srand('calC', r) < .7) continue
  let free = -1, busy = false
  for (let j = 0; j < OUT; j++) { let o = r * OUT + j; if (P.oPlace[o] < 0) { if (free < 0) free = o } else if (calOuting(o, P, m0, m1)) busy = true }
  if (busy || free < 0) continue
  let car = P.rCar[r] >= 0 && !P.carGone.has(r)
  let mode = D.carros && car ? 2 : d < 900 ? 1 : car && d > 380 ? 2 : 3
  // recrutado depois do início (o jogador pulou o tempo): parte já está lá, como numa rotina normal
  let arr0 = m0 - 10 + srand('calA', r) * (m1 - m0) * .35, late = now > m0
  let arr = late ? arr0 : Math.max(now + 4, arr0), back = Math.max(arr + 40, m1 - srand('calB', r) * 35)
  if (arr >= m1 || back <= now) continue
  let dep = late ? Math.max(0, arr - durOf(mode, d)) : Math.max(now + 1, arr - durOf(mode, d))
  calRotaLimpa(free); P.oPlace[free] = I.p; P.oGo[free] = Math.round(dep) % 1440; P.oBack[free] = Math.round(back) % 1440; P.oMode[free] = mode; P.oOut[free] = 1; P.oWk[free] = bit
  P.extra[Math.floor(P.oGo[free] / 10)].push(free * 2); P.extra[Math.floor(P.oBack[free] / 10)].push(free * 2 + 1)
  if (!P.atPlace.has(I.p)) P.atPlace.set(I.p, []); P.atPlace.get(I.p).push(free)
  got.push(r)
 }
 return got
}
function calStart(I) {
 if (CAL_RT.on[I.id]) return
 let rs = []; try { rs = calRecruit(I) } catch (e) { console.error(e) }
 CAL_RT.on[I.id] = {I, rs}
 if (!CAL.res[I.id]) CAL.res[I.id] = {gente: rs.length}
 emit('CAL_STARTED', {id: I.id, def: I.def, gente: rs.length})
}
function calEnd(id) {
 let S = CAL_RT.on[id]; if (!S) return
 delete CAL_RT.on[id]
 for (let r of S.rs) { try { replan(r); for (let j = 0; j < POP.OUT; j++) calRotaLimpa(r * POP.OUT + j) } catch (e) {} }
 let P = POP, l = P.atPlace.get(S.I.p); if (l) P.atPlace.set(S.I.p, l.filter(o => P.oPlace[o] === S.I.p))
 emit('CAL_ENDED', {id, def: S.I.def})
}
// movimento numa praça/praia agora: gente cuja rotina está lá neste horário
function calMovimento(p, min) {
 let P = POP, l = P.atPlace.get(p) || [], m = min ?? CLK.min, n = 0, seen = new Set()
 for (let o of l) {
  if (seen.has(o)) continue; seen.add(o)
  if (P.oPlace[o] !== p || !today(o)) continue
  let g = P.oGo[o], b = P.oBack[o]
  if (b >= g ? m >= g && m <= b : m >= g || m <= b) n++
 }
 return n
}
function calTick() {
 if (typeof VIDA === 'undefined' || !VIDA.on || !POP) return
 let now = absNow(), cand = calRange(CLK.day - 1, CLK.day)
 // os moradores saem de casa até 1 hora antes, para chegar no começo
 for (let I of cand) if (!I.adiado && now >= I.a0 - 60 && now <= I.a1 && !CAL_RT.on[I.id]) calStart(I)
 for (let id in CAL_RT.on) { let I = CAL_RT.on[id].I; if (now > I.a1 || I.adiado) calEnd(id) }
}
setInterval(() => { try { calTick() } catch (e) { console.error(e) } }, 1500)
subscribe('TIME_SKIPPED', () => { try { calTick() } catch (e) {} })
subscribe('DAY_STARTED', () => { try { calTick(); calNoticias() } catch (e) { console.error(e) } })

// ---------- efeitos na economia e no trânsito ----------
// empresas perto de um evento que aconteceu ontem têm um dia mais movimentado
function calMod(e, day) {
 let l = calDay(day).filter(I => !I.adiado); if (!l.length) return 0
 let X = POP.PX[POP.empP[e]], Z = POP.PZ[POP.empP[e]], et = EMPM.et[e], m = 0
 for (let I of l) if (CAL_DEFS[I.def].et.includes(et) && Math.hypot(X - I.X, Z - I.Z) < 700) m += .006
 return m
}
// fator de demanda do dia (negócio do jogador): evento perto + chuva
function calDem(e, day) {
 let k = 1 + calMod(e, day) * 40
 let H = typeof CLIMA !== 'undefined' && CLIMA.hist.find(h => h.day === day)
 if (H) k *= 1 - .05 * H.chuva - .02 * H.garoa
 return Math.max(.6, k)
}
// carrinho de lanche: evento ativo por perto vende muito mais; chuva espanta o freguês
if (typeof negLugarCarrinho === 'function') {
 let nl = negLugarCarrinho
 negLugarCarrinho = function () {
  let b = nl.apply(this, arguments), ev = calAtivoPerto(160)
  if (ev) { b = b || {d: 0, f: 1, n: ev.n}; b = Object.assign({}, b, {f: b.f * 1.7, n: b.n + ' · ' + ev.n}) }
  if (b && typeof climaMix === 'function') b = Object.assign({}, b, {f: b.f * (1 - .55 * climaMix().rain)})
  return b
 }
}
// trânsito: perto de um evento ativo os carros passam devagar
let calZones = [], calZt = 0
let v6car21 = v6car
v6car = function (o, goal, dt, d) {
 goal = v6car21.apply(this, arguments)
 if (elapsed - calZt > 1) { calZt = elapsed; try { calZones = calAtivos().map(I => ({X: I.X, Z: I.Z, R: CAL_DEFS[I.def].carros ? 260 : 150, v: CAL_DEFS[I.def].carros ? 4.5 : 6})) } catch (e) { calZones = [] } }
 for (let z of calZones) if (Math.abs(o.x - z.X) < z.R && Math.abs(o.z - z.Z) < z.R && Math.hypot(o.x - z.X, o.z - z.Z) < z.R) { goal = Math.min(goal, z.v); break }
 return goal
}

// ---------- participar ----------
function calPode(I) {
 if (calSt(I) !== 'ativo') return I.adiado ? 'Adiado por causa da chuva.' : absNow() < I.a0 ? 'Ainda não começou: ' + calQuando(I) + '.' : 'Já acabou.'
 if (CAL.done[I.id]) return 'Você já participou deste.'
 if (Math.hypot(I.X - x, I.Z - t) > 170) return 'Vá até lá: ' + placeName(I.p) + ' (use o GPS).'
 if (VIDA.sono < 10) return 'Você está cansado demais.'
 return null
}
function calConhecer(I, n) {
 let S = CAL_RT.on[I.id]; if (!S || !S.rs.length) return []
 let l = S.rs.filter(r => !(VIDA.rel[r] && VIDA.rel[r].st >= 1)), out = []
 for (let i = 0; i < n && l.length; i++) {
  let r = l.splice(Math.floor(srand('calK', I.day, i, CLK.min | 0) * l.length), 1)[0]
  vidaRel(r); vidaAff(r, 6, true); memAdd(r, 'evento', {ev: I.n}); out.push(popName(r).first)
 }
 return out
}
function calParticipar(I) {
 let e = calPode(I); if (e) return toast(e)
 let D = CAL_DEFS[I.def], V = VIDA
 const fim = (mins, txt, fx) => { vidaSkip(mins, txt, () => { CAL.done[I.id] = 1; try { fx() } catch (q) { console.error(q) } emit('CAL_ATTENDED', {id: I.id, def: I.def}) }) }
 if (I.def === 'feira') {
  vidaAsk(D.ic + ' ' + D.n, 'Barracas cheias. Na feira os ingredientes saem uns 20% mais baratos que no mercado.', [
   {t: 'Comprar ingredientes da semana (R$ 60)', fn: () => { if (DI.money < 60) return toast('Dinheiro insuficiente.'); transact({id: 'cal:' + I.id + ':ing', amountCents: -6000, category: 'alimentacao', source: 'feira', note: 'Feira livre do Cocotá'})
     if (typeof ingAdd === 'function') ingAdd({arroz: 2, feijao: 2, legumes: 4, frutas: 4, ovos: 2, peixe: 1}); fim(60, 'Fazendo a feira…', () => { V.humor = Math.min(100, V.humor + 5); vidaRelax(6, 'feira'); let k = calConhecer(I, 1); vidaNote('🧺 Feira do Cocotá: sacolas cheias de ingredientes.' + (k.length ? ' Conheceu ' + k[0] + ' na barraca do lado.' : '')) }) }},
   {t: 'Só passear e comer um pastel (R$ 12)', fn: () => { if (DI.money < 12) return toast('Dinheiro insuficiente.'); transact({id: 'cal:' + I.id + ':pastel', amountCents: -1200, category: 'lazer', source: 'feira', note: 'Pastel na feira'}); fim(45, 'Passeando na feira…', () => { vidaEatK(600); V.fome = Math.min(100, V.fome + 20); V.humor = Math.min(100, V.humor + 6); vidaRelax(8, 'feira') }) }},
   {t: 'Voltar', fn: () => {}}])
  return
 }
 if (I.def === 'adocao') { if (typeof petAdocaoUI === 'function') return petAdocaoUI(I); return toast('Adoção indisponível.') }
 if (I.def === 'pesca') { if (typeof pescaIniciar === 'function') return pescaIniciar({torneio: I}); return }
 if (I.def === 'carros') {
  let temCarro = !onFoot && !(typeof RIDE !== 'undefined' && RIDE)
  vidaAsk(D.ic + ' ' + D.n, temCarro ? 'Você chegou de carro: dá para estacionar entre os expostos.' : 'Venha de carro para expor o seu. A pé, dá para ver os carros.', [
   temCarro ? {t: 'Expor meu carro (2h)', fn: () => fim(120, 'Expondo o carro…', () => {
    let classico = /Clássico|clássic|Perua|300/.test((spec && (spec.desc || '') + ' ' + (spec.name || '')) || ''), k = calConhecer(I, 2)
    V.humor = Math.min(100, V.humor + 10); vidaRelax(14, 'encontro de carros'); skGain('mecanica', 1, 'encontro de carros')
    if (classico && srand('calPr', I.day) < .5) { transact({id: 'cal:' + I.id + ':premio', amountCents: 15000, category: 'outros', source: 'evento', note: 'Prêmio de carro mais bonito'}); toast('🏆 Seu carro ganhou o prêmio do público! +R$ 150') }
    vidaNote('🚗 Encontro de carros: muita conversa sobre motor.' + (k.length ? ' Conheceu ' + k.join(' e ') + '.' : ''))
   })} : null,
   {t: 'Ver os carros (1h)', fn: () => fim(60, 'Vendo os carros…', () => { V.humor = Math.min(100, V.humor + 6); vidaRelax(8, 'encontro de carros') })},
   {t: 'Voltar', fn: () => {}}].filter(Boolean))
  return
 }
 const FX = {
  varzea: [120, 'Jogando no torneio de várzea…', () => { vidaBurn(800); V.humor = Math.min(100, V.humor + 12); vidaRelax(22, 'futebol'); let k = calConhecer(I, 2); vidaNote('⚽ Torneio de várzea: ' + (srand('calV', I.day) < .4 ? 'seu time ganhou!' : 'seu time caiu nas quartas, mas valeu.') + (k.length ? ' Fez amizade com ' + k.join(' e ') + '.' : '')) }],
  orla: [120, 'Curtindo o som na orla…', () => { V.humor = Math.min(100, V.humor + 12); vidaRelax(18, 'música'); let k = calConhecer(I, 1); vidaNote('🎶 Som na orla da Bica.' + (k.length ? ' Conheceu ' + k[0] + '.' : '')) }],
  corrida: [70, 'Correndo 5 km pela orla…', () => { vidaBurn(500); V.humor = Math.min(100, V.humor + 10); vidaRelax(16, 'corrida'); V.sono = Math.max(0, V.sono - 6); vidaNote('🏃 Corrida da orla: completou os 5 km e ganhou a medalha de participação.') }],
  quermesse: [120, 'Na quermesse…', () => { if (DI.money >= 25) transact({id: 'cal:' + I.id + ':q', amountCents: -2500, category: 'lazer', source: 'evento', note: 'Quermesse da Ajuda'}); vidaEatK(700); V.fome = Math.min(100, V.fome + 25); V.humor = Math.min(100, V.humor + 12); vidaRelax(16, 'quermesse'); let k = calConhecer(I, 2); vidaNote('🎪 Quermesse da Ajuda: quentão, bingo e quadrilha.' + (k.length ? ' Conheceu ' + k.join(' e ') + '.' : '')) }],
  mutirao: [180, 'Ajudando no mutirão…', () => { vidaBurn(600); V.humor = Math.min(100, V.humor + 8); vidaRelax(10, 'mutirão'); repAdd(I.bairro, null, 6); skGain('comunicacao', 1, 'mutirão'); let k = calConhecer(I, 2); vidaNote('🧤 Mutirão no Zumbi: a orla ficou limpa. O bairro reparou em você.' + (k.length ? ' Trabalhou ao lado de ' + k.join(' e ') + '.' : '')) }]
 }
 let f = FX[I.def]; if (f) fim(f[0], f[1], f[2])
}
// marcado na agenda: ir até lá e confirmar pela Agenda também conta como participar
subscribe('APPT_ATTENDED', e => {
 let a = AG.list.find(q => q.id === e.id); if (!a || !a.ref || !String(a.ref).startsWith('cal:')) return
 let id = a.ref.slice(4), [def, day] = id.split(':'), I = calInst(def, +day); if (!I || CAL.done[I.id]) return
 CAL.done[I.id] = 1; let k = calConhecer(I, 1); VIDA.humor = Math.min(100, VIDA.humor + 6)
 if (k.length) vidaNote(I.ic + ' ' + I.n + ': conheceu ' + k[0] + '.')
 emit('CAL_ATTENDED', {id: I.id, def: I.def})
})

// ---------- notícias: anúncio, resultado e clima ----------
function calNews(it) {
 POP.news = [Object.assign({day: CLK.day}, it)].concat(POP.news || []).slice(0, 60)
}
function calNoticias() {
 if (!POP) return
 let y = CLK.day - 1
 // resultado de ontem
 for (let I of calDay(y)) {
  if (CAL.ann['r:' + I.id]) continue; CAL.ann['r:' + I.id] = 1
  if (I.adiado) calNews({txt: '☔ ' + I.n + ' foi adiado por causa da chuva forte.', b: I.bairro, cal: I.id})
  else { let g = CAL.res[I.id] ? CAL.res[I.id].gente : Math.round(CAL_DEFS[I.def].gente * I.k); calNews({txt: I.ic + ' ' + I.n + ' reuniu cerca de ' + Math.max(20, g * 4) + ' pessoas' + (CAL.done[I.id] ? ', inclusive você' : '') + '.', b: I.bairro, X: I.X, Z: I.Z, gl: I.n, cal: I.id}) }
 }
 // clima de ontem
 let H = typeof CLIMA !== 'undefined' && CLIMA.hist.find(h => h.day === y)
 if (H && H.chuva >= 2 && !CAL.ann['cl:' + y]) { CAL.ann['cl:' + y] = 1; calNews({txt: '🌧️ Chuva forte ontem deixou poças nas ruas mais baixas da Ilha; o trânsito andou mais devagar.', b: 'Ilha'}) }
 // anúncios dos próximos 3 dias
 for (let I of calRange(CLK.day, CLK.day + 3)) {
  if (CAL.ann[I.id]) continue; CAL.ann[I.id] = 1
  calNews({txt: '📅 ' + I.n + ' ' + calQuando(I) + '. ' + CAL_DEFS[I.def].txt, b: I.bairro, X: I.X, Z: I.Z, gl: I.n, cal: I.id})
 }
 // previsão do dia
 if (typeof climaPrev === 'function' && !CAL.ann['pv:' + CLK.day]) {
  CAL.ann['pv:' + CLK.day] = 1
  let p = climaPrev(5), ch = p.filter(q => q.st === 'chuva' || q.st === 'garoa').length
  calNews({txt: '🌤️ Previsão de hoje: ' + (ch >= 3 ? 'dia chuvoso.' : ch ? 'pancadas de chuva em alguns horários.' : 'tempo firme.') + ' Máxima de ' + Math.max(...p.map(q => q.temp)) + '°C.', b: 'Ilha'})
 }
 // poda as marcas antigas
 for (let k in CAL.ann) { let d = +String(k).split(':').pop(); if (d < CLK.day - 20) delete CAL.ann[k] }
 for (let k in CAL.done) { let d = +k.split(':')[1]; if (d < CLK.day - 20) delete CAL.done[k] }
 for (let k in CAL.res) { let d = +k.split(':')[1]; if (d < CLK.day - 20) delete CAL.res[k] }
}

// ---------- celular: aba Notícias ganha o Calendário e GPS nas manchetes ----------
PH_EXT.push((tab, h, {btn, acts}) => {
 if (tab !== 'news' || !VIDA.on) return h
 // manchetes com lugar ganham bairro e botão de GPS
 let k = 0
 for (let q of (POP.news || []).slice(0, 25)) {
  if (!q.b) continue
  let old = '<div class=card><small>Dia ' + (q.day + 1) + '</small><br>' + q.txt + '</div>'
  if (!h.includes(old)) continue
  let id = 'nwG' + (k++)
  h = h.replace(old, '<div class=card><small>Dia ' + (q.day + 1) + ' · ' + q.b + '</small><br>' + q.txt + (q.X !== undefined ? '<br>' + btn(id, '🧭 Ir com GPS') : '') + '</div>')
  if (q.X !== undefined) acts[id] = () => { gpsSet(q.X, q.Z, q.gl || q.b); vidaPhone(false) }
 }
 let l = calRange(CLK.day, CLK.day + 6)
 h += '<h4>Calendário da Ilha</h4><p><small>Eventos com dia, hora e lugar. Na hora, vá até lá e toque em Participar (ou marque na Agenda). Durante o evento, moradores do bairro aparecem, o comércio vende mais e o trânsito em volta fica lento. Chuva forte adia o que é ao ar livre.</small></p>'
 l.forEach((I, j) => {
  let st = calSt(I), D = CAL_DEFS[I.def], why = calPode(I), marc = AG.list.some(a => a.ref === 'cal:' + I.id && a.st === 'marcado')
  h += '<div class=card><b>' + I.ic + ' ' + I.n + '</b><br><small>' + calQuando(I) + ' · ' + placeName(I.p) + ' (' + I.bairro + ')' +
   (st === 'ativo' ? ' · <b style="color:#8ff0a4">acontecendo agora · ' + calMovimento(I.p) + ' pessoas</b>' : I.adiado ? ' · <b style="color:#ff8b8b">adiado (chuva)</b>' : I.k < 1 ? ' · previsão de chuva' : '') +
   (CAL.done[I.id] ? ' · ✓ você foi' : '') + '<br>' + D.txt + '</small><br>' + btn('cG' + j, '🧭 GPS') +
   (st === 'ativo' && !CAL.done[I.id] ? btn('cP' + j, '🎉 Participar', why ? 'dim' : '') : '') +
   (st === 'anunciado' && !I.adiado && !marc ? btn('cM' + j, '📌 Marcar na Agenda') : '') + (marc ? ' <small>📌 na agenda</small>' : '') + '</div>'
  acts['cG' + j] = () => { gpsSet(I.X, I.Z, I.n); vidaPhone(false) }
  acts['cP' + j] = () => { vidaPhone(false); calParticipar(I) }
  acts['cM' + j] = () => { agAdd({kind: 'evento', label: I.n, lugar: placeName(I.p), X: I.X, Z: I.Z, at: I.a0, dur: Math.min(120, I.a1 - I.a0), grace: I.a1 - I.a0 - 20, ref: 'cal:' + I.id, noNpc: true}); vidaTabs() }
 })
 return h
})
// aba Hoje: o que tem hoje na Ilha
PH_EXT.push((tab, h, {btn, acts}) => {
 if (tab !== 'hoje' || !VIDA.on) return h
 let l = calDay(CLK.day).filter(I => calSt(I) !== 'fim')
 if (l.length) h += '<div class=card><b>🎉 Hoje na Ilha</b><br><small>' + l.map(I => I.ic + ' ' + I.n + ' · ' + clockTxt(I.a0 % 1440) + (calSt(I) === 'ativo' ? ' (agora)' : I.adiado ? ' (adiado)' : '')).join('<br>') + '</small><br><small>Detalhes e GPS na aba Notícias → Calendário da Ilha.</small></div>'
 return h
})
