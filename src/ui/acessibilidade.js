// ===================== P4 · acessibilidade =====================
// Opções do aparelho (localStorage, não vão para o save), em ☰ → Jogo → Acessibilidade:
// • texto maior (115% ou 130%) nos painéis, falas e avisos;
// • alto contraste (fundo sólido, texto branco, botões com borda amarela, foco bem visível);
// • reduzir movimento (sem animações e transições da interface, chuva sem gotas, câmera sem balanço);
// • legendas de sons (efeitos, ambiente, chuva, música dos eventos) num quadro no canto;
// • avisos ficam mais tempo na tela;
// • teclas remapeáveis para as ações principais;
// • leitor de tela: região "ao vivo" que repete avisos e notas, papéis de diálogo nos painéis,
//   nomes nos botões só de ícone, e escolha das opções das perguntas pelos números 1 a 9.
var A11Y = (() => { let d = {txt: 1, contraste: false, calma: false, legendas: false, avisos: false, teclas: {}}; try { Object.assign(d, JSON.parse(localStorage.getItem('vidaA11y') || '{}')) } catch (e) {} return d })()
function a11ySalva() { try { localStorage.setItem('vidaA11y', JSON.stringify(A11Y)) } catch (e) {} }
document.head.insertAdjacentHTML('beforeend', `<style id=a11yCss>
body.a11y-t115 :is(#vPhone,#vAsk,#manP,#v6say,#v6toast,#v6obj,#vGps,#a11yLeg){zoom:1.15}
body.a11y-t130 :is(#vPhone,#vAsk,#manP,#v6say,#v6toast,#v6obj,#vGps,#a11yLeg){zoom:1.3}
body.a11y-alto :is(#vPhone,#vAsk,#manP,#v6say,#v6toast,#v6obj,#vGps,.card){background:#000!important;color:#fff!important;opacity:1!important;border-color:#ffd400!important}
body.a11y-alto :is(#vPhone,#vAsk,#manP,#v6say,#v6toast,#v6obj) :is(small,i,span,p){color:#fff!important;opacity:1!important}
body.a11y-alto button{outline:2px solid #ffd400!important;outline-offset:-2px}
body.a11y-alto :focus-visible{outline:4px solid #00e5ff!important;outline-offset:2px}
body.a11y-calma *,body.a11y-calma *::before,body.a11y-calma *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
#a11yLive{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
#a11yLeg{position:fixed;left:12px;bottom:170px;z-index:60;max-width:min(320px,70vw);font:13px/1.35 system-ui,sans-serif;pointer-events:none}
#a11yLeg div{background:rgba(0,0,0,.78);color:#fff;border-left:3px solid #E5B85B;border-radius:6px;padding:3px 8px;margin-top:4px}
:focus-visible{outline:3px solid #E5B85B;outline-offset:2px}
</style>`)
document.body.insertAdjacentHTML('beforeend', '<div id=a11yLive aria-live=polite role=status></div><div id=a11yLeg aria-hidden=true></div>')
function a11yAplica() {
 let c = document.body.classList
 c.toggle('a11y-t115', A11Y.txt === 1.15); c.toggle('a11y-t130', A11Y.txt === 1.3)
 c.toggle('a11y-alto', !!A11Y.contraste); c.toggle('a11y-calma', !!A11Y.calma)
 if (A11Y.calma) window.GFX_CHUVA = 'simples'
 else if (typeof gfxAtual === 'function') window.GFX_CHUVA = GFX_PERFIS[gfxAtual()].chuva
 a11yRotulos()
}
// ---------- leitor de tela ----------
let a11yUlt = ''
function a11yFala(txt) {
 if (!txt || txt === a11yUlt) return
 a11yUlt = txt
 let el = document.getElementById('a11yLive'); if (!el) return
 el.textContent = ''; setTimeout(() => { el.textContent = String(txt).replace(/<[^>]+>/g, '') }, 30)
}
function a11yRotulos() {
 const rot = {vAsk: 'Pergunta do jogo', vPhone: 'Celular', manP: 'Tarefa manual', casa: 'Dentro de casa'}
 for (let id in rot) { let el = document.getElementById(id); if (el && !el.getAttribute('role')) { el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', rot[id]) } }
 for (let b of document.querySelectorAll('button:not([aria-label])')) {
  let t = (b.textContent || '').trim()
  if (!t || t.length <= 2) { let n = b.title || b.id || ''; if (n) b.setAttribute('aria-label', n) }
 }
}
setInterval(() => { try { a11yRotulos() } catch (e) {} }, 4000)
{
 let t0 = toast
 toast = function (txt, ms) { if (A11Y.avisos) ms = Math.max(ms || 2600, 6000); try { a11yFala(txt) } catch (e) {} return t0.call(this, txt, ms) }
 let n0 = vidaNote
 vidaNote = function (txt) { let r = n0.apply(this, arguments); try { a11yFala(txt) } catch (e) {} return r }
 let b0 = big
 big = function (a, b, ms) { if (A11Y.avisos) ms = Math.max(ms || 2600, 6000); try { a11yFala(a + (b ? '. ' + b : '')) } catch (e) {} return b0.call(this, a, b, ms) }
}
// perguntas: números 1 a 9 escolhem a opção (e o foco vai para a primeira)
addEventListener('keydown', e => {
 let box = document.getElementById('vAsk'); if (!box || box.hidden) return
 let n = +e.key; if (!(n >= 1 && n <= 9)) return
 let bs = [...document.querySelectorAll('#vAskO button')].filter(b => !b.disabled)
 if (bs[n - 1]) { e.preventDefault(); e.stopPropagation(); bs[n - 1].click() }
}, true)
new MutationObserver(() => {
 let box = document.getElementById('vAsk'); if (!box || box.hidden) return
 let t = document.getElementById('vAskT'); if (t) a11yFala(t.textContent)
 let b = box.querySelector('#vAskO button:not([disabled])'); if (b && document.activeElement !== b && !box.contains(document.activeElement)) b.focus({preventScroll: true})
}).observe(document.body, {subtree: true, attributes: true, attributeFilter: ['hidden']})
// ---------- legendas de sons ----------
const A11Y_SONS = {coin: '💰 moedas', ok: '✔️ confirmação', door: '🚪 porta', horn: '📯 buzina', splat: '💥 pancada', bad: '⚠️ erro', throw: '💨 arremesso'}
const a11yLegT = new Map()
function a11yLegenda(txt, ms) {
 if (!A11Y.legendas || !txt) return
 let now = performance.now(); if (now - (a11yLegT.get(txt) || 0) < 2500) return
 a11yLegT.set(txt, now)
 let box = document.getElementById('a11yLeg'); if (!box) return
 let d = document.createElement('div'); d.textContent = '[' + txt + ']'; box.appendChild(d)
 while (box.children.length > 4) box.firstChild.remove()
 setTimeout(() => d.remove(), ms || 3200)
}
{ let s0 = sfx; sfx = function (type) { try { if (A11Y_SONS[type]) a11yLegenda(A11Y_SONS[type]) } catch (e) {} return s0.apply(this, arguments) } }
// ---------- teclas remapeáveis ----------
// A11Y.teclas: tecla nova → tecla original. Traduz antes dos controles do jogo.
const A11Y_ACOES = [['w', 'Acelerar / andar para a frente'], ['s', 'Frear / ré'], ['a', 'Virar à esquerda'], ['d', 'Virar à direita'], ['f', 'Ação / interagir'], ['v', 'Celular'], ['m', 'Mapa'], ['p', 'Pausa'], ['c', 'Câmera'], ['n', 'Som liga/desliga']]
let a11yCaptura = null
function a11yTeclaDe(orig) { for (let k in A11Y.teclas) if (A11Y.teclas[k] === orig) return k; return orig }
for (let tipo of ['keydown', 'keyup']) addEventListener(tipo, e => {
 if (e.__a11y) return
 let k = (e.key || '').toLowerCase()
 if (a11yCaptura && tipo === 'keydown') {
  e.preventDefault(); e.stopImmediatePropagation()
  let orig = a11yCaptura; a11yCaptura = null
  if (k !== 'escape' && k.length >= 1) {
   for (let q in A11Y.teclas) if (A11Y.teclas[q] === orig || q === k) delete A11Y.teclas[q]
   if (k !== orig) A11Y.teclas[k] = orig
   a11ySalva(); toast('Tecla de "' + A11Y_ACOES.find(q => q[0] === orig)[1] + '": ' + k.toUpperCase())
  }
  try { vidaTabs() } catch (er) {}
  return
 }
 let orig = A11Y.teclas[k]
 if (!orig) return
 let tg = e.target; if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA')) return
 e.preventDefault(); e.stopImmediatePropagation()
 let ev = new KeyboardEvent(tipo, {key: orig, code: 'Key' + orig.toUpperCase(), bubbles: true, cancelable: true, repeat: e.repeat})
 ev.__a11y = true; (tg || window).dispatchEvent(ev)
}, true)
a11yAplica()

// ---------- celular: Jogo → Acessibilidade ----------
PH_EXT.push((tab, h, {btn, acts}) => {
 if (tab !== 'jogo') return h
 const op = (id, on, txt, fn) => { h += btn(id, (on ? '☑ ' : '☐ ') + txt); acts[id] = () => { fn(); a11ySalva(); a11yAplica(); vidaTabs() } }
 h += '<h4>Acessibilidade</h4><p><small>Valem só neste aparelho. Nas perguntas, as teclas 1 a 9 escolhem a opção.</small></p>'
 for (let [v, n] of [[1, 'Texto normal'], [1.15, 'Texto maior (115%)'], [1.3, 'Texto bem maior (130%)']]) { h += btn('a11t' + v, (A11Y.txt === v ? '● ' : '○ ') + n); acts['a11t' + v] = () => { A11Y.txt = v; a11ySalva(); a11yAplica(); vidaTabs() } }
 op('a11c', A11Y.contraste, 'Alto contraste', () => { A11Y.contraste = !A11Y.contraste })
 op('a11m', A11Y.calma, 'Reduzir movimento (sem animações, chuva sem gotas)', () => { A11Y.calma = !A11Y.calma })
 op('a11l', A11Y.legendas, 'Legendas de sons', () => { A11Y.legendas = !A11Y.legendas })
 op('a11a', A11Y.avisos, 'Avisos ficam mais tempo na tela', () => { A11Y.avisos = !A11Y.avisos })
 if (!mobile) {
  h += '<p><small><b>Teclas</b> (toque no botão e aperte a tecla nova; Esc cancela):</small></p>'
  for (let [o, n] of A11Y_ACOES) { h += btn('a11k' + o, (a11yCaptura === o ? '⌨️ aperte a tecla… · ' : '') + n + ': ' + a11yTeclaDe(o).toUpperCase()); acts['a11k' + o] = () => { a11yCaptura = o; vidaTabs() } }
  if (Object.keys(A11Y.teclas).length) { h += btn('a11k0', '↺ Voltar às teclas originais'); acts.a11k0 = () => { A11Y.teclas = {}; a11ySalva(); vidaTabs() } }
 }
 return h
})
