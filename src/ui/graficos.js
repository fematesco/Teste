// ===================== P4 · perfis gráficos =====================
// Três perfis (Econômico, Equilibrado, Alto) que mexem na resolução máxima, no piso da resolução
// adaptativa, nas sombras, no número de carros e pedestres visíveis, no alcance da visão (neblina,
// câmera e quarteirões detalhados) e nas gotas de chuva. "Automático" escolhe pelo aparelho
// (placa de vídeo, memória, núcleos, celular) e, se o jogo ficar pesado por um tempo, desce um
// nível e avisa (nunca sobe sozinho, para não ficar trocando). Preferência fica no aparelho
// (localStorage), não no save: o mesmo save roda leve no celular e bonito no computador.
const GFX_PERFIS = {
 economico: {n: 'Econômico', pr: 1, gqmin: .5, sombra: 0, cars: 20, peds: 24, fog: 1.5, far: 650, blk: 180, chuva: 'simples',
  txt: 'Para celulares simples e computadores sem placa de vídeo: sem sombras, menos gente e carros, visão mais curta, chuva sem gotas.'},
 equilibrado: {n: 'Equilibrado', pr: 1.5, gqmin: .6, sombra: 1024, cars: 32, peds: 40, fog: 1, far: 950, blk: 235, chuva: 'auto',
  txt: 'O padrão: sombras, trânsito e movimento normais.'},
 alto: {n: 'Alto', pr: 2, gqmin: .75, sombra: 2048, cars: 44, peds: 56, fog: .85, far: 1200, blk: 285, chuva: 'auto',
  txt: 'Para computadores com placa de vídeo: imagem mais nítida, sombras finas, mais vida na rua e visão mais longe.'}
}
const GFX_ORDEM = ['economico', 'equilibrado', 'alto']
var GFX = (() => { let d = {modo: 'auto', auto: null, info: ''}; try { Object.assign(d, JSON.parse(localStorage.getItem('vidaGfx') || '{}')) } catch (e) {} return d })()
function gfxSalva() { try { localStorage.setItem('vidaGfx', JSON.stringify({modo: GFX.modo, auto: GFX.auto})) } catch (e) {} }
function gfxDetecta() {
 let gpu = ''
 try { let gl = ren.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info'); gpu = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '' } catch (e) {}
 let mem = navigator.deviceMemory || 4, cores = navigator.hardwareConcurrency || 4, px = screen.width * screen.height * (devicePixelRatio || 1) ** 2
 GFX.info = (gpu || 'placa de vídeo desconhecida') + ' · ' + mem + ' GB · ' + cores + ' núcleos' + (mobile ? ' · celular/tablet' : '')
 if (/swiftshader|llvmpipe|software|basic render|microsoft basic/i.test(gpu)) return 'economico'
 if (mobile) return mem <= 3 || cores <= 4 ? 'economico' : 'equilibrado'
 if (mem >= 8 && cores >= 8 && /nvidia|geforce|rtx|radeon rx|apple m\d|arc a/i.test(gpu) && px < 9e6) return 'alto'
 if (mem <= 2 || cores <= 2) return 'economico'
 return 'equilibrado'
}
function gfxAtual() { return GFX.modo === 'auto' ? (GFX.auto || (GFX.auto = gfxDetecta())) : GFX.modo }
function gfxAplica() {
 let k = gfxAtual(), P = GFX_PERFIS[k] || GFX_PERFIS.equilibrado
 window.GFX_PR = P.pr; window.GFX_GQMIN = P.gqmin; window.GFX_CARS = P.cars; window.GFX_PEDS = P.peds; window.GFX_FOG = P.fog; window.GFX_BLK = P.blk; window.GFX_CHUVA = P.chuva
 try {
  sun.castShadow = P.sombra > 0
  if (P.sombra && sun.shadow.mapSize.x !== P.sombra) { if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null } sun.shadow.mapSize.setScalar(mobile ? Math.min(P.sombra, 1024) : P.sombra) }
  cam.far = P.far; cam.updateProjectionMatrix()
  if (typeof gq !== 'undefined' && gq < P.gqmin) { gq = P.gqmin; window.gq = gq }
  resize()
  lastBlock = ''               // refaz os quarteirões detalhados com o novo raio
 } catch (e) { console.error(e) }
 document.body.dataset.gfx = k
 emit('GFX_PROFILE', {perfil: k, modo: GFX.modo})
}
function gfxEscolhe(modo) { GFX.modo = modo; if (modo === 'auto') GFX.auto = gfxDetecta(); gfxSalva(); gfxAplica() }
// vigia: no automático, se ficar abaixo de ~20 quadros/s por 12 s seguidos, desce um nível
const GFX_VIGIA = {acc: 0, n: 0, ruim: 0, avisou: 0}
function gfxVigia(dt) {
 if (GFX.modo !== 'auto' || !running || !(dt > 0)) return
 let V = GFX_VIGIA; V.acc += dt; V.n++
 if (V.acc < 4) return
 let fps = V.n / V.acc; V.acc = V.n = 0; GFX.fps = Math.round(fps * 10) / 10
 if (fps < (GFX.auto === 'alto' ? 24 : 17)) V.ruim++; else V.ruim = 0
 let i = GFX_ORDEM.indexOf(gfxAtual())
 if (V.ruim >= 3 && i > 0) {
  V.ruim = 0; GFX.auto = GFX_ORDEM[i - 1]; gfxSalva(); gfxAplica()
  toast('⚙️ Gráficos no ' + GFX_PERFIS[GFX.auto].n + ' para o jogo ficar mais leve (dá para trocar em Jogo → Gráficos).')
 }
}
let v6Draw40 = v6Draw
v6Draw = function (dt) { let r = v6Draw40.apply(this, arguments); try { gfxVigia(dt>0?realFrameDt:0) } catch (e) {} return r }
gfxAplica()

PH_EXT.push((tab, h, {btn, acts}) => {
 if (tab !== 'jogo') return h
 let k = gfxAtual()
 h += '<h4>Gráficos</h4><p><small>Agora: <b>' + GFX_PERFIS[k].n + '</b>' + (GFX.modo === 'auto' ? ' (automático)' : '') + '. ' + GFX_PERFIS[k].txt + (GFX.fps ? ' Medido: ' + String(GFX.fps).replace('.', ',') + ' quadros/s.' : '') + '</small></p>'
 for (let m of ['auto'].concat(GFX_ORDEM)) {
  h += btn('gfx' + m, (GFX.modo === m ? '● ' : '○ ') + (m === 'auto' ? 'Automático' : GFX_PERFIS[m].n))
  acts['gfx' + m] = () => { gfxEscolhe(m); vidaTabs() }
 }
 if (GFX.info) h += '<p><small>Aparelho: ' + GFX.info.replace(/[<>&]/g, '') + '</small></p>'
 return h
})
