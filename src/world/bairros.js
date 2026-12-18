// ===================== P3 · economia de bairros =====================
// Cada bairro tem um índice de preços (1,00 = preço de referência do jogo). Ele anda devagar, um
// pouco por dia, puxado pelo movimento das empresas do bairro, pelos eventos que acontecem lá e por
// um ruído pequeno; e nunca passa de ±3% em relação ao começo do mês (limite configurável).
// O índice mexe no preço e no aluguel dos imóveis, no preço do mercado e da feira, e reajusta o
// aluguel do jogador e dos imóveis que ele aluga para outros (com vacância e manutenção).
const BAI_CFG = {lim: .03, mes: 30}
var BAI = {v: {}, m0: {}, mes: 0, h: {}, day: -1}
savePart('bairros', () => BAI, d => { BAI = Object.assign({v: {}, m0: {}, mes: 0, h: {}, day: -1}, d || {}) }, () => { BAI = {v: {}, m0: {}, mes: 0, h: {}, day: -1} })
function baiNomes() { return districts.map(d => d[0]) }
function baiIdx(b) { return BAI.v[b] || 1 }
function baiDe(X, Z) { return districts[areaID(X, Z)]?.[0] || null }
function baiAqui() { let b = baiDe(x, t); return b ? baiIdx(b) : 1 }
function baiMes(day) { return Math.floor((day ?? CLK.day) / BAI_CFG.mes) }
function baiPct(b) { let m = BAI.m0[b] || 1; return (baiIdx(b) / m - 1) * 100 }
function baiPassoDia(day) {
 let mom = {}, n = {}
 try { if (empInit()) for (let e = 0; e < POP.En; e++) { let b = EMPM.bairro[e]; if (!b) continue; mom[b] = (mom[b] || 0) + EMP.m[e]; n[b] = (n[b] || 0) + 1 } } catch (e) {}
 let ev = {}
 try { for (let I of calDay(day - 1)) if (!I.adiado) ev[I.bairro] = (ev[I.bairro] || 0) + 1 } catch (e) {}
 let mes = baiMes(day)
 if (mes !== BAI.mes) { let old = Object.assign({}, BAI.m0); for (let b of baiNomes()) BAI.m0[b] = baiIdx(b); baiVirouMes(BAI.mes, mes, old); BAI.mes = mes }
 for (let b of baiNomes()) {
  if (BAI.m0[b] === undefined) BAI.m0[b] = baiIdx(b)
  let m = n[b] ? mom[b] / n[b] : 0
  let rep = typeof REP !== 'undefined' && REP.b[b] ? REP.b[b] / 100 : 0
  let d = m * .12 + (ev[b] || 0) * .0012 + rep * .0005 + (srand('bai', b, day) - .5) * .003
  let lo = BAI.m0[b] * (1 - BAI_CFG.lim), hi = BAI.m0[b] * (1 + BAI_CFG.lim)
  BAI.v[b] = Math.round(Math.max(lo, Math.min(hi, baiIdx(b) * (1 + d))) * 10000) / 10000
  let H = BAI.h[b] = BAI.h[b] || []; H.push(BAI.v[b]); if (H.length > 60) H.shift()
 }
 BAI.day = day
}
// virada do mês: reajuste do aluguel do jogador e dos imóveis dele, e notícia dos bairros
function baiVirouMes(m0, m1, old) {
 old = old || {}
 const pct = b => (baiIdx(b) / (old[b] || 1) - 1) * 100
 if (!(m1 > m0)) return
 let V = VIDA
 try {
  let H = V.home, b = H && homeInfo(H.i).bairro
  if (H && !H.own && H.rent > 0 && b) {
   let k = baiIdx(b) / (old[b] || 1), novo = Math.round(H.rent * k / 5) * 5
   if (novo !== H.rent) { vidaNote('🏠 Aluguel reajustado pelo índice de ' + b + ': ' + money(H.rent) + ' → ' + money(novo) + ' por mês.'); H.rent = novo }
  }
  for (let p of V.props || []) { if (p.tenant) continue; let hi = homeInfo(p.i); p.rent = hi.rent }
 } catch (e) { console.error(e) }
 try {
  let l = baiNomes().map(b => [b, pct(b)]).sort((a, c) => c[1] - a[1]), up = l[0], dn = l[l.length - 1]
  if (up && dn && POP) POP.news = [{day: CLK.day, txt: '🏘️ Balanço do mês: ' + up[0] + ' foi o bairro que mais valorizou (' + (up[1] >= 0 ? '+' : '') + up[1].toFixed(1).replace('.', ',') + '%); ' + dn[0] + ' teve ' + (dn[1] < 0 ? 'queda' : 'a menor alta') + ' (' + dn[1].toFixed(1).replace('.', ',') + '%).', b: 'Ilha'}].concat(POP.news || []).slice(0, 60)
 } catch (e) {}
}
subscribe('DAY_STARTED', () => { try { if (BAI.day !== CLK.day) baiPassoDia(CLK.day) } catch (e) { console.error(e) } })

// ---------- imóveis: preço e aluguel seguem o índice do bairro ----------
let homeInfo21 = homeInfo
homeInfo = function (i) {
 let h = homeInfo21.apply(this, arguments)
 try { let k = baiIdx(h.bairro); if (k !== 1 && h.price) { h.price = Math.round(h.price * k / 1000) * 1000; h.rent = Math.round(h.rent * k / 10) * 10 } } catch (e) {}
 return h
}
// imóvel do jogador alugado para outros: vacância depende do aluguel pedido versus o do mercado
let vidaPropDay21 = vidaPropDay
vidaPropDay = function () {
 let V = VIDA, before = (V.props || []).map(p => p.tenant)
 let r = vidaPropDay21.apply(this, arguments)
 try {
  ;(V.props || []).forEach((p, j) => {
   if (before[j] || !p.tenant) return
   // acabou de alugar: se o aluguel está acima do mercado, o interessado desiste (mais vacância)
   let mk = homeInfo(p.i).rent, k = mk / Math.max(1, p.rent)
   if (k < 1 && srand('baiVac', p.i, CLK.day) > k * k) { p.tenant = false; vidaNote('Um interessado achou caro o aluguel do seu ' + p.kind + ' (' + money(p.rent) + ' contra ' + money(mk) + ' do mercado) e desistiu.') }
  })
 } catch (e) { console.error(e) }
 return r
}
// manutenção de quem aluga imóvel para outros
let vidaWeekBills21 = vidaWeekBills
vidaWeekBills = function () {
 let b = vidaWeekBills21.apply(this, arguments)
 try { for (let p of VIDA.props || []) b.push(['Manutenção: ' + p.kind + (p.bairro ? ' (' + p.bairro + ')' : ''), Math.round(p.price * .00006 + 8)]) } catch (e) {}
 return b
}
// ---------- mercado: preço segue o índice do bairro onde você está ----------
let vidaCompra21 = vidaCompra
vidaCompra = function (kind, n, price) { return vidaCompra21.call(this, kind, n, Math.round(price * baiAqui())) }
let vidaMercado21 = vidaMercado
vidaMercado = function () {
 let k = baiAqui(), ask = vidaAsk
 if (Math.abs(k - 1) < .002) return vidaMercado21.apply(this, arguments)
 vidaAsk = function (title, txt, opts) {
  opts = (opts || []).map(o => o && o.t ? Object.assign({}, o, {t: o.t.replace(/R\$ ([\d.]+)/, (m, v) => money(Math.round(+v.replace(/\./g, '') * k)))}) : o)
  return ask.call(this, title, txt + ' Preços de ' + baiDe(x, t) + ' (índice ' + k.toFixed(3).replace('.', ',') + ').', opts)
 }
 try { return vidaMercado21.apply(this, arguments) } finally { vidaAsk = ask }
}

// ---------- celular: Imóveis → Preços por bairro ----------
PH_EXT.push((tab, h, {row}) => {
 if (tab !== 'imov' || !VIDA.on) return h
 h += '<h4>Preços por bairro</h4><p><small>Índice de preços de cada bairro (1,00 = referência). Anda um pouco por dia, puxado pelo movimento das empresas, pelos eventos e pela fama do bairro, e não passa de ±' + Math.round(BAI_CFG.lim * 100) + '% no mês. Mexe no preço e no aluguel dos imóveis e no mercado. O aluguel é reajustado na virada do mês (a cada ' + BAI_CFG.mes + ' dias).</small></p><div class=kv>'
 for (let b of baiNomes().slice().sort((a, c) => baiIdx(c) - baiIdx(a))) {
  let p = baiPct(b), m2 = (PM2[b] || 4500) * baiIdx(b)
  h += row(b, money(Math.round(m2 / 10) * 10) + '/m² · ' + baiIdx(b).toFixed(3).replace('.', ',') + ' · <b style="color:' + (p > .05 ? '#8ff0a4' : p < -.05 ? '#ff8b8b' : '#ddd') + '">' + (p > .05 ? '▲ +' : p < -.05 ? '▼ ' : '● ') + p.toFixed(1).replace('.', ',') + '% no mês</b>')
 }
 return h + '</div>'
})

// ---------- salários: vagas acompanham o bairro da empresa (meia elasticidade) ----------
// Bairro mais caro paga um pouco mais; o salário de quem já trabalha só é reajustado para cima na
// virada do mês (salário não é reduzido). Metade da variação do índice passa para o salário.
const BAI_SAL_K = .5
function baiDaEmpresa(e) {
 try { if (empInit() && EMPM.bairro[e]) return EMPM.bairro[e] } catch (er) {}
 try { let p = POP.empP[e]; return baiDe(POP.PX[p], POP.PZ[p]) } catch (er) { return null }
}
function baiSalK(b) { return 1 + (baiIdx(b) - 1) * BAI_SAL_K }
let vidaVagas24 = vidaVagas
vidaVagas = function () {
 let novo = !(VIDA.vg && VIDA.vg.day === CLK.day)
 let l = vidaVagas24.apply(this, arguments)
 if (novo) try {
  for (let v of l) { let b = baiDaEmpresa(v.e); if (!b) continue; v.bai = b; v.sal = Math.round(v.sal * baiSalK(b) / 10) * 10 }
  l.sort((a, c) => a.sal - c.sal)
 } catch (e) { console.error(e) }
 return l
}
function baiReajusteSalario(old) {
 let J = VIDA.job; if (!J || J.e == null) return null
 let b = baiDaEmpresa(J.e); if (!b) return null
 let k = 1 + (baiIdx(b) / (old[b] || 1) - 1) * BAI_SAL_K
 if (k <= 1.0005) { vidaNote('💼 Salário mantido em ' + money(J.sal) + ': o índice de ' + b + ' não subiu este mês (salário não é reduzido).'); return 0 }
 let novo = Math.round(J.sal * k / 10) * 10
 if (novo > J.sal) { vidaNote('💼 Reajuste pelo custo de vida de ' + b + ': ' + money(J.sal) + ' → ' + money(novo) + ' por mês.'); J.sal = novo }
 return novo
}
let baiVirouMes24 = baiVirouMes
baiVirouMes = function (m0, m1, old) {
 let r = baiVirouMes24.apply(this, arguments)
 if (m1 > m0) try { baiReajusteSalario(old || {}) } catch (e) { console.error(e) }
 return r
}
// a aba Trabalho mostra o bairro e o ajuste na vaga
PH_EXT.push((tab, h) => {
 if (tab !== 'trab' || !VIDA.on || !VIDA.vg) return h
 for (let v of VIDA.vg.list) {
  if (!v.bai) continue
  let pct = Math.round((baiSalK(v.bai) - 1) * 1000) / 10
  if (!pct) continue
  let s = money(v.sal); if (h.includes(s) && !h.includes(s + ' <small>(')) h = h.replace(s, s + ' <small>(' + v.bai + ' ' + (pct > 0 ? '+' : '') + String(pct).replace('.', ',') + '%)</small>')
 }
 return h
})
