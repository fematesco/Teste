// ===================== P2 · negócios do jogador e fluxo de caixa =====================
// Dois caminhos:
//  • Carrinho de lanche (R$ 2.500): o primeiro negócio, sem funcionários. Você compra estoque e
//    trabalha nele (4 h) numa praça ou praia; a venda depende do lugar, da hora e das suas
//    competências (Culinária e Comunicação). Sem estoque, não vende.
//  • Comprar uma empresa de verdade da aba Empresas (até 30 funcionários): a equipe são os
//    moradores que já trabalham lá. Você decide estoque, preço, propaganda, contrata e demite.
//    Todo dia: vendas (limitadas pelo estoque e pela equipe), custo da mercadoria, salários e
//    aluguel do ponto. O lucro (ou o prejuízo) cai na sua conta toda segunda.
// As decisões mexem no faturamento da empresa na aba Empresas (e vice-versa).
var NEG = {list: [], seq: 0}
savePart('negocios', () => NEG, d => { NEG = d && Array.isArray(d.list) ? d : {list: [], seq: 0}; negReapply() }, () => { NEG = {list: [], seq: 0} })
const NEG_OK = ['lanchonete', 'padaria', 'bar', 'restaurante', 'oficina', 'salao', 'loja', 'mercadinho', 'hortifruti', 'acougue', 'academia', 'farmacia']
const NEG_SERV = ['oficina', 'salao', 'academia']           // serviço: insumo barato, sem mercadoria de revenda
const NEG_PRECO = {'-1': {n: 'Barato', mult: .9, dem: 1.12, mod: .004}, '0': {n: 'Normal', mult: 1, dem: 1, mod: 0}, '1': {n: 'Caro', mult: 1.1, dem: .86, mod: -.004}}
const NEG_MKT = 250
const CARR_PRECO = 2500
function negOwns(e) { return NEG.list.some(b => b.k === 'emp' && b.e === e) }
function negOf(e) { return NEG.list.find(b => b.k === 'emp' && b.e === e) }
function negCmv(b) { return b.k === 'carr' ? .4 : NEG_SERV.includes(EMPM.et[b.e]) ? .15 : .45 }
// efeito das decisões do dono na tendência da empresa (chamado pela simulação da aba Empresas)
function negMod(e) {
 let b = negOf(e); if (!b) return 0
 let m = NEG_PRECO[b.preco].mod
 if (b.mkt > CLK.day) m += .006
 if (b.falta) m -= .012
 if (b.work === CLK.day - 1) m += .003
 return m
}
function negEligible(e) {
 if (!empInit()) return false
 let P = POP, et = EMPM.et[e]
 return NEG_OK.includes(et) && P.empCap[e] <= 30 && !negOwns(e)
}
// preço pedido: 18 vezes o lucro mensal estimado (12% do faturamento), mínimo R$ 15 mil
function negPreco(e) { return Math.max(15000, Math.round(empRev(e) * .12 * 18 / 100) * 100) }
function negSalarios(e) {
 let P = POP, s = 0, n = 0
 for (let r of P.workers) if (P.rJob[r] === e) { s += P.rSal[r] * 10; n++ }
 return {mes: s, n}
}
function negComprar(e) {
 if (!VIDA.on) return toast('Só no modo Vida na Ilha.')
 if (!negEligible(e)) return toast('Esse negócio não está à venda.')
 let price = negPreco(e), nm = EMPM.name[e]
 vidaPay('Comprar negócio: ' + nm, price, () => {
  if (negOwns(e)) return
  negFixCat(price)
  let b = {k: 'emp', id: 'n' + (++NEG.seq), e, nome: nm, since: CLK.day, preco: 0, est: Math.round(empRev(e) / 30 * negCmvE(e) * 5), mkt: -1, falta: false, work: -9, caixa: 0, sem: negSemZero(), hist: [], pago: price}
  NEG.list.push(b)
  vidaNote('Você comprou ' + nm + ' (' + EMPM.bairro[e] + ') por ' + money(price) + '. A equipe atual (' + POP.empUsed[e] + ' pessoas) continua.')
  toast('⭐ Agora ' + nm + ' é seu!', 4000)
  emit('BUSINESS_BOUGHT', {e, price})
  try { if (typeof logFact === 'function') logFact('empresa', {cat: 'negocios', txt: nm + ' (' + EMPM.bairro[e] + ') tem dono novo: o jogador comprou o negócio.', bairro: EMPM.bairro[e], pub: true, me: true, key: 'neg' + e + '_' + CLK.day}) } catch (x) {}
  vTab = 'negocios'; try { vidaPhone(true) } catch (x) {}
 })
}
// a compra à vista sai pelo diálogo do jogo: o lançamento é reclassificado como Negócios
function negFixCat(price) {
 let c = -Math.round(price * 100), q = LG.e.find(q => q.c === c && q.day === CLK.day)
 if (!q || q.cat === 'negocio' || q.cat === 'financiamento' || q.cat === 'emprestimo') return
 let D = LG.days[q.day]; if (D) { D[q.cat] = (D[q.cat] || 0) - c; if (!D[q.cat]) delete D[q.cat]; D.negocio = (D.negocio || 0) + c }
 q.cat = 'negocio'
}
function negCmvE(e) { return NEG_SERV.includes(EMPM.et[e]) ? .15 : .45 }
function negSemZero() { return {ven: 0, cmv: 0, sal: 0, fix: 0, imp: 0, mkt: 0, luc: 0, dias: 0} }
function negCarrinho() {
 if (!VIDA.on) return toast('Só no modo Vida na Ilha.')
 if (NEG.list.some(b => b.k === 'carr')) return toast('Você já tem um carrinho.')
 vidaPay('Carrinho de lanche', CARR_PRECO, () => {
  negFixCat(CARR_PRECO)
  NEG.list.push({k: 'carr', id: 'n' + (++NEG.seq), nome: 'Seu carrinho de lanche', since: CLK.day, preco: 0, est: 0, mkt: -1, falta: false, work: -9, caixa: 0, sem: negSemZero(), hist: [], pago: CARR_PRECO, vend: 0})
  vidaNote('Comprou um carrinho de lanche. Compre estoque e vá trabalhar numa praça ou praia.')
  toast('🌭 Carrinho de lanche comprado! Compre estoque e vá para uma praça ou praia.', 4200)
  emit('BUSINESS_BOUGHT', {e: -1, price: CARR_PRECO})
  vTab = 'negocios'; try { vidaPhone(true) } catch (x) {}
 })
}
// estoque: compra a preço de custo; com Negociação 50+ sai 10% mais barato
function negEstoque(id, v) {
 let b = NEG.list.find(q => q.id === id); if (!b) return
 if (DI.money < v) return toast('Sem dinheiro para esse estoque.')
 let desc = typeof skLevel === 'function' && skLevel('negociacao') >= 50 ? .9 : 1, pago = Math.round(v * desc)
 transact({amountCents: -pago * 100, category: 'negocio', source: 'estoque', note: 'Estoque: ' + b.nome})
 b.est += v; b.falta = false
 if (typeof skGain === 'function') skGain('negociacao', 1, 'estoque')
 toast('📦 Estoque +' + money(v) + (desc < 1 ? ' (pagou ' + money(pago) + ', desconto de negociação)' : ''))
 vidaTabs()
}
function negSetPreco(id, p) { let b = NEG.list.find(q => q.id === id); if (b) { b.preco = p; vidaTabs() } }
function negPropaganda(id) {
 let b = NEG.list.find(q => q.id === id); if (!b) return
 if (DI.money < NEG_MKT) return toast('Sem dinheiro para a propaganda.')
 transact({amountCents: -NEG_MKT * 100, category: 'negocio', source: 'propaganda', note: 'Propaganda: ' + b.nome})
 b.mkt = CLK.day + 7; b.sem.mkt += NEG_MKT
 toast('📣 Propaganda no bairro por 7 dias')
 vidaTabs()
}
// trabalhar no próprio negócio: gestão (empresa) ou vender (carrinho)
function negTrabalhar(id) {
 let b = NEG.list.find(q => q.id === id), V = VIDA; if (!b) return
 if (V.sono < 15) return toast('Você está cansado demais. Durma antes.')
 if (b.work === CLK.day) return toast('Você já trabalhou nele hoje.')
 let h = Math.floor(CLK.min / 60)
 if (b.k === 'carr') {
  if (h < 8 || h > 19) return toast('O carrinho funciona das 8h às 23h (comece até as 19h).')
  let lugar = negLugarCarrinho(); if (!lugar) return toast('Leve o carrinho para uma praça ou praia (fique a menos de 120 m dela).')
  if (b.est < 20) return toast('Sem estoque. Compre antes de sair para vender.')
  b.work = CLK.day
  vidaSkip(240, 'Vendendo no carrinho (' + lugar.n + ')…', () => {
   let sk = typeof skLevel === 'function' ? 1 + skLevel('culinaria') / 250 + skLevel('comunicacao') / 400 : 1
   let fds = CLK.day % 7 >= 5 ? 1.35 : 1, demanda = Math.round((150 + srand('carr', CLK.day) * 110) * lugar.f * fds * sk * NEG_PRECO[b.preco].dem)
   let custo = Math.min(b.est, demanda * .4), vendas = Math.round(custo / .4 * NEG_PRECO[b.preco].mult)
   b.est = Math.round(b.est - custo); b.falta = b.est < 20
   transact({amountCents: vendas * 100, category: 'negocio', source: 'carrinho', note: 'Vendas do carrinho (' + lugar.n + ')'})
   b.sem.ven += vendas; b.sem.cmv += Math.round(custo); b.sem.luc += vendas; b.vend = (b.vend || 0) + vendas
   if (typeof skGain === 'function') { skGain('culinaria', 1, 'carrinho'); skGain('comunicacao', 1, 'carrinho'); skGain('negociacao', 1, 'carrinho') }
   if (typeof vidaBurn === 'function') vidaBurn(450)
   vidaNote('Carrinho de lanche em ' + lugar.n + ': vendeu ' + money(vendas) + (custo < demanda * .4 - 1 ? ' (acabou o estoque!)' : '') + '.')
   toast('🌭 Vendeu ' + money(vendas) + ' no carrinho' + (b.falta ? ' · estoque acabou' : ''), 3600)
   emit('BUSINESS_SALES', {id: b.id, v: vendas})
  })
 } else {
  if (h < 7 || h > 19) return toast('Dá para trabalhar no negócio das 7h às 23h (comece até as 19h).')
  b.work = CLK.day
  vidaSkip(240, 'Cuidando do negócio (' + b.nome + ')…', () => {
   if (typeof skGain === 'function') { skGain('administracao', 2, 'negócio'); skGain('negociacao', 1, 'negócio') }
   vidaNote('Passou a tarde cuidando de ' + b.nome + ': atendimento melhor, clientes voltam.')
   toast('💼 Você cuidou do negócio · Administração sobe')
  })
 }
}
function negLugarCarrinho() {
 let P = POP, best = null
 for (let id in P.poiIdx) {
  let p = P.poiIdx[id], k = P.PK[p]; if (k !== 8 && k !== 9) continue
  let d = Math.hypot(P.PX[p] - x, P.PZ[p] - t); if (d > 120) continue
  let f = k === 9 ? 1.25 : 1, n = placeName(p).replace(/^(o|a) /, '')
  if (!best || d < best.d) best = {d, f, n}
 }
 return best
}
function negContratar(id) {
 let b = NEG.list.find(q => q.id === id); if (!b || b.k !== 'emp') return
 let P = POP, e = b.e
 P.empCap[e]++; EMP.add[e] = (EMP.add[e] || 0) + 1
 let pool = []; for (let r of P.workers) if (P.rJob[r] === JOB_NONE && P.rRole[r] === 3) pool.push(r)
 let r = empHireOne(e, CLK.day, pool)
 if (r < 0) { P.empCap[e]--; EMP.add[e]--; return toast('Ninguém disponível por perto agora.') }
 vidaNote('Você contratou ' + popName(r).full + ' para ' + b.nome + ' (' + TT[P.rTitle[r]].n + ', ' + money(P.rSal[r] * 10) + '/mês).')
 toast('🤝 Contratou ' + popName(r).first + ' · ' + TT[P.rTitle[r]].n)
 vidaTabs()
}
function negDemitir(id) {
 let b = NEG.list.find(q => q.id === id); if (!b || b.k !== 'emp') return
 let P = POP, e = b.e
 if (P.empUsed[e] <= 1) return toast('Fique com pelo menos uma pessoa.')
 let r = empFireOne(e, CLK.day, NEG.seq++)
 if (r < 0) return
 if (P.empCap[e] > P.empUsed[e]) { P.empCap[e]--; EMP.add[e] = (EMP.add[e] || 0) - 1 }   // a vaga fecha
 // rescisão: meio salário
 let resc = Math.round(P.rSal[r] * 5)
 transact({amountCents: -resc * 100, category: 'negocio', source: 'rescisao', note: 'Rescisão: ' + popName(r).full})
 try { npcX(r).tr = (npcX(r).tr || 0) - 15 } catch (x) {}
 vidaNote('Você demitiu ' + popName(r).full + ' de ' + b.nome + ' (rescisão de ' + money(resc) + ').')
 toast('Demitiu ' + popName(r).first + ' · rescisão ' + money(resc))
 vidaTabs()
}
function negVender(id) {
 let i = NEG.list.findIndex(q => q.id === id); if (i < 0) return
 let b = NEG.list[i], v = b.k === 'carr' ? Math.round(CARR_PRECO * .6) : Math.round(negPreco(b.e) * .9 / 100) * 100
 if (!confirm('Vender ' + b.nome + ' por ' + money(v) + '?')) return
 transact({amountCents: v * 100, category: 'negocio', source: 'venda', note: 'Venda: ' + b.nome})
 NEG.list.splice(i, 1)
 vidaNote('Vendeu ' + b.nome + ' por ' + money(v) + '.')
 toast('Vendeu ' + b.nome + ' · + ' + money(v))
 vidaTabs()
}
// ---------- o dia do negócio (empresas compradas) ----------
function negDia(b, day) {
 let e = b.e, P = POP, R = empRev(e) / 30, pr = NEG_PRECO[b.preco]
 let dem = R * pr.dem * (b.mkt > day ? 1.08 : 1) * (b.work === day ? 1.05 : 1) * (typeof calDem === 'function' ? calDem(e, day) : 1)
 // equipe: cada pessoa atende até ~1/22 do faturamento base por dia útil; sem gente, não vende
 let cap = EMPM.base[e] / 30 * Math.min(1.3, (P.empUsed[e] + .3) / Math.max(1, EMPM.cap0[e])) * 1.15
 dem = Math.min(dem, cap)
 let cr = negCmv(b), need = dem * cr, usa = Math.min(b.est, need)
 b.falta = usa < need - 1
 // salários com encargos (×1,8), aluguel do ponto e contas (10% do faturamento base), impostos e taxas (12% das vendas)
 let vend = (usa / cr) * pr.mult, sal = negSalarios(e).mes * 1.8 / 30, fix = EMPM.base[e] * .1 / 30, imp = vend * .12
 b.est = Math.max(0, b.est - usa)
 let luc = vend - usa - sal - fix - imp
 if (typeof skLevel === 'function' && skLevel('administracao') >= 75 && luc > 0) luc *= 1.1
 b.caixa += luc
 let s = b.sem; s.ven += vend; s.cmv += usa; s.sal += sal; s.fix += fix; s.imp = (s.imp || 0) + imp; s.luc += luc; s.dias++
}
function negSemana(day) {
 for (let b of NEG.list) {
  let s = b.sem
  if (!s.dias && b.k !== 'carr') continue
  let w = Math.floor((day - 1) / 7), luc = Math.round(b.k === 'carr' ? 0 : b.caixa)
  if (b.k !== 'carr' && luc) transact({id: 'neg:' + b.id + ':' + w, amountCents: luc * 100, category: 'negocio', source: 'lucro', note: (luc >= 0 ? 'Lucro da semana: ' : 'Prejuízo da semana: ') + b.nome})
  b.hist.unshift({w, ven: Math.round(s.ven), cmv: Math.round(s.cmv), sal: Math.round(s.sal), fix: Math.round(s.fix), imp: Math.round(s.imp || 0), mkt: Math.round(s.mkt), luc: Math.round(b.k === 'carr' ? s.ven - s.mkt : s.luc)})
  if (b.hist.length > 8) b.hist.length = 8
  if (b.k !== 'carr') vidaNote((luc >= 0 ? 'Lucro de ' : 'Prejuízo de ') + money(Math.abs(luc)) + ' em ' + b.nome + ' na semana.')
  b.caixa = 0; b.sem = negSemZero()
 }
}
subscribe('DAY_STARTED', () => {
 try {
  if (!VIDA.on || !NEG.list.length) return
  let y = CLK.day - 1
  for (let b of NEG.list) if (b.k === 'emp' && b.last !== y) { b.last = y; negDia(b, y) }
  if (CLK.day % 7 === 0) negSemana(CLK.day)
 } catch (e) { console.error(e) }
})
// vagas a mais que o jogador abriu são guardadas pelo save das Empresas (EMP.add); nada a refazer aqui
function negReapply() {}
// ---------- aba Negócios ----------
PH_TABS.push(['negocios', 'Negócios'])
PH_ICON.negocios = '💼'
PH_EXT.push((tab, h, {row}) => {
 if (tab !== 'negocios') return h
 if (!VIDA.on) return h + '<p>Os negócios são do modo Vida na Ilha.</p>'
 empInit()
 h += '<h3>💼 Seus negócios</h3>'
 const B = (fn, txt, dis) => '<button' + (dis ? ' disabled' : '') + ' onclick="event.stopPropagation();' + fn + '">' + txt + '</button>'
 if (!NEG.list.length) h += '<p>Você ainda não tem negócio. Comece com um carrinho de lanche ou compre uma empresa pequena da Ilha (até 30 funcionários).</p>'
 for (let b of NEG.list) {
  let s = b.sem, pr = NEG_PRECO[b.preco]
  h += '<div class="card negC"><b>' + (b.k === 'carr' ? '🌭 ' : '⭐ ') + aiEsc(b.nome) + '</b>' + (b.k === 'emp' ? '<br><small>' + aiEsc((EMP_TIPO[EMPM.et[b.e]] || '') + ' · ' + EMPM.bairro[b.e]) + ' · desde o dia ' + (b.since + 1) + '</small>' : '<br><small>Venda numa praça ou praia, das 8h às 23h. Fim de semana vende mais; praia, mais ainda.</small>')
  h += '<div class=kv>' + row('Estoque', money(b.est) + (b.falta ? ' <b style="color:#ff8b8b">acabou!</b>' : ''))
  if (b.k === 'emp') {
   let sl = negSalarios(b.e), rev = empRev(b.e)
   h += row('Faturamento', money(rev) + '/mês · ' + empPct(empChg(b.e, 7)) + ' na semana') + row('Equipe', POP.empUsed[b.e] + ' pessoas · ' + money(sl.mes) + '/mês em salários (+80% de encargos)') +
    row('Esta semana (' + s.dias + ' dias)', 'vendas ' + money(s.ven) + ' · mercadoria ' + money(s.cmv) + ' · salários e encargos ' + money(s.sal) + ' · aluguel e contas ' + money(s.fix) + ' · impostos ' + money(s.imp || 0) + (s.mkt ? ' · propaganda ' + money(s.mkt) : '') + ' → <b style="color:' + (s.luc >= 0 ? '#8ff0a4' : '#ff8b8b') + '">' + (s.luc >= 0 ? 'lucro ' : 'prejuízo ') + money(Math.abs(s.luc)) + '</b>') +
    row('Valor de venda', money(Math.round(negPreco(b.e) * .9 / 100) * 100))
  } else h += row('Vendido no total', money(b.vend || 0)) + row('Esta semana', money(s.ven))
  h += row('Preço', pr.n + (b.preco < 0 ? ' (mais clientes, margem menor)' : b.preco > 0 ? ' (margem maior, menos clientes)' : '')) + row('Propaganda', b.mkt > CLK.day ? 'no ar até o dia ' + (b.mkt + 1) : 'sem propaganda') + '</div>'
  let est = b.k === 'carr' ? [100, 250] : [2000, 6000, 15000]
  h += '<div class=negB>' + est.map(v => B("negEstoque('" + b.id + "'," + v + ")", '📦 Estoque ' + money(v), DI.money < v)).join('') +
   ['-1', '0', '1'].map(p => B("negSetPreco('" + b.id + "'," + p + ")", (String(b.preco) === p ? '✓ ' : '') + 'Preço ' + NEG_PRECO[p].n.toLowerCase())).join('') +
   B("negPropaganda('" + b.id + "')", '📣 Propaganda 7 dias · ' + money(NEG_MKT), DI.money < NEG_MKT || b.mkt > CLK.day) +
   B("negTrabalhar('" + b.id + "')", b.k === 'carr' ? '🌭 Vender agora (4 h)' : '💼 Cuidar do negócio (4 h)', b.work === CLK.day) +
   (b.k === 'emp' ? B("negContratar('" + b.id + "')", '🤝 Contratar') + B("negDemitir('" + b.id + "')", 'Demitir alguém', POP.empUsed[b.e] <= 1) + B("empGo(" + b.e + ")", '🧭 GPS') : '') +
   B("negVender('" + b.id + "')", 'Vender o negócio') + '</div>'
  if (b.hist.length) h += '<p><small>Semanas: ' + b.hist.slice(0, 4).map(q => (q.luc >= 0 ? '+' : '−') + money(Math.abs(q.luc)).replace('− ', '')).join(' · ') + '</small></p>'
  if (b.k === 'emp') {
   let l = []; for (let r of POP.workers) if (POP.rJob[r] === b.e) { l.push(r); if (l.length >= 12) break }
   if (l.length) h += '<details><summary>Equipe</summary>' + l.map(r => '<div><small>' + aiEsc(popName(r).full + ' · ' + TT[POP.rTitle[r]].n + ' · ' + money(POP.rSal[r] * 10) + '/mês') + '</small></div>').join('') + '</details>'
  }
  h += '</div>'
 }
 // sociedade do mecânico (história da P1) aparece junto
 try { let S = EVQ.story; if (S.mec === 'inaugurada') h += '<div class=card>🔧 <b>' + aiEsc(mecShopName()) + '</b><br><small>sociedade com ' + aiEsc(popName(S.mecR).first) + (S.lucro ? ' · já rendeu ' + money(S.lucro) : '') + ' · o lucro cai toda semana</small></div>' } catch (e) {}
 h += '<h4>Começar um negócio</h4>'
 if (!NEG.list.some(b => b.k === 'carr')) h += '<div class=card>🌭 <b>Carrinho de lanche</b> · ' + money(CARR_PRECO) + '<br><small>Sem funcionários: você compra o estoque e vende numa praça ou praia (4 h). Sobe Culinária, Comunicação e Negociação.</small><br>' + B('negCarrinho()', 'Comprar o carrinho') + '</div>'
 // empresas pequenas à venda perto de você
 let P = POP, l = []
 for (let e = 0; e < P.En; e++) if (negEligible(e)) { let p = P.empP[e]; l.push([e, Math.hypot(P.PX[p] - x, P.PZ[p] - t)]) }
 l.sort((a, b) => a[1] - b[1])
 h += '<p><small>Empresas pequenas à venda: ' + l.length.toLocaleString('pt-BR') + '. O preço é 18 vezes o lucro mensal estimado. Dá para financiar (precisa de renda) ou pegar empréstimo no Banco.</small></p>'
 h += l.slice(0, 6).map(([e, d]) => '<div class=card><b>' + aiEsc(EMPM.name[e]) + '</b> ' + empArrow(empChg(e, 7)) + '<br><small>' + aiEsc((EMP_TIPO[EMPM.et[e]] || '') + ' · ' + EMPM.bairro[e]) + ' · ' + Math.round(d) + ' m · ' + P.empUsed[e] + ' funcionários · faturamento ' + money(empRev(e)) + '/mês</small><br>' + B('negComprar(' + e + ')', 'Comprar · ' + money(negPreco(e))) + '</div>').join('')
 h += B("vTab='empresas';EMPUI.v=true;vidaTabs()", '🏢 Ver todas à venda na aba Empresas')
 return h
})
// botão de compra no detalhe da empresa
{
 let ec = empCard
 empCard = function (e) {
  let h = ec.apply(this, arguments)
  if (EMPUI.open === e && typeof VIDA !== 'undefined' && VIDA.on && negEligible(e)) h = h.replace(/<\/div><\/div>$/, '<button onclick="event.stopPropagation();negComprar(' + e + ')">💼 Comprar este negócio · ' + money(negPreco(e)) + '</button></div></div>')
  return h
 }
 let er = empRows
 empRows = function () { let L = er.apply(this, arguments); return EMPUI.v ? L.filter(negEligible) : L }
}
PH_EXT.push((tab, h) => {
 if (tab !== 'empresas' || !VIDA.on) return h
 return h.replace('<div id=empL></div>', '<label class=negV><input type=checkbox ' + (EMPUI.v ? 'checked' : '') + ' onchange="event.stopPropagation();EMPUI.v=this.checked;EMPUI.n=40;empRender()"> 🏷️ Só as que estão à venda (até 30 funcionários)</label><div id=empL></div>')
})

// ---------- Banco: fluxo de caixa (4 semanas + projeção) ----------
function fluxoSemanas(n) {
 let out = [], w0 = Math.floor(CLK.day / 7)
 for (let k = 0; k < n; k++) {
  let w = w0 - k, ent = {}, sai = {}, te = 0, ts = 0
  for (let d = w * 7; d < w * 7 + 7; d++) { let D = LG.days[d]; if (!D) continue; for (let c in D) { let v = D[c]; if (v > 0) { ent[c] = (ent[c] || 0) + v; te += v } else if (v < 0) { sai[c] = (sai[c] || 0) + v; ts += v } } }
  out.push({w, ent, sai, te, ts})
 }
 return out
}
PH_EXT.push((tab, h, {row}) => {
 if (tab !== 'banco' || !VIDA.on) return h
 let W = fluxoSemanas(4), m = c => money(c / 100), cats = new Set()
 for (let q of W) { for (let c in q.ent) cats.add(c); for (let c in q.sai) cats.add(c) }
 h += '<h4>📊 Fluxo de caixa (últimas 4 semanas)</h4><div class=fluxo><table><tr><th></th>' + W.map(q => '<th>' + (q.w === Math.floor(CLK.day / 7) ? 'Esta' : 'Sem. ' + (q.w + 1)) + '</th>').join('') + '</tr>'
 for (let c of cats) h += '<tr><td>' + aiEsc(TX_CAT[c] || c) + '</td>' + W.map(q => { let v = (q.ent[c] || 0) + (q.sai[c] || 0); return '<td style="color:' + (v > 0 ? '#8ff0a4' : v < 0 ? '#ffb3b3' : '#789') + '">' + (v ? (v > 0 ? '+' : '') + m(v) : '—') + '</td>' }).join('') + '</tr>'
 h += '<tr class=tot><td>Entrou</td>' + W.map(q => '<td>' + m(q.te) + '</td>').join('') + '</tr><tr class=tot><td>Saiu</td>' + W.map(q => '<td>' + m(-q.ts) + '</td>').join('') + '</tr><tr class=tot><td>Saldo</td>' + W.map(q => '<td style="color:' + (q.te + q.ts >= 0 ? '#8ff0a4' : '#ff8b8b') + '">' + m(q.te + q.ts) + '</td>').join('') + '</tr></table></div>'
 // projeção até domingo
 let renda = 0; try { renda = rendaSemana() } catch (e) {}
 let contas = vidaWeekBills().reduce((a, b) => a + b[1], 0), neg = NEG.list.filter(b => b.k === 'emp').reduce((a, b) => a + (b.sem.dias ? b.sem.luc / b.sem.dias * 7 : 0), 0)
 h += '<div class=kv>' + row('Renda da semana (salário e aluguéis)', money(renda)) + (NEG.list.length ? row('Negócios (ritmo desta semana)', money(neg)) : '') + row('Contas de domingo', '− ' + money(contas)) + row('Sobra prevista', '<b style="color:' + (renda + neg - contas >= 0 ? '#8ff0a4' : '#ff8b8b') + '">' + money(renda + neg - contas) + '</b>') + '</div>'
 return h
})
;(function () {
 let st = document.createElement('style')
 st.textContent = '.negB{display:flex;flex-wrap:wrap;gap:2px}.negB button[disabled]{opacity:.45}.negV{display:block;margin:6px 0;font-size:13px}.negV input{width:auto;margin-right:6px;touch-action:auto}' +
  '.fluxo{overflow-x:auto;touch-action:pan-x pan-y}.fluxo table{border-collapse:collapse;font-size:12px;min-width:100%}.fluxo th,.fluxo td{padding:3px 6px;text-align:right;white-space:nowrap;border-bottom:1px solid #23394f}.fluxo td:first-child,.fluxo th:first-child{text-align:left}.fluxo tr.tot td{font-weight:bold}'
 document.head.appendChild(st)
})()
