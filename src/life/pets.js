// ===================== P3 · animais de estimação =====================
// Adoção responsável na Feira de adoção (calendário): cão ou gato com nome, energia, alimentação,
// afeto e cuidado; também coelho, calopsita e tartaruga. Passear com o cachorro é de verdade: ele
// aparece ao seu lado na rua (modelo procedural leve, por raça) e o passeio conta pela distância.
// Em casa, os bichos andam pela sala (a calopsita fica na gaiola).
// Sem sofrimento explícito: se faltar cuidado, o bicho fica carente e o jogo sugere ajuda
// (passeador ou vizinho) ou reorganizar a rotina.
if (typeof TX_CAT !== 'undefined' && !TX_CAT.saude) TX_CAT.saude = 'Saúde e animais'
var PET = {list: [], racao: 0, ajuda: -1, seq: 0, walk: null}
savePart('pets', () => Object.assign({}, PET, {walk: null}), d => { PET = Object.assign({list: [], racao: 0, ajuda: -1, seq: 0, walk: null}, d || {}); PET.walk = null }, () => { PET = {list: [], racao: 0, ajuda: -1, seq: 0, walk: null} })
const PET_NOMES = {cao: ['Pipoca', 'Thor', 'Mel', 'Bolinha', 'Paçoca', 'Fred', 'Luna', 'Caramelo'], gato: ['Mingau', 'Frajola', 'Nina', 'Tom', 'Amora', 'Salem', 'Jujuba'],
 coelho: ['Floquinho', 'Pompom', 'Algodão', 'Biscoito', 'Neve'], calopsita: ['Piu', 'Kiwi', 'Sol', 'Penacho', 'Chico'], tartaruga: ['Lentinha', 'Tico', 'Dona Ana', 'Casco', 'Manuelita']}
// espécies: ícone, nome, o que é "brincar", espaço mínimo da casa (m²) e o que a ONG entrega junto
const PET_ESP = {
 cao: {ic: '🐕', n: 'cachorro', brincar: '🧶 Brincar', area: 0, kit: 'coleira'},
 gato: {ic: '🐈', n: 'gato', brincar: '🧶 Brincar', area: 0, kit: 'caixa de areia'},
 coelho: {ic: '🐇', n: 'coelho', brincar: '🥕 Soltar no cercadinho', area: 20, kit: 'cercadinho e feno'},
 calopsita: {ic: '🐦', n: 'calopsita', brincar: '🎵 Assobiar com ela', area: 0, kit: 'gaiola grande'},
 tartaruga: {ic: '🐢', n: 'tartaruga', brincar: '☀️ Banho de sol', area: 0, kit: 'terrário'}
}
function petIc(p) { return (PET_ESP[p.esp] || PET_ESP.cao).ic }
function petNome(p) { return p.esp === 'cao' ? 'cachorro ' + p.porte + (p.raca ? ' (' + p.raca + ')' : '') : (PET_ESP[p.esp] || PET_ESP.gato).n }
const PET_RACAS = ['vira-lata caramelo', 'vira-lata', 'pastor', 'poodle', 'salsicha', 'labrador']
const PET_COR = [0xc8914f, 0x3b2d24, 0xe9dcc6, 0x8a6a4a, 0x2a2a2a, 0xd9a35f, 0x9b9b9b]
function petOpcoes(day) {
 let out = []
 for (let i = 0; i < 3; i++) {
  let e = srand('petE', day, i), esp = e < .46 ? 'cao' : e < .74 ? 'gato' : e < .84 ? 'coelho' : e < .94 ? 'calopsita' : 'tartaruga', l = PET_NOMES[esp], nome = l[Math.floor(srand('petN', day, i) * l.length)]
  let porte = esp === 'cao' ? (srand('petP', day, i) < .4 ? 'grande' : srand('petP', day, i) < .75 ? 'médio' : 'pequeno') : 'pequeno'
  let raca = esp === 'cao' ? (porte === 'pequeno' ? ['vira-lata', 'poodle', 'salsicha'] : porte === 'médio' ? ['vira-lata caramelo', 'vira-lata'] : ['pastor', 'labrador', 'vira-lata caramelo'])[Math.floor(srand('petR', day, i) * 3)] : null
  out.push({esp, nome, raca, seed: Math.floor(srand('petS', day, i) * 1e6), porte,
   jeito: ['brincalhão', 'calmo', 'curioso', 'carinhoso', 'agitado'][Math.floor(srand('petJ', day, i) * 5)], idade: 1 + Math.floor(srand('petI', day, i) * 6)})
 }
 return out
}
function petAdocaoUI(I) {
 if (PET.list.length >= 2) return toast('Dois bichos já é bastante para cuidar bem.')
 let area = VIDA.home ? VIDA.home.area : 15
 let ops = petOpcoes(I ? I.day : CLK.day)
 vidaAsk('🐾 Feira de adoção', 'Os voluntários contam a história de cada um. Adoção responsável: comida, passeio (cães), carinho e veterinário. Não tem taxa; a ONG aceita doação.', ops.map(o => {
  let E = PET_ESP[o.esp], grande = (o.esp === 'cao' && o.porte !== 'pequeno' && area < 25) || (E.area && area < E.area)
  return {t: E.ic + ' ' + o.nome + ' · ' + petNome(o) + ', ' + o.idade + ' ano' + (o.idade > 1 ? 's' : '') + ', ' + o.jeito + (grande ? ' (sua casa é pequena para ' + (o.esp === 'coelho' ? 'o cercadinho' : 'ele') + ')' : ''), dis: grande,
   fn: () => vidaAsk('Termo de adoção: ' + o.nome, 'Você se compromete a alimentar, ' + (o.esp === 'cao' ? 'passear pelo menos a cada 2 dias, ' : o.esp === 'calopsita' ? 'soltar da gaiola e conversar todo dia, ' : o.esp === 'tartaruga' ? 'dar banho de sol e trocar a água do terrário, ' : '') + 'dar carinho e levar ao veterinário. A ONG entrega junto: ' + E.kit + '. Se a rotina apertar, dá para contratar ajuda.', [
    {t: 'Assinar e levar ' + o.nome + ' para casa', fn: () => petAdotar(o, 0)},
    {t: 'Assinar e doar R$ 50 para a ONG', fn: () => { if (DI.money < 50) return toast('Sem dinheiro para a doação.'); transact({amountCents: -5000, category: 'outros', source: 'ong', note: 'Doação para a ONG de adoção'}); petAdotar(o, 50) }},
    {t: 'Pensar melhor', fn: () => {}}])}
 }).concat([{t: 'Só conhecer os bichos hoje', fn: () => { VIDA.humor = Math.min(100, VIDA.humor + 4); if (I) CAL.done[I.id] = 1 }}]))
}
function petAdotar(o, doou) {
 let p = {id: 'p' + (++PET.seq), nome: o.nome, esp: o.esp, porte: o.porte, raca: o.raca || null, seed: o.seed, cor: PET_COR[o.seed % PET_COR.length], adot: CLK.day, fome: 80, energia: 50, afeto: 60, cuidado: 70, passeio: CLK.day, idade0: o.idade}
 PET.list.push(p); PET.racao += 10
 try { let I = calDay(CLK.day).find(q => q.def === 'adocao'); if (I) CAL.done[I.id] = 1 } catch (e) {}
 VIDA.humor = Math.min(100, VIDA.humor + 12); if (temFamilia()) vidaFam(8)
 vidaNote(PET_ESP[o.esp].ic + ' Adotou ' + o.nome + '! A ONG deu ' + PET_ESP[o.esp].kit + ' e 10 porções de comida.' + (doou ? ' Você doou ' + money(doou) + '.' : ''))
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
 if (k === 'brincar') vidaSkip(20, ((PET_ESP[p.esp] || PET_ESP.cao).brincar.replace(/^\S+ /, '')) + ': ' + p.nome + '…', () => { p.afeto = Math.min(100, p.afeto + 12); p.energia = Math.max(0, p.energia - 12); V.humor = Math.min(100, V.humor + 5); vidaRelax(5, p.nome) })
 if (k === 'vet') { if (DI.money < 90) return toast('Sem dinheiro (R$ 90).'); transact({amountCents: -9000, category: 'saude', source: 'veterinario', note: 'Veterinário e banho: ' + p.nome}); vidaSkip(60, 'No veterinário com ' + p.nome + '…', () => { p.cuidado = 100; toast('✓ Vacinas em dia, banho tomado') }) }
 if (k === 'passear') petPasseioIniciar(p)
}
function petRacao() { if (DI.money < 65) return toast('Sem dinheiro (R$ 65).'); transact({amountCents: -6500, category: 'alimentacao', source: 'petshop', note: 'Ração (30 porções)'}); PET.racao += 30; toast('🥣 +30 porções de ração (entrega em casa)') }
function petAjuda() { if (DI.money < 120) return toast('Sem dinheiro (R$ 120).'); transact({amountCents: -12000, category: 'outros', source: 'passeador', note: 'Passeador e cuidador (7 dias)'}); PET.ajuda = CLK.day + 7; toast('🤝 Ajuda contratada por 7 dias: passeios e comida em dia (se tiver ração).') }

// ---------- passeio de verdade ----------
let petMeshW = null
// modelo procedural leve, arredondado: corpo, cabeça e focinho em elipsoides, orelhas por raça
// (em pé ou caídas), manchas, coleira, rabo reto ou enrolado; coelho, calopsita (com gaiola em
// casa) e tartaruga com casco. Geometrias compartilhadas entre os bichos.
const PET_GEO = {}
function petGeo(k) {
 if (PET_GEO[k]) return PET_GEO[k]
 return PET_GEO[k] = k === 'esf' ? new T.SphereGeometry(.5, 14, 10) : k === 'cap' ? new T.CapsuleGeometry(.5, 1, 4, 10) : k === 'cone' ? new T.ConeGeometry(.5, 1, 10) : k === 'cil' ? new T.CylinderGeometry(.5, .5, 1, 12) : k === 'meia' ? new T.SphereGeometry(.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2) : new T.TorusGeometry(.5, .12, 6, 16)
}
function petMesh(p) {
 let g = new T.Group(), c = p.cor, E = p.esp, rs = (n, i) => srand('petM', p.seed, n, i || 0)
 const M = col => new T.MeshLambertMaterial({color: col})
 let mat = M(c), dark = M(0x1d1510), clara = M(new T.Color(c).lerp(new T.Color(0xfff6e8), .55).getHex())
 const part = (geo, sx, sy, sz, x, y, z, m, par) => { let o = new T.Mesh(petGeo(geo), m || mat); o.scale.set(sx, sy, sz); o.position.set(x, y, z); (par || g).add(o); return o }
 let legs = [], tail = null, head = null
 if (E === 'cao' || E === 'gato') {
  let dog = E === 'cao', s = dog ? (p.porte === 'grande' ? 1.25 : p.porte === 'médio' ? 1 : .78) : .68
  let salsicha = p.raca === 'salsicha', poodle = p.raca === 'poodle', pastor = p.raca === 'pastor'
  let lh = (salsicha ? .12 : .26) * s, bodyL = (salsicha ? .72 : .56) * s
  part('cap', .26 * s, bodyL - .26 * s, .26 * s, 0, lh + .14 * s, 0).rotation.x = Math.PI / 2
  if (poodle) for (let i = 0; i < 3; i++) part('esf', .3 * s, .28 * s, .28 * s, 0, lh + .17 * s, (i - 1) * .18 * s, clara)
  if (pastor) part('esf', .27 * s, .2 * s, .45 * s, 0, lh + .24 * s, -.02 * s, dark)                       // sela escura do pastor
  if (!pastor && rs('mancha') < .55) part('esf', .2 * s, .16 * s, .22 * s, (rs('mx') - .5) * .12 * s, lh + .22 * s, (rs('mz') - .5) * .3 * s, rs('mc') < .5 ? dark : clara)
  head = new T.Group(); head.position.set(0, lh + .34 * s, bodyL * .55); g.add(head)
  part('esf', .26 * s, .24 * s, .26 * s, 0, 0, 0, poodle ? clara : mat, head)
  part('esf', .13 * s, .11 * s, (dog ? .2 : .1) * s, 0, -.04 * s, .13 * s, dog ? clara : mat, head)          // focinho
  part('esf', .05 * s, .04 * s, .04 * s, 0, -.01 * s, (dog ? .23 : .18) * s, dark, head)                     // nariz
  for (let sx of [-1, 1]) {
   part('esf', .035 * s, .04 * s, .02 * s, sx * .065 * s, .05 * s, .11 * s, dark, head)                        // olhos
   let caida = dog && (p.raca === 'labrador' || salsicha || poodle || (p.raca || '').startsWith('vira') && rs('orelha') < .5)
   if (caida) { let o = part('esf', .06 * s, .16 * s, .1 * s, sx * .13 * s, -.02 * s, -.02 * s, poodle ? clara : dark, head); o.rotation.z = sx * .25 }
   else { let o = part('cone', .09 * s, (dog ? .16 : .13) * s, .06 * s, sx * .08 * s, .15 * s, -.01 * s, mat, head); o.rotation.z = -sx * .2 }
  }
  if (dog) { let col = part('tor', .2 * s, .2 * s, .2 * s, 0, lh + .28 * s, bodyL * .42, M([0xc0392b, 0x2a6fdb, 0x27ae60][Math.floor(rs('col') * 3)])); col.rotation.x = Math.PI / 2 }
  for (let [lx, lz] of [[-.1, .2], [.1, .2], [-.1, -.2], [.1, -.2]]) {
   let leg = new T.Group(); leg.position.set(lx * s, lh, lz * s * (bodyL / (.56 * s))); g.add(leg)
   part('cap', .075 * s, Math.max(.02, lh - .08 * s), .075 * s, 0, -lh / 2, 0, poodle ? clara : mat, leg); legs.push(leg)
  }
  tail = new T.Group(); tail.position.set(0, lh + .24 * s, -bodyL * .55); g.add(tail)
  let enrolado = dog && (p.raca === 'vira-lata caramelo' || rs('rabo') < .3)
  if (enrolado) part('tor', .1 * s, .1 * s, .1 * s, 0, .07 * s, -.03 * s, mat, tail)
  else { let tl = part('cap', .05 * s, (dog ? .16 : .3) * s, .05 * s, 0, .06 * s, -.1 * s, mat, tail); tl.rotation.x = dog ? -.9 : -1.2 }
 } else if (E === 'coelho') {
  part('esf', .34, .3, .42, 0, .17, 0)
  head = new T.Group(); head.position.set(0, .3, .2); g.add(head)
  part('esf', .22, .2, .22, 0, 0, 0, mat, head)
  for (let sx of [-1, 1]) { let o = part('cap', .05, .2, .03, sx * .05, .2, -.02, mat, head); o.rotation.z = sx * .12; part('esf', .03, .03, .02, sx * .07, .03, .09, dark, head) }
  part('esf', .03, .025, .02, 0, -.01, .11, M(0xe48a9a), head)
  tail = part('esf', .1, .1, .1, 0, .2, -.22, clara)
  for (let [lx, lz] of [[-.09, .12], [.09, .12], [-.1, -.1], [.1, -.1]]) legs.push(part('esf', .08, .07, .14, lx, .04, lz))
 } else if (E === 'calopsita') {
  let corpo = M(0xb8b8b8), am = M(0xf4d03f)
  part('esf', .13, .2, .13, 0, .32, 0, corpo).rotation.x = .3
  head = new T.Group(); head.position.set(0, .48, .04); g.add(head)
  part('esf', .1, .1, .1, 0, 0, 0, am, head)
  for (let sx of [-1, 1]) { part('esf', .03, .03, .015, sx * .045, -.01, .04, M(0xe67e22), head); part('esf', .015, .015, .01, sx * .03, .02, .045, dark, head) }
  part('cone', .03, .05, .03, 0, -.02, .06, M(0x8a7d6b), head).rotation.x = Math.PI / 2
  for (let i = 0; i < 3; i++) { let cr = part('cone', .02, .1, .02, 0, .07 + i * .01, -.02 - i * .01, am, head); cr.rotation.x = -.4 - i * .15 }
  tail = part('cap', .04, .18, .02, 0, .2, -.12, corpo); tail.rotation.x = -.7
  for (let sx of [-1, 1]) legs.push(part('cil', .012, .06, .012, sx * .035, .2, .01, M(0x8a7d6b)))
 } else {   // tartaruga
  let casco = part('meia', .46, .3, .56, 0, .06, 0, M(0x6b5b2e)); casco.userData.casco = 1
  part('meia', .34, .2, .42, 0, .12, 0, M(0x8a7a3e))
  head = new T.Group(); head.position.set(0, .1, .3); g.add(head)
  part('esf', .1, .09, .13, 0, 0, 0, M(0x7f8f4a), head)
  for (let sx of [-1, 1]) part('esf', .02, .02, .015, sx * .04, .02, .05, dark, head)
  for (let [lx, lz] of [[-.16, .16], [.16, .16], [-.16, -.16], [.16, -.16]]) legs.push(part('esf', .09, .06, .09, lx, .04, lz, M(0x7f8f4a)))
  tail = part('cone', .04, .08, .04, 0, .06, -.3, M(0x7f8f4a)); tail.rotation.x = -Math.PI / 2
 }
 g.userData = {legs, tail, head, esp: E}
 return g
}
// gaiola da calopsita (dentro de casa)
function petGaiola(m) {
 let g = new T.Group(), wire = new T.MeshLambertMaterial({color: 0xd8d8d8})
 for (let i = 0; i < 12; i++) { let a = i / 12 * Math.PI * 2, b = new T.Mesh(petGeo('cil'), wire); b.scale.set(.012, .7, .012); b.position.set(Math.cos(a) * .3, .55, Math.sin(a) * .3); g.add(b) }
 let base = new T.Mesh(petGeo('cil'), new T.MeshLambertMaterial({color: 0x7a5a3a})); base.scale.set(.66, .06, .66); base.position.y = .2; g.add(base)
 let pe = new T.Mesh(petGeo('cil'), wire); pe.scale.set(.03, .2, .03); pe.position.y = .1; g.add(pe)
 let topo = new T.Mesh(petGeo('meia'), wire); topo.scale.set(.62, .25, .62); topo.position.y = .9; topo.material = wire; g.add(topo)
 m.position.set(0, .03, 0); g.add(m)
 g.userData = m.userData
 return g
}
function petPasseioIniciar(p) {
 if (p.esp !== 'cao') return toast(p.nome + ' (' + (PET_ESP[p.esp] || PET_ESP.gato).n + ') não sai para passear: prefere brincar em casa.')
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
 if (u.tail) u.tail.rotation.y = Math.sin(elapsed * 9) * .5
 if (W.d >= 400 && !W.avisou) { W.avisou = 1; toast('🐕 Passeio completo! Volte para casa quando quiser.') }
}
let v6Draw23 = v6Draw
v6Draw = function (dt) { let r = v6Draw23.apply(this, arguments); try { petFrame(dt) } catch (e) { console.error(e) } return r }
// em casa: os bichos andam pela sala junto com a família
if (typeof casaBuild === 'function') {
 let cb = casaBuild
 casaBuild = function () {
  let r = cb.apply(this, arguments)
  try { if (CASA.scene && CASA.fam && CASA.R) for (let p of PET.list) { let m = petMesh(p), fixo = p.esp === 'calopsita'; if (fixo) m = petGaiola(m); m.position.set((hh(p.seed, 5) - .5) * CASA.R.W * (fixo ? .8 : .5), 0, (fixo ? -.42 : (hh(p.seed, 6) - .5)) * CASA.R.D * (fixo ? 1 : .5)); CASA.scene.add(m); CASA.fam.push({m, tx: m.position.x, tz: m.position.z, t: fixo ? 1e12 : 0}) } } catch (e) { console.error(e) }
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
  h += '<div class=card><b>' + petIc(p) + ' ' + p.nome + '</b> · ' + petNome(p) + '<br><small>Comida ' + bar(p.fome) + ' · Carinho ' + bar(p.afeto) + ' · Cuidado ' + bar(p.cuidado) + ' · Energia ' + Math.round(p.energia) +
   (p.esp === 'cao' ? ' · último passeio: ' + (CLK.day - p.passeio <= 0 ? 'hoje' : 'há ' + (CLK.day - p.passeio) + ' dia(s)') : '') + '</small><br>' +
   btn('pC' + j, '🥣 Dar comida') + btn('pB' + j, (PET_ESP[p.esp] || PET_ESP.cao).brincar) + (p.esp === 'cao' ? btn('pP' + j, PET.walk ? '🏠 Encerrar passeio' : '🦮 Passear') : '') + btn('pV' + j, '🩺 Veterinário e banho (R$ 90)') + '</div>'
  acts['pC' + j] = () => { petAcao(p, 'comer'); vidaTabs() }
  acts['pB' + j] = () => { vidaPhone(false); petAcao(p, 'brincar') }
  acts['pP' + j] = () => { if (PET.walk) { petPasseioFim(true); vidaTabs() } else petAcao(p, 'passear') }
  acts['pV' + j] = () => { vidaPhone(false); petAcao(p, 'vet') }
 })
 h += btn('petR', '🛒 Comprar comida dos bichos: ração, feno ou sementes (30 porções · R$ 65)') + btn('petA', '🤝 Contratar passeador/cuidador (7 dias · R$ 120)')
 acts.petR = () => { petRacao(); vidaTabs() }; acts.petA = () => { petAjuda(); vidaTabs() }
 return h
})
