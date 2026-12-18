// ===================== v19 · comprar quando falta dinheiro =====================
// Antes: se o dinheiro (mesmo com empréstimo) não cobria o preço e as parcelas do empréstimo
// já tinham comido o limite de financiamento, a compra simplesmente travava ("falta R$ …").
// Agora, quando falta dinheiro, o jogo mostra caminhos possíveis:
//  · pagar usando o limite da conta (cheque especial), se couber;
//  · pegar um empréstimo do tamanho que falta e pagar na hora;
//  · no ferro-velho, o Seu Lourival aceita metade agora e o resto em 4 semanas, sem juros.
var BUY_JUNK = null
const LOAN_STEPS = [300, 500, 1000, 2000, 4000, 8000, 15000, 30000, 60000]
let vidaPay18 = vidaPay
vidaPay = function (what, price, cb) {
 if (!VIDA || !VIDA.on || DI.money >= price) return vidaPay18(what, price, cb)
 let falta = price - DI.money, lim = vidaLimite(), o = []
 o.push({t: 'À vista · ' + money(price) + ' — falta ' + money(falta), dis: true})
 if (DI.money + lim >= price) o.push({t: 'Pagar usando o limite da conta (fica em ' + money(DI.money - price) + ', juros de 0,27% ao dia)', fn: () => { DI.money -= price; cb() }})
 for (let type of ['banco', 'fin']) {
  let mx = loanMax(type), P = LOAN_STEPS.find(v => v >= falta && v <= mx)
  if (!P) continue
  let T = LOANT[type], n = T.terms[Math.min(1, T.terms.length - 1)], inst = pmt(P, T.rate, n)
  o.push({t: 'Pegar ' + money(P) + ' emprestado (' + T.n + ', ' + n + 'x de ' + money(inst) + ') e pagar', fn: () => { vidaLoan(type, P, n); DI.money -= price; cb() }})
 }
 if (BUY_JUNK && DI.money >= Math.ceil(price / 2)) {
  let ent = Math.ceil(price / 2), rest = price - ent
  o.push({t: 'Combinar com o Seu Lourival: ' + money(ent) + ' agora e ' + money(rest) + ' em 4 semanas, sem juros', fn: () => {
   DI.money -= ent
   VIDA.loans.push({what: 'Ferro-velho (fiado do Seu Lourival)', type: 'fiado', P: rest, rate: 0, inst: rest / 4, n: 4, left: 4})
   vidaNote('Combinou com o Seu Lourival: pagou ' + money(ent) + ' e o resto em 4 semanas.')
   cb()
  }})
 }
 o.push({t: 'Ver financiamento', fn: () => vidaPay18(what, price, cb)})
 vidaAsk(what, 'Preço ' + money(price) + ' · você tem ' + money(DI.money) + ' (já contando empréstimos que pegou). Falta ' + money(falta) + '. Escolha como completar:', o)
}
let vidaBuyStock18 = vidaBuyStock
vidaBuyStock = function (c) {
 BUY_JUNK = c && c.velho ? c : null
 try { return vidaBuyStock18(c) } finally { setTimeout(() => { BUY_JUNK = null }, 0) }
}
