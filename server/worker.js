// Vida na Ilha · proxy da IA (Cloudflare Worker)
// A chave do Gemini fica SÓ aqui, como segredo de ambiente: GEMINI_API_KEY.
// O jogo publicado (GitHub Pages) chama apenas este endpoint.
//
// Configuração (wrangler):
//   wrangler secret put GEMINI_API_KEY        → a chave (rotacionada) do Google AI Studio
//   wrangler secret put SESSION_SECRET        → um texto aleatório longo (assina as sessões)
//   vars: ALLOWED_ORIGINS = "https://SEU-USUARIO.github.io,https://raw.githack.com"
//         MAX_HOUR = "20", MAX_DAY = "60", GLOBAL_DAY = "2000"
//   KV (opcional, recomendado para limites que valem entre instâncias): binding RL
//
// Rotas:
//   POST /api/session → {token}         sessão anônima assinada (24 h)
//   POST /api/ai      → resposta do Gemini   (Authorization: Bearer <token>)
const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite']
const TASKS = ['dialogo', 'diretor', 'autonomia', 'jornal', 'entrevista_q', 'entrevista_av', 'negociacao', 'biografia', 'ping']
const mem = new Map()   // limites em memória quando não há KV (valem por instância)

export default {
 async fetch(req, env) {
  const url = new URL(req.url), origin = req.headers.get('Origin') || ''
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean)
  const okOrigin = allowed.includes(origin)
  const cors = {'Access-Control-Allow-Origin': okOrigin ? origin : 'null', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Vary': 'Origin'}
  const json = (o, status = 200, h = {}) => new Response(JSON.stringify(o), {status, headers: {'Content-Type': 'application/json', ...cors, ...h}})
  if (req.method === 'OPTIONS') return new Response(null, {status: okOrigin ? 204 : 403, headers: cors})
  if (!okOrigin) return json({error: 'origem não permitida'}, 403)
  if (req.method !== 'POST') return json({error: 'método'}, 405)
  const ip = req.headers.get('CF-Connecting-IP') || 'x'

  if (url.pathname === '/api/session') {
   if (!(await take(env, 'ipsess:' + ip + ':' + hourKey(), 30, 3600))) return json({error: 'muitas sessões'}, 429, {'Retry-After': '600'})
   const sid = crypto.randomUUID(), exp = Date.now() + 24 * 3600e3
   return json({token: sid + '.' + exp + '.' + await sign(env, sid + '.' + exp)})
  }
  if (url.pathname !== '/api/ai') return json({error: 'rota'}, 404)

  // sessão assinada e válida
  const tok = (req.headers.get('Authorization') || '').replace(/^Bearer /, ''), [sid, exp, sig] = tok.split('.')
  if (!sid || !exp || !sig || +exp < Date.now() || sig !== await sign(env, sid + '.' + exp)) return json({error: 'sessão inválida'}, 401)
  // limites: por sessão (hora e dia), por IP e global por dia
  const H = +env.MAX_HOUR || 20, D = +env.MAX_DAY || 60, G = +env.GLOBAL_DAY || 2000
  if (!(await take(env, 's:' + sid + ':' + hourKey(), H, 3600))) return json({error: 'limite por hora'}, 429, {'Retry-After': '900'})
  if (!(await take(env, 's:' + sid + ':' + dayKey(), D, 86400))) return json({error: 'limite do dia'}, 429, {'Retry-After': '3600'})
  if (!(await take(env, 'ip:' + ip + ':' + dayKey(), D * 3, 86400))) return json({error: 'limite do dia'}, 429, {'Retry-After': '3600'})
  if (!(await take(env, 'g:' + dayKey(), G, 86400))) return json({error: 'limite global'}, 429, {'Retry-After': '3600'})

  const raw = await req.text(); if (raw.length > 24000) return json({error: 'pedido grande demais'}, 413)
  let b; try { b = JSON.parse(raw) } catch (e) { return json({error: 'json'}, 400) }
  if (!MODELS.includes(b.model) || !TASKS.includes(b.task) || !b.body || typeof b.body !== 'object') return json({error: 'pedido inválido'}, 400)
  const body = {systemInstruction: b.body.systemInstruction, contents: b.body.contents, generationConfig: b.body.generationConfig || {}}
  body.generationConfig.maxOutputTokens = Math.min(700, body.generationConfig.maxOutputTokens || 400)
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + b.model + ':generateContent', {method: 'POST', headers: {'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY}, body: JSON.stringify(body)})
  const h = {}; if (r.headers.get('Retry-After')) h['Retry-After'] = r.headers.get('Retry-After')
  // nunca repassa detalhes internos nem a chave; só o resultado ou o código de erro
  if (!r.ok) return json({error: 'gemini ' + r.status}, r.status === 429 ? 429 : 502, h)
  return json(await r.json())
 }
}
const hourKey = () => new Date().toISOString().slice(0, 13), dayKey = () => new Date().toISOString().slice(0, 10)
async function take(env, k, max, ttl) {
 if (env.RL) { const n = +(await env.RL.get(k) || 0); if (n >= max) return false; await env.RL.put(k, String(n + 1), {expirationTtl: ttl + 60}); return true }
 const n = mem.get(k) || 0; if (n >= max) return false; mem.set(k, n + 1); if (mem.size > 5000) mem.clear(); return true
}
async function sign(env, s) {
 const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.SESSION_SECRET || ''), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign'])
 const b = new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(s)))
 return btoa(String.fromCharCode(...b)).replace(/[+/=]/g, c => c === '+' ? '-' : c === '/' ? '_' : '')
}
