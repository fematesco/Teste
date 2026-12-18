// ===================== P3 · segundo e terceiro trabalhos manuais =====================
// Mecânico: o carro chega com sintomas; você escolhe testes (cada um gasta tempo e revela uma pista),
// dá o diagnóstico e escolhe o reparo. Balcão/cozinha: pedidos chegam em rodadas; você monta a
// bandeja com o que tem no estoque e avisa o cliente quando falta algo. Exatidão vale bônus.
// Funciona no turno de quem trabalha numa oficina ou num comércio de comida (manual com bônus de
// até 20% ou automático com salário normal) e como bico manual no celular (aba Bicos).
var OFI = {day: -1, bico: {}, tot: {mec: 0, bal: 0}, ok: {mec: 0, bal: 0}, hist: []}
savePart('oficio', () => OFI, d => { OFI = Object.assign({day: -1, bico: {}, tot: {mec: 0, bal: 0}, ok: {mec: 0, bal: 0}, hist: []}, d || {}) },
 () => { OFI = {day: -1, bico: {}, tot: {mec: 0, bal: 0}, ok: {mec: 0, bal: 0}, hist: []} })
var MAN = null       // sessão em andamento (memória)
const MAN_BAL_ET = ['lanchonete', 'restaurante', 'padaria', 'bar', 'mercadinho', 'supermercado', 'hortifruti', 'acougue', 'sorveteria', 'loja', 'farmacia', 'shopping']
function manKind(J) {
 if (!J || J.e === undefined || J.e < 0) return null
 let et = ''; try { et = empInit() ? EMPM.et[J.e] : '' } catch (e) {}
 if (et === 'oficina' || /mecânic|funileir|borrach/i.test(J.title || '')) return 'mec'
 if (MAN_BAL_ET.includes(et) || /atendente|balconista|cozinh|garçom|garçonete|caixa|chapeiro|padeiro|repositor/i.test(J.title || '')) return 'bal'
 return null
}
// ---------- painel ----------
function manPanel(title, html, btns) {
 let el = document.getElementById('manP')
 if (!el) { document.body.insertAdjacentHTML('beforeend', '<div id=manP class=rolar hidden><b class=mt></b><div class=mb></div><div class=mbt></div></div>'); el = document.getElementById('manP') }
 el.hidden = false; el.querySelector('.mt').textContent = title; el.querySelector('.mb').innerHTML = html
 let bt = el.querySelector('.mbt'); bt.innerHTML = ''
 for (let b of btns || []) { if (!b) continue; let x = document.createElement('button'); x.textContent = b.t; if (b.cls) x.className = b.cls; if (b.dis) x.disabled = true; x.onclick = e => { e.stopPropagation(); b.fn() }; bt.appendChild(x) }
 return el
}
function manClose() { let el = document.getElementById('manP'); if (el) el.hidden = true }
document.head.insertAdjacentHTML('beforeend', '<style>#manP{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,94vw);max-height:86vh;overflow:auto;background:#173B45;color:#F5EAD6;border:2px solid #E5B85B;border-radius:14px;padding:14px 16px;z-index:70;font:14px/1.4 system-ui,sans-serif;box-shadow:0 10px 40px #000a}#manP .mt{display:block;font-size:17px;margin-bottom:6px;color:#E5B85B}#manP .mb small{opacity:.85}#manP .mbt{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}#manP button{background:#F5EAD6;color:#173B45;border:0;border-radius:9px;padding:9px 11px;font-weight:600;cursor:pointer}#manP button.alt{background:#2c5966;color:#F5EAD6}#manP button.ok{background:#E5B85B}#manP button:disabled{opacity:.4}#manP .tray{background:#0e2a32;border-radius:9px;padding:7px 9px;margin:6px 0}#manP .stk{display:flex;flex-wrap:wrap;gap:5px}#manP .stk button{padding:7px 8px;font-size:13px}#manP .ped{border-left:3px solid #E5B85B;padding-left:8px;margin:6px 0}</style>')

// ---------- mecânico ----------
const MEC_F = [
 {id: 'bateria', n: 'Bateria fraca', fix: 'Trocar a bateria', s: ['Não pega de manhã', 'Luzes do painel fracas na partida'], t: {multi: 'Bateria com 11,4 V parada: fraca.', olhar: 'Polos da bateria com zinabre.', drive: 'Rodando, tudo normal.', scanner: 'Sem códigos de falha.'}},
 {id: 'alternador', n: 'Alternador sem carga', fix: 'Recondicionar o alternador', s: ['Bateria descarrega com o carro rodando', 'Luz da bateria acesa no painel'], t: {multi: 'Ligado, só 12,1 V: o alternador não carrega.', olhar: 'Correia boa e esticada.', drive: 'Faróis oscilam quando acelera.', scanner: 'Código de tensão baixa no sistema.'}},
 {id: 'velas', n: 'Velas e cabos gastos', fix: 'Trocar velas e cabos', s: ['Motor falhando em marcha lenta', 'Consumo alto de combustível'], t: {multi: 'Tensão normal (12,6 V / 14,1 V).', olhar: 'Vela com a ponta preta e gasta.', drive: 'Tranco ao acelerar forte.', scanner: 'Falha de ignição no cilindro 2.'}},
 {id: 'freio', n: 'Pastilha de freio gasta', fix: 'Trocar as pastilhas e retificar o disco', s: ['Chiado metálico ao frear', 'Carro puxa para um lado ao frear'], t: {multi: 'Tensão normal (12,6 V / 14,1 V).', olhar: 'Pastilha dianteira no metal, disco riscado.', drive: 'Pedal vibra e chia na freada.', scanner: 'Sem códigos de falha.'}},
 {id: 'embreagem', n: 'Embreagem patinando', fix: 'Trocar o kit de embreagem', s: ['Giro sobe e o carro não sai do lugar', 'Cheiro de queimado na subida'], t: {multi: 'Tensão normal (12,6 V / 14,1 V).', olhar: 'Pó escuro na capa da embreagem.', drive: 'Em terceira marcha, acelera e não ganha velocidade.', scanner: 'Sem códigos de falha.'}},
 {id: 'arref', n: 'Vazamento no arrefecimento', fix: 'Trocar a mangueira e completar o aditivo', s: ['Ponteiro de temperatura subindo', 'Cheiro adocicado no capô'], t: {multi: 'Tensão normal (12,6 V / 14,1 V).', olhar: 'Mangueira rachada e pingando líquido verde.', drive: 'Ventoinha liga o tempo todo.', scanner: 'Sensor de temperatura marcando 108 °C.'}},
 {id: 'amort', n: 'Amortecedor gasto', fix: 'Trocar o par de amortecedores', s: ['Barulho seco nos buracos', 'Carro balança demais na lombada'], t: {multi: 'Tensão normal (12,6 V / 14,1 V).', olhar: 'Amortecedor com óleo escorrendo.', drive: 'Depois da lombada, o carro quica três vezes.', scanner: 'Sem códigos de falha.'}},
 {id: 'oleo', n: 'Óleo baixo e vencido', fix: 'Trocar óleo e filtro', s: ['Luz do óleo piscando nas curvas', 'Motor mais barulhento que o normal'], t: {multi: 'Tensão normal (12,6 V / 14,1 V).', olhar: 'Vareta quase seca e óleo preto.', drive: 'Tuchos batendo com o motor frio.', scanner: 'Alerta de pressão do óleo.'}}
]
const MEC_T = [['multi', '🔋 Multímetro na bateria e no alternador', 5], ['olhar', '🔦 Olhar embaixo e no cofre do motor', 8], ['drive', '🚗 Test drive no quarteirão', 12], ['scanner', '💻 Ligar o scanner', 6]]
const MEC_CARROS = ['Hatch popular', 'Sedã popular', 'Perua clássica', 'Picape média', 'Clássico popular', 'Van de passageiros']
function mecCarro(seed) {
 let f = MEC_F[Math.floor(srand('mecF', seed) * MEC_F.length)]
 let car = MEC_CARROS[Math.floor(srand('mecC', seed) * MEC_CARROS.length)]
 let dono = 'Cliente', fem = false; try { let r = Math.floor(srand('mecD', seed) * POP.N), nm = popName(r); dono = nm.first; fem = !!nm.fem } catch (e) {}
 return {f, car, dono, fem, seed, testes: [], min: 35}
}
// ---------- o carro do cliente na rua ----------
// Fica estacionado no meio-fio em frente à oficina (no turno) ou onde você está (bico), com o
// dono ao lado e um cone; consertado, sai andando pela rua. É um carro parado do próprio trânsito.
var MEC3D = null
function mecKind(nome) { let i = fleet.findIndex(f => f && f.desc && f.desc.startsWith(nome)); return i >= 0 ? i : 1 }
function mecCarroMostra(C) {
 mecCarroSome()
 try {
  let [X0, Z0] = MAN && MAN.modo === 'turno' && VIDA.job ? jobDoor() : [x, t]
  let q = near(X0, Z0); if (!q.s) return
  let s = q.s, side = (X0 - q.X) * s.cos - (Z0 - q.Z) * s.sin >= 0 ? 1 : -1, L = side * Math.max(1, s.w - 1.1)
  let along = 4 * (srand('mecP', C.seed) < .5 ? 1 : -1)
  let X = q.X + s.cos * L + s.sin * along, Z = q.Z - s.sin * L + s.cos * along, a = side > 0 ? Math.atan2(s.sin, s.cos) : Math.atan2(-s.sin, -s.cos)
  let kind = mecKind(C.car), cor = vehicleColours[Math.floor(srand('mecCor', C.seed) * vehicleColours.length)]
  let o = staticCar(kind, cor, X, Z, a, {keep: true, curb: 1, mec: 1})
  let fem = !!C.fem, dono = personMesh(C.seed * 7 + 1, 1, fem), ox = X + Math.cos(a) * 1.9 * side, oz = Z - Math.sin(a) * 1.9 * side
  dono.position.set(ox, H(ox, oz), -oz); dono.rotation.y = Math.atan2(X - ox, -(Z - oz)); scene.add(dono)
  let cone = new T.Mesh(new T.ConeGeometry(.22, .6, 10), new T.MeshLambertMaterial({color: 0xff7a1a})), l = fleet[kind].l + 1.2
  let cx = X - Math.sin(a) * l, cz = Z - Math.cos(a) * l; cone.position.set(cx, H(cx, cz) + .3, -cz); scene.add(cone)
  MEC3D = {o, dono, cone, X, Z, a, v: 0, sai: 0}
 } catch (e) { console.error(e) }
}
function mecCarroSome() {
 let M = MEC3D; if (!M) return
 MEC3D = null
 try { let i = flow.indexOf(M.o); if (i >= 0) flow.splice(i, 1); scene.remove(M.dono); scene.remove(M.cone) } catch (e) {}
}
function mecCarroSai() { if (MEC3D && !MEC3D.sai) { MEC3D.sai = .01; MEC3D.v = 3; scene.remove(MEC3D.cone) } }
function mecFrame(dt) {
 let M = MEC3D; if (!M || !M.sai) return
 dt = Math.min(dt, .1)
 if (M.dono.parent) scene.remove(M.dono)          // o dono entrou no carro
 M.v = Math.min(9, M.v + dt * 3); M.sai += dt
 M.o.x += Math.sin(M.a) * M.v * dt; M.o.z += Math.cos(M.a) * M.v * dt
 if (M.sai > 7 || Math.hypot(M.o.x - M.X, M.o.z - M.Z) > 70) mecCarroSome()
}
let v6Draw26 = v6Draw
v6Draw = function (dt) { let r = v6Draw26.apply(this, arguments); try { mecFrame(dt) } catch (e) { console.error(e) } return r }
function mecTela() {
 let S = MAN, C = S.cur, lv = typeof skLevel === 'function' ? skLevel('mecanica') : 0
 let pistas = C.testes.map(id => { let T = MEC_T.find(q => q[0] === id); return '• ' + T[1].slice(2) + ': <b>' + C.f.t[id] + '</b>' }).join('<br>')
 let h = '<small>' + manCab() + '</small><p><b>' + C.car + '</b> de ' + C.dono + (MEC3D ? ' <small>(estacionado na rua, com o cone)</small>' : '') + '.<br>Reclamação: “' + C.f.s.join('” e “') + '”.</p>' + (pistas ? '<p>' + pistas + '</p>' : '') +
  '<p><small>Cada teste gasta tempo. ' + (lv >= 25 ? 'Com Mecânica ' + lv + ', o primeiro teste é grátis. ' : '') + 'Depois, escolha o reparo.</small></p>'
 let b = MEC_T.filter(T => !C.testes.includes(T[0])).map(T => ({t: T[1] + ' (' + T[2] + ' min)', cls: 'alt', fn: () => { if (!(lv >= 25 && !C.testes.length)) C.min += T[2]; C.testes.push(T[0]); mecTela() }}))
 b.push({t: '🛠️ Escolher o reparo', cls: 'ok', fn: mecDiag})
 manPanel('🔧 Oficina · carro ' + (S.n + 1) + (S.max ? ' de ' + S.max : ''), h, b.concat(manFimBtns()))
}
function mecDiag() {
 let S = MAN, C = S.cur, lv = typeof skLevel === 'function' ? skLevel('mecanica') : 0
 let wrong = MEC_F.filter(f => f !== C.f), op = [C.f]
 while (op.length < (lv >= 50 ? 3 : 4)) { let w = wrong.splice(Math.floor(srand('mecW', C.seed, op.length) * wrong.length), 1)[0]; op.push(w) }
 op.sort((a, b) => srand('mecO', C.seed, a.id.length) - srand('mecO', C.seed, b.id.length) || a.id.localeCompare(b.id))
 manPanel('🔧 Qual o reparo?', '<p>' + C.car + ' de ' + C.dono + ': “' + C.f.s.join('” e “') + '”.</p>' + (C.testes.length ? '<p><small>' + C.testes.map(id => C.f.t[id]).join(' · ') + '</small></p>' : ''),
  op.map(f => ({t: f.fix, fn: () => mecFim(f === C.f, f)})).concat([{t: '↩ Voltar aos testes', cls: 'alt', fn: mecTela}]))
}
function mecFim(ok, f) {
 let S = MAN, C = S.cur
 mecCarroSai()
 manResultado(ok, C.min + 30, ok ? '✓ Acertou: ' + C.f.n.toLowerCase() + '. ' + C.dono + ' saiu satisfeito.' : '✗ Não era isso (' + f.fix.toLowerCase() + '). O defeito era ' + C.f.n.toLowerCase() + '; o carro volta amanhã e a oficina refaz sem cobrar.')
}
// ---------- balcão / cozinha ----------
const BAL_IT = {xsal: ['🍔', 'X-salada'], pastel: ['🥟', 'Pastel de queijo'], pf: ['🍛', 'Prato feito'], pao: ['🍞', 'Pão na chapa'], suco: ['🧃', 'Suco de laranja'], refri: ['🥤', 'Refrigerante'], cafe: ['☕', 'Café com leite'], caldo: ['🥛', 'Caldo de cana']}
const BAL_QUEM = ['Mesa 1', 'Mesa 2', 'Mesa 4', 'Balcão', 'Para viagem', 'Entrega']
function balRodada(seed) {
 let ks = Object.keys(BAL_IT), stock = {}
 for (let k of ks) stock[k] = 2 + Math.floor(srand('balS', seed, k) * 4)
 let peds = []
 for (let i = 0; i < 3; i++) {
  let it = {}, n = 1 + Math.floor(srand('balN', seed, i) * 2)
  for (let j = 0; j < n + 1; j++) { let k = ks[Math.floor(srand('balK', seed, i, j) * ks.length)]; it[k] = (it[k] || 0) + (srand('balQ', seed, i, j) < .25 ? 2 : 1) }
  peds.push({quem: BAL_QUEM[Math.floor(srand('balW', seed, i) * BAL_QUEM.length)], it, avisou: {}})
 }
 // um item pedido está em falta (é preciso avisar o cliente)
 let p0 = peds[Math.floor(srand('balF', seed) * 3)], fk = Object.keys(p0.it)[0]; stock[fk] = 0
 for (let p of peds) for (let k in p.it) if (k !== fk) stock[k] = Math.max(stock[k], 0) + p.it[k]
 return {peds, stock, i: 0, tray: {}, ok: 0, seed, min: 30}
}
function balTela() {
 let S = MAN, R = S.cur, P = R.peds[R.i]
 let falta = Object.keys(P.it).filter(k => R.stock[k] + (R.tray[k] || 0) < P.it[k])
 let h = '<small>' + manCab() + '</small><div class=ped><b>Pedido ' + (R.i + 1) + ' de 3 · ' + P.quem + '</b><br>' + Object.entries(P.it).map(([k, q]) => q + '× ' + BAL_IT[k][0] + ' ' + BAL_IT[k][1] + (P.avisou[k] ? ' <small>(avisado: sem estoque)</small>' : '')).join('<br>') + '</div>' +
  '<div class=tray>Bandeja: ' + (Object.keys(R.tray).length ? Object.entries(R.tray).map(([k, q]) => q + '× ' + BAL_IT[k][0]).join(' · ') : '<small>vazia</small>') + '</div><small>Estoque — toque para pôr na bandeja:</small><div class=stk id=balStk></div>'
 let b = []
 for (let k of falta) if (!P.avisou[k]) b.push({t: '📣 Avisar: acabou ' + BAL_IT[k][1].toLowerCase(), cls: 'alt', fn: () => { P.avisou[k] = 1; balTela() }})
 b.push({t: '↩ Esvaziar bandeja', cls: 'alt', fn: () => { for (let k in R.tray) R.stock[k] += R.tray[k]; R.tray = {}; balTela() }})
 b.push({t: '✅ Entregar para ' + P.quem, cls: 'ok', fn: balEntregar})
 let el = manPanel('🍔 Balcão · rodada ' + (S.n + 1) + (S.max ? ' de ' + S.max : ''), h, b.concat(manFimBtns()))
 let stk = el.querySelector('#balStk')
 for (let k in BAL_IT) { let x = document.createElement('button'); x.textContent = BAL_IT[k][0] + ' ' + BAL_IT[k][1] + ' (' + R.stock[k] + ')'; x.disabled = R.stock[k] <= 0; x.onclick = e => { e.stopPropagation(); if (R.stock[k] > 0) { R.stock[k]--; R.tray[k] = (R.tray[k] || 0) + 1; balTela() } }; stk.appendChild(x) }
}
function balEntregar() {
 let S = MAN, R = S.cur, P = R.peds[R.i], certo = true
 for (let k of new Set([...Object.keys(P.it), ...Object.keys(R.tray)])) {
  let want = P.avisou[k] ? 0 : (P.it[k] || 0)
  if ((R.tray[k] || 0) !== want) certo = false
 }
 // entregou incompleto sem avisar também é erro (já coberto acima: want ≠ bandeja)
 if (certo) R.ok++
 R.res = (R.res || []).concat(certo)
 R.tray = {}; R.i++
 if (R.i < 3) { toast(certo ? '✓ Pedido certo' : '✗ Pedido errado: o cliente reclamou'); return balTela() }
 manResultado(R.ok, R.min, (R.ok === 3 ? '✓ Rodada perfeita: 3 de 3 pedidos certos.' : R.ok + ' de 3 pedidos certos nesta rodada.'), 3)
}
// ---------- sessão (bico ou turno) ----------
function manCab() {
 let S = MAN
 return (S.modo === 'turno' ? 'Turno manual até ' + clockTxt(VIDA.job.sh[1]) + ' · ' : 'Bico manual · ') + 'acertos: ' + S.ok + '/' + S.tot + (S.modo === 'bico' ? ' · ganho: ' + money(S.ganho) : '')
}
function manFimBtns() {
 let S = MAN
 return [{t: S.modo === 'turno' ? '⏩ Simular o resto do turno' : '✋ Parar o bico', cls: 'alt', fn: () => manEncerrar(true)}]
}
function manNovaTarefa() {
 let S = MAN, seed = CLK.day * 100 + S.n + (S.k === 'mec' ? 0 : 50) + OFI.tot[S.k] * 7
 if (S.k === 'mec') { S.cur = mecCarro(seed); mecCarroMostra(S.cur); mecTela() } else { S.cur = balRodada(seed); balTela() }
}
// acertos: 0/1 (mecânico) ou 0..3 pedidos (balcão)
function manResultado(ok, mins, txt, de) {
 let S = MAN; de = de || 1
 let pts = typeof ok === 'boolean' ? (ok ? 1 : 0) : ok
 S.ok += pts; S.tot += de; S.n++; S.min += mins; OFI.tot[S.k] += de; OFI.ok[S.k] += pts
 if (S.k === 'mec') { if (pts) skGain('mecanica', 2, 'diagnóstico certo'); else skGain('mecanica', 1, 'aprendeu com o erro') }
 else { if (pts) skGain('culinaria', 1, 'pedidos'); if (pts >= 2) skGain('comunicacao', 1, 'atendimento') }
 if (S.modo === 'bico') {
  let v = S.k === 'mec' ? pts * 34 : pts * 13
  v = Math.round(v * (typeof skBicoMult === 'function' ? skBicoMult(S.k === 'mec' ? 'cons' : 'garc') : 1))
  if (v > 0) transact({id: 'ofi:' + CLK.day + ':' + S.k + ':' + OFI.tot[S.k], amountCents: v * 100, category: 'bico', source: S.k === 'mec' ? 'oficina' : 'balcao', note: S.k === 'mec' ? 'Bico manual na oficina' : 'Bico manual no balcão'})
  S.ganho += v
 }
 manPanel(S.k === 'mec' ? '🔧 Resultado' : '🍔 Resultado', '<p>' + txt + '</p><small>' + (S.modo === 'bico' && pts ? '+ ' + money(S.k === 'mec' ? pts * 34 : pts * 13) + ' · ' : '') + 'Tempo: ' + mins + ' min de jogo.</small>', [{t: 'Continuar', cls: 'ok', fn: () => {
  manClose()
  vidaSkip(mins, S.k === 'mec' ? 'Consertando o carro…' : 'Atendendo no balcão…', () => {
   if (!MAN) return
   if (S.modo === 'turno' && CLK.min >= VIDA.job.sh[1] - 5) return manEncerrar(false)
   if (S.modo === 'bico' && S.n >= S.max) return manEncerrar(false)
   manNovaTarefa()
  })
 }}])
}
function manStart(k, modo) {
 if (MAN) return toast('Você já está numa tarefa.')
 MAN = {k, modo, n: 0, ok: 0, tot: 0, min: 0, ganho: 0, max: modo === 'bico' ? 4 : 0, t0: CLK.min}
 if (modo === 'turno') { let J = VIDA.job; MAN.len = Math.max(60, J.sh[1] - Math.max(VIDA.today.in || J.sh[0], J.sh[0])) }
 emit('MANUAL_STARTED', {k, modo})
 manNovaTarefa()
}
function manEncerrar(simular) {
 let S = MAN; if (!S) return
 MAN = null; manClose()
 if (MEC3D && !MEC3D.sai) mecCarroSome()
 let q = S.tot ? S.ok / S.tot : 0
 OFI.hist.unshift({day: CLK.day, k: S.k, modo: S.modo, ok: S.ok, tot: S.tot, ganho: S.ganho}); OFI.hist = OFI.hist.slice(0, 20)
 if (S.modo === 'bico') {
  OFI.bico[S.k] = CLK.day
  vidaNote((S.k === 'mec' ? '🔧 Bico na oficina' : '🍔 Bico no balcão') + ': ' + S.ok + '/' + S.tot + ' certos, ' + money(S.ganho) + '.')
  emit('GIG_DONE', {id: 'man-' + S.k, pay: S.ganho, ok: S.ok, tot: S.tot})
  return
 }
 // turno: o salário do dia é o normal; o bônus (até 20%) é pela parte jogada e pela exatidão
 let J = VIDA.job, cover = Math.min(1, S.min / Math.max(60, S.len || 480))
 const fecha = () => {
  vidaClockOut(false)
  let bonus = Math.round(J.sal / 22 * .2 * q * cover)
  if (bonus > 0) transact({id: 'man:' + CLK.day + ':' + J.e, amountCents: bonus * 100, category: 'salario', source: 'turno manual', note: 'Bônus do turno manual (' + S.ok + '/' + S.tot + ' certos)'})
  vidaNote((S.k === 'mec' ? '🔧' : '🍔') + ' Turno manual: ' + S.ok + '/' + S.tot + ' certos' + (bonus ? ', bônus de ' + money(bonus) : '') + '.')
  if (q >= .8 && S.tot >= 3) { J.streak = (J.streak || 0) + 1; toast('Chefia elogiou seu turno: conta a favor da promoção.') }
  emit('MANUAL_SHIFT_DONE', {k: S.k, ok: S.ok, tot: S.tot, bonus, cover})
 }
 let rest = J.sh[1] - CLK.min
 if (simular && rest > 5) vidaSkip(rest, 'Trabalhando até as ' + clockTxt(J.sh[1]) + '…', fecha)
 else fecha()
}
// ---------- turno: escolher manual ou automático ----------
let vidaWorkSkip22 = vidaWorkSkip
vidaWorkSkip = function () {
 let k = manKind(VIDA.job)
 if (!k || MAN) return vidaWorkSkip22.apply(this, arguments)
 vidaAsk('Como trabalhar hoje?', 'No automático o turno passa e o salário é o normal. No manual você ' + (k === 'mec' ? 'diagnostica e conserta os carros' : 'monta os pedidos no balcão') + ': ganha prática e um bônus de até 20% do dia pela exatidão. Dá para simular o resto a qualquer momento.', [
  {t: '⏩ Automático (salário normal)', fn: () => vidaWorkSkip22()},
  {t: (k === 'mec' ? '🔧' : '🍔') + ' Turno manual (bônus de até 20%)', fn: () => manStart(k, 'turno')}])
}
// ---------- bicos manuais (aba Bicos) ----------
function manBicoPode(k) {
 let h = Math.floor(CLK.min / 60)
 if (!VIDA.on) return 'Só no modo Vida na Ilha.'
 if (MAN || (typeof ENT !== 'undefined' && ENT.route)) return 'Termine o que está fazendo antes.'
 if (OFI.bico[k] === CLK.day) return 'Esse bico você já fez hoje.'
 if (h < 8 || h >= 19) return 'Esse bico é das 8h às 19h.'
 if (VIDA.sono < 15) return 'Você está cansado demais. Durma antes.'
 let J = VIDA.job, td = VIDA.today
 if (J && td && td.in && !td.out) return 'Você está no turno do seu emprego.'
 return null
}
PH_EXT.push((tab, h, {btn, acts}) => {
 if (tab !== 'bicos' || !VIDA.on) return h
 const card = (k, ic, n, txt) => {
  let why = manBicoPode(k), lv = skLevel(k === 'mec' ? 'mecanica' : 'culinaria')
  h += '<div class=card><b>' + ic + ' ' + n + ' (manual)</b><br><small>' + txt + ' Acertos no total: ' + OFI.ok[k] + '/' + OFI.tot[k] + ' · ' + (k === 'mec' ? 'Mecânica ' : 'Culinária ') + lv + (why ? '<br>' + why : '') + '</small><br>' + btn('ofi' + k, '▶ Começar', why ? 'dim' : '') + '</div>'
  acts['ofi' + k] = () => { let w = manBicoPode(k); if (w) return toast(w); vidaPhone(false); manStart(k, 'bico') }
 }
 card('mec', '🔧', 'Ajudante de oficina', '4 carros com defeito: faça os testes, descubra o problema e escolha o reparo. R$ 34 por carro consertado certo.')
 card('bal', '🍔', 'Balcão da lanchonete', '4 rodadas de 3 pedidos: monte a bandeja com o que tem no estoque e avise quando faltar algo. R$ 13 por pedido certo.')
 return h
})
