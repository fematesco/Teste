// ===================== P3 · animais de estimação =====================
// Adoção responsável na Feira de adoção (calendário): cão ou gato com nome, energia, alimentação,
// afeto e cuidado. Passear com o cachorro é de verdade: ele aparece ao seu lado na rua (modelo
// leve, feito de caixas) e o passeio conta pela distância andada. Em casa, ele anda pela sala.
// Sem sofrimento explícito: se faltar cuidado, o bicho fica carente e o jogo sugere ajuda
// (passeador ou vizinho) ou reorganizar a rotina.
if (typeof TX_CAT !== 'undefined' && !TX_CAT.saude) TX_CAT.saude = 'Saúde e animais'
var PET = {list: [], racao: 0, ajuda: -1, seq: 0, walk: null}
savePart('pets', () => Object.assign({}, PET, {walk: null}), d => { PET = Object.assign({list: [], racao: 0, ajuda: -1, seq: 0, walk: null}, d || {}); PET.walk = null }, () => { PET = {list: [], racao: 0, ajuda: -1, seq: 0, walk: null} })
const PET_NOMES = {cao: ['Pipoca', 'Thor', 'Mel', 'Bolinha', 'Paçoca', 'Fred', 'Luna', 'Caramelo'], gato: ['Mingau', 'Frajola', 'Nina', 'Tom', 'Amora', 'Salem', 'Jujuba']}
const PET_COR = [0xc8914f, 0x3b2d24, 0xe9dcc6, 0x8a6a4a, 0x2a2a2a, 0xd9a35f, 0x9b9b9b]
function petOpcoes(day) {
 let out = []
 for (let i = 0; i < 3; i++) {
  let esp = srand('petE', day, i) < .62 ? 'cao' : 'gato', l = PET_NOMES[esp], nome = l[Math.floor(srand('petN', day, i) * l.length)]
  out.push({esp, nome, seed: Math.floor(srand('petS', day, i) * 1e6), porte: esp === 'cao' ? (srand('petP', day, i) < .4 ? 'grande' : srand('petP', day, i) < .75 ? 'médio' : 'pequeno') : 'pequeno',
   jeito: ['brincalhão', 'calmo', 'curioso', 'carinhoso', 'agitado'][Math.floor(srand('petJ', day, i) * 5)], idade: 1 + Math.floor(srand('petI', day, i) * 6)})
 }
 return out
}
function petAdocaoUI(I) {
 if (PET.list.length >= 2) return toast('Dois bichos já é bastante para cuidar bem.')
 let area = VIDA.home ? VIDA.home.area : 15
 let ops = petOpcoes(I ? I.day : CLK.day)
 vidaAsk('🐾 Feira de adoção', 'Os voluntários contam a história de cada um. Adoção responsável: comida, passeio (cães), carinho e veterinário. Não tem taxa; a ONG aceita doação.', ops.map(o => {
  let grande = o.esp === 'cao' && o.porte !== 'pequeno' && area < 25
  return {t: (o.esp === 'cao' ? '🐕 ' : '🐈 ') + o.nome + ' · ' + (o.esp === 'cao' ? 'cachorro ' + o.porte : 'gato') + ', ' + o.idade + ' ano' + (o.idade > 1 ? 's' : '') + ', ' + o.jeito + (grande ? ' (sua casa é pequena para ele)' : ''), dis: grande,
   fn: () => vidaAsk('Termo de adoção: ' + o.nome, 'Você se compromete a alimentar, ' + (o.esp === 'cao' ? 'passear pelo menos a cada 2 dias, ' : '') + 'dar carinho e levar ao veterinário. Se a rotina apertar, dá para contratar ajuda.', [
    {t: 'Assinar e levar ' + o.nome + ' para casa', fn: () => petAdotar(o, 0)},
    {t: 'Assinar e doar R$ 50 para a ONG', fn: () => { if (DI.money < 50) return toast('Sem dinheiro para a doação.'); transact({amountCents: -5000, category: 'outros', source: 'ong', note: 'Doação para a ONG de adoção'}); petAdotar(o, 50) }},
    {t: 'Pensar melhor', fn: () => {}}])}
 }).concat([{t: 'Só conhecer os bichos hoje', fn: () => { VIDA.humor = Math.min(100, VIDA.humor + 4); if (I) CAL.done[I.id] = 1 }}]))
}
function petAdotar(o, doou) {
 let p = {id: 'p' + (++PET.seq), nome: o.nome, esp: o.esp, porte: o.porte, seed: o.seed, cor: PET_COR[o.seed % PET_COR.length], adot: CLK.day, fome: 80, energia: 50, afeto: 60, cuidado: 70, passeio: CLK.day, idade0: o.idade}
 PET.list.push(p); PET.racao += 10
 try { let I = calDay(CLK.day).find(q => q.def === 'adocao'); if (I) CAL.done[I.id] = 1 } catch (e) {}
 VIDA.humor = Math.min(100, VIDA.humor + 12); if (temFamilia()) vidaFam(8)
 vidaNote((o.esp === 'cao' ? '🐕' : '🐈') + ' Adotou ' + o.nome + '! A ONG deu uma coleira e 10 porções de ração.' + (doou ? ' Você doou ' + money(doou) + '.' : ''))
 toast('🐾 ' + o.nome + ' agora é da família')
 try { POP.news = [{day: CLK.day, txt: '🐾 Feira de adoção: ' + o.nome + ' ganhou um lar.', b: 'Cocotá'}].concat(POP.news || []).slice(0, 60) } catch (e) {}
 emit('PET_ADOPTED', {nome: o.nome, esp: o.esp})
}
// ---------- rotina diária ----------
function petDia() {
 if (!PET.list.length) return
 let ajuda = PET.ajuda >= CLK.day
 for (let p of PET.list) {
  if (PET.racao > 0) { PET.racao--; p.fome = 100 } else p.fome = Math.max(0, p.fome - 40)
  p.afeto = Math.max(0, p.afeto - 6); p.cuidado = Math.max(0, p.cuidado - 3)
  if (p.esp === 'cao') {
   if (ajuda) { p.energia = Math.max(10, p.energia - 30); p.passeio = CLK.day - 1 }
   else if (CLK.day - p.passeio >= 2) p.energia = Math.min(100, p.energia + 25)
  } else p.energia = Math.min(100, Math.max(20, p.energia + (srand('petG', CLK.day, p.seed) - .5) * 20))
  if (!PET.racao && p.fome < 30) vidaNote('🥣 A ração acabou: ' + p.nome + ' está com fome. Compre ração (Família → Animais).')
  if (p.esp === 'cao' && p.energia >= 90) { vidaNote('🐕 ' + p.nome + ' está agitado de tanta energia (roeu um chinelo). Um passeio resolve.'); VIDA.humor = Math.max(0, VIDA.humor - 3) }
  if (p.afeto < 25 && !ajuda) vidaNote('💛 ' + p.nome + ' anda carente. Brincar um pouco ou contratar ajuda faz diferença.')
 }
}
subscribe('DAY_STARTED', () => { try { petDia() } catch (e) { console.error(e) } })
function petAcao(p, k) {
 let V = VIDA
 if (k === 'comer') { if (!PET.racao) return toast('Sem ração. Compre primeiro.'); PET.racao--; p.fome = 100; toast('🥣 ' + p.nome + ' comeu.') }
 if (k === 'brincar') vidaSkip(20, 'Brincando com ' + p.nome + '…', () => { p.afeto = Math.min(100, p.afeto + 12); p.energia = Math.max(0, p.energia - 12); V.humor = Math.min(100, V.humor + 5); vidaRelax(5, p.nome) })
 if (k === 'vet') { if (DI.money < 90) return toast('Sem dinheiro (R$ 90).'); transact({amountCents: -9000, category: 'saude', source: 'veterinario', note: 'Veterinário e banho: ' + p.nome}); vidaSkip(60, 'No veterinário com ' + p.nome + '…', () => { p.cuidado = 100; toast('✓ Vacinas em dia, banho tomado') }) }
 if (k === 'passear') petPasseioIniciar(p)
}
function petRacao() { if (DI.money < 65) return toast('Sem dinheiro (R$ 65).'); transact({amountCents: -6500, category: 'alimentacao', source: 'petshop', note: 'Ração (30 porções)'}); PET.racao += 30; toast('🥣 +30 porções de ração (entrega em casa)') }
function petAjuda() { if (DI.money < 120) return toast('Sem dinheiro (R$ 120).'); transact({amountCents: -12000, category: 'outros', source: 'passeador', note: 'Passeador e cuidador (7 dias)'}); PET.ajuda = CLK.day + 7; toast('🤝 Ajuda contratada por 7 dias: passeios e comida em dia (se tiver ração).') }

// ---------- passeio de verdade ----------
let petMeshW = null
function petMesh(p) {
 let g = new T.Group(), c = p.cor, dog = p.esp === 'cao', s = dog ? (p.porte === 'grande' ? 1.25 : p.porte === 'médio' ? 1 : .8) : .7
 let mat = new T.MeshLambertMaterial({color: c}), dark = new T.MeshLambertMaterial({color: 0x1d1510})
 const box = (w, h, d, x, y, z, m) => { let b = new T.Mesh(new T.BoxGeometry(w, h, d), m || mat); b.position.set(x, y, z); g.add(b); return b }
 box(.26 * s, .22 * s, .58 * s, 0, .36 * s, 0)
 let head = box(.22 * s, .2 * s, .22 * s, 0, .52 * s, .36 * s)
 box(.1 * s, .08 * s, .1 * s, 0, .48 * s, .5 * s, dark)
 box(.06 * s, (dog ? .1 : .09) * s, .04 * s, -.07 * s, .66 * s, .34 * s); box(.06 * s, (dog ? .1 : .09) * s, .04 * s, .07 * s, .66 * s, .34 * s)
 let legs = []; for (let [lx, lz] of [[-.09, .2], [.09, .2], [-.09, -.2], [.09, -.2]]) legs.push(box(.07 * s, .26 * s, .07 * s, lx * s, .13 * s, lz * s))
 let tail = box(.05 * s, .05 * s, (dog ? .22 : .3) * s, 0, .48 * s, -.38 * s); tail.rotation.x = dog ? -.6 : -1
 g.userData = {legs, tail, head}
 return g
}
function petPasseioIniciar(p) {
 if (p.esp !== 'cao') return toast('Gato não precisa de passeio: prefere brincar em casa.')
 if (!onFoot || (typeof RIDE !== 'undefined' && RIDE)) return toast('Saia do carro para passear com ' + p.nome + '.')
 if (PET.walk) return toast('Você já está passeando.')
 let [hx, hz] = homeDoor(); if (Math.hypot(hx - x, hz - t) > 80 && !VIDA.inOwn) return toast('Busque ' + p.nome + ' em casa para passear.')
 PET.walk = {id: p.id, d: 0, lx: x, lz: t, px: x, pz: t, t0: absNow()}
 if (petMeshW) scene.remove(petMeshW)
 petMeshW = petMesh(p); scene.add(petMeshW)
 vidaPhone(false); toast('🐕 Passeio com ' + p.nome + ': ande uns 400 m pela rua (a pé ou de bike).')
}
function petPasseioFim(ok) {
 let W = PET.walk; if (!W) return
 let p = PET.list.find(q => q.id === W.id); PET.walk = null
 if (petMeshW) { scene.remove(petMeshW); petMeshW = null }
 if (!p) return
 let k = Math.min(1, W.d / 400)
 p.energia = Math.max(0, p.energia - Math.round(45 * k)); p.afeto = Math.min(100, p.afeto + Math.round(14 * k)); if (k >= .5) p.passeio = CLK.day
 VIDA.humor = Math.min(100, VIDA.humor + Math.round(7 * k)); vidaRelax(Math.round(9 * k), 'passeio'); if (k > .3) vidaBurn(Math.round(250 * k))
 vidaNote('🐕 Passeio com ' + p.nome + ': ' + Math.round(W.d) + ' m.' + (k >= 1 ? ' Voltou cansado e feliz.' : ''))
 emit('PET_WALK', {nome: p.nome, m: Math.round(W.d)})
}
function petFrame(dt) {
 let W = PET.walk; if (!W || !petMeshW) return
 if (!onFoot || VIDA.inOwn) { if (VIDA.inOwn) petPasseioFim(true); else { petMeshW.visible = false } return }
 petMeshW.visible = true
 let step = Math.hypot(x - W.lx, t - W.lz); if (step < 30) W.d += step; W.lx = x; W.lz = t
 // segue atrás de você, com um pouco de atraso
 let tx = x - Math.sin(yaw) * 1.3 + Math.cos(yaw) * .6, tz = t - Math.cos(yaw) * 1.3 - Math.sin(yaw) * .6
 let k = 1 - Math.exp(-dt * 4); W.px += (tx - W.px) * k; W.pz += (tz - W.pz) * k
 let sp = Math.hypot(tx - W.px, tz - W.pz)
 petMeshW.position.set(W.px, H(W.px, W.pz), -W.pz)
 petMeshW.rotation.y = Math.atan2(tx - W.px, -(tz - W.pz)) || petMeshW.rotation.y
 let u = petMeshW.userData, ph = elapsed * (6 + sp * 4)
 u.legs.forEach((l, i) => l.rotation.x = Math.sin(ph + (i % 2 ? Math.PI : 0)) * Math.min(.7, sp * .6))
 u.tail.rotation.y = Math.sin(elapsed * 9) * .5
 if (W.d >= 400 && !W.avisou) { W.avisou = 1; toast('🐕 Passeio completo! Volte para casa quando quiser.') }
}
let v6Draw23 = v6Draw
v6Draw = function (dt) { let r = v6Draw23.apply(this, arguments); try { petFrame(dt) } catch (e) { console.error(e) } return r }
// em casa: os bichos andam pela sala junto com a família
if (typeof casaBuild === 'function') {
 let cb = casaBuild
 casaBuild = function () {
  let r = cb.apply(this, arguments)
  try { if (CASA.scene && CASA.fam && CASA.R) for (let p of PET.list) { let m = petMesh(p); m.scale.setScalar(1); m.position.set((hh(p.seed, 5) - .5) * CASA.R.W * .5, 0, (hh(p.seed, 6) - .5) * CASA.R.D * .5); CASA.scene.add(m); CASA.fam.push({m, tx: m.position.x, tz: m.position.z, t: 0}) } } catch (e) { console.error(e) }
  return r
 }
}
// ---------- celular: Família → Animais ----------
PH_EXT.push((tab, h, {btn, acts, row}) => {
 if (tab !== 'familia' || !VIDA.on) return h
 h += '<h4>Animais</h4>'
 if (!PET.list.length) {
  let prox = null; try { prox = calRange(CLK.day, CLK.day + 14).find(I => I.def === 'adocao') } catch (e) {}
  h += '<p>Nenhum bicho ainda. Adoção responsável na Feira de adoção' + (prox ? ': ' + calQuando(prox) + ', ' + placeName(prox.p) + '.' : '.') + '</p>'
  if (prox) { h += btn('petG', '🧭 GPS da feira de adoção'); acts.petG = () => { gpsSet(prox.X, prox.Z, prox.n); vidaPhone(false) } }
  return h
 }
 h += '<p><small>' + (typeof sprImg === 'function' ? sprImg('pet_leash', 36, 'ic') + ' ' : '') + 'Ração: ' + PET.racao + ' porções · ' + (PET.ajuda >= CLK.day ? 'ajuda contratada até o dia ' + (PET.ajuda + 1) : 'sem ajuda contratada') + '</small></p>'
 const bar = v => '<b style="color:' + (v < 30 ? '#ff8b8b' : v < 60 ? '#ffc457' : '#8ff0a4') + '">' + Math.round(v) + '</b>'
 PET.list.forEach((p, j) => {
  h += '<div class=card><b>' + (p.esp === 'cao' ? '🐕 ' : '🐈 ') + p.nome + '</b> · ' + (p.esp === 'cao' ? 'cachorro ' + p.porte : 'gato') + '<br><small>Comida ' + bar(p.fome) + ' · Carinho ' + bar(p.afeto) + ' · Cuidado ' + bar(p.cuidado) + ' · Energia ' + Math.round(p.energia) +
   (p.esp === 'cao' ? ' · último passeio: ' + (CLK.day - p.passeio <= 0 ? 'hoje' : 'há ' + (CLK.day - p.passeio) + ' dia(s)') : '') + '</small><br>' +
   btn('pC' + j, '🥣 Dar ração') + btn('pB' + j, '🧶 Brincar') + (p.esp === 'cao' ? btn('pP' + j, PET.walk ? '🏠 Encerrar passeio' : '🦮 Passear') : '') + btn('pV' + j, '🩺 Veterinário e banho (R$ 90)') + '</div>'
  acts['pC' + j] = () => { petAcao(p, 'comer'); vidaTabs() }
  acts['pB' + j] = () => { vidaPhone(false); petAcao(p, 'brincar') }
  acts['pP' + j] = () => { if (PET.walk) { petPasseioFim(true); vidaTabs() } else petAcao(p, 'passear') }
  acts['pV' + j] = () => { vidaPhone(false); petAcao(p, 'vet') }
 })
 h += btn('petR', '🛒 Comprar ração (30 porções · R$ 65)') + btn('petA', '🤝 Contratar passeador/cuidador (7 dias · R$ 120)')
 acts.petR = () => { petRacao(); vidaTabs() }; acts.petA = () => { petAjuda(); vidaTabs() }
 return h
})
