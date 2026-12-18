// ===================== v19 · Empresas da Ilha: faturamento, crescimento, valorização e notícias =====================
// Todas as empresas que empregam alguém na Ilha (do mercadinho ao aeroporto) aparecem numa aba
// do celular. Funcionários e vagas vêm da população real (POP.empUsed / POP.empCap).
// A cada virada de dia o faturamento de cada uma anda (tendência própria + setor + bairro +
// quadro de funcionários), e isso tem consequência: empresa em crise demite, empresa crescendo
// abre vagas e contrata desempregados da vizinhança. Tudo fica no save.
// Notícias das empresas: feitas só a partir do que aconteceu de verdade no dia; na versão com IA
// o Gemini redige (com validação de números e ids); sem IA, um redator local.
// Nomes são fictícios / de lugares; nenhuma marca real.
var EMP = {on: false, day: -1, lv: null, m: null, h: null, add: null, prev: null, fx: {}, ed: {}, log: [], raw: null, busy: null, cli: {}, dc: {}}
const EMP_H = 10            // dias de histórico guardados por empresa
// faturamento mensal por funcionário (R$), fictício, por tipo de empregador
const EMP_PROD = {padaria: 14000, mercadinho: 16000, farmacia: 30000, lanchonete: 12000, loja: 20000, acougue: 22000, salao: 9000, oficina: 15000, bar: 11000, restaurante: 13000, academia: 10000, clinica: 25000, hortifruti: 15000, supermercado: 28000, escola: 7000, shopping: 30000, barcas: 30000, aeroporto: 7000, clube: 9000, igreja: 4000, praca: 6000, praia: 6000, hospital: 18000, naval: 25000, base: 15000, escritorio: 20000, industria: 30000, universidade: 12000, prefeitura: 10000, garagem: 25000, estadio: 20000}
const EMP_SET = {
 'Comércio': ['padaria', 'mercadinho', 'farmacia', 'loja', 'acougue', 'hortifruti', 'supermercado', 'shopping'],
 'Alimentação': ['lanchonete', 'bar', 'restaurante'],
 'Serviços': ['salao', 'oficina', 'academia', 'clinica'],
 'Transporte': ['barcas', 'aeroporto', 'garagem'],
 'Indústria': ['naval', 'industria'],
 'Escritórios': ['escritorio'],
 'Educação': ['escola', 'universidade'],
 'Lazer e ambulantes': ['clube', 'estadio', 'praca', 'praia'],
 'Público e comunidade': ['hospital', 'base', 'prefeitura', 'igreja']
}
const EMP_SEC = {}; for (let s in EMP_SET) for (let k of EMP_SET[s]) EMP_SEC[k] = s
const EMP_PUB = new Set(['hospital', 'base', 'prefeitura', 'igreja'])
// múltiplo do faturamento anual para estimar quanto a empresa vale
const EMP_MULT = {'Comércio': .8, 'Alimentação': .7, 'Serviços': .9, 'Transporte': 1.6, 'Indústria': 1.4, 'Escritórios': 1.8, 'Educação': 1.1, 'Lazer e ambulantes': .6, 'Público e comunidade': 0}
const EMP_TIPO = {padaria: 'Padaria', mercadinho: 'Mercadinho', farmacia: 'Farmácia', lanchonete: 'Lanchonete', loja: 'Loja', acougue: 'Açougue', salao: 'Salão', oficina: 'Oficina', bar: 'Bar', restaurante: 'Restaurante', academia: 'Academia', clinica: 'Clínica', hortifruti: 'Hortifrúti', supermercado: 'Supermercado', escola: 'Escola', shopping: 'Shopping', barcas: 'Barcas', aeroporto: 'Aeroporto', clube: 'Clube', igreja: 'Igreja', praca: 'Ambulantes da praça', praia: 'Ambulantes da praia', hospital: 'Hospital', naval: 'Estaleiro', base: 'Base aérea', escritorio: 'Escritórios', industria: 'Indústria', universidade: 'Universidade', prefeitura: 'Administração', garagem: 'Garagem de ônibus', estadio: 'Estádio'}
// nomes de rede de verdade ficam fora do jogo
try { let i = P8.market.indexOf('Atacadão'); if (i >= 0) P8.market[i] = 'Atacarejo' } catch (e) {}
const EMP_RENAME = {'Ilha Plaza': 'Shopping da Ilha'}

// ---------- dados fixos de cada empresa (nome, bairro, base de faturamento) ----------
var EMPM = null
function empMeta() {
 if (EMPM || !POP) return EMPM
 let P = POP, n = P.En
 EMPM = {name: new Array(n), et: new Array(n), sec: new Array(n), bairro: new Array(n), base: new Float64Array(n), cap0: new Int32Array(n)}
 for (let e = 0; e < n; e++) {
  let p = P.empP[e], et = ETK[P.empET[e]], nm = placeName(p).replace(/^(o|a|os|as) /, '')
  for (let k in EMP_RENAME) nm = nm.replace(k, EMP_RENAME[k])
  if (et === 'praca' || et === 'praia') nm = 'Ambulantes da ' + nm
  nm = nm.charAt(0).toUpperCase() + nm.slice(1)
  let i = P.PH[p], b = ''
  if (i >= 0) b = (districts[city.homes[i][6]] || [])[0] || ''
  if (!b) { let a = areaID(P.PX[p], P.PZ[p]); b = (districts[a] || [])[0] || 'Ilha do Governador' }
  EMPM.name[e] = nm; EMPM.et[e] = et; EMPM.sec[e] = EMP_SEC[et] || 'Serviços'; EMPM.bairro[e] = b
  EMPM.cap0[e] = P.empCap[e]
  EMPM.base[e] = (EMP_PROD[et] || 12000) * Math.max(1, P.empCap[e]) * (.75 + hh(e, 9101) * .5)
 }
 return EMPM
}
// ---------- estado diário ----------
function empInit() {
 if (EMP.on || !POP || !empMeta()) return EMP.on
 let n = POP.En
 EMP.lv = new Float32Array(n).fill(1); EMP.m = new Float32Array(n); EMP.h = new Float32Array(n * EMP_H)
 EMP.add = new Int32Array(n); EMP.prev = Int32Array.from(POP.empUsed)
 EMP.on = true
 if (EMP.raw) { let ok = empApply(EMP.raw); EMP.raw = null; if (ok) return true }
 // histórico inicial: o mercado já andava antes de o jogador chegar
 for (let d = CLK.day - EMP_H + 1; d <= CLK.day; d++) empStep(d, false)
 EMP.day = CLK.day
 return true
}
function empRev(e) {
 // faturamento do mês: tamanho × momento × quadro de funcionários (quem perde gente vende menos)
 let st = Math.min(1.25, (POP.empUsed[e] + .5) / Math.max(1, EMPM.cap0[e]))
 return EMPM.base[e] * EMP.lv[e] * Math.pow(st, .7)
}
function empHist(e, k) { return EMP.h[e * EMP_H + ((k % EMP_H) + EMP_H) % EMP_H] }   // k: índice circular por dia
function empNoise(...k) { let a = srand(...k), b = srand(...k, 77); return (a + b - 1) * 1.7 }   // ~[-1.7, 1.7], mais no meio
function empStep(day, real) {
 let n = POP.En, secS = {}, baiS = {}, boost = {}
 // o que o jogador gastou ontem na empresa entra no faturamento dela (movimento extra)
 if (real) { for (let k in EMP.dc) { let e = +k, d = EMPM.base[e] * EMP.lv[e] / 30; boost[e] = Math.min(.02, EMP.dc[k] / Math.max(1, d) * .25) } EMP.yc = EMP.dc; EMP.dc = {} }
 for (let s in EMP_SET) secS[s] = empNoise('empSec', s, day) * .006 + empNoise('empSecW', s, Math.floor(day / 7)) * .004
 for (let e = 0; e < n; e++) {
  let s = EMPM.sec[e], b = EMPM.bairro[e]
  if (baiS[b] === undefined) baiS[b] = empNoise('empBai', b, day) * .003
  let pub = EMP_PUB.has(EMPM.et[e]) || EMPM.et[e] === 'escola' && hh(e, 9102) < .7
  let shock = pub ? empNoise('empE', e, day) * .002 : secS[s] + baiS[b] + empNoise('empE', e, day) * .012
  let m = EMP.m[e] * .82 + shock + (1 - EMP.lv[e]) * .015 + (boost[e] || 0)
  if (typeof negMod === 'function') m += negMod(e)          // negócio do jogador: preço, estoque, propaganda
  if (typeof calMod === 'function' && real) m += calMod(e, day - 1)   // evento perto ontem: dia mais movimentado
  // dono que quebra de vez: vira tendência forte de queda por um tempo (e se recupera depois)
  if (!pub && srand('empCr', e, day) < .0015) m -= .03
  if (!pub && srand('empBoom', e, day) < .0015) m += .03
  EMP.m[e] = Math.max(-.06, Math.min(.06, m))
  EMP.lv[e] = Math.max(.35, Math.min(2.6, EMP.lv[e] * (1 + EMP.m[e])))
  EMP.h[e * EMP_H + ((day % EMP_H) + EMP_H) % EMP_H] = empRev(e)
 }
}
// variação % do faturamento em k dias (até EMP_H-1)
function empChg(e, k) {
 k = Math.min(k || 7, EMP_H - 1)
 let a = empHist(e, EMP.day - k), b = empHist(e, EMP.day)
 return a > 0 ? (b / a - 1) * 100 : 0
}
function empVal(e, rev) {
 let mult = EMP_MULT[EMPM.sec[e]]; if (!mult) return 0
 return (rev ?? empRev(e)) * 12 * mult * (1 + EMP.m[e] * 8)
}
function empValChg(e) {
 let k = Math.min(7, EMP_H - 1), a = empHist(e, EMP.day - k), b = empHist(e, EMP.day)
 if (!(a > 0) || !EMP_MULT[EMPM.sec[e]]) return null
 return (b / a * (1 + EMP.m[e] * 8) / (1 + EMP.m[e] * 4) - 1) * 100
}
// ---------- virada do dia: o mercado anda e tem consequência ----------
function empDay() {
 if (!empInit()) return
 let P = POP, day = CLK.day
 if (EMP.day >= day) return
 // pode ter pulado vários dias (dormir, viagem): anda um passo por dia
 while (EMP.day < day) {
  EMP.day++
  empStep(EMP.day, true)
  empConseq(EMP.day)
 }
 EMP.prev = Int32Array.from(P.empUsed)
}
function empFireOne(e, day, k) {
 let P = POP, l = []
 for (let r of P.workers) if (P.rJob[r] === e) { l.push(r); if (l.length > 60) break }
 if (!l.length) return -1
 let r = l[Math.floor(srand('empF', e, day, k) * l.length)]
 P.empUsed[e]--; P.rJob[r] = JOB_NONE; P.rTitle[r] = -1; P.rShift[r] = -1
 P.changes.set(r, {j: P.rJob[r], ti: P.rTitle[r], sal: P.rSal[r], sh: P.rShift[r]}); try { replan(r) } catch (x) {}
 emit('NPC_JOB_CHANGED', {r, j: JOB_NONE, ti: -1, why: 'empresa'})
 return r
}
function empHireOne(e, day, pool) {
 let P = POP, X = P.PX[P.empP[e]], Z = P.PZ[P.empP[e]], best = -1, bd = 1e9
 for (let k = 0; k < 40 && pool.length; k++) {
  let i = Math.floor(srand('empH', e, day, k) * pool.length), r = pool[i]
  if (P.rJob[r] !== JOB_NONE) { pool[i] = pool[pool.length - 1]; pool.pop(); continue }
  let h = city.homes[homeOf(r)], d = Math.hypot(h[0] - X, h[1] - Z)
  if (d < bd) { bd = d; best = i }
 }
 if (best < 0) return -1
 let r = pool[best]; pool[best] = pool[pool.length - 1]; pool.pop()
 if (!P.tryEmp(e)) return -1
 P.setJob(r, e, ETK[P.empET[e]], day + 1)
 P.changes.set(r, {j: P.rJob[r], ti: P.rTitle[r], sal: P.rSal[r], sh: P.rShift[r]}); try { replan(r) } catch (x) {}
 emit('NPC_JOB_CHANGED', {r, j: e, ti: P.rTitle[r], why: 'empresa'})
 return r
}
function empConseq(day) {
 let P = POP, n = P.En, facts = [], pool = null, cut = [], grow = []
 for (let e = 0; e < n; e++) {
  let et = EMPM.et[e]; if (EMP_PUB.has(et) || et === 'praca' || et === 'praia') continue
  if (typeof negOwns === 'function' && negOwns(e)) continue   // no negócio do jogador quem contrata e demite é ele
  let c = empChg(e, 7)
  // crise: caiu mais de 9% na semana e segue caindo → corta gente (no máximo a cada 3 dias)
  if (c < -9 && EMP.m[e] < -.004 && P.empUsed[e] > 1 && srand('empCut', e, day) < .34) cut.push([e, c])
  // crescendo forte com a casa cheia → abre vaga e contrata da vizinhança
  else if (c > 9 && EMP.m[e] > .004 && P.empUsed[e] >= P.empCap[e] - 1 && srand('empGrow', e, day) < .34) grow.push([e, c])
 }
 cut.sort((a, b) => a[1] - b[1]); grow.sort((a, b) => b[1] - a[1])
 let fired = 0, hired = 0
 for (let [e, c] of cut.slice(0, 25)) {
  let k = Math.max(1, Math.min(8, Math.round(P.empUsed[e] * .04))), got = 0
  for (let i = 0; i < k; i++) if (empFireOne(e, day, i) >= 0) got++
  if (!got) continue
  fired += got
  EMP.log.unshift({day, e, k: 'demite', n: got, pct: c})
  facts.push({k: 'demite', e, n: got, pct: c})
 }
 if (grow.length) {
  pool = []; for (let r of P.workers) if (P.rJob[r] === JOB_NONE && P.rRole[r] === 3) pool.push(r)
  for (let [e, c] of grow.slice(0, 25)) {
   let k = Math.max(1, Math.min(10, Math.round(P.empCap[e] * .04)))
   P.empCap[e] += k; EMP.add[e] += k
   let got = 0; for (let i = 0; i < k; i++) if (empHireOne(e, day, pool) >= 0) got++
   if (!got) continue
   hired += got
   EMP.log.unshift({day, e, k: 'contrata', n: got, pct: c})
   facts.push({k: 'contrata', e, n: got, pct: c})
  }
 }
 if (EMP.log.length > 120) EMP.log.length = 120
 EMP.fx[day] = empFacts(day, facts, fired, hired)
 let ks = Object.keys(EMP.fx).map(Number).sort((a, b) => a - b); while (ks.length > 12) delete EMP.fx[ks.shift()]
 // o que é grande vira fato público da Ilha (o Jornal e os moradores ficam sabendo)
 if (typeof logFact === 'function') for (let f of EMP.fx[day].filter(f => f.k === 'demite' || f.k === 'contrata').slice(0, 3))
  try { logFact('empresa', {cat: 'negocios', txt: f.txt, bairro: f.bairro, pub: true, key: 'emp' + day + '_' + f.e + f.k, place: POP.empP[f.e]}) } catch (x) {}
}
// fatos do dia (verdadeiros, tirados da simulação) — base das notícias
function empPct(v) { return (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(1).replace('.', ',') + '%' }
function empFacts(day, ev, fired, hired) {
 let P = POP, n = P.En, out = [], used = new Set()
 const F = (o) => { o.id = 'e' + (day + 1) + '_' + (out.length + 1); o.bairro = o.e !== undefined ? EMPM.bairro[o.e] : (o.bairro || ''); out.push(o); if (o.e !== undefined) used.add(o.e) }
 // variedade: até 2 cortes e 2 contratações por dia no noticiário
 for (let f of ev.filter(f => f.k === 'demite').slice(0, 2).concat(ev.filter(f => f.k === 'contrata').slice(0, 2))) {
  let nm = EMPM.name[f.e]
  f.txt = f.k === 'demite' ? nm + ' (' + EMPM.bairro[f.e] + ') demitiu ' + f.n + ' funcionário' + (f.n > 1 ? 's' : '') + ' depois de o faturamento cair ' + empPct(f.pct) + ' em 7 dias.'
   : nm + ' (' + EMPM.bairro[f.e] + ') abriu vagas e contratou ' + f.n + ' morador' + (f.n > 1 ? 'es' : '') + ' da região; faturamento ' + empPct(f.pct) + ' em 7 dias.'
  F(f)
 }
 // maiores altas e quedas entre as empresas com pelo menos 5 funcionários
 let L = []; for (let e = 0; e < n; e++) if (P.empUsed[e] >= 5 && !EMP_PUB.has(EMPM.et[e])) L.push([e, empChg(e, 7)])
 L.sort((a, b) => b[1] - a[1])
 for (let [e, c] of L.slice(0, 2)) if (c > 4 && !used.has(e)) F({k: 'alta', e, pct: c, txt: EMPM.name[e] + ' (' + EMPM.bairro[e] + ') teve alta de ' + empPct(c) + ' no faturamento em 7 dias e fatura ' + money(empRev(e)) + ' por mês.'})
 for (let [e, c] of L.slice(-2).reverse()) if (c < -4 && !used.has(e)) F({k: 'queda', e, pct: c, txt: EMPM.name[e] + ' (' + EMPM.bairro[e] + ') viu o faturamento cair ' + empPct(c) + ' em 7 dias.'})
 // setor que mais subiu e o que mais caiu (média ponderada pelo faturamento)
 let S = {}; for (let e = 0; e < n; e++) { let s = EMPM.sec[e]; if (s === 'Público e comunidade') continue; let a = empHist(e, day - 7), b = empHist(e, day); S[s] = S[s] || [0, 0]; S[s][0] += a; S[s][1] += b }
 let SL = Object.entries(S).filter(([s, v]) => v[0] > 0).map(([s, v]) => [s, (v[1] / v[0] - 1) * 100]).sort((a, b) => b[1] - a[1])
 if (SL.length) {
  let [s, c] = SL[0]; if (c > .3) F({k: 'setor', setor: s, pct: c, txt: 'O setor de ' + s.toLowerCase() + ' foi o que mais cresceu na Ilha na semana: ' + empPct(c) + ' no faturamento.'})
  let [s2, c2] = SL[SL.length - 1]; if (c2 < -.3 && s2 !== s) F({k: 'setor', setor: s2, pct: c2, txt: 'O setor de ' + s2.toLowerCase() + ' teve a pior semana: ' + empPct(c2) + ' no faturamento.'})
 }
 // grandes empregadores
 let G = []; for (let e = 0; e < n; e++) if (EMPM.cap0[e] >= 300 && !EMP_PUB.has(EMPM.et[e])) G.push(e)
 G.sort((a, b) => Math.abs(empChg(b, 7)) - Math.abs(empChg(a, 7)))
 for (let e of G.slice(0, 1)) if (!used.has(e)) { let c = empChg(e, 7); F({k: c >= 0 ? 'grande_alta' : 'grande_queda', e, pct: c, txt: EMPM.name[e] + ', com ' + P.empUsed[e].toLocaleString('pt-BR') + ' funcionários, teve variação de ' + empPct(c) + ' no faturamento em 7 dias.'}) }
 let d = P.empUsed.reduce((a, b) => a + b, 0) - (EMP.prev ? EMP.prev.reduce((a, b) => a + b, 0) : 0)
 // o jogador como cliente (só o que ele gastou de verdade)
 let yc = Object.entries(EMP.yc || {}).filter(([e, v]) => v >= 30).sort((a, b) => b[1] - a[1])[0]
 if (yc) { let e = +yc[0]; F({k: 'cliente', e, n: Math.round(yc[1]), txt: 'Você gastou ' + money(yc[1]) + ' ontem em ' + EMPM.name[e] + ' (' + EMPM.bairro[e] + '); o movimento extra entrou no faturamento.'}) }
 F({k: 'emprego', n: d, fired, hired, txt: 'Saldo de empregos nas empresas da Ilha ontem: ' + (d >= 0 ? '+' : '−') + Math.abs(d).toLocaleString('pt-BR') + ' vagas ocupadas (' + hired + ' contratações e ' + fired + ' demissões por causa do faturamento).'})
 return out
}
// ---------- notícias das empresas (IA com validação, ou redator local) ----------
const EMP_HEAD = {
 demite: ['{n} corta vagas após queda nas vendas', 'Semana difícil: {n} demite', 'Crise chega a {n}', 'Aperto no caixa faz {n} reduzir equipe'],
 contrata: ['{n} contrata moradores da região', 'Vagas abertas em {n}', '{n} cresce e amplia a equipe', 'Boa fase: {n} chama mais gente'],
 alta: ['{n} vive semana de vendas fortes', 'Movimento em alta em {n}', '{n} lidera o crescimento da semana', 'Clientes lotam {n}'],
 queda: ['Movimento fraco em {n}', '{n} sente a queda nas vendas', 'Semana para esquecer em {n}', '{n} acende o sinal amarelo'],
 setor: ['Termômetro dos setores: {s}', 'Como foi a semana para {s}', 'Setor em foco: {s}'],
 grande_alta: ['Gigante da Ilha em alta: {n}', '{n} acelera'],
 grande_queda: ['Gigante da Ilha desacelera: {n}', '{n} perde ritmo'],
 cliente: ['Freguês fiel: você em {n}', 'Suas compras movimentam {n}'],
 emprego: ['Balanço do emprego nas empresas', 'Quem contratou e quem demitiu ontem', 'Placar do emprego na Ilha']
}
const EMP_TAIL = {
 demite: ['Os desligados já procuram vaga em outras empresas do bairro.', 'O comércio vizinho acompanha com atenção.', 'Se o movimento voltar, a casa promete recontratar.'],
 contrata: ['Quem mora perto saiu na frente.', 'A vizinhança comemora as vagas novas.', 'O dono diz que a fila de clientes justificou a contratação.'],
 alta: ['Se continuar assim, deve abrir vagas.', 'A clientela do bairro explica a boa fase.'],
 queda: ['Se a queda continuar, pode haver cortes.', 'A casa tenta reagir com promoções.'],
 setor: ['', ''], grande_alta: ['O resultado puxa os fornecedores da Ilha.'], grande_queda: ['Fornecedores da Ilha ficam de olho.'], emprego: ['']
}
function empLocal(c) {
 let items = []
 for (let f of c.facts.slice(0, 6)) {
  let hs = EMP_HEAD[f.k] || ['Economia da Ilha'], ts = EMP_TAIL[f.k] || ['']
  let nm = f.e !== undefined ? EMPM.name[f.e] : '', s = f.setor ? f.setor.toLowerCase() : ''
  let h = hs[Math.floor(srand('empHd', c.day, f.id) * hs.length)].replace('{n}', nm).replace('{s}', s)
  let tail = ts[Math.floor(srand('empTl', c.day, f.id) * ts.length)]
  items.push({h: h.length > 90 ? h.slice(0, 88) + '…' : h, s: f.txt + (tail ? ' ' + tail : ''), b: f.bairro || '', f: [f.id], e: f.e})
 }
 return {items}
}
const AI_SYS_EMP = 'Você é colunista de economia do Jornal da Ilha, um jornal FICTÍCIO de um jogo na Ilha do Governador. Escreva de 2 a 6 notas curtas sobre as empresas, em português do Brasil, ' +
 'usando SOMENTE os fatos recebidos. Cada nota cita em factIds os ids dos fatos usados. Não invente empresas, pessoas, números, marcas ou acontecimentos; não cite marcas reais nem notícias reais. ' +
 'Use os nomes de empresa exatamente como nos fatos. headline até 70 caracteres; summary até 220, explicando a consequência (contratou, demitiu, cresceu, caiu). Tom de jornal de bairro.'
if (typeof aiTask === 'function') aiTask('empresas', {
 prio: 'auto', maxOut: 700,
 schema: {type: 'object', required: ['items'], properties: {items: {type: 'array', maxItems: 6, items: {type: 'object', required: ['headline', 'summary', 'factIds'], properties: {
  headline: {type: 'string', maxLength: 100}, summary: {type: 'string', maxLength: 320}, factIds: {type: 'array', minItems: 1, maxItems: 3, items: {type: 'string'}}}}}}},
 system: () => AI_SYS_EMP,
 user: c => ({dia: c.day + 1, fatos: c.facts.map(f => ({id: f.id, fato: f.txt, bairro: f.bairro}))}),
 cacheKey: c => ['emp', c.day, c.facts.map(f => f.id + f.txt.length)],
 check: (d, c) => empCheck(d, c),
 offline: c => empLocal(c)
})
function empCheck(d, c) {
 let ids = new Map(c.facts.map(f => [f.id, f])), out = []
 for (let it of d.items || []) {
  let fs = (it.factIds || []).filter(id => ids.has(id)); if (!fs.length || fs.length !== it.factIds.length) continue
  let src = fs.map(id => ids.get(id).txt).join(' ') + ' ' + (c.day + 1) + ' 7', txt = it.headline + ' ' + it.summary
  if ((txt.match(/\d+/g) || []).some(n => !src.includes(n))) continue            // número que não está nos fatos
  if (/assalt|tirote|crime|mort|polícia|tráfico|bala|falência fraudulenta/i.test(txt)) continue
  // nome próprio de empresa tem de ser um dos citados nos fatos
  let names = fs.map(id => ids.get(id).e).filter(e => e !== undefined).map(e => EMPM.name[e])
  let f0 = ids.get(fs[0])
  out.push({h: aiTxt(it.headline, 90), s: aiTxt(it.summary, 260), b: f0.bairro || '', f: fs, e: f0.e, ok: !names.length || names.some(n => txt.includes(n.split(' da ')[0]))})
 }
 out = out.filter(o => o.ok); out.forEach(o => delete o.ok)
 return out.length >= 2 ? {items: out} : null
}
async function empEdicao(day) {
 if (!empInit()) return null
 if (day === undefined) day = EMP.day
 if (EMP.ed[day]) return EMP.ed[day]
 let facts = EMP.fx[day]
 if (!facts) { facts = EMP.fx[day] = empFacts(day, [], 0, 0) }
 if (EMP.busy === day) return null
 EMP.busy = day
 let items = [], src = 'local'
 try {
  if (typeof aiRun === 'function' && AI_TASKS && AI_TASKS.empresas) { let r = await aiRun('empresas', {day, facts}); items = (r.data && r.data.items) || []; src = r.src }
 } catch (e) { console.error(e) }
 if (items.length < 2) { items = empLocal({day, facts}).items; src = 'local' }
 EMP.busy = null
 let ed = EMP.ed[day] = {day, items, src}
 let ks = Object.keys(EMP.ed).map(Number).sort((a, b) => a - b); while (ks.length > 10) delete EMP.ed[ks.shift()]
 // as duas primeiras também vão para o feed de Notícias da Ilha
 try { if (POP && !POP.news.some(q => q.emp === day)) POP.news = items.slice(0, 2).map(it => ({day, txt: '🏢 ' + it.h + ' — ' + it.s, emp: day})).concat(POP.news).slice(0, 60) } catch (e) {}
 return ed
}
// ---------- save ----------
function empB64(a) { let u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength), s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s) }
function empUnB64(s, T) { let b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer) }
function empSave() {
 if (!EMP.on) return EMP.raw
 let add = []; for (let e = 0; e < EMP.add.length; e++) if (EMP.add[e]) add.push([e, EMP.add[e]])
 // histórico guardado compacto: faturamento ÷ base em 16 bits (cabe folgado no localStorage)
 let h16 = new Uint16Array(EMP.h.length); for (let i = 0; i < h16.length; i++) h16[i] = Math.min(65535, Math.round(EMP.h[i] / EMPM.base[Math.floor(i / EMP_H)] * 16000))
 let m16 = new Int16Array(EMP.m.length); for (let i = 0; i < m16.length; i++) m16[i] = Math.round(EMP.m[i] * 1e5)
 return {v: 2, n: POP.En, day: EMP.day, lv: empB64(EMP.lv), m: empB64(m16), h: empB64(h16), add, fx: EMP.fx, ed: EMP.ed, log: EMP.log.slice(0, 120), cli: EMP.cli, dc: EMP.dc}
}
function empApply(d) {
 if (!d || d.v !== 2 || d.n !== POP.En || !empMeta()) return false
 for (let e = 0; e < EMP.add.length; e++) if (EMP.add[e]) { POP.empCap[e] -= EMP.add[e]; EMP.add[e] = 0 }
 try {
  EMP.lv = empUnB64(d.lv, Float32Array)
  let m16 = empUnB64(d.m, Int16Array), h16 = empUnB64(d.h, Uint16Array)
  EMP.m = new Float32Array(m16.length); for (let i = 0; i < m16.length; i++) EMP.m[i] = m16[i] / 1e5
  EMP.h = new Float32Array(h16.length); for (let i = 0; i < h16.length; i++) EMP.h[i] = h16[i] / 16000 * EMPM.base[Math.floor(i / EMP_H)]
 } catch (e) { console.error(e); return false }
 for (let [e, k] of d.add || []) { POP.empCap[e] += k; EMP.add[e] = k }
 EMP.day = d.day; EMP.fx = d.fx || {}; EMP.ed = d.ed || {}; EMP.log = d.log || []; EMP.cli = d.cli || {}; EMP.dc = d.dc || {}
 EMP.prev = Int32Array.from(POP.empUsed)
 return true
}
function empReset() {
 if (EMP.on && POP) for (let e = 0; e < EMP.add.length; e++) if (EMP.add[e]) POP.empCap[e] -= EMP.add[e]
 EMP = {on: false, day: -1, lv: null, m: null, h: null, add: null, prev: null, fx: {}, ed: {}, log: [], raw: null, busy: null, cli: {}, dc: {}}
}
savePart('empresas', () => empSave(), d => { if (EMP.on && POP) { if (!empApply(d)) { empReset(); empInit() } } else EMP.raw = d || null }, () => empReset())
try { if (typeof JN_HEAD !== 'undefined') JN_HEAD.empresa = f => /demitiu/.test(f.txt) ? 'Empresa da Ilha corta vagas' : 'Empresa da Ilha contrata' } catch (e) {}
subscribe('DAY_STARTED', () => { try { empDay() } catch (e) { console.error(e) } })

// ---------- aba Empresas no celular ----------
PH_TABS.push(['empresas', 'Empresas'])
PH_ICON.empresas = '🏢'
var EMPUI = {q: '', s: 'fat', f: '', b: '', n: 40, open: -1}
function empSpark(e) {
 let v = []; for (let k = EMP_H - 1; k >= 0; k--) v.push(empHist(e, EMP.day - k))
 let lo = Math.min(...v), hi = Math.max(...v), W = 84, Hh = 22, sp = hi - lo || 1
 let pts = v.map((a, i) => (i * W / (v.length - 1)).toFixed(1) + ',' + (Hh - 2 - (a - lo) / sp * (Hh - 4)).toFixed(1)).join(' ')
 let up = v[v.length - 1] >= v[0]
 return '<svg class=empSp viewBox="0 0 ' + W + ' ' + Hh + '" width=' + W + ' height=' + Hh + '><polyline fill=none stroke="' + (up ? '#5fe08a' : '#ff7a6b') + '" stroke-width=1.8 points="' + pts + '"/></svg>'
}
function empArrow(c) { return c > .5 ? '<b class=empUp>▲ ' + empPct(c) + '</b>' : c < -.5 ? '<b class=empDn>▼ ' + empPct(c) + '</b>' : '<b class=empEq>■ ' + empPct(c) + '</b>' }
function empRows() {
 let P = POP, q = EMPUI.q.trim().toLowerCase(), L = []
 for (let e = 0; e < P.En; e++) {
  if (EMPUI.f && EMPM.sec[e] !== EMPUI.f) continue
  if (EMPUI.b && EMPM.bairro[e] !== EMPUI.b) continue
  if (q && !(EMPM.name[e].toLowerCase().includes(q) || (EMP_TIPO[EMPM.et[e]] || '').toLowerCase().includes(q) || EMPM.bairro[e].toLowerCase().includes(q))) continue
  L.push(e)
 }
 const key = {fat: e => -empRev(e), cres: e => -empChg(e, 7), queda: e => empChg(e, 7), func: e => -P.empUsed[e], val: e => -(empValChg(e) ?? -1e9), cli: e => -(EMP.cli[e] || 0), nome: null}[EMPUI.s]
 if (key) { let K = new Map(L.map(e => [e, key(e)])); L.sort((a, b) => K.get(a) - K.get(b)) }
 else L.sort((a, b) => EMPM.name[a].localeCompare(EMPM.name[b], 'pt-BR'))
 return L
}
function empCard(e) {
 let P = POP, et = EMPM.et[e], pub = EMP_PUB.has(et), rev = empRev(e), c = empChg(e, 7), vc = empValChg(e), vag = Math.max(0, P.empCap[e] - P.empUsed[e])
 let h = '<div class="card empC" onclick="empOpen(' + e + ')"><div class=empT><b>' + aiEsc(EMPM.name[e]) + '</b>' + empArrow(c) + '</div>' +
  '<small>' + aiEsc(((EMP_TIPO[et] || et) !== EMPM.sec[e] ? (EMP_TIPO[et] || et) + ' · ' : '') + EMPM.sec[e] + ' · ' + EMPM.bairro[e]) + '</small>' +
  '<div class=empR><span>' + (pub ? 'Orçamento' : 'Faturamento') + '<br><b>' + money(rev) + '/mês</b></span><span>Funcionários<br><b>' + P.empUsed[e].toLocaleString('pt-BR') + '</b>' + (vag ? ' <i class=empV>' + vag + ' vaga' + (vag > 1 ? 's' : '') + '</i>' : '') + '</span>' +
  '<span>Valorização 7d<br><b>' + (vc === null ? '—' : empPct(vc)) + '</b></span>' + empSpark(e) + '</div>' +
  (EMP.cli[e] ? '<small class=empCli>🛍️ Você já gastou aqui ' + money(EMP.cli[e]) + '</small>' : '') + (typeof negOwns === 'function' && negOwns(e) ? '<small class=empCli>⭐ Negócio seu</small>' : '')
 if (EMPUI.open === e) {
  let lg = EMP.log.filter(l => l.e === e).slice(0, 4), val = empVal(e, rev)
  h += '<div class=empD>' +
   '<div>Valor estimado da empresa: <b>' + (val ? money(val) : 'não se aplica (público/comunidade)') + '</b></div>' +
   '<div>Faturamento: 1 dia ' + empPct(empChg(e, 1)) + ' · 3 dias ' + empPct(empChg(e, 3)) + ' · 7 dias ' + empPct(c) + ' · ' + (EMP_H - 1) + ' dias ' + empPct(empChg(e, EMP_H - 1)) + '</div>' +
   '<div>Tendência: ' + (EMP.m[e] > .006 ? 'crescendo forte' : EMP.m[e] > .001 ? 'crescendo' : EMP.m[e] < -.006 ? 'caindo forte' : EMP.m[e] < -.001 ? 'esfriando' : 'estável') + ' · por funcionário: ' + money(rev / Math.max(1, P.empUsed[e])) + '/mês</div>' +
   '<div>Cargos: ' + ET[et].t.map(a => aiEsc(a[0]) + ' (' + money(a[1]) + ')').join(', ') + '</div>' +
   (lg.length ? '<div>Histórico: ' + lg.map(l => 'dia ' + (l.day + 1) + ': ' + (l.k === 'demite' ? 'demitiu ' : 'contratou ') + l.n).join(' · ') + '</div>' : '') +
   '<button onclick="event.stopPropagation();empGo(' + e + ')">🧭 GPS até lá</button></div>'
 }
 return h + '</div>'
}
function empOpen(e) { EMPUI.open = EMPUI.open === e ? -1 : e; empRender() }
function empGo(e) { let p = POP.empP[e]; gpsSet(POP.PX[p], POP.PZ[p], EMPM.name[e]) }
function empMore() { EMPUI.n += 40; empRender() }
function empSet(k, v) { EMPUI[k] = v; EMPUI.n = 40; EMPUI.open = -1; empRender() }
function empRender() {
 let el = document.getElementById('empL'); if (!el || !EMP.on) return
 let L = empRows()
 el.innerHTML = '<small class=empCnt>' + L.length.toLocaleString('pt-BR') + ' empresa' + (L.length === 1 ? '' : 's') + '</small>' + L.slice(0, EMPUI.n).map(empCard).join('') +
  (L.length > EMPUI.n ? '<button onclick="empMore()">Mostrar mais (' + (L.length - EMPUI.n).toLocaleString('pt-BR') + ')</button>' : '')
}
function empNewsHtml(ed) {
 if (!ed) return '<p class=empWait>⏳ Montando as notícias de hoje…</p>'
 let badge = ed.src === 'gemini' ? '✨ redação com IA (Gemini), conferida com os fatos' : ed.src === 'cache' ? '✨ redação com IA (cache)' : '💬 redação local (sem IA)'
 return '<small>' + badge + ' · ficção do jogo</small>' + ed.items.map(it => '<div class=empNi><small>' + aiEsc(it.b || 'Ilha') + '</small><h4>' + aiEsc(it.h) + '</h4><p>' + aiEsc(it.s) + '</p></div>').join('')
}
PH_EXT.push((tab, h) => {
 if (tab !== 'empresas') return h
 if (!empInit()) return h + '<p>As empresas aparecem quando a Ilha estiver carregada.</p>'
 let P = POP, n = P.En, tot = 0, fu = 0, up = 0, vag = 0
 for (let e = 0; e < n; e++) { tot += empRev(e); fu += P.empUsed[e]; vag += Math.max(0, P.empCap[e] - P.empUsed[e]); if (empChg(e, 7) > .5) up++ }
 h += '<h3>🏢 Empresas da Ilha</h3><div class=kv><span>Empresas</span><b>' + n.toLocaleString('pt-BR') + '</b><span>Funcionários</span><b>' + fu.toLocaleString('pt-BR') + '</b><span>Vagas abertas</span><b>' + vag.toLocaleString('pt-BR') + '</b>' +
  '<span>Faturamento somado</span><b>' + money(tot) + '/mês</b><span>Em alta na semana</span><b>' + Math.round(up / n * 100) + '%</b></div>'
 let ed = EMP.ed[EMP.day]
 h += '<details class=empNw' + (EMPUI.nw === false ? '' : ' open') + ' ontoggle="EMPUI.nw=this.open"><summary>📰 Notícias das empresas · dia ' + (EMP.day + 1) + '</summary><div id=empN>' + empNewsHtml(ed) + '</div></details>'
 if (!ed) empEdicao().then(d => { let el = document.getElementById('empN'); if (el) el.innerHTML = empNewsHtml(d) })
 let secs = Object.keys(EMP_SET), bs = [...new Set(EMPM.bairro)].sort((a, b) => a.localeCompare(b, 'pt-BR'))
 const opt = (v, t, cur) => '<option value="' + aiEsc(v) + '"' + (v === cur ? ' selected' : '') + '>' + aiEsc(t) + '</option>'
 h += '<div class=empF><input id=empQ type=search placeholder="🔎 Buscar empresa, tipo ou bairro" value="' + aiEsc(EMPUI.q) + '" oninput="empSet(\'q\',this.value)" onkeydown="event.stopPropagation()" onkeyup="event.stopPropagation()">' +
  '<select id=empS onchange="empSet(\'s\',this.value)">' + [['fat', 'Maior faturamento'], ['cres', 'Mais cresceu'], ['queda', 'Mais caiu'], ['func', 'Mais funcionários'], ['val', 'Mais valorizou'], ['cli', 'Onde você mais gasta'], ['nome', 'Nome (A-Z)']].map(([v, t]) => opt(v, t, EMPUI.s)).join('') + '</select>' +
  '<select id=empSe onchange="empSet(\'f\',this.value)">' + opt('', 'Todos os setores', EMPUI.f) + secs.map(s => opt(s, s, EMPUI.f)).join('') + '</select>' +
  '<select id=empB onchange="empSet(\'b\',this.value)">' + opt('', 'Todos os bairros', EMPUI.b) + bs.map(s => opt(s, s, EMPUI.b)).join('') + '</select></div>'
 h += '<div id=empL></div>'
 setTimeout(empRender, 0)
 return h
})
;(function () {
 let st = document.createElement('style')
 st.textContent = '.empF{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0}.empF input{grid-column:1/-1}.empF input,.empF select{background:#0c1c2a;color:#e8f2ff;border:1px solid #2c4a66;border-radius:8px;padding:8px;font-size:13px;min-width:0;touch-action:auto}' +
  '.empT{display:flex;justify-content:space-between;gap:8px;align-items:baseline}.empUp{color:#5fe08a;white-space:nowrap}.empDn{color:#ff7a6b;white-space:nowrap}.empEq{color:#aac;white-space:nowrap}' +
  '.empR{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin-top:5px;font-size:12px}.empR span{color:#aac}.empR b{color:#e8f2ff}.empV{color:#ffd56b;font-style:normal;font-size:11px}.empSp{margin-left:auto}' +
  '.empD{margin-top:7px;padding-top:6px;border-top:1px solid #2c4a66;font-size:12px;display:grid;gap:4px}.empC{cursor:pointer}.empCnt{color:#aac;display:block;margin:4px 0}.empCli{display:block;color:#ffd56b;margin-top:3px}' +
  '.empNw{background:#101f2e;border-radius:10px;padding:7px 10px;margin:8px 0}.empNw summary{cursor:pointer;font-weight:bold}.empNi{border-top:1px solid #23394f;padding:6px 0}.empNi h4{margin:2px 0;font-size:13px}.empNi p{margin:2px 0;font-size:12px;color:#cfe0f0}' +
  '@media (max-width:700px){.empF{grid-template-columns:1fr}.empSp{margin-left:0}}'
 document.head.appendChild(st)
})()

// ---------- o jogador como cliente: cada compra entra no faturamento da loja onde foi feita ----------
// Categoria do extrato → tipos de empresa que vendem aquilo; vale a empresa mais perto (até 80 m).
const EMP_CLI_ET = {
 alimentacao: ['padaria', 'mercadinho', 'lanchonete', 'bar', 'restaurante', 'supermercado', 'hortifruti', 'acougue', 'shopping'],
 casa: ['loja', 'shopping', 'supermercado'], social: ['loja', 'shopping', 'farmacia', 'padaria'], lazer: ['bar', 'restaurante', 'academia', 'clube', 'shopping', 'estadio', 'praia', 'praca'],
 oficina: ['oficina'], estudo: ['escola', 'universidade'], saude: ['farmacia', 'clinica', 'hospital']
}
function empCliente(valor, cat) {
 if (!(valor > 0) || !empInit()) return -1
 let e = -1
 if (cat === 'transporte') e = POP.En && EMPM.et.indexOf('garagem')       // passagem de ônibus → garagem de ônibus da Ilha
 else {
  let ok = EMP_CLI_ET[cat]; if (!ok) return -1
  let bd = 80, P = POP
  for (let k = 0; k < P.En; k++) {
   if (!ok.includes(EMPM.et[k])) continue
   let p = P.empP[k], d = Math.abs(P.PX[p] - x) + Math.abs(P.PZ[p] - t); if (d > bd * 1.5) continue
   d = Math.hypot(P.PX[p] - x, P.PZ[p] - t); if (d < bd) { bd = d; e = k }
  }
 }
 if (e < 0) return -1
 EMP.cli[e] = Math.round(((EMP.cli[e] || 0) + valor) * 100) / 100
 EMP.dc[e] = Math.round(((EMP.dc[e] || 0) + valor) * 100) / 100
 return e
}
subscribe('TX', ev => { try { if (ev.c < 0 && typeof VIDA !== 'undefined' && VIDA.on) empCliente(-ev.c / 100, ev.cat) } catch (e) {} })
