// ===================== P4 · áudio ambiente =====================
// Camadas geradas na hora (Web Audio, sem arquivos): mar perto da água (ondas que vêm e vão),
// rumor da cidade (cresce com carros e gente por perto, cai de madrugada), pássaros de manhã e à
// tarde, grilos à noite, e nos eventos do Calendário da Ilha: multidão e, nos festivos, batucada.
// Volume próprio (Jogo → Som ambiente) e legendas quando a opção de acessibilidade está ligada.
var AMB = {ok: false, vol: (() => { try { let v = localStorage.getItem('vidaAmb'); return v == null ? 60 : +v } catch (e) { return 60 } })(), t: 0, mar: 0, cid: 0, ev: null, prox: 0, bat: 0}
function ambNoise(f, type, q) {
 let s = ac.createBufferSource(); s.buffer = noiseBuffer; s.loop = true; s.playbackRate.value = .5 + Math.random() * .1
 let b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q) b.Q.value = q
 let g = ac.createGain(); g.gain.value = 0
 s.connect(b); b.connect(g); g.connect(AMB.bus); s.start()
 return {s, b, g}
}
function ambSetup() {
 if (AMB.ok || typeof ac === 'undefined' || !ac || !mix || !noiseBuffer) return
 AMB.bus = ac.createGain(); AMB.bus.gain.value = AMB.vol / 100; AMB.bus.connect(mix)
 AMB.L = {mar: ambNoise(420, 'lowpass', .5), cid: ambNoise(170, 'lowpass', .4), gente: ambNoise(700, 'bandpass', .8)}
 AMB.ok = true
}
// água por perto: amostra o terreno em volta (abaixo do nível do mar = água)
function ambPertoAgua(X, Z) {
 let n = 0
 for (let r of [35, 80, 140]) for (let k = 0; k < 8; k++) { let a = k / 8 * Math.PI * 2; if (base(X + Math.cos(a) * r, Z + Math.sin(a) * r) < -.25) n += r === 35 ? 1.5 : r === 80 ? 1 : .5 }
 return Math.min(1, n / 10)
}
function ambDia() { let m = CLK.min; return {manha: m >= 330 && m < 600, tarde: m >= 900 && m < 1080, noite: m >= 1140 || m < 300, madrugada: m >= 60 && m < 300} }
// um pássaro: 2 a 4 notas rápidas com deslize de frequência
function ambPassaro(k) {
 let now = ac.currentTime, f0 = 2200 + Math.random() * 2400, n = 2 + (Math.random() * 3 | 0)
 for (let i = 0; i < n; i++) {
  let o = ac.createOscillator(), g = ac.createGain(), t0 = now + i * (.09 + Math.random() * .05)
  o.type = 'sine'; o.frequency.setValueAtTime(f0 * (1 + (Math.random() - .5) * .3), t0); o.frequency.exponentialRampToValueAtTime(f0 * (1.2 + Math.random() * .5), t0 + .07)
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.05 * k, t0 + .012); g.gain.exponentialRampToValueAtTime(.0005, t0 + .09)
  o.connect(g); g.connect(AMB.bus); o.start(t0); o.stop(t0 + .12)
 }
}
// grilo: rajadas curtas num tom agudo
function ambGrilo(k) {
 let now = ac.currentTime, f = 4200 + Math.random() * 500
 for (let i = 0; i < 3; i++) {
  let o = ac.createOscillator(), g = ac.createGain(), t0 = now + i * .045
  o.type = 'triangle'; o.frequency.value = f
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.018 * k, t0 + .008); g.gain.linearRampToValueAtTime(0, t0 + .03)
  o.connect(g); g.connect(AMB.bus); o.start(t0); o.stop(t0 + .04)
 }
}
// batucada simples (surdo, caixa e tamborim) para eventos festivos
function ambBatida(k, i) {
 let now = ac.currentTime, pos = i % 8
 const golpe = (f, dur, v, tipo, ruido) => {
  let g = ac.createGain(); g.connect(AMB.bus)
  g.gain.setValueAtTime(v * k, now); g.gain.exponentialRampToValueAtTime(.0004, now + dur)
  if (ruido) { let s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = noiseBuffer; b.type = 'highpass'; b.frequency.value = f; s.connect(b); b.connect(g); s.start(now, Math.random()); s.stop(now + dur) }
  else { let o = ac.createOscillator(); o.type = tipo || 'sine'; o.frequency.setValueAtTime(f * 1.6, now); o.frequency.exponentialRampToValueAtTime(f, now + .05); o.connect(g); o.start(now); o.stop(now + dur) }
 }
 if (pos === 3 || pos === 7) golpe(62, .45, .22)                  // surdo de marcação
 if (pos === 1 || pos === 5) golpe(110, .18, .07)
 golpe(3200, .05, pos % 2 ? .035 : .055, null, true)              // ganzá/caixa
 if (pos === 0 || pos === 2 || pos === 6) golpe(880, .07, .05, 'square') // tamborim
}
function ambFrame(dt) {
 if (typeof ac === 'undefined' || !ac || ac.state !== 'running') return
 if (!AMB.ok) ambSetup(); if (!AMB.ok) return
 let now = ac.currentTime, on = running && !muted && AMB.vol > 0 && !(typeof CASA !== 'undefined' && CASA.open)
 AMB.t += dt
 // a cada ~0,7 s: recalcula onde está
 if (AMB.t > .7) {
  AMB.t = 0
  AMB.mar = ambPertoAgua(x, t)
  let nc = 0, nw = 0; try { for (let o of flow) if (!o.static && Math.hypot(o.x - x, o.z - t) < 120) nc++; for (let q of walkers) if (Math.hypot(q.X - x, q.Z - t) < 80) nw++ } catch (e) {}
  let D = ambDia()
  AMB.cid = Math.min(1, (nc * .05 + nw * .025)) * (D.madrugada ? .3 : 1)
  AMB.ev = null; try { if (typeof calAtivoPerto === 'function') AMB.ev = calAtivoPerto(180) } catch (e) {}
  AMB.D = D
  if (on && typeof a11yLegenda === 'function') {
   if (AMB.mar > .35) a11yLegenda('🌊 ondas do mar')
   if (AMB.ev) a11yLegenda(['orla', 'quermesse', 'varzea'].includes(AMB.ev.def) ? '🥁 batucada e conversa' : '🗣️ conversa de muita gente')
   if (D.noite && AMB.mar < .5) a11yLegenda('🦗 grilos')
   try { if (typeof climaMix === 'function' && climaMix().rain > .3) a11yLegenda('🌧️ chuva') } catch (e) {}
  }
 }
 let k = on ? 1 : 0, ond = .55 + .45 * Math.sin(now * Math.PI * 2 / 7.5) ** 2
 AMB.L.mar.g.gain.setTargetAtTime(k * .22 * AMB.mar * ond, now, .3)
 AMB.L.cid.g.gain.setTargetAtTime(k * .1 * AMB.cid, now, .8)
 AMB.L.gente.g.gain.setTargetAtTime(k * (AMB.ev ? .07 : 0), now, .8)
 if (!on) return
 let D = AMB.D || ambDia(), devagar = onFoot || (typeof speed !== 'undefined' && Math.abs(speed) < 5)
 if ((D.manha || D.tarde) && devagar && AMB.cid < .7) { AMB.prox -= dt; if (AMB.prox <= 0) { AMB.prox = (D.manha ? .5 : 1.4) + Math.random() * 2.2; ambPassaro(D.manha ? 1 : .6) } }
 else if (D.noite && devagar) { AMB.prox -= dt; if (AMB.prox <= 0) { AMB.prox = .6 + Math.random() * .9; ambGrilo(1 - AMB.cid * .6) } }
 if (AMB.ev && ['orla', 'quermesse', 'varzea'].includes(AMB.ev.def)) {
  let d = Math.hypot(AMB.ev.X - x, AMB.ev.Z - t), kk = Math.max(0, 1 - d / 180)
  AMB.bat -= dt; if (AMB.bat <= 0 && kk > 0) { AMB.bat += 60 / 104 / 2; AMB.passo = (AMB.passo || 0) + 1; ambBatida(kk, AMB.passo) }
 }
}
let v6Draw41 = v6Draw
v6Draw = function (dt) { let r = v6Draw41.apply(this, arguments); try { ambFrame(dt) } catch (e) { console.error(e) } return r }

PH_EXT.push((tab, h, {btn, acts}) => {
 if (tab !== 'jogo') return h
 h += '<h4>Som ambiente</h4><p><small>Mar, cidade, pássaros, grilos e a festa dos eventos. Volume: <b>' + AMB.vol + '%</b></small></p>'
 for (let v of [0, 30, 60, 100]) { h += btn('amb' + v, (AMB.vol === v ? '● ' : '○ ') + (v ? v + '%' : 'Desligado')); acts['amb' + v] = () => { AMB.vol = v; try { localStorage.setItem('vidaAmb', v) } catch (e) {} if (AMB.bus) AMB.bus.gain.value = v / 100; vidaTabs() } }
 return h
})
