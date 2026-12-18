// Vida na Ilha · service worker (gerado pelo tools/build.py; não edite o da raiz)
// Guarda o jogo para abrir sem internet. Nunca guarda ai.config.local.js nem chamadas da IA.
const CACHE = 'vida-na-ilha-__VERSAO__'
const ARQS = ['./', 'index.html', 'vida-na-ilha-sem-ia.html', 'manifest.webmanifest', 'icons/icone-192.png', 'icons/icone-512.png']
self.addEventListener('install', e => {
 e.waitUntil(caches.open(CACHE).then(c => Promise.all(ARQS.map(a => c.add(new Request(a, {cache: 'reload'})).catch(() => null)))).then(() => self.skipWaiting()))
})
self.addEventListener('activate', e => {
 e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('vida-na-ilha-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()))
})
self.addEventListener('fetch', e => {
 const r = e.request, u = new URL(r.url)
 if (r.method !== 'GET' || u.origin !== location.origin) return
 if (/ai\.config\.local\.js$/.test(u.pathname)) return
 // páginas: rede primeiro (pega versão nova), cache se offline
 if (r.mode === 'navigate' || /\.html$/.test(u.pathname)) {
  e.respondWith(fetch(r).then(resp => { if (resp.ok) { const cp = resp.clone(); caches.open(CACHE).then(c => c.put(r, cp)) } return resp })
   .catch(() => caches.match(r).then(m => m || caches.match('index.html'))))
  return
 }
 // o resto: cache primeiro
 e.respondWith(caches.match(r).then(m => m || fetch(r).then(resp => {
  if (resp.ok && /\/(icons|assets)\/|manifest\.webmanifest$/.test(u.pathname)) { const cp = resp.clone(); caches.open(CACHE).then(c => c.put(r, cp)) }
  return resp
 })))
})
