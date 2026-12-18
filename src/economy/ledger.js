// ===================== P0 · extrato único (ledger) =====================
// DI.money continua sendo o saldo operacional do jogo. Toda mudança nele, no modo
// vida, vira um lançamento em centavos inteiros com dia, hora, categoria e origem.
// O código novo usa transact({id, amountCents, category, source, note}), que é
// idempotente: o mesmo id nunca é lançado duas vezes (nem depois de recarregar).
// Conferência: abertura + soma dos lançamentos = saldo atual, sempre.
const TX_CAT = {
 salario: 'Salário', bico: 'Bicos', renda: 'Aluguel recebido', contas: 'Contas da semana',
 alimentacao: 'Alimentação', transporte: 'Ônibus', veiculo: 'Carro (compra e venda)',
 oficina: 'Oficina e guincho', imovel: 'Imóveis', casa: 'Casa e móveis', estudo: 'Estudo',
 emprestimo: 'Empréstimos', juros: 'Juros', lazer: 'Lazer', social: 'Amigos e presentes',
 acidente: 'Batidas', financiamento: 'Entradas de financiamento', negocio: 'Negócios',
 evento: 'Acontecimentos', ajuste: 'Ajuste de conferência', outros: 'Outros'
}
// função do jogo → categoria (lida da pilha de chamadas no momento do lançamento)
const TX_FN = {
 vidaClockOut: 'salario', vidaClockOut10: 'salario', vidaHoraExtra: 'salario', vidaBico: 'bico',
 vidaDay10: 'contas', vidaPayWeek: 'contas', vidaEat: 'alimentacao', vidaCompra: 'alimentacao',
 vidaComerFora: 'alimentacao', vidaAutoCome: 'alimentacao', vidaDoce: 'alimentacao', vidaContext10: 'alimentacao',
 vidaBus: 'transporte', tripBoard: 'transporte', vidaBuyStock: 'veiculo', vidaDealer: 'veiculo',
 vidaSeller: 'veiculo', vidaGetResidentCar: 'veiculo', vidaHomeDeal: 'imovel', vidaHomeDeal10: 'imovel',
 vidaPropDay: 'imovel', vidaVendeProp: 'imovel', vidaInvest: 'imovel', casaBtn: 'casa', casaUse: 'lazer',
 vidaMatricula: 'estudo', vidaAula: 'estudo', vidaLoan: 'emprestimo', vidaQuitar: 'emprestimo',
 vidaJurosDia: 'juros', lazerOpts: 'lazer', funMenu: 'lazer', vidaPresente: 'social',
 vidaTalkMenu: 'social', vidaTalkMenu10: 'social', vidaConserto: 'oficina', vidaGuincho: 'oficina',
 vidaCrash: 'acidente', vidaAtropelo: 'acidente', finPrazo: 'financiamento', vidaStore: 'casa', vidaStoreBuy: 'casa'
}
const LG = {live: false, inTx: false, note: '', open: 0, sum: 0, seq: 0, e: [], days: {}, ids: []}
const TXC = []            // categoria herdada por callbacks (botões de perguntas, fim de "pular tempo")
const cents = v => Math.round((+v || 0) * 100)
function txInfer() {
 let st = (new Error().stack || '').split('\n')
 for (let l of st) {
  let m = l.match(/(?:at\s+(?:Object\.|window\.)?|^)([A-Za-z_$][\w$]*)\s*(?:\(|@)/)
  if (m && TX_FN[m[1]]) return [TX_FN[m[1]], m[1]]
 }
 return null
}
function ledgerRecord(dc, cat, src, note, id) {
 let e = {n: ++LG.seq, day: CLK.day, min: Math.floor(CLK.min), c: dc, cat, src: src || '', note: note || ''}
 if (id) e.id = id
 LG.e.unshift(e); if (LG.e.length > 400) LG.e.length = 400
 LG.sum += dc
 let d = LG.days[CLK.day] || (LG.days[CLK.day] = {})
 d[cat] = (d[cat] || 0) + dc
 let ks = Object.keys(LG.days); if (ks.length > 120) delete LG.days[Math.min(...ks.map(Number))]
 emit('TX', {c: dc, cat, src})
 return e
}
function ledgerInstall() {
 if (typeof DI === 'undefined' || !DI || DI.__lg) return
 let v = DI.money
 Object.defineProperty(DI, '__lg', {value: true})
 Object.defineProperty(DI, 'money', {
  enumerable: true, configurable: true,
  get() { return v },
  set(n) {
   let oc = cents(v), nc = cents(n); v = n
   if (!LG.live || LG.inTx || nc === oc || typeof VIDA === 'undefined' || !VIDA.on) return
   let inf = txInfer(), cat = inf ? inf[0] : (TXC.length ? TXC[TXC.length - 1] : 'outros')
   if (cat === 'contas' && nc > oc) cat = 'renda'
   ledgerRecord(nc - oc, cat, inf ? inf[1] : '', LG.note || '')
  }
 })
}
// lançamento canônico do código novo: valores em centavos inteiros, id idempotente
function transact(o) {
 ledgerInstall()
 let id = o.id || null
 if (id && LG.ids.includes(id)) return false
 let dc = Math.round(o.amountCents || 0); if (!dc) return false
 LG.inTx = true
 try { DI.money = (cents(DI.money) + dc) / 100 } finally { LG.inTx = false }
 let e = ledgerRecord(dc, o.category || 'outros', o.source || '', o.note || '', id)
 if (id) { LG.ids.push(id); if (LG.ids.length > 800) LG.ids.splice(0, LG.ids.length - 800) }
 return e
}
function ledgerCheck() {
 let exp = LG.open + LG.sum, act = cents(DI.money)
 return {ok: exp === act, expected: exp, actual: act, diff: act - exp}
}
function ledgerOpen(money) {          // nova vida: abre o extrato com o saldo inicial
 ledgerInstall()
 LG.live = false; DI.money = money
 Object.assign(LG, {open: cents(money), sum: 0, seq: 0, e: [], days: {}, ids: []})
 LG.live = true
}
function ledgerState() { return {open: LG.open, sum: LG.sum, seq: LG.seq, e: LG.e.slice(0, 400), days: LG.days, ids: LG.ids.slice(-800)} }
function ledgerLoad(d) {
 ledgerInstall(); LG.live = false
 if (d && typeof d === 'object' && Number.isFinite(d.open) && Number.isFinite(d.sum)) {
  Object.assign(LG, {open: d.open | 0, sum: d.sum | 0, seq: d.seq | 0, e: Array.isArray(d.e) ? d.e : [], days: d.days || {}, ids: Array.isArray(d.ids) ? d.ids : []})
 } else Object.assign(LG, {open: cents(DI.money), sum: 0, seq: 0, e: [], days: {}, ids: []})
 // dinheiro mexido fora do modo vida (ou save antigo): registra a diferença, sem esconder nada
 let k = ledgerCheck()
 if (!k.ok) { LG.live = true; ledgerRecord(k.diff, 'ajuste', 'carregar', 'Diferença encontrada ao carregar o jogo') }
 LG.live = true
}
// semana do jogo (segunda a domingo) por categoria
function ledgerWeek(day) {
 let d0 = day - (day % 7), out = {}, inc = 0, exp = 0
 for (let d = d0; d < d0 + 7; d++) for (let [c, v] of Object.entries(LG.days[d] || {})) { out[c] = (out[c] || 0) + v; if (v > 0) inc += v; else exp += v }
 return {cats: out, inc, exp}
}
// callbacks herdam a categoria de quem os criou (o botão "À vista" de uma compra de carro é "Carro")
{
 let ask = vidaAsk
 vidaAsk = function (title, txt, opts) {
  let inf = txInfer(), cat = inf ? inf[0] : (TXC.length ? TXC[TXC.length - 1] : null)
  if (cat && Array.isArray(opts)) opts = opts.map(o => o && o.fn ? Object.assign({}, o, {fn: function () { TXC.push(cat); try { return o.fn.apply(this, arguments) } finally { TXC.pop() } }}) : o)
  return ask.call(this, title, txt, opts)
 }
 let skip = vidaSkip
 vidaSkip = function (mins, txt, done, sleeping) {
  let inf = txInfer(), cat = inf ? inf[0] : (TXC.length ? TXC[TXC.length - 1] : null)
  let d2 = done && cat ? function () { TXC.push(cat); try { return done.apply(this, arguments) } finally { TXC.pop() } } : done
  return skip.call(this, mins, txt, d2, sleeping)
 }
}
