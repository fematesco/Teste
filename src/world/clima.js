// ===================== P3 · clima e noite =====================
// Máquina de estados (ensolarado → nublado → garoa → chuva forte) com troca a cada 3 horas de jogo,
// sorteada pela semente da partida: a previsão do celular é a mesma coisa que vai acontecer.
// A troca é gradual (30 min de jogo). Efeitos: céu e luz (também o ciclo dia/noite, que o jogo
// não tinha), névoa, gotas instanciadas num único objeto (1 draw call), som de chuva, asfalto
// molhado mais escuro, aderência um pouco menor e GPS com previsão de chegada um pouco maior.
// Nada disso impede chegar ao destino: a noite é azulada e legível, a chuva é moderada.
const CL_ST = {
 sol: {n: 'Ensolarado', ic: '☀️', cloud: 0, rain: 0, temp: 0},
 nublado: {n: 'Nublado', ic: '⛅', cloud: .65, rain: 0, temp: -2},
 garoa: {n: 'Chuva leve', ic: '🌦️', cloud: .82, rain: .38, temp: -3},
 chuva: {n: 'Chuva forte', ic: '🌧️', cloud: 1, rain: 1, temp: -5}
}
const CL_MARKOV = {
 sol: [['sol', .7], ['nublado', .27], ['garoa', .03]],
 nublado: [['sol', .36], ['nublado', .4], ['garoa', .17], ['chuva', .07]],
 garoa: [['nublado', .45], ['garoa', .28], ['chuva', .2], ['sol', .07]],
 chuva: [['garoa', .45], ['chuva', .33], ['nublado', .22]]
}
const CL_SLOT = 180            // minutos de jogo por "período" de clima
const CL_FADE = 30             // minutos de jogo para a transição
var CLIMA = {wet: 0, hist: [], last: -1}
var CLIMA_FX = (() => { try { return localStorage.getItem('vidaClimaFx') || 'auto' } catch (e) { return 'auto' } })()
savePart('clima', () => ({wet: CLIMA.wet, hist: CLIMA.hist.slice(-14), last: CLIMA.last}),
 d => { CLIMA = Object.assign({wet: 0, hist: [], last: -1}, d || {}) }, () => { CLIMA = {wet: 0, hist: [], last: -1} })

// estado de um período (determinístico): começa em "sol" num ponto fixo e caminha pela cadeia
const CL_CACHE = new Map()
function climaSlotSt(slot) {
 if (slot < 0) return 'sol'
 if (CL_CACHE.has(slot)) return CL_CACHE.get(slot)
 // ancora a cada 64 períodos para não recalcular desde o início da partida
 let a = Math.floor(slot / 64) * 64, st = a === 0 ? 'sol' : climaAnchor(a)
 for (let s = a + 1; s <= slot; s++) { st = climaNext(st, s); if (!CL_CACHE.has(s)) CL_CACHE.set(s, st) }
 if (CL_CACHE.size > 4000) CL_CACHE.clear()
 CL_CACHE.set(slot, st)
 return st
}
function climaAnchor(a) { let r = srand('clAnc', a); return r < .55 ? 'sol' : r < .85 ? 'nublado' : r < .95 ? 'garoa' : 'chuva' }
function climaNext(st, s) {
 let r = srand('clima', s), acc = 0
 for (let [k, p] of CL_MARKOV[st]) { acc += p; if (r < acc) return k }
 return CL_MARKOV[st][0][0]
}
function climaAbs() { return typeof absNow === 'function' ? absNow() : CLK.day * 1440 + CLK.min }
function climaAt(abs) { return climaSlotSt(Math.floor(abs / CL_SLOT)) }
var CLIMA_FORCE = null       // só para testes e demonstração (não vai para o save)
function climaNow() { return CLIMA_FORCE || climaAt(climaAbs()) }
// mistura gradual entre o período anterior e o atual
function climaMix(abs) {
 if (CLIMA_FORCE && abs == null) { let F = CL_ST[CLIMA_FORCE]; return {cloud: F.cloud, rain: F.rain, temp: F.temp, st: CLIMA_FORCE, k: 1} }
 abs = abs ?? climaAbs()
 let s = Math.floor(abs / CL_SLOT), into = abs - s * CL_SLOT, A = CL_ST[climaSlotSt(s - 1)], B = CL_ST[climaSlotSt(s)]
 let k = Math.min(1, into / CL_FADE); k = k * k * (3 - 2 * k)
 const L = q => A[q] + (B[q] - A[q]) * k
 return {cloud: L('cloud'), rain: L('rain'), temp: L('temp'), st: climaSlotSt(s), k}
}
// luz do dia 0..1 (nascer ~5h30–6h40, pôr ~17h45–18h50)
function climaDay(min) {
 min = min ?? CLK.min
 const ss = (a, b, v) => { let q = Math.max(0, Math.min(1, (v - a) / (b - a))); return q * q * (3 - 2 * q) }
 return ss(330, 400, min) * (1 - ss(1065, 1130, min))
}
function climaTemp(abs) {
 abs = abs ?? climaAbs()
 let m = ((abs % 1440) + 1440) % 1440, day = Math.floor(abs / 1440), x = climaMix(abs)
 let curve = Math.cos((m - 900) / 1440 * 2 * Math.PI)   // mais quente às 15h
 return Math.round(26 + 4.5 * curve + x.temp + (srand('clT', day) - .5) * 4)
}
function climaPrev(n) {
 let out = [], s0 = Math.floor(climaAbs() / CL_SLOT)
 for (let i = 1; i <= n; i++) { let s = s0 + i, a = s * CL_SLOT; out.push({abs: a, st: climaSlotSt(s), temp: climaTemp(a + 60)}) }
 return out
}
function climaIc(st, min) { return st === 'sol' && climaDay(min) < .3 ? '🌙' : CL_ST[st].ic }
function climaNome(st, min) { return st === 'sol' && climaDay(min) < .3 ? 'Céu limpo' : CL_ST[st].n }
function climaTxt() { let st = climaNow(); return climaIc(st) + ' ' + climaNome(st) + ' · ' + climaTemp() + '°C' }
// efeitos de jogo
function climaGrip() { return 1 - .15 * Math.min(1, CLIMA.wet) }
function climaEta(onFootNow) { let r = climaMix().rain; return 1 + (onFootNow ? .08 : .12) * r }
function climaChovendo() { return climaMix().rain > .25 }

// ---------- visual ----------
const CLU = {tint: {value: new T.Color(1, 1, 1)}, gray: {value: 0}, hl: {value: 1}, wet: {value: 0}, time: {value: 0}, amt: {value: 0}, cpos: {value: new T.Vector3()}}
let clHemi = null, clRain = null, clSnd = null, clReady = false, clFogBase = .0032, clFogLast = -1
const CL_FOG = new T.Color(0xc0d2da), CL_FOG_RAIN = new T.Color(0x8d989f), CL_FOG_NIGHT = new T.Color(0x1a2333)
const CL_SUN = new T.Color(0xffdfaa), CL_SUN_DUSK = new T.Color(0xff9a5a), CL_MOON = new T.Color(0x9fb4ff)
const CL_NIGHT_TINT = new T.Color(.16, .2, .36), CL_DUSK_TINT = new T.Color(1.08, .78, .6)
function climaSetup() {
 if (clReady) return; clReady = true
 try {
  // céu: tom (noite/entardecer), cinza das nuvens e brilho do sol
  let M = sky.material
  M.uniforms.tint = CLU.tint; M.uniforms.gray = CLU.gray; M.uniforms.hl = CLU.hl
  M.fragmentShader = M.fragmentShader.replace('uniform sampler2D sky;', 'uniform sampler2D sky;uniform vec3 tint;uniform float gray,hl;')
   .replace('gl_FragColor=vec4(col+halo*vec3(.67,.39,.16),1.);', 'col=mix(col,vec3(dot(col,vec3(.3,.59,.11)))*vec3(.8,.85,.9),gray);col*=tint;gl_FragColor=vec4(col+halo*vec3(.67,.39,.16)*hl,1.);')
  M.needsUpdate = true
 } catch (e) { console.error(e) }
 try {
  // asfalto molhado: mais escuro (a rua mais que a calçada)
  let ob = surfaceMat.onBeforeCompile
  surfaceMat.onBeforeCompile = q => {
   ob(q); q.uniforms.wet = CLU.wet
   q.fragmentShader = 'uniform float wet;\n' + q.fragmentShader.replace('diffuseColor.rgb=ground;', 'ground*=1.-wet*(.12+.3*smoothstep(.18,.28,a));diffuseColor.rgb=ground;')
  }
  surfaceMat.needsUpdate = true
 } catch (e) { console.error(e) }
 clHemi = scene.children.find(o => o.isHemisphereLight) || null
 // gotas: um único LineSegments, posição calculada na GPU em volta da câmera
 let N = mobile ? 700 : 1600, off = new Float32Array(N * 6), kk = new Float32Array(N * 2)
 for (let i = 0; i < N; i++) { let a = Math.random(), b = Math.random(), c = Math.random(); off.set([a, b, c, a, b, c], i * 6); kk[i * 2] = 0; kk[i * 2 + 1] = 1 }
 let g = new T.BufferGeometry()
 g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 6), 3))
 g.setAttribute('off', new T.BufferAttribute(off, 3)); g.setAttribute('k', new T.BufferAttribute(kk, 1))
 let m = new T.ShaderMaterial({transparent: true, depthWrite: false, fog: false, uniforms: {time: CLU.time, amt: CLU.amt, cpos: CLU.cpos},
  vertexShader: 'uniform vec3 cpos;uniform float time,amt;attribute vec3 off;attribute float k;varying float vis;void main(){float box=46.,hgt=24.;vec3 p;p.xz=cpos.xz+(fract(off.xz-cpos.xz/box)-.5)*box;p.y=cpos.y-hgt*.45+fract(off.y-time*.42)*hgt;p.y-=k*.62;p.x+=k*.09;vis=step(off.z,amt);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader: 'varying float vis;void main(){if(vis<.5)discard;gl_FragColor=vec4(.78,.84,.92,.34);}'})
 clRain = new T.LineSegments(g, m); clRain.frustumCulled = false; clRain.renderOrder = 5; clRain.visible = false; scene.add(clRain)
}
function climaSound(r) {
 try {
  if (typeof ac === 'undefined' || !ac || !noiseBuffer || typeof mix === 'undefined' || !mix) return
  if (!clSnd) {
   let s = ac.createBufferSource(); s.buffer = noiseBuffer; s.loop = true
   let f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = .5
   let g = ac.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(mix); s.start(); clSnd = g
  }
  clSnd.gain.value += ((r * (typeof VIDA !== 'undefined' && VIDA.inOwn ? .03 : .1)) - clSnd.gain.value) * .05
 } catch (e) {}
}
const clTmp = new T.Color()
function climaFrame(dt) {
 if (!clReady) climaSetup()
 let fx = CLIMA_FX, off = fx === 'off'
 let x0 = off ? {cloud: 0, rain: 0} : climaMix(), d = off ? 1 : climaDay(), cloud = x0.cloud, rain = x0.rain
 // asfalto seca devagar depois da chuva (minutos de jogo)
 let gm = dt * (typeof clkRate === 'function' ? clkRate() : 1) / 60
 CLIMA.wet += ((rain > .05 ? Math.max(CLIMA.wet, rain) : 0) - CLIMA.wet) * Math.min(1, gm * (rain > .05 ? .2 : .012))
 CLU.wet.value = off ? 0 : Math.min(1, CLIMA.wet)
 islandNight.value=1-d
 streetLamps.emissiveIntensity=1.91*(1-d)
 if(streetPool){streetPool.mat.visible=d<.94&&window.GFX_BLK!==180;streetPool.mat.opacity=(1-d)*.42}
 skylineMesh.material.color.setRGB(.14+.86*d,.19+.81*d,.31+.69*d)
 let dusk = 4 * d * (1 - d)
 clTmp.copy(CL_NIGHT_TINT).lerp(new T.Color(1, 1, 1), d); if (dusk > 0) clTmp.lerp(CL_DUSK_TINT, dusk * .45 * (1 - cloud))
 clTmp.multiplyScalar(1 - .22 * cloud * d)
 CLU.tint.value.copy(clTmp); CLU.gray.value = cloud * .8; CLU.hl.value = d * (1 - cloud * .9)
 try {
  sun.intensity = 3.64 * d * (1 - .72 * cloud) + .32 * (1 - d)
  sun.color.copy(CL_MOON).lerp(CL_SUN, d); if (dusk > 0) sun.color.lerp(CL_SUN_DUSK, dusk * .5)
  if (clHemi) clHemi.intensity = 1.5 * (.27 + .73 * d) * (1 - .25 * cloud)
  scene.fog.color.copy(CL_FOG).lerp(CL_FOG_RAIN, Math.max(cloud * .6, rain)).lerp(CL_FOG_NIGHT, 1 - d)
  // a base repõe a densidade a cada quadro; se não repôs (chamada repetida), parte do último valor-base
  if (scene.fog.density !== clFogLast) clFogBase = scene.fog.density
  scene.fog.density = clFogLast = clFogBase * (1 + .9 * rain + .25 * cloud)
 } catch (e) {}
 let show = !off && fx !== 'simples' && window.GFX_CHUVA !== 'simples' && rain > .02 && !(typeof VIDA !== 'undefined' && VIDA.inOwn)
 if (clRain) { clRain.visible = show; if (show) { CLU.amt.value = rain; CLU.time.value = elapsed; CLU.cpos.value.copy(cam.position) } }
 climaSound(off ? 0 : rain)
 climaHud()
}
function climaHud() {
 let st = CLIMA_FX === 'off' ? 'sol' : climaNow(), el = document.getElementById('clIco')
 if (!el) { let c = document.getElementById('clk'); if (!c) return; c.insertAdjacentHTML('afterend', '<span id=clIco></span>'); el = document.getElementById('clIco') }
 let ic = climaIc(st); if (el.dataset.s !== ic) { el.dataset.s = ic; el.textContent = ' ' + ic; el.title = climaNome(st) }
}
let v6Draw20 = v6Draw
v6Draw = function (dt) { let r = v6Draw20.apply(this, arguments); try { climaFrame(dt) } catch (e) { console.error(e) } return r }
// aderência: menor com o asfalto molhado (só durante o passo da física)
let step20 = step
step = function (dt) { let g = spec.grip; spec.grip = g * climaGrip(); try { return step20.apply(this, arguments) } finally { spec.grip = g } }
// GPS: a chuva deixa a previsão de chegada um pouco maior
if (typeof gpsEtaMin === 'function') { let ge = gpsEtaMin; gpsEtaMin = function () { return ge.apply(this, arguments) * climaEta(onFoot) } }
if (typeof entEta === 'function') { let ee = entEta; entEta = function (d) { return Math.round(ee.apply(this, arguments) * climaEta(entMode() !== 'carro')) } }
// histórico do dia (vira notícia e fato)
subscribe('DAY_STARTED', () => {
 try {
  let y = CLK.day - 1, sts = []
  for (let s = 0; s < 8; s++) sts.push(climaSlotSt(Math.floor(y * 1440 / CL_SLOT) + s))
  let chuva = sts.filter(s => s === 'chuva').length, garoa = sts.filter(s => s === 'garoa').length
  CLIMA.hist.push({day: y, chuva, garoa, sol: sts.filter(s => s === 'sol').length}); CLIMA.hist = CLIMA.hist.slice(-14); CLIMA.last = y
 } catch (e) { console.error(e) }
})
// pedestre na chuva forte: humor cai um pouco (sem guarda-chuva no jogo)
setInterval(() => {
 try { if (typeof VIDA !== 'undefined' && VIDA.on && onFoot && !VIDA.inOwn && running && CLIMA_FX !== 'off' && climaMix().rain > .8) VIDA.humor = Math.max(0, VIDA.humor - .15) } catch (e) {}
}, 5000)

// ---------- celular: Hoje (clima e previsão) e Jogo (efeitos) ----------
PH_EXT.push((tab, h, {btn, acts}) => {
 if (tab === 'hoje' && VIDA.on) {
  let p = climaPrev(5), x = climaMix()
  h += '<div class=card><b>' + climaTxt() + '</b><br><small>' + (climaDay() < .3 ? 'Noite. ' : '') + (x.rain > .25 ? 'Pista molhada: o carro derrapa um pouco mais e as viagens demoram um pouco mais. ' : CLIMA.wet > .2 ? 'O asfalto ainda está molhado. ' : '') +
   'Previsão: ' + p.map(q => clockTxt(((q.abs % 1440) + 1440) % 1440) + ' ' + climaIc(q.st, ((q.abs % 1440) + 1440) % 1440 + 60) + ' ' + q.temp + '°').join(' · ') + '</small></div>'
 }
 if (tab === 'jogo') {
  h += '<h4>Clima e noite</h4><p><small>Completo: céu, luz do dia e da noite, chuva com gotas e som. Simples: sem gotas (mais leve no celular). Desligado: sempre dia claro e sem chuva.</small></p>'
  for (let [k, n] of [['auto', 'Completo'], ['simples', 'Simples'], ['off', 'Desligado']]) {
   h += btn('clFx' + k, (CLIMA_FX === k ? '● ' : '○ ') + n)
   acts['clFx' + k] = () => { CLIMA_FX = k; try { localStorage.setItem('vidaClimaFx', k) } catch (e) {} vidaTabs() }
  }
 }
 return h
})
