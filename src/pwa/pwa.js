// ===== P4 · PWA: instalar o jogo e jogar offline =====
// Só funciona servido por http(s) (GitHub Pages, servidor local). Em file:// ou no artefato não faz nada.
// O manifest e o sw.js são gerados pelo tools/build.py ao lado do index.html.
var PWA = {ok: false, prompt: null, instalado: false, estado: 'indisponível'}
;(function () {
 if (!/^https?:$/.test(location.protocol) || window.PWA_OFF) { PWA.estado = 'só funciona pela internet (http/https)'; return }
 let liga = () => fetch('manifest.webmanifest', {method: 'HEAD', cache: 'no-store'}).then(r => {
  if (!r.ok) { PWA.estado = 'manifest não encontrado'; return }
  let add = (tag, at) => { let el = document.createElement(tag); for (let k in at) el.setAttribute(k, at[k]); document.head.appendChild(el) }
  add('link', {rel: 'manifest', href: 'manifest.webmanifest'})
  add('meta', {name: 'theme-color', content: '#0d2433'})
  add('link', {rel: 'apple-touch-icon', href: 'icons/icone-192.png'})
  if (!('serviceWorker' in navigator) || !window.isSecureContext) { PWA.estado = 'navegador sem modo offline'; return }
  return navigator.serviceWorker.register('sw.js').then(reg => {
   PWA.ok = true; PWA.reg = reg; PWA.estado = 'pronto para jogar offline'
   if (typeof emit === 'function') emit('PWA_READY', {})
  })
 }).catch(e => { PWA.estado = 'erro: ' + String(e && e.message || e).slice(0, 60) })
 if (document.readyState === 'complete') liga(); else addEventListener('load', liga)
})()
addEventListener('beforeinstallprompt', e => { e.preventDefault(); PWA.prompt = e })
addEventListener('appinstalled', () => { PWA.prompt = null; PWA.instalado = true; if (typeof toast === 'function') toast('Jogo instalado ✓') })
if (window.matchMedia && matchMedia('(display-mode: standalone)').matches) PWA.instalado = true
function pwaInstala() {
 if (!PWA.prompt) return false
 let p = PWA.prompt; PWA.prompt = null
 p.prompt(); if (p.userChoice) p.userChoice.then(c => { if (c.outcome === 'accepted') PWA.instalado = true; if (typeof vidaTabs === 'function') vidaTabs() })
 return true
}
PH_EXT.push((tab, h, {btn, acts}) => {
 if (tab !== 'jogo') return h
 h += '<h4>Instalar e offline</h4><p><small>' + (PWA.instalado ? 'Instalado neste aparelho. ' : '') + 'Situação: ' + PWA.estado + '.' + (PWA.ok ? ' O jogo fica guardado no aparelho e abre sem internet (a conversa por IA precisa de internet).' : '') + '</small></p>'
 if (PWA.prompt) { h += btn('pwainst', '📲 Instalar o jogo'); acts.pwainst = () => { pwaInstala() } }
 else if (PWA.ok && !PWA.instalado) h += '<p><small>Para instalar, use o menu do navegador: “Instalar app” ou “Adicionar à tela inicial”.</small></p>'
 return h
})
