// ===================== Viagem de verdade: ônibus e táxi =====================
// O jogador entra no veículo e assiste ao trajeto: o veículo segue a rua (faixa da direita),
// respeita o limite de velocidade, reduz nas curvas, para nos pontos e chega ao destino.
// O ônibus vem pela rua até o ponto; o táxi é o primeiro que passa depois de chamar.
// Durante a viagem: acelerar a viagem, pular, conversar (táxi), pedir parada.
var RIDE = null, RIDE_MODO = null
const TAXI_KIND = 2, TAXI_COLOR = 0xf2c230, TAXI_BAND = 5.8, TAXI_100 = .32   // bandeirada e cada 100 m
const RIDE_ACC = 1.6, RIDE_BRK = 2.8
var RIDE_SEQ = 0
// passageiro não atropela: quem está na frente do ônibus/táxi pula para a calçada
function rideDodge(o) {
 if (!RIDE) return false
 let h = Math.atan2(vx, vt), sx = Math.cos(h), sz = -Math.sin(h)
 let side = ((o.X - x) * sx + (o.Z - t) * sz) >= 0 ? 1 : -1
 o.X += sx * side * 2.4; o.Z += sz * side * 2.4
 o.scared = 2.5; o.speed = (o.speed < 0 ? -1 : 1) * 2.6
 return true
}
const moneyC = v => 'R$ ' + (Math.round(v * 100) / 100).toFixed(2).replace('.', ',')

// ---------- caminho com faixa, limites e perfil de velocidade ----------
function ridePathFrom(pts, lim, laneOff) {
 // remove pontos repetidos
 let P = [], L = []
 for (let i = 0; i < pts.length; i++) { let p = pts[i]; if (P.length && Math.hypot(p[0] - P[P.length - 1][0], p[1] - P[P.length - 1][1]) < .6) continue; P.push([p[0], p[1]]); L.push(lim[i]) }
 if (P.length < 2) return null
 // desloca para a faixa da direita (normal à direita do sentido: (dz, -dx))
 if (laneOff) {
  let Q = P.map((p, i) => {
   let a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], dl = Math.hypot(dx, dz) || 1
   let off = typeof laneOff === 'function' ? laneOff(p) : laneOff
   return [p[0] + dz / dl * off, p[1] - dx / dl * off]
  })
  P = Q
 }
 let cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]))
 // velocidade alvo em cada vértice: limite da rua e curva
 let v = P.map((p, i) => {
  let lv = L[i]
  if (i === 0 || i === P.length - 1) return lv
  let a = P[i - 1], b = P[i], c = P[i + 1], h1 = Math.atan2(b[0] - a[0], b[1] - a[1]), h2 = Math.atan2(c[0] - b[0], c[1] - b[1]), d = Math.abs(((h2 - h1 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI)
  return Math.min(lv, d > .15 ? Math.max(3.2, 13 * (1 - d / 1.9)) : lv)
 })
 for (let i = P.length - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] * v[i + 1] + 2 * RIDE_BRK * (cum[i + 1] - cum[i])))
 return {P, cum, len: cum[cum.length - 1], v}
}
function rideAt(R, d) {
 let c = R.path.cum, P = R.path.P, lo = 0, hi = c.length - 1
 d = Math.max(0, Math.min(R.path.len, d))
 while (hi - lo > 1) { let m = (lo + hi) >> 1; if (c[m] <= d) lo = m; else hi = m }
 let sl = (c[hi] - c[lo]) || 1, f = (d - c[lo]) / sl
 return {X: P[lo][0] + (P[hi][0] - P[lo][0]) * f, Z: P[lo][1] + (P[hi][1] - P[lo][1]) * f, v: R.path.v[lo] + (R.path.v[hi] - R.path.v[lo]) * f, i: lo}
}
function limAt(X, Z, cap) { let q = near(X, Z); return Math.min(cap, (q && q.s ? vlim(q.s) : 30) / 3.6 * .92) }
// rua: caminho da faixa entre dois pontos (rota mais rápida do GPS)
function rideRoadPath(A, B, cap) {
 let rt = carRoute(A, B); if (!rt) return null
 let pts = [], lim = []
 rt.edges.forEach((e, k) => {
  let ua = k === 0 ? rt.u0 : 0, ub = k === rt.edges.length - 1 ? rt.du : e.r.len; if (ub < ua) ub = ua
  let lane = e.r.one ? 0 : e.r.w * .46, lv = Math.min(cap, vlim(e.r) / 3.6 * .92)
  pts.push(pointOn(e, ua, lane), pointOn(e, ub, lane)); lim.push(lv, lv)
 })
 return ridePathFrom(pts, lim, 0)
}
// linha de ônibus: trecho entre dois pontos de parada
function rideLinePath(L, dA, dB) {
 let a = Math.min(dA, dB), b = Math.max(dA, dB), pts = [], A = lineAt(L, a), B = lineAt(L, b)
 pts.push([A[0], A[1]])
 for (let i = 0; i < L.pts.length; i++) if (L.cum[i] > a + .5 && L.cum[i] < b - .5) pts.push(L.pts[i])
 pts.push([B[0], B[1]])
 if (dB < dA) pts.reverse()
 let lim = pts.map(p => limAt(p[0], p[1], 50 / 3.6))
 return ridePathFrom(pts, lim, p => { let q = near(p[0], p[1]); return q && q.s && !q.s.one ? Math.min(2.6, q.s.w * .5) : 0 })
}

// ---------- entrar e sair do veículo ----------
function rideSaveState() {
 let s = {kind: carIndex, color: material(11).color.getHex()}
 if (DI.park) { if (DI.park.mine) vidaParkMine(); else { let p = DI.park; staticCar(p.kind, p.color, p.x, p.t, p.yaw) } DI.park = null }
 if (VIDA.onBike) { bikePark(x, t, yaw, true); toast('A bicicleta ficou presa no bicicletário.') }
 return s
}
function rideTakeover(o, X, Z, a, kind, color) {
 if (o) { let i = flow.indexOf(o); if (i >= 0) flow.splice(i, 1); X = o.x + (o.kx || 0); Z = o.z + (o.kz || 0); a = o.a + (o.ks || 0) }
 onFoot = false; VIDA.inOwn = false
 x = X; t = Z; yaw = a
 takeCar(kind); material(11).color.setHex(color)
 vx = vt = vy = ry = rp = rr = steer = 0; seat(); if (typeof v6showCar === 'function') v6showCar()
 sfx('door')
}
function rideLeave(X, Z, a) {
 let R = RIDE, s = R.saved
 takeCar(s.kind); material(11).color.setHex(s.color)
 vidaFoot(X, Z); yaw = a; VIDA.onBus = false
 RIDE = null; rideHud()
}
// calçada à direita do veículo
function rideCurb(R) {
 let p = rideAt(R, R.d), q = rideAt(R, Math.min(R.path.len, R.d + 3)), dx = q.X - p.X, dz = q.Z - p.Z, dl = Math.hypot(dx, dz) || 1
 let nq = near(p.X, p.Z), w = nq && nq.s ? nq.s.w : 4, X = p.X + dz / dl * 2.2, Z = p.Z - dx / dl * 2.2
 // fica fora da pista: até a calçada
 let k = 0; while (k++ < 8 && near(X, Z, true).edge < .7) { X += dz / dl * .9; Z -= dx / dl * .9 }
 return [X, Z, Math.atan2(dx, dz)]
}

// ---------- passo da simulação (no lugar da física do carro) ----------
// Separação entre dois retângulos orientados, incluindo a posição visual após impactos.
// Um valor negativo indica sobreposição. A mesma regra vale nos dois sentidos.
function rideSeparation(X,Z,a,o) {
 const dx=o.x+(o.kx||0)-X, dz=o.z+(o.kz||0)-Z
 if(abs(dx)>15||abs(dz)>15)return 1e3
 const g=fleet[o.kind], b=o.a+(o.ks||0), s=abs(sin(a-b)),c=abs(cos(a-b))
 return max(abs(dx*sin(a)+dz*cos(a))-spec.l-g.l*c-g.w*s,
            abs(dx*cos(a)-dz*sin(a))-spec.w-g.w*c-g.l*s,
            abs(dx*sin(b)+dz*cos(b))-g.l-spec.l*c-spec.w*s,
            abs(dx*cos(b)-dz*sin(b))-g.w-spec.w*c-spec.l*s)
}
function rideClear(X,Z,a) {
 for(const o of flow){
  if(o.gone||o.x===undefined||abs(o.x-x)>20||abs(o.z-t)>20)continue
  const gap=rideSeparation(X,Z,a,o)
  if(gap<.08&&gap<rideSeparation(x,t,yaw,o)-1e-6)return false
 }
 return true
}
function rideTraffic(R,dt,tgt) {
 const p=rideAt(R,R.d),q=rideAt(R,R.d+5)
 const a=hypot(q.X-p.X,q.Z-p.Z)>.1?atan2(q.X-p.X,q.Z-p.Z):yaw
 const s=sin(a),c=cos(a),brake=RIDE_BRK,range=spec.l+12+R.v*R.v/(2*brake)
 let off=R.offset||0,desired=0
 // Ao passar por carros junto ao meio-fio, abrir espaço antes de chegar a eles.
 // Nunca usar o tempo de espera para liberar uma passagem bloqueada.
 for(const o of flow){
  if(!o.static||o.gone||o.x===undefined)continue
  const dx=o.x+(o.kx||0)-p.X,dz=o.z+(o.kz||0)-p.Z,f=dx*s+dz*c,lat=dx*c-dz*s
  if(f< -spec.l-o.len-1||f>spec.l+o.len+17||lat<.55||lat>3.5||abs(cos(o.a-a))<.85)continue
  const clearance=spec.w+fleet[o.kind].w+.45+abs(sin(o.a-a))*o.len
  desired=min(desired,max(-2.4,lat-clearance))
 }
 if(desired<off){
  for(const o of flow){
   if(o.static||o.gone||o.x===undefined)continue
   const dx=o.x-p.X,dz=o.z-p.Z,f=dx*s+dz*c,lat=dx*c-dz*s
   if(f< -spec.l-o.len-2||f>spec.l+o.len+max(15,o.v*2.5)||lat>=off-.3)continue
   if(lat>desired-spec.w-fleet[o.kind].w-.35){desired=off;break}
  }
 }
 // Dar passagem pela direita quando o trânsito oposto invade a faixa.
 for(const o of flow){
  if(o.static||o.gone||o.x===undefined||cos(o.a-a)>-.6)continue
  const dx=o.x-p.X,dz=o.z-p.Z,f=dx*s+dz*c,lat=dx*c-dz*s
  if(f< -spec.l-o.len||f>spec.l+o.len+18||abs(lat-off)>3.4)continue
  const gap=spec.w+fleet[o.kind].w+.36+abs(sin(o.a-a))*o.len
  if(lat>off+.25)desired=min(desired,max(-3.5,lat-gap))
  else desired=max(desired,min(3.5,lat+gap))
 }
 let newOff=off+cl(desired-off,-1.45*dt,1.1*dt)
 if(abs(newOff)>abs(off)&&near(p.X+c*newOff,p.Z-s*newOff).edge> -spec.w)newOff=off
 R.block=R.red=false
 let room=Infinity
 function limit(gap,v,buffer,light=false){
  const free=max(0,gap-buffer)
  room=min(room,max(0,gap-.25))
  const safe=min(sqrt(v*v+2*brake*free),v+free*.85)
  if(safe<tgt){tgt=safe;R.red=light;R.block=!light}
 }
 for(const o of flow){
  if(o.gone||o.x===undefined)continue
  const dx=o.x+(o.kx||0)-x,dz=o.z+(o.kz||0)-t,f=dx*s+dz*c
  if(f<=0||f>range)continue
  const g=fleet[o.kind],ang=o.a+(o.ks||0)-a,co=cos(ang),sn=abs(sin(ang))
  const lat=abs(dx*c-dz*s)
  if(lat>spec.w+g.w*abs(co)+g.l*sn+.16)continue
  const gap=f-spec.l-g.l*abs(co)-g.w*sn
  const lead=o.static?0:max(0,o.v*co)
  limit(gap,lead,1.25+R.v*.65)
 }
 for(const w of walkers){
  if(w.gone||w.down>0||w.X===undefined)continue
  const dx=w.X-x,dz=w.Z-t,f=dx*s+dz*c
  if(f>0&&f<range&&abs(dx*c-dz*s)<spec.w+.36)limit(f-spec.l-.3,0,1)
 }
 for(const S of SIG.near){
  const dx=S.X-x,dz=S.Z-t,f=dx*s+dz*c
  if(f<spec.l+2||f>range||abs(dx*c-dz*s)>6.5)continue
  const state=sigState(S,{s,c}),gap=f-spec.l-3
  if(state==='r'||state==='y'&&gap>R.v*R.v/(2*brake))limit(gap,0,1.4,true)
 }
 if(abs(desired-off)>.2)tgt=min(tgt,6)
 R.braking=tgt<R.v-.15||tgt<.3
 R.v=max(0,R.v+cl(tgt-R.v,-brake*dt*1.4,RIDE_ACC*dt))
 const stepD=min(room,R.v*dt),d=min(R.path.len,R.d+stepD)
 const at=rideAt(R,d)
 const angle=yaw+atan2(sin(a-yaw),cos(a-yaw))*min(1,dt*5)
 // Testar o próximo movimento antes de comprometer a distância, inclusive em curvas.
 let X=at.X+c*newOff,Z=at.Z-s*newOff
 // Em curvas fechadas a traseira pode varrer a vaga ao lado.
 // Reduzir a rotação antes de avançar, sem girar o ônibus parado.
 const turn=atan2(sin(angle-yaw),cos(angle-yaw))
 let heading=yaw+cl(turn,-stepD/6,stepD/6)
 let clear=rideClear(X,Z,heading)
 if(!clear&&stepD>0&&abs(turn)>.0001){
  for(const factor of [.5,0]){
   const partial=yaw+(heading-yaw)*factor
   if(rideClear(X,Z,partial)){heading=partial;clear=true;break}
  }
 }
 // Se outro carro encostou na lateral, ceder alguns centímetros dentro da pista.
 // A frente continua livre só quando os dois retângulos têm folga.
 let finalOff=newOff
 if(!clear&&stepD>0){
  for(const side of [1,-1]){
   const drift=off+side*min(dt*.95,stepD*.8)
   if(abs(drift)>2.5)continue
   const xx=at.X+c*drift,zz=at.Z-s*drift
   if(near(xx,zz).edge> -spec.w||!rideClear(xx,zz,yaw))continue
   X=xx;Z=zz;heading=yaw;finalOff=drift;clear=true;break
  }
 }
 if(clear){
  R.offset=finalOff;R.d=d;x=X;t=Z;yaw=heading
  if(stepD+1e-7<R.v*dt)R.v=stepD/dt
 }else{
  R.block=R.braking=true;R.v=0
  if(off!==newOff&&rideClear(p.X+c*newOff,p.Z-s*newOff,yaw)){
   R.offset=newOff;x=p.X+c*newOff;t=p.Z-s*newOff
  }
 }
}
function rideStep(dt) {
 let R = RIDE
 elapsed += dt
 if (!R || R.ph !== 'ride') { vx = vt = 0; return }

 if (R.dwell > 0) { R.dwell -= dt; R.v = 0; R.braking = true; if (R.dwell <= 0) rideDepart(R) }
 else {
  let pr = rideAt(R, R.d), tgt = pr.v, ns = R.stops && R.stops[R.si]
  let stopD = ns ? ns.d : R.path.len
  tgt = Math.min(tgt, Math.sqrt(Math.max(0, 2 * RIDE_BRK * (stopD - R.d - .3))))
  rideTraffic(R,dt,tgt)
  if (R.d >= stopD - .4 && R.v < .9) {
   R.v = 0; rideReachStop(R)
   if (RIDE!==R || R.ph!=='ride')return
  }
  if (R.kind === 'taxi') {
   let m100 = Math.floor(R.d / 100); if (m100 !== R.m100) { R.m100 = m100; R.fare = Math.min(R.broke ? R.fare : 1e9, Math.round((TAXI_BAND + m100 * TAXI_100) * 100) / 100); if (R.fare >= R.budget && R.ph === 'ride' && !R.broke) { R.fare = Math.floor(R.budget * 100) / 100; toast('🚕 "O dinheiro deu até aqui, tá? Vou encostar."'); R.stops = [{d: Math.min(R.path.len, R.d + 25), end: true}]; R.si = 0; R.broke = true } }
  }
 }
 seat()
 vx = R.v * sin(yaw); vt = R.v * cos(yaw)
 spin -= R.v*dt/spec.r
 if ((R.hudT = (R.hudT || 0) - dt) <= 0) { R.hudT = .25; rideHud() }
}
{
 let st = step
 step = function (dt) { if (RIDE && !onFoot && (RIDE.ph === 'ride' || RIDE.ph === 'pick')) return rideStep(dt); return st.apply(this, arguments) }
 // durante a viagem a ação abre o menu da viagem (não dá para sair dirigindo)
 let va = v6action
 v6action = function () { if (RIDE && !onFoot) return rideMenu(); return va.apply(this, arguments) }
 let ec = exitCar
 exitCar = function () { if (RIDE && !onFoot) return; return ec.apply(this, arguments) }
 // salvar no meio da viagem: o save guarda o jogador a pé naquele lugar (nunca dentro do ônibus)
 let se = saveEnvelope
 saveEnvelope = function (st) {
  st = se.apply(this, arguments)
  if (RIDE && !onFoot && RIDE.saved) { st.onFoot = true; st.car = RIDE.saved.kind; st.color = RIDE.saved.color; st.park = null }
  return st
 }
}
function rideReachStop(R) {
 let s = R.stops[R.si]
 if (!s) return rideArrive(R)
 if (s.end || R.alight) return rideArrive(R)
 R.dwell = 2.4; sfx('door', .5)
 if (s.name) toast('🚏 ' + s.name)
}
function rideDepart(R) { R.si++; R.dwell = 0 }
function rideArrive(R) {
 if (R.ph !== 'ride') return
 R.ph = 'done'
 let [X, Z, a] = rideCurb(R)
 sfx('door')
 if (R.kind === 'bus') {
  let V = VIDA, T = V.trip, n = R.toNode
  if (R.alight && R.stops[R.si] && R.stops[R.si].node !== undefined) n = R.stops[R.si].node
  let nd = n !== undefined && NET ? NET.nodes[n] : null
  if (nd && Math.hypot(nd.X - X, nd.Z - Z) < 30) { X = nd.X; Z = nd.Z; a = nd.a + Math.PI / 2 }
  rideLeave(X, Z, a)
  let nm = n !== undefined && NET ? nodeTxt(NET.nodes[n]) : 'o ponto'
  vidaNote('🚌 Desceu no ' + nm + ' (' + R.line + ').')
  toast('Desceu no ' + nm)
  emit('RIDE_DONE', {kind: 'bus', line: R.line, km: Math.round(R.d) / 1000})
  if (T) {
   if (R.alight && n !== R.toNode) { V.trip = null; gpsSet11(T.X, T.Z, T.label, {noAsk: true}) }
   else { T.li++; let nx = T.op.legs[T.li]; if (nx && nx.k === 'walk' && nx.m < 25) T.li++; tripGuide() }
  }
 } else {
  let fare = Math.round((R.fare || TAXI_BAND) * (typeof conqTaxi === 'function' ? conqTaxi() : 1) * 100) / 100, km = R.d / 1000
  rideLeave(X, Z, a)
  transact({id: 'taxi:' + R.id, amountCents: -Math.round(fare * 100), category: 'transporte', source: 'taxi', note: 'Táxi · ' + km.toFixed(1).replace('.', ',') + ' km'})
  vidaNote('🚕 Táxi com ' + popName(R.driver).first + ' até ' + (R.label || 'o destino') + ': ' + moneyC(fare) + ' (' + km.toFixed(1).replace('.', ',') + ' km).')
  toast('🚕 Corrida: ' + moneyC(fare) + (R.broke ? ' (o dinheiro acabou)' : ''))
  emit('RIDE_DONE', {kind: 'taxi', driver: R.driver, fare, km})
  if (VIDA.target && Math.hypot(VIDA.target.X - x, VIDA.target.Z - t) < 40) VIDA.target.arrived = true
 }
}
// pular o resto da viagem (o tempo passa do mesmo jeito)
function rideSkip() {
 let R = RIDE; if (!R || R.ph !== 'ride') return
 let endD = R.kind === 'bus' ? (R.stops.find((s, i) => i >= R.si && (s.end || R.alight)) || {d: R.path.len}).d : R.path.len
 let left = Math.max(0, endD - R.d), mins = Math.max(1, gmin(left / (R.kind === 'bus' ? BUS_MS : 9) + (R.kind === 'bus' ? R.stops.filter((s, i) => i >= R.si && s.d < endD).length * BUS_DWELL : 0)))
 if (R.kind === 'taxi') { let m100 = Math.floor(endD / 100); R.fare = Math.min(R.budget, Math.round((TAXI_BAND + m100 * TAXI_100) * 100) / 100) }
 R.d = endD; R.si = R.kind === 'bus' ? R.stops.findIndex(s => s.d >= endD - .5) : 0
 if (R.si < 0) R.si = R.stops.length - 1
 vidaSkip(mins, R.kind === 'bus' ? '🚌 ' + R.line + ' a caminho…' : '🚕 Táxi a caminho de ' + (R.label || 'o destino') + '…', () => rideArrive(R))
}

// ---------- ônibus ----------
// pegar o ônibus no ponto: ele chega pela rua, para, você sobe e paga
function busRideStart(L, dir, i, j) {
 let V = VIDA, now = absNow(), S = L.stops
 let free = V.bu && now - V.bu < BU_MIN
 if (!free && DI.money < BUS_FARE15) return toast('Sem dinheiro para a passagem (' + fareTxt() + ').')
 let dep = busAt(L, dir, i, now - 1)
 const go = () => {
  let saved = rideSaveState()
  RIDE = {id: ++RIDE_SEQ, kind: 'bus', ph: 'wait', saved, L: L.li, line: L.num, dir, i, j, t0: elapsed, free, toNode: S[j].n}
  // o ônibus vem de 140 m antes do ponto, pela própria linha
  let dS = S[i].d, dA = dir ? Math.min(L.len, dS + 140) : Math.max(0, dS - 140), A = lineAt(L, dA), B = lineAt(L, dS)
  RIDE.key = 'busride' + RIDE.id
  let ok = false
  try { ok = spawnCarLeg({key: RIDE.key, rk: RIDE.key, o: -1, leg: 0, f: 0, el: 5, dur: 1, A: [A[0], A[1]], Bp: [B[0], B[1]], m: 2, car: {kind: 5, color: 0xffffff, id: -500 - L.li}, line: L.num + ' · ' + L.name}, true) } catch (e) {}
  RIDE.spawned = ok
  toast('🚌 A ' + L.num + ' está chegando…')
  rideHud()
 }
 if (dep - now > 2) vidaAsk('🚌 ' + L.num + ' · ' + L.name, 'O próximo passa às ' + clockAbs(dep) + ' (em ' + Math.round(dep - now) + ' min).', [
  {t: 'Esperar no ponto', fn: () => { vidaSkip(dep - now - 1, 'Esperando a ' + L.num + ' no ponto…', go) }},
  {t: 'Agora não', fn: () => {}}])
 else go()
}
function busBoard(o) {
 let R = RIDE, N = NET, L = N.lines[R.L], S = L.stops, V = VIDA, now = absNow()
 let dS = S[R.i].d, B = lineAt(L, dS), a = Math.atan2(R.dir ? -B[2] : B[2], R.dir ? -B[3] : B[3])
 if (o) rideTakeover(o, 0, 0, 0, 5, 0xffffff)
 else rideTakeover(null, B[0], B[1], a, 5, 0xffffff)
 if (!R.free) { R.paid = Math.round(BUS_FARE15 * (typeof conqBusFare === 'function' ? conqBusFare() : 1) * 100) / 100; DI.money -= R.paid; V.bu = now }
 vidaBurn(30); V.onBus = true
 R.path = rideLinePath(L, dS, S[R.j].d)
 if (!R.path) { rideLeave(x, t, yaw); return toast('Esse ônibus não está passando agora.') }
 // posição atual do ônibus no caminho (ele encostou no ponto)
 R.d = 0; R.v = 0; R.ph = 'ride'; R.dwell = 2.2; R.si = -1
 // pontos no caminho, na ordem
 let st = [], idx = []; if (R.j > R.i) for (let k = R.i + 1; k <= R.j; k++) idx.push(k); else for (let k = R.i - 1; k >= R.j; k--) idx.push(k)
 for (let k of idx) st.push({d: Math.abs(S[k].d - dS) * (R.path.len / Math.max(1, Math.abs(S[R.j].d - dS))), name: nodeTxt(N.nodes[S[k].n]), node: S[k].n, end: k === R.j})
 R.stops = st
 const origin=rideAt(R,0),dir=rideAt(R,5)
 x=origin.X;t=origin.Z;yaw=atan2(dir.X-x,dir.Z-t);seat()
 CAMO.a=0;cam.position.set(x-14*sin(yaw),y+6.7,-t+14*cos(yaw))
 vidaNote('🚌 Pegou a ' + L.num + ' (' + L.name + ')' + (R.free ? ' com bilhete único.' : ' · ' + fareTxt() + '.'))
 toast('🚌 Subiu na ' + L.num + (R.free ? ' · bilhete único' : ' · ' + fareTxt()) + ' · desce no ' + nodeTxt(N.nodes[S[R.j].n]))
 emit('RIDE_STARTED', {kind: 'bus', line: L.num})
 rideHud()
}

// ---------- táxi ----------
function taxiDriverPick() {
 let P = POP, l = P.workers.filter(r => { let T = TT[P.rTitle[r]]; return T && /^(Taxista|Motorista de aplicativo)$/.test(T.n) })
 if (!l.length) l = P.workers.filter(r => { let T = TT[P.rTitle[r]]; return T && /Motorista/.test(T.n) })
 // às vezes é alguém que você já conhece
 let known = l.filter(r => VIDA.rel[r])
 if (known.length && srand('taxiK', CLK.day, RIDE_SEQ) < .35) return known[Math.floor(srand('taxiK2', RIDE_SEQ) * known.length)]
 return l[Math.floor(srand('taxi', CLK.day, RIDE_SEQ, Math.floor(CLK.min)) * l.length)]
}
function taxiCall(dest) {
 if (!VIDA.on || !onFoot || RIDE) return
 if (casaIsOpen()) return toast('Saia de casa para chamar um táxi.')
 if (DI.money < TAXI_BAND + 2) return toast('Sem dinheiro para o táxi (bandeirada ' + moneyC(TAXI_BAND) + ').')
 let saved = {kind: carIndex, color: material(11).color.getHex()}
 RIDE = {id: ++RIDE_SEQ, kind: 'taxi', ph: 'wait', saved, t0: elapsed, dest: dest || null, tries: 0}
 taxiSpawn(RIDE)
 toast('🚕 Esperando o primeiro táxi que passar…')
 rideHud()
}
function taxiSpawn(R) {
 let q = near(x, t, true); R.curb = [q.X, q.Z]; R.tries++
 for (let k = 0; k < 6; k++) {
  let ang = srand('tx', R.id, R.tries, k) * Math.PI * 2, dd = 150 + srand('txd', R.id, k) * 80
  let a = near(x + Math.sin(ang) * dd, t + Math.cos(ang) * dd, true); if (!a || !a.s || Math.hypot(a.X - x, a.Z - t) < 90) continue
  R.key = 'taxi' + R.id + '_' + R.tries + '_' + k
  let ok = false
  try { ok = spawnCarLeg({key: R.key, rk: R.key, o: -1, leg: 0, f: 0, el: 5, dur: 1, A: [a.X, a.Z], Bp: R.curb, m: 2, car: {kind: TAXI_KIND, color: TAXI_COLOR, id: -77}, line: 'Táxi'}, true) } catch (e) {}
  if (ok) return true
 }
 R.key = null; return false
}
function taxiBoard(o) {
 let R = RIDE
 R.saved = rideSaveState()
 let q = near(x, t, true), a = q && q.s ? Math.atan2(q.s.sin, q.s.cos) : yaw
 if (o) rideTakeover(o, 0, 0, 0, TAXI_KIND, TAXI_COLOR); else { let lane = q.s && !q.s.one ? q.s.w * .46 : 0; rideTakeover(null, q.X + Math.cos(a) * lane, q.Z - Math.sin(a) * lane, a, TAXI_KIND, TAXI_COLOR) }
 R.driver = taxiDriverPick(); R.fare = TAXI_BAND; R.m100 = 0
 R.budget = Math.max(TAXI_BAND, DI.money)
 let nm = popName(R.driver)
 vidaNote('🚕 Entrou no táxi de ' + nm.full + '.')
 emit('RIDE_STARTED', {kind: 'taxi', driver: R.driver})
 if (R.dest) taxiGo(R.dest.X, R.dest.Z, R.dest.label)
 else { R.ph = 'pick'; say([[nm.first, 'Boa ' + (CLK.min < 12 * 60 ? 'dia' : CLK.min < 18 * 60 ? 'tarde' : 'noite') + '! Pra onde vamos? É só mostrar no mapa.']], () => taxiPickMap()) }
 rideHud()
}
function taxiPickMap() { if (!RIDE || RIDE.kind !== 'taxi') return; RIDE.ph = 'pick'; toast('🗺 Toque numa rua do mapa para escolher o destino'); if (!inMap) showMap() }
function taxiMapHint(q) {
 if (!RIDE || RIDE.kind !== 'taxi' || RIDE.ph !== 'pick') return
 let d = Math.hypot(q.X - x, q.Z - t) * 1.3, est = TAXI_BAND + Math.floor(d / 100) * TAXI_100
 $('jump').textContent = '🚕 Ir para ' + (q.s.name || 'via local') + ' · ~' + moneyC(est) + ' →'
}
function taxiGo(X, Z, label) {
 let R = RIDE
 let path = rideRoadPath([x, t], [X, Z], 60 / 3.6)
 if (!path || path.len < 40) { toast(path ? 'É logo ali: dá para ir a pé.' : 'O taxista não achou caminho até lá.'); R.ph = 'pick'; return false }
 R.path = path; R.d = 0; R.v = 0; R.ph = 'ride'; R.si = 0; R.stops = [{d: path.len, end: true}]; R.label = label; R.dwell = 0
 gpsSet11(X, Z, label, {noAsk: true, taxi: true})
 vidaPhone(false)
 let nm = popName(R.driver).first
 toast('🚕 ' + nm + ': "' + ['Fechado, vamos nessa!', 'Conheço um caminho bom.', 'Tranquilo, chego rapidinho.'][Math.floor(srand('tgo', R.id) * 3)] + '"')
 rideHud(); return true
}
{
 let tv = travel
 travel = function (index, pt) {
  if (RIDE && RIDE.kind === 'taxi' && RIDE.ph === 'pick') {
   let q = pt; if (!q) { let s = stops[index]; q = near(s[1], s[2], true, s[0]) }
   inMap = false; $('atlas').hidden = true; play()
   if (q && q.s) taxiGo(q.X, q.Z, q.s.name || (index !== undefined && stops[index] ? stops[index][0] : 'o destino'))
   return
  }
  return tv.apply(this, arguments)
 }
}
// destino já marcado no GPS: o táxi leva até lá
function taxiToTarget() { let T = VIDA.target; taxiCall(T ? {X: T.X, Z: T.Z, label: T.label} : null) }

// ---------- espera (a pé) e chegada do veículo ----------
function rideWaitTick() {
 let R = RIDE; if (!R || R.ph !== 'wait' || !running) return
 let waited = elapsed - R.t0
 let o = R.key ? flow.find(q => q.key === R.key) : null
 let target = R.kind === 'taxi' ? R.curb : (() => { let L = NET.lines[R.L], B = lineAt(L, L.stops[R.i].d); return [B[0], B[1]] })()
 if (o && o.x !== undefined && Math.hypot(o.x - target[0], o.z - target[1]) < 13) { R.took = true; R.kind === 'taxi' ? taxiBoard(o) : busBoard(o); return }
 if (R.kind === 'taxi' && !o && waited > 3 && R.tries < 4 && waited < 30) { taxiSpawn(R) }
 // ninguém passou: o próximo encosta direto
 if (waited > (R.kind === 'taxi' ? 32 : 26)) { if (o) { let i = flow.indexOf(o); if (i >= 0) flow.splice(i, 1) } R.kind === 'taxi' ? taxiBoard(null) : busBoard(null) }
}
function rideCancel() {
 let R = RIDE; if (!R) return
 if (R.ph === 'wait') { if (R.key) { let o = flow.find(q => q.key === R.key); if (o) o.gone = true } RIDE = null; rideHud(); return toast('Você desistiu de esperar.') }
 if (R.kind === 'taxi' && R.ph === 'pick') { R.fare = TAXI_BAND; R.d = 0; R.path = rideRoadPath([x, t], [x + 1, t + 1], 20) || {P: [[x, t], [x + .1, t]], cum: [0, .1], len: .1, v: [0, 0]}; R.ph = 'ride'; R.stops = [{d: 0, end: true}]; R.si = 0; rideArrive(R); return }
 if (R.kind === 'taxi' && R.ph === 'ride') { R.stops = [{d: Math.min(R.path.len, R.d + 18), end: true}]; R.si = 0; toast('🚕 "Encosto aqui na frente."'); return }
 if (R.kind === 'bus' && R.ph === 'ride' && R.dwell > 0 && R.si >= 0) { R.alight = true; R.dwell = 0; return rideArrive(R) }
 if (R.kind === 'bus' && R.ph === 'ride') { R.alight = true; let nx = R.stops[R.si] || R.stops[R.stops.length - 1]; toast('🔔 Parada solicitada: desce no ' + (nx.name || 'próximo ponto')) }
}
function rideToggleRate(R){
 if(R!==RIDE||R.ph!=='ride')return
 R.fast=R.fast===3?1:3
 rideHud()
 phoneClock(true)
}
function rideMenu() {
 let R = RIDE; if (!R) return
 let o = []
 if (R.kind === 'taxi' && R.ph === 'pick') o.push({t: '🗺 Escolher o destino no mapa', fn: taxiPickMap})
 if (R.ph === 'ride') o.push({t: (R.fast > 1 ? '▶ Velocidade normal' : '⏩ Acelerar o mundo (3×)'), fn: () => rideToggleRate(R)}, {t: '⏭ Pular até o destino', fn: rideSkip})
 if (R.kind === 'taxi' && R.driver !== undefined) o.push({t: '💬 Conversar com ' + popName(R.driver).first, fn: () => rideTalk(R.driver)})
 o.push({t: R.kind === 'bus' ? '🔔 Descer no próximo ponto' : R.ph === 'pick' ? 'Descer do táxi (paga a bandeirada)' : '✋ Parar aqui', fn: rideCancel})
 vidaAsk(R.kind === 'bus' ? '🚌 ' + R.line : '🚕 Táxi de ' + popName(R.driver).first, R.kind === 'taxi' ? 'Taxímetro: ' + moneyC(R.fare || TAXI_BAND) + ' · ' + moneyC(TAXI_100) + ' a cada 100 m' : 'Próximo ponto: ' + ((R.stops[R.si] || {}).name || '—'), o)
}
function rideTalk(r) {
 if (typeof aiTalkOpen === 'function') return aiTalkOpen(r, {where: 'no táxi, dirigindo'})
 vidaTalkMenu({res: r, X: x, Z: t})
}

// ---------- painel da viagem e botão de táxi ----------
function rideHud() {
 let h = $('rideHud')
 if (!h) {
  document.body.insertAdjacentHTML('beforeend', '<div id=rideHud hidden><div class=rt></div><div class=rb></div></div><button id=vTaxi hidden aria-label="Chamar táxi">🚕<small>TÁXI</small></button>')
  h = $('rideHud')
  for (let el of [h, $('vTaxi')]) { el.addEventListener('pointerdown', e => e.stopPropagation()); el.addEventListener('touchstart', e => e.stopPropagation(), {passive: true}) }
  $('vTaxi').onclick = e => { e.stopPropagation(); e.preventDefault(); if (VIDA.target && Math.hypot(VIDA.target.X - x, VIDA.target.Z - t) > 300) vidaAsk('🚕 Chamar um táxi', 'Bandeirada ' + moneyC(TAXI_BAND) + ' + ' + moneyC(TAXI_100) + ' a cada 100 m. O primeiro que passar encosta para você.', [{t: 'Ir para ' + VIDA.target.label, fn: taxiToTarget}, {t: 'Escolher o destino no mapa depois de entrar', fn: () => taxiCall(null)}, {t: 'Cancelar', fn: () => {}}]); else taxiCall(null) }
  h.querySelector('.rb').onclick = e => { let b = e.target.closest('button'); if (!b) return; e.stopPropagation(); let a = b.dataset.a, R = RIDE; if (!R) return
   if (a === 'fast') rideToggleRate(R); else if (a === 'skip') rideSkip(); else if (a === 'talk') rideTalk(R.driver); else if (a === 'stop') rideCancel(); else if (a === 'map') taxiPickMap(); rideHud() }
 }
 let R = RIDE
 h.hidden = !R || !VIDA.on
 if (R) {
  let top = '', btns = []
  if (R.ph === 'wait') { top = R.kind === 'bus' ? '🚌 Esperando a ' + R.line + ' chegar no ponto…' : '🚕 Esperando o primeiro táxi que passar…'; btns.push(['stop', 'Desistir']) }
  else if (R.kind === 'bus') {
   let nx = R.stops[Math.max(0, R.si)], left = R.path ? Math.max(0, (R.stops[R.stops.length - 1].d - R.d)) : 0
   top = '🚌 <b>' + R.line + '</b> · ' + (R.dwell > 0 ? 'parado no ponto' : R.v<.3&&R.red?'no semáforo':R.v<.3&&R.block?'aguardando passagem':Math.round(R.v * 3.6) + ' km/h') + ' · próximo: ' + (nx ? nx.name : '—') + (R.alight ? ' 🔔' : '') + ' · faltam ' + kmTxt(left)
   btns.push(['fast', R.fast > 1 ? '▶ Normal' : '⏩ Tempo 3×'], ['skip', '⏭ Pular'], ['stop', R.alight ? '🔔 Vai descer' : '🔔 Descer'])
  } else {
   let nm = popName(R.driver).first
   top = '🚕 ' + nm + ' · taxímetro <b>' + moneyC(R.fare || TAXI_BAND) + '</b>' + (R.ph === 'ride' ? ' · ' + Math.round(R.v * 3.6) + ' km/h · ' + kmTxt(Math.max(0, R.path.len - R.d)) + ' até ' + (R.label || 'o destino') : ' · escolha o destino')
   if (R.ph === 'pick') btns.push(['map', '🗺 Destino'])
   else btns.push(['fast', R.fast > 1 ? '▶ Normal' : '⏩ Tempo 3×'], ['skip', '⏭ Pular'])
   btns.push(['talk', '💬 ' + nm], ['stop', R.ph === 'pick' ? 'Descer' : '✋ Parar'])
  }
  if(R.fast===3&&R.ph==='ride')top='<b>Tempo 3×</b> · '+top
  let k = btns.map(b => b[1]).join()
  if(h.dataset.top!==top){h.dataset.top=top;h.querySelector('.rt').innerHTML=top}
  if (h.dataset.k !== k) { h.dataset.k = k; h.querySelector('.rb').innerHTML = btns.map(b => '<button data-a=' + b[0] + '>' + b[1] + '</button>').join('') }
 } else h.dataset.k = ''
}
function taxiBtnTick() {
 let b = $('vTaxi'); if (!b) { rideHud(); b = $('vTaxi') }
 let show = VIDA.on && running && onFoot && !RIDE && !casaIsOpen() && !inMap
 b.hidden = !show; if (!show) return
 let r = $('vRun'), rr = r && !r.hidden && r.getClientRects().length ? r.getBoundingClientRect() : null
 if (rr) { b.style.left = (rr.right + 8) + 'px'; b.style.top = rr.top + 'px' }
 else { let m = $('mini').getBoundingClientRect(); b.style.left = (m.right + 8) + 'px'; b.style.top = (m.top + 4) + 'px' }
}
{
 let st = document.createElement('style')
 st.textContent = `#rideHud{position:fixed;z-index:7;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);width:min(560px,94vw);background:#173B45f0;color:#F5EAD6;border:2px solid #E5B85B;border-radius:14px;padding:8px 10px;font:14px/1.35 Arial;box-shadow:0 4px 18px #0009}
#rideHud[hidden]{display:none}#rideHud .rt{margin-bottom:6px}#rideHud .rt b{color:#E5B85B}
#rideHud .rb{display:flex;flex-wrap:wrap;gap:6px}#rideHud button{min-height:44px;min-width:44px;padding:6px 12px;border-radius:10px;border:1px solid #E5B85B;background:#0d2a33;color:#F5EAD6;font:bold 14px Arial;cursor:pointer;touch-action:manipulation}
#rideHud button:active{background:#319879}
#vTaxi{position:fixed;z-index:6;width:46px;height:46px;border-radius:50%;border:2px solid #f2c230;background:#071824e6;color:#fff;font-size:19px;line-height:1;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 10px #0008;padding:0;touch-action:manipulation}
#vTaxi small{font:700 7px Arial;letter-spacing:.5px;margin-top:1px}#vTaxi[hidden]{display:none!important}
body:has(#panel:not([hidden])) #vTaxi,body:has(#atlas:not([hidden])) #vTaxi,body:has(#vPhone:not([hidden])) #vTaxi{display:none!important}
body:has(#atlas:not([hidden])) #rideHud{top:auto;bottom:8px}`
 document.head.appendChild(st)
}
// ---------- integração: menu "como ir", ponto de ônibus e o quadro do jogo ----------
{
 let tb = tripBoard
 tripBoard = function () {
  let V = VIDA, T = V.trip, l = T && T.op.legs[T.li]
  if (!l || l.k !== 'bus' || !NET) return tb.apply(this, arguments)
  busRideStart(NET.lines[l.L], l.dir, l.i, l.j)
 }
 let mm = modoMenu
 modoMenu = function (X, Z, label) { RIDE_MODO = {X, Z, label}; try { return mm.apply(this, arguments) } finally { RIDE_MODO = null } }
 let ask = vidaAsk
 vidaAsk = function (title, txt, opts) {
  if (typeof title === 'string' && title.indexOf('Como ir: ') === 0 && Array.isArray(opts) && RIDE_MODO && onFoot && !RIDE) {
   let T = RIDE_MODO, d = Math.hypot(T.X - x, T.Z - t) * 1.3, est = TAXI_BAND + Math.floor(d / 100) * TAXI_100
   opts = opts.concat([{t: '🚕 Táxi · ~' + moneyC(est) + ' · o primeiro que passar te leva', fn: () => taxiCall({X: T.X, Z: T.Z, label: T.label})}])
  }
  return ask.call(this, title, txt, opts)
 }
}
{
 let tk = vida15Tick
 vida15Tick = function (dt) { let r = tk.apply(this, arguments); try { rideWaitTick(); taxiBtnTick(); if (RIDE && RIDE.ph === 'wait' && (RIDE.hudT = (RIDE.hudT || 0) - dt) <= 0) { RIDE.hudT = .5; rideHud() } } catch (e) { console.error(e) } return r }
}
