// ===================== P3+ · filhos pela cidade e visitas dentro de casa =====================
// Filhos crianças e adolescentes têm um plano de dia de verdade: vão a pé para a escola pública do
// bairro (municipal até 14 anos, estadual depois), voltam às 12h30, o adolescente às vezes encontra
// os amigos numa praça e a criança brinca na calçada no fim de semana. O caminho segue as ruas
// (rota a pé da base) e a figura só existe perto do jogador (até 260 m), com o nome em cima.
// Visitas marcadas acontecem ao vivo: o convidado aparece dentro da casa em 3D, anda pela sala, e
// tocar nele abre conversa, servir comida ou ver TV juntos; vai embora no fim do horário.

// ---------- caminhos a pé pelas ruas ----------
const FC_ROTAS = new Map()
function fcRota(A, B) {
 let k = Math.round(A[0]) + ',' + Math.round(A[1]) + '>' + Math.round(B[0]) + ',' + Math.round(B[1])
 if (FC_ROTAS.has(k)) return FC_ROTAS.get(k)
 let pts = null
 try {
  let rt = walkRoute(A, B)
  if (rt && rt.roads && rt.roads.length) {
   pts = [A.slice()]
   const P = (r, u) => { let L = (r.w || 3) + 1.1; return [r.x + r.sin * u + r.cos * L, r.z + r.cos * u - r.sin * L] }
   let u = rt.ua
   for (let i = 0; i < rt.roads.length; i++) {
    let r = rt.roads[i], nx = rt.roads[i + 1]
    pts.push(P(r, u))
    let uEnd = nx ? ((r.na === nx.na || r.na === nx.nb) ? 0 : r.len) : rt.ub
    pts.push(P(r, uEnd))
    if (nx) u = (nx.na === r.na || nx.na === r.nb) ? 0 : nx.len
   }
   pts.push(B.slice())
  }
 } catch (e) {}
 if (!pts) pts = [A.slice(), B.slice()]
 let len = 0, acc = [0]
 for (let i = 1; i < pts.length; i++) { len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); acc.push(len) }
 let R = {pts, acc, len}
 FC_ROTAS.set(k, R); if (FC_ROTAS.size > 60) FC_ROTAS.delete(FC_ROTAS.keys().next().value)
 return R
}
function fcPonto(R, f) {
 let s = Math.max(0, Math.min(1, f)) * R.len, i = 1
 while (i < R.acc.length - 1 && R.acc[i] < s) i++
 let a = R.pts[i - 1], b = R.pts[i], seg = (R.acc[i] - R.acc[i - 1]) || 1, k = (s - R.acc[i - 1]) / seg
 return {X: a[0] + (b[0] - a[0]) * k, Z: a[1] + (b[1] - a[1]) * k, dx: b[0] - a[0], dz: b[1] - a[1]}
}
// ---------- plano do dia de cada filho ----------
function fcEscola(M) {
 let [hx, hz] = homeDoor(), P = POP, ty = M.idade <= 14 ? 0 : 1, best = null, bd = 1e9
 for (let s of P.schools || []) { if (s.ty !== ty && s.ty !== 2) continue; let d = Math.hypot(P.PX[s.p] - hx, P.PZ[s.p] - hz); if (d < bd) { bd = d; best = s.p } }
 if (best == null) return null
 let i = P.PH[best]
 return {p: best, n: placeName(best), at: i >= 0 ? doorOf(i) : [P.PX[best], P.PZ[best]]}
}
function fcPraca() {
 let [hx, hz] = homeDoor()
 try { let l = POP.nearPlaces(hx, hz, [8], 1600, 1); if (l.length) return {p: l[0], n: placeName(l[0]), at: [POP.PX[l[0]], POP.PZ[l[0]]]} } catch (e) {}
 return null
}
const FC_PLANO = new Map()
function fcPlano(M, day) {
 if (M.r >= 0 || (M.fase !== 'criança' && M.fase !== 'adolescente')) return []
 let ck = M.n + ':' + M.k.born + ':' + day + ':' + M.fase + ':' + (VIDA.home ? VIDA.home.i : -1)
 if (FC_PLANO.has(ck)) return FC_PLANO.get(ck)
 let r = fcPlano0(M, day); FC_PLANO.set(ck, r); if (FC_PLANO.size > 40) FC_PLANO.delete(FC_PLANO.keys().next().value)
 return r
}
function fcPlano0(M, day) {
 let casa = homeDoor(), wd = day % 7 < 5, out = []
 const vai = (a, para, ate, txtIda, txtLa, txtVolta) => {
  let R = fcRota(casa, para.at), d = Math.max(6, Math.min(40, Math.round(durOf(1, R.len / 1.3))))   // caminho de verdade; no máximo 40 min (passo apressado)
  let sai = Math.round(hh(M.seed, day, 8) * 8)          // cada filho sai num minuto um pouco diferente
  out.push({a: a - d - sai, b: a - sai, tipo: 'ida', R, txt: txtIda})
  out.push({a: a - sai, b: ate, tipo: 'la', at: para.at, txt: txtLa, dentro: !!para.dentro})
  out.push({a: ate, b: ate + d, tipo: 'volta', R, txt: txtVolta})
 }
 if (wd) {
  let E = fcEscola(M)
  if (E) vai(7 * 60, Object.assign({dentro: true}, E), 12 * 60 + 30, 'a caminho da escola', 'na escola até 12h30 (' + E.n + ')', 'voltando da escola')
 }
 if (M.fase === 'adolescente' && hh(M.seed, day, 1203) < .5) {
  let Pq = fcPraca()
  if (Pq) vai(16 * 60, Pq, 18 * 60, 'indo encontrar os amigos', 'com os amigos em ' + Pq.n, 'voltando da praça')
 }
 if (M.fase === 'criança' && !wd) {
  let [X, Z] = casa
  out.push({a: 16 * 60, b: 17 * 60 + 30, tipo: 'la', at: [X + 3 + hh(M.seed, 3) * 4, Z + 2], txt: 'brincando na calçada de casa', brinca: true})
 }
 return out
}
function fcAgora(M, min) {
 let m = min ?? CLK.min
 for (let s of fcPlano(M, CLK.day)) if (m >= s.a && m < s.b) {
  if (s.tipo === 'la') return {txt: s.txt, X: s.at[0], Z: s.at[1], dentro: s.dentro, brinca: s.brinca, dx: 0, dz: 1}
  let f = (m - s.a) / (s.b - s.a), q = fcPonto(s.R, s.tipo === 'ida' ? f : 1 - f)
  // irmãos no mesmo caminho: cada um um pouco para o lado
  let ql = Math.hypot(q.dx, q.dz) || 1, lat = (hh(M.seed, 9) - .5) * 1.6
  q.X += q.dz / ql * lat; q.Z -= q.dx / ql * lat
  return {txt: s.txt, X: q.X, Z: q.Z, dx: s.tipo === 'ida' ? q.dx : -q.dx, dz: s.tipo === 'ida' ? q.dz : -q.dz, anda: true}
 }
 return null
}
// a aba Família diz onde está de verdade (inclusive no caminho)
let famOnde25 = famOnde
famOnde = function (m) { try { let a = m && m.r < 0 && VIDA.on ? fcAgora(m) : null; if (a) return a.txt } catch (e) {} return famOnde25.apply(this, arguments) }

// ---------- figuras na cidade ----------
const FC_FIG = new Map()
function fcEtiqueta(txt) {
 let c = document.createElement('canvas'); c.width = 256; c.height = 64
 let g = c.getContext('2d'); g.font = 'bold 34px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
 g.fillStyle = 'rgba(23,59,69,.82)'; let w = Math.min(250, g.measureText(txt).width + 30); g.beginPath(); g.roundRect ? g.roundRect(128 - w / 2, 8, w, 48, 22) : g.rect(128 - w / 2, 8, w, 48); g.fill()
 g.fillStyle = '#F5EAD6'; g.fillText(txt, 128, 33)
 let s = new T.Sprite(new T.SpriteMaterial({map: new T.CanvasTexture(c), depthWrite: false, transparent: true}))
 s.scale.set(1.6, .4, 1); return s
}
function fcFigura(M) {
 let k = M.n + ':' + M.k.born, F = FC_FIG.get(k)
 if (F && F.idade === M.idade) return F
 if (F) { scene.remove(F.m) }
 let size = Math.min(1, .45 + M.idade * .05), m = personMesh(M.seed, size, !!M.k.fem), lb = fcEtiqueta((M.k.fem ? '👧 ' : '👦 ') + M.n)
 lb.position.y = 1.75 * size + .35; m.add(lb); m.visible = false; scene.add(m)
 F = {m, idade: M.idade, ph: 0, oi: ''}; FC_FIG.set(k, F)
 return F
}
function fcFrame(dt) {
 if (!VIDA.on || typeof famMembros !== 'function') return
 let vivos = new Set()
 for (let M of famMembros()) {
  if (M.r >= 0 || (M.fase !== 'criança' && M.fase !== 'adolescente')) continue
  let a = fcAgora(M), k = M.n + ':' + M.k.born
  if (!a || a.dentro && !a.anda || Math.hypot(a.X - x, a.Z - t) > 260 || (typeof CASA !== 'undefined' && CASA.open)) { let F = FC_FIG.get(k); if (F) F.m.visible = false; continue }
  let F = fcFigura(M); vivos.add(k)
  F.ph += dt * (a.anda ? 7 : a.brinca ? 4 : 0)
  let X = a.X, Z = a.Z
  if (a.brinca) { X += Math.sin(F.ph * .35) * 1.6; Z += Math.cos(F.ph * .22) * 1.1 }
  F.m.visible = true
  F.m.position.set(X, H(X, Z) + (a.anda || a.brinca ? Math.abs(Math.sin(F.ph)) * .05 : 0), -Z)
  let dx = a.brinca ? Math.cos(F.ph * .35) : a.dx, dz = a.brinca ? -Math.sin(F.ph * .22) : a.dz
  if (dx || dz) F.m.rotation.y = Math.atan2(dx, -dz)
  // encontrou o filho na rua
  if (onFoot && Math.hypot(X - x, Z - t) < 3) {
   let id = CLK.day + ':' + a.txt
   if (F.oi !== id) {
    F.oi = id
    let fala = a.txt.startsWith('a caminho') ? 'Tô indo pra escola! Bença!' : a.txt.startsWith('voltando da escola') ? 'Hoje teve prova, acho que fui bem.' : a.txt.startsWith('indo encontrar') ? 'Vou ali com a galera, volto antes de escurecer.' : a.txt.startsWith('brincando') ? 'Olha, eu consigo pular corda sem parar!' : 'Oi! Tá fazendo o quê por aqui?'
    toast('👋 ' + M.n + ': ' + fala)
    if (!F.dia || F.dia !== CLK.day) { F.dia = CLK.day; vidaFam(1) }
   }
  }
 }
 for (let [k, F] of FC_FIG) if (!vivos.has(k)) F.m.visible = false
}
let v6Draw25 = v6Draw
v6Draw = function (dt) { let r = v6Draw25.apply(this, arguments); try { fcFrame(dt) } catch (e) { console.error(e) } return r }
subscribe('GAME_NEW', () => { for (let F of FC_FIG.values()) scene.remove(F.m); FC_FIG.clear(); FC_ROTAS.clear(); FC_PLANO.clear() })

// celular → Família: onde cada um está na rua, com GPS
PH_EXT.push((tab, h, {btn, acts}) => {
 if (tab !== 'familia' || !VIDA.on) return h
 let l = famMembros().map(M => [M, M.r < 0 ? fcAgora(M) : null]).filter(q => q[1] && !q[1].dentro)
 if (!l.length) return h
 h += '<h4>Na rua agora</h4>'
 l.forEach(([M, a], j) => { h += '<div class=card><b>' + M.ic + ' ' + M.n + '</b> · ' + a.txt + ' · ' + Math.round(Math.hypot(a.X - x, a.Z - t)) + ' m<br>' + btn('fcG' + j, '📍 Ir até ' + (M.k.fem ? 'ela' : 'ele')) + '</div>'; acts['fcG' + j] = () => { gpsSet(a.X, a.Z, M.n); vidaPhone(false) } })
 return h
})

// ---------- visita ao vivo dentro de casa ----------
var VISITA = null          // {r, ate, id, feito:{}} · só na sessão; a visita é curta
function visitaMesh() {
 let V = VISITA; if (!V || !CASA.scene || !CASA.R) return
 if (V.m && V.m.parent === CASA.scene) return
 let nm = popName(V.r), m = personMesh(V.r * 31 + 5, 1, nm.fem)
 let lb = fcEtiqueta('🏠 ' + nm.first); lb.scale.set(.8, .2, 1); lb.position.y = 1.85; m.add(lb)
 m.position.set(CASA.R.W * .2, 0, CASA.R.D * .2); CASA.scene.add(m)
 V.m = m; CASA.fam.push(V.f = {m, tx: m.position.x, tz: m.position.z, t: 0})
}
function visitaTira(txt) {
 let V = VISITA; if (!V) return
 VISITA = null
 try { if (V.m && V.m.parent) V.m.parent.remove(V.m); if (CASA.fam) { let i = CASA.fam.indexOf(V.f); if (i >= 0) CASA.fam.splice(i, 1) } } catch (e) {}
 if (txt) vidaNote(txt)
 emit('VISIT_ENDED', {r: V.r})
}
function visitaComeca(a) {
 let now = absNow()
 a.st = 'feito'; a.done = now
 VISITA = {r: a.r, id: a.id, ate: a.at + a.dur, feito: {}}
 if (typeof CASA !== 'undefined' && !CASA.open && typeof casaOpen === 'function') { try { casaOpen() } catch (e) { console.error(e) } }
 visitaMesh()
 toast('🔔 ' + popName(a.r).first + ' chegou! Toque na visita para conversar.')
 agDone(a)
}
let agAttend25 = agAttend
agAttend = function (a) {
 if (a && a.kind === 'visita' && a.st === 'marcado' && a.r >= 0) {
  let now = absNow()
  if (now < a.at - 20 || now > a.at + (a.grace || 60)) { toast('Ainda não é a hora: ' + whenTxt(a.at)); return false }
  visitaComeca(a); return true
 }
 return agAttend25.apply(this, arguments)
}
// em casa na hora marcada: a campainha toca sozinha
setInterval(() => {
 try {
  if (!VIDA.on || typeof CASA === 'undefined') return
  let now = absNow()
  if (VISITA) {
   if (now >= VISITA.ate) visitaTira('🏠 ' + popName(VISITA.r).first + ' foi embora. Foi bom receber em casa.')
   else if (!CASA.open) visitaTira('🏠 ' + popName(VISITA.r).first + ' foi embora quando você saiu.')
   else visitaMesh()
   return
  }
  if (!CASA.open) return
  for (let a of AG.list) if (a.kind === 'visita' && a.st === 'marcado' && now >= a.at - 5 && now <= a.at + (a.grace || 60)) { visitaComeca(a); break }
 } catch (e) { console.error(e) }
}, 1000)
// casa reconstruída (obra, mudança): a visita continua lá
if (typeof casaBuild === 'function') { let cb = casaBuild; casaBuild = function () { let r = cb.apply(this, arguments); try { if (VISITA) { VISITA.m = null; visitaMesh() } } catch (e) {} return r } }
// tocar na visita
function visitaMenu() {
 let V = VISITA; if (!V) return
 let nm = popName(V.r).first, f = V.feito, tv = VIDA.items.some(it => ITEM[it.id] && ITEM[it.id].act === 'tv' && (typeof durOf !== 'function' || durOf(it) > 0))
 vidaAsk('🏠 Visita de ' + nm, 'Fica até ' + clockTxt(V.ate % 1440) + '. ' + (CASA2 && CASA2.cozinhou ? '' : 'Cozinhar algo agora também agrada.'), [
  {t: '💬 Conversar (20 min)', dis: f.c, fn: () => vidaSkip(20, 'Conversando com ' + nm + '…', () => { f.c = 1; vidaAff(V.r, 3, true); skGain('comunicacao', 1, 'visita'); VIDA.humor = Math.min(100, VIDA.humor + 3); try { memAdd(V.r, 'conversa', {}) } catch (e) {} })},
  {t: '🍽️ Servir comida da despensa', dis: f.s || pantryN() <= 0, fn: () => { if (VIDA.pantry.s > 0) VIDA.pantry.s--; else VIDA.pantry.r--; f.s = 1; vidaAff(V.r, 5, true); trustAdd(V.r, 3, 'serviu comida'); toast('🍽️ ' + nm + ' gostou da comida') }},
  {t: '📺 Ver TV juntos (40 min)', dis: f.t || !tv, fn: () => vidaSkip(40, 'Vendo TV com ' + nm + '…', () => { f.t = 1; vidaAff(V.r, 2, true); vidaRelax(10, 'TV com visita') })},
  {t: '👋 Encerrar a visita', fn: () => visitaTira('🏠 Você se despediu de ' + nm + '.')},
  {t: 'Voltar', fn: () => {}}])
}
{
 let tapT = 0, down = null
 const hitVisita = e => {
  if (!VISITA || !VISITA.m || !CASA.cam) return false
  let ray = new T.Raycaster(), p = new T.Vector2(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1)
  ray.setFromCamera(p, CASA.cam); return ray.intersectObject(VISITA.m, true).length > 0
 }
 addEventListener('pointerdown', e => { if (e.target && e.target.id === 'casa') down = [e.clientX, e.clientY] }, true)
 addEventListener('pointerup', e => {
  if (!down || !e.target || e.target.id !== 'casa' || CASA.mode !== 'viver') { down = null; return }
  let mv = Math.abs(e.clientX - down[0]) + Math.abs(e.clientY - down[1]); down = null
  if (mv < 8 && hitVisita(e)) { tapT = performance.now(); setTimeout(visitaMenu, 0) }
 }, true)
 let cu = casaUse
 casaUse = function () { if (performance.now() - tapT < 300) return; return cu.apply(this, arguments) }
}
