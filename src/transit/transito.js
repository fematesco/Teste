// ===================== v19 · trânsito inteligente e semáforos =====================
// Antes: o carro freava para qualquer coisa na frente e esperava para sempre (carro parado,
// alguém estacionando, ônibus no ponto, dois carros se esperando num cruzamento).
// Agora cada carro percebe quando está travado e resolve:
//  1) obstáculo parado na faixa (estacionado, estacionando, quebrado, jogador parado):
//     espera a contramão ficar livre, contorna pela esquerda e volta para a faixa;
//  2) de frente com outro carro muito perto: dá ré um pouco e encosta;
//  3) impasse (um esperando o outro): o mais antigo passa primeiro, o outro aguarda;
//  4) último recurso, preso há muito tempo: some fora da vista do jogador.
// Semáforos nos cruzamentos das ruas principais e nos de quatro vias controlam o fluxo em duas fases
// (verde 15 s, amarelo 3 s), com postes e luzes visíveis. Fila no vermelho não conta como travado.
var SIG = {nodes: null, near: [], t: 0, list: new Map()}
const SIG_GREEN = 15, SIG_YEL = 3, SIG_CYCLE = 2 * (SIG_GREEN + SIG_YEL)
const TR_STUCK = 4, TR_GHOST = 2.6, TR_GONE = 16
var TRSEQ = 0
// ---------- cruzamentos com semáforo ----------
function sigInit() {
 if (SIG.nodes) return SIG.nodes
 let IN = new Map()
 for (let list of junctionGraph.values()) for (let e of list) { if (!IN.has(e.key)) IN.set(e.key, []); IN.get(e.key).push(e) }
 SIG.nodes = new Map()
 for (let [k, ins] of IN) {
  if (ins.length < 3) continue
  let main = ins.filter(e => e.r.quality >= 2 && e.r.name !== 'Linha Vermelha')
  if (ins.some(e => e.r.name === 'Linha Vermelha' || e.r.quality >= 3 && e.r.name && /Linha|Ponte/.test(e.r.name))) continue
  let names = new Set(ins.map(e => e.r.name || e.r))
  if (names.size < 2) continue
  // rua principal cruzando outra rua, ou cruzamento de quatro vias entre ruas diferentes
 if (!(main.length >= 1 || ins.length >= 4)) continue
  let a = main[0] || ins[0], [X, Z] = k.split(',').map(Number)
  let S = {k, X, Z, ax: [a.s, a.c], ins, off: Math.floor(hh(Math.round(X), Math.round(Z), 4411) * SIG_CYCLE)}
  SIG.nodes.set(k, S)
 }
 return SIG.nodes
}
function sigPhase(S, e) { return Math.abs(e.s * S.ax[0] + e.c * S.ax[1]) > .6 ? 0 : 1 }
// 'g' verde, 'y' amarelo, 'r' vermelho para quem chega por esta via
function sigState(S, e) {
 let tt = (elapsed + S.off) % SIG_CYCLE, ph = sigPhase(S, e), a = ph === 0 ? 0 : SIG_GREEN + SIG_YEL
 let q = (tt - a + SIG_CYCLE) % SIG_CYCLE
 return q < SIG_GREEN ? 'g' : q < SIG_GREEN + SIG_YEL ? 'y' : 'r'
}
// ---------- cada carro: semáforo, travado, contornar, ré, impasse ----------
function trAhead(o) {
 // obstáculo mais próximo à frente na faixa (carros e o jogador)
 let S = Math.sin(o.a), K = Math.cos(o.a), best = null, bf = 14
 const test = (q, X, Z, L) => {
  let A = X - o.x, B = Z - o.z, f = A * S + B * K, u = Math.abs(A * K - B * S)
  if (f > .2 && f < bf && u < 2.1 + (L || 0) * .2) { bf = f; best = q }
 }
 for (let q of flow) if (q !== o && q.x !== undefined && !(q.curb > .9 && !(o.curb > .3))) test(q, q.x, q.z, q.len)
 if (!onFoot && Math.hypot(vx, vt) < .6) test('player', x, t, 2)
 return best ? {q: best, f: bf} : null
}
function trOncomingClear(o, dist) {
 if(RIDE?.ph==='ride'&&!onFoot&&hypot(x-o.x,t-o.z)<dist+20&&cos(yaw-o.a)<-.35)return false
 let S = Math.sin(o.a), K = Math.cos(o.a)
 for (let q of flow) {
  if (q === o || q.static || q.x === undefined) continue
  let A = q.x - o.x, B = q.z - o.z, f = A * S + B * K, side = A * K - B * S
  if (f > -3 && f < dist && side < -.8 && side > -6.5 && Math.cos(q.a - o.a) < 0) return false
 }
 return true
}
let v6car19 = v6car
v6car = function (o, goal, dt, d) {
 goal = v6car19(o, goal, dt, d)
 if (!o.tid) o.tid = ++TRSEQ
 if (o.chase || o.mine || o.kind === 10) return goal
 let r = o.e.r
 // semáforo no fim desta via
 o.redWait = false
 let N = SIG.nodes && SIG.nodes.get(o.e.key)
 if (N && o.next && !o.ghost) {
  let dist = r.len - o.u, st = sigState(N, o.e)
  if (dist > 3 && dist < 40 && (st === 'r' || st === 'y' && dist > 9)) { goal = Math.min(goal, Math.max(0, (dist - 4.5) * .75)); o.redWait = true }
 }
 // Não iniciar ou manter uma ultrapassagem na frente do ônibus.
 if(RIDE?.ph==='ride'&&!onFoot&&d<42&&cos(o.a-yaw)<-.5){
  if(o.dodge||o.curb<0){o.dodge=null;o.curb=min(0,(o.curb||0)+dt*2.2)}
  o.ghost=0;o.jam=0
  return goal
 }
 // estado de travado
 if (o.ghost > 0) { o.ghost -= dt; goal = Math.max(goal, Math.min(5, goal + 3)) }
 if (o.revT > 0) { o.revT -= dt; let k = Math.min(o.u, 1.6 * dt); o.u -= k; o.x -= Math.sin(o.a) * k; o.z -= Math.cos(o.a) * k; o.curb = Math.min((o.curb || 0) + dt * .5, .9); o.v = 0; return 0 }
 let waiting = o.redWait || o.parkT > 0 || o.dwell > 0 || o.stopped && o.dwell > 0
 if (o.dodge) {
  // contornando: segue devagar pela esquerda até passar o obstáculo e volta para a faixa
  let q = o.dodge.q, qx = q === 'player' ? x : q.x, qz = q === 'player' ? t : q.z
  let f = (qx - o.x) * Math.sin(o.a) + (qz - o.z) * Math.cos(o.a)
  o.curb = Math.max(o.dodge.off, (o.curb || 0) - dt * 1.6)
  goal = Math.min(goal, 5)
  o.dodge.t += dt
  if (f < -(o.len + (q === 'player' ? 3 : q.len || 3) + 1.5) || o.dodge.t > 12 || q !== 'player' && (q.gone || !flow.includes(q))) { o.dodge = null; o.back2 = true }
  return goal
 }
 if (o.back2) { o.curb = Math.min(0, (o.curb || 0) + dt * 1.2); if (o.curb >= 0) o.back2 = false }
 if (waiting || o.v > .5) { o.jam = 0; return goal }
 o.jam = (o.jam || 0) + dt
 if (o.jam < TR_STUCK) return goal
 // travado há alguns segundos: por quê?
 let ah = trAhead(o)
 if (ah && ah.q !== 'player' && (ah.q.redWait || ah.q.qWait)) { o.qWait = true; o.jam = 0; return goal }   // fila no sinal
 o.qWait = false
 if (ah) {
  let q = ah.q, qs = q === 'player' ? true : q.static || q.parkT > 0 || q.dwell > 0 || (q.jam || 0) > 2 || q.v < .3
  let headOn = q !== 'player' && Math.cos(q.a - o.a) < -.4
  if (headOn && ah.f < 7 && !(o.revDone > elapsed)) { o.revT = 1.4; o.revDone = elapsed + 8; return 0 }
  // impasse: os dois se esperando → o de id menor passa
  if (q !== 'player' && !q.static && (q.jam || 0) > 2 && q.tid && trAheadIs(q, o)) {
   if (o.tid < q.tid) { o.ghost = TR_GHOST; o.jam = 0 }
   return goal
  }
  if (qs && ah.f < 13) {
   // mão única: passa pelo lado com mais espaço (subindo um pouco na calçada se a rua for estreita)
   if (r.one) {
    let off = trOneWayOff(o, q)
    if (off !== null) { o.dodge = {q, off, t: 0}; o.jam = 0; return Math.min(goal, 3) }
   }
   let w = r.one ? r.w * .64 + .4 : r.w * .93 + .3
   if (!r.one && trOncomingClear(o, 26)) { o.dodge = {q, off: -w, t: 0}; o.jam = 0; return Math.min(goal, 3) }
   if ((o.honk2 || 0) < elapsed && d < 30) { o.honk2 = elapsed + 6; try { sfx('horn', Math.max(.12, 1 - d / 34)) } catch (e) {} }
  }
 } else if (o.jam > TR_STUCK + 2) { o.ghost = TR_GHOST; o.jam = 0 }   // nada à frente e parado: pedestre/curva → segue devagar
 if (o.jam > TR_GONE) { if (!v6seen(o.x, o.z)) o.exitOk = true; else { o.ghost = TR_GHOST * 1.5; o.jam = TR_STUCK } }
 return goal
}
// posição lateral (mesma medida do lane) de um ponto em relação ao eixo da via
function trLat(e, X, Z) {
 let [ax, az] = pointOn(e, 0, 0), [bx, bz] = pointOn(e, 0, 1)
 return (X - ax) * (bx - ax) + (Z - az) * (bz - az)
}
// mão única: escolhe o desvio (curb) que passa longe do obstáculo e de outros carros parados ao lado
function trOneWayOff(o, q) {
 let e = o.e, r = e.r, qx = q === 'player' ? x : q.x, qz = q === 'player' ? t : q.z
 let qL = trLat(e, qx, qz), base = lane({kind: o.kind, curb: 0}, e), lim = r.w + .9, gap = 2.5
 let opts = [qL - gap, qL + gap].filter(L => L >= -lim && L <= lim).sort((a, b) => Math.abs(a - base) - Math.abs(b - base) || a - b)
 const free = L => {
  for (let c of flow) {
   if (c === o || c === q || c.x === undefined) continue
   let A = c.x - o.x, B = c.z - o.z, f = A * Math.sin(o.a) + B * Math.cos(o.a)
   if (f < 0 || f > 22) continue
   if (Math.abs(trLat(e, c.x, c.z) - L) < 2) return false
  }
  return true
 }
 for (let L of opts) if (free(L)) return L - base
 return opts.length ? opts[0] - base : null
}
function trAheadIs(q, o) { let a = trAhead(q); return a && a.q === o }
// enquanto passa (contorno ou impasse), não freia pelo obstáculo
let v6skip19 = v6skip
v6skip = function (o, q) {
 if (o.ghost > 0 && !q.static) return true
 if (o.dodge && (q === o.dodge.q || q.static && q.curb > .3)) return true
 return v6skip19(o, q)
}
// ---------- desenho dos semáforos ----------
var SIGM = null
function sigMeshes() {
 if (SIGM) return SIGM
 SIGM = {pole: pool('sigPole', brick, new T.MeshLambertMaterial({color: 0xffffff}), 140), lamp: pool('sigLamp', brick, new T.MeshBasicMaterial({color: 0xffffff}), 280)}
 SIGM.pole.castShadow = false; SIGM.lamp.castShadow = false
 return SIGM
}
function sigNear() {
 if (elapsed - SIG.t < 1 && SIG.near) return SIG.near
 SIG.t = elapsed
 let out = []
 for (let S of sigInit().values()) if (Math.abs(S.X - x) < 230 && Math.abs(S.Z - t) < 230) out.push(S)
 SIG.near = out.sort((a, b) => Math.hypot(a.X - x, a.Z - t) - Math.hypot(b.X - x, b.Z - t)).slice(0, 24)
 return SIG.near
}
const SIG_COL = {g: 0x2bff6a, y: 0xffc21a, r: 0xff2a1a}
// A calçada segue a máscara do terreno, inclusive os arcos das esquinas.
// Reutiliza uma janela de 64 m. Só as posições finais ficam guardadas no cruzamento.
let sigCtx
const sigBases = []
function sigSidewalk(S) {
 if (!sigCtx) {
  const cv = document.createElement('canvas')
  cv.width = cv.height = 256
  sigCtx = cv.getContext('2d', {willReadFrequently:true})
 }
 const b = sigCtx, roads = new Set()
 region(S.X,S.Z,64,c=>{ for(const r of c.paths) roads.add(r) })
 const list = [...roads], corners = filletArms(list)
 b.setTransform(4,0,0,4,128-4*S.X,128-4*S.Z)
 b.fillStyle = '#000'
 b.fillRect(S.X-33,S.Z-33,66,66)
 b.lineCap = 'round'
 for(const [offset,color] of [[2.075,'#fff'],[.35,'#000'],[0,'#000']]) {
  strokeBatch(b,list.map(r=>[color,2*(r.w+offset),r.x,r.z,r.X,r.Z]))
  fillets(b,corners,offset,()=>color)
 }
 const pixels = b.getImageData(0,0,256,256).data
 return (X,Z)=>{
  const u=(X-S.X)*4+128, v=(Z-S.Z)*4+128, i=floor(u), j=floor(v)
  if(i<3||i>252||j<3||j>252)return false
  // Exige espaço ao redor do poste e rejeita pixels misturados com a pista.
  if(pixels[4*(j*256+i)]<248)return false
  // Margem de 60 cm para a resolução mais baixa da textura no celular.
  for(let row=j-3;row<=j+3;row++)for(let col=i-3;col<=i+3;col++)
   if((row+.5-v)**2+(col+.5-u)**2<=2.4**2 && pixels[4*(row*256+col)]<248)return false
  return true
 }
}
function sigLayout(S) {
 if(S.posts)return S.posts
 const sidewalk = sigSidewalk(S), posts = []
 const used = sigBases.filter(p=>abs(p.X-S.X)<34 && abs(p.Z-S.Z)<34)
 for(const e of S.ins) {
  let best = null, score = Infinity
  // Procura primeiro à direita, recuando na via de chegada até sair do cruzamento.
  for(const side of [1,-1]) {
   for(let back=3;back<=22;back+=.5) {
    for(const margin of [1.2,1.05,1.35,1.55,1.8,2,2.5,3,3.5,4,4.5,5,6,7]) {
     const cost=abs(back-7)+abs(margin-1.2)*1.6+max(0,back-e.r.len)*1.6
     if(cost>=score)continue
     const [X,Z] = pointOn(e,e.r.len-back,side*(e.r.w+margin))
     if(!sidewalk(X,Z)||base(X,Z)<.1||used.some(p=>(p.X-X)**2+(p.Z-Z)**2<2.25))continue
     if(homesNear(X,Z,1,null).some(h=>inHome(h,X,Z,.55)))continue
     best = {e,X,Z,Y:base(X,Z),a:atan2(e.s,e.c)}
     score = cost
    }
   }
   if(best)break
  }
  if(best){posts.push(best);used.push(best);sigBases.push(best)}
 }
 return S.posts = posts
}
function sigDraw() {
 let M = sigMeshes(); M.pole.count = 0; M.lamp.count = 0
 for (let S of sigNear()) for (let {e,X,Z,Y,a} of sigLayout(S)) {
  let st = sigState(S, e)
  put(M.pole, 0x3a3f44, X, Y + 1.6, Z, .14, 3.2, .14, -a)
  put(M.lamp, 0x15181b, X, Y + 3.25, Z, .42, 1.05, .32, -a)
  let k = st === 'r' ? .35 : st === 'y' ? 0 : -.35
  put(M.lamp, SIG_COL[st], X - e.s * .17, Y + 3.25 + k, Z - e.c * .17, .3, .28, .06, -a)
 }
 M.pole.instanceMatrix.needsUpdate = true; M.lamp.instanceMatrix.needsUpdate = true
 if (M.pole.instanceColor) M.pole.instanceColor.needsUpdate = true
 if (M.lamp.instanceColor) M.lamp.instanceColor.needsUpdate = true
}
let traffic19 = traffic
traffic = function (dt) {
 sigInit()
 traffic19(dt)
 if(!trafficSubstep)try { sigDraw() } catch (e) { console.error(e) }
}

// ---------- pedestres esperam o sinal ----------
// Num cruzamento com semáforo, quem atravessa uma rua só vai quando os carros dessa rua estão no vermelho.
// Enquanto espera o sinal, não desiste (a espera normal por carros desiste em 16 s).
function sigPedOk(o, p) {
 if (!SIG.nodes) return true
 let M0 = (o.X + p.X) / 2, M1 = (o.Z + p.Z) / 2, q = near(M0, M1), rd = q && q.s
 if (!rd) return true
 for (let S of sigNear()) {
  if (Math.abs(S.X - M0) > 26 || Math.abs(S.Z - M1) > 26 || Math.hypot(S.X - M0, S.Z - M1) > 26) continue
  let es = S.ins.filter(e => e.r === rd || rd.name && e.r.name === rd.name)
  if (es.length && es.some(e => sigState(S, e) !== 'r')) return false
 }
 return true
}
{
 let lc = lifeClear
 lifeClear = function (o, p) {
  let ok = true
  try { ok = sigPedOk(o, p) } catch (e) {}
  if (!ok) { if (p.sw0 === undefined) p.sw0 = elapsed; if (elapsed - p.sw0 < 45) { o.sigWait = true; p.wait = 0; return false } }   // limite: 45 s esperando o sinal
  o.sigWait = false
  return lc.apply(this, arguments)
 }
}
