// ===================== Ilha Viva AI · AIService =====================
// Fluxo: UI/evento → ContextBuilder → fila/orçamento → provedor → JSON Schema → validação
// do motor → EventLog → UI. Nunca bloqueia o requestAnimationFrame: tudo é assíncrono e,
// em qualquer falha (401/403/429/timeout/offline/JSON inválido), a resposta vem do modo
// local. Os fatos do jogo nunca mudam por causa de erro da API.
const AI = {
 q: [], active: 0, inflight: new Map(), mock: null,
 br: {until: 0, fails: 0, why: '', auth: false},
 m: {calls: 0, ok: 0, err: {}, tin: 0, tout: 0, ms: 0, cache: 0, offline: 0, rejected: 0},
 log: [],                                  // últimas chamadas: tarefa, ms, tokens, erro (sem textos)
 now: () => Date.now()
}
const AI_TASKS = {}
function aiTask(id, def) { def.id = id; AI_TASKS[id] = def }
function aiHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36) }

// ---------- orçamento (fora do save: conta chamadas reais por hora e por dia) ----------
function aiUse() {
 let d = new Date(AI.now()), dk = d.toISOString().slice(0, 10), hk = d.toISOString().slice(0, 13), u
 try { u = JSON.parse(localStorage.getItem(AI_USE_KEY) || '{}') } catch (e) { u = {} }
 if (u.d !== dk) { u.d = dk; u.nd = 0 }
 if (u.h !== hk) { u.h = hk; u.nh = 0 }
 u.nd = u.nd | 0; u.nh = u.nh | 0
 return u
}
function aiUseAdd() { let u = aiUse(); u.nd++; u.nh++; try { localStorage.setItem(AI_USE_KEY, JSON.stringify(u)) } catch (e) {} return u }
function aiProvider() {
 if (AI.mock) return AI.mock
 if (typeof GeminiProvider === 'undefined' || AI_BUILD !== 'ia') return null
 if (AI_CONFIG.endpoint || aiKey()) return GeminiProvider
 return null
}
// a IA pode ser chamada agora para esta tarefa?
function aiCanCall(task) {
 let T = AI_TASKS[task]; if (!T) return {ok: false, why: 'tarefa desconhecida'}
 if (!AI_CONFIG.enabled) return {ok: false, why: AI_BUILD === 'ia' ? 'IA desligada' : 'versão sem IA'}
 if (!aiProvider()) return {ok: false, why: 'sem chave ou endpoint'}
 if (typeof navigator !== 'undefined' && navigator.onLine === false && !AI.mock) return {ok: false, why: 'sem internet'}
 if (AI.br.auth) return {ok: false, why: 'chave recusada'}
 if (AI.now() < AI.br.until) return {ok: false, why: AI.br.why || 'pausa após erros'}
 let u = aiUse(), auto = T.prio === 'auto'
 if (auto && AI_CONFIG.economy) return {ok: false, why: 'modo econômico'}
 let res = auto ? AI_CONFIG.reserve.dialog + AI_CONFIG.reserve.interview : T.prio === 'dialog' ? AI_CONFIG.reserve.interview : 0
 if (u.nh >= AI_CONFIG.maxCallsPerHour - (auto ? 4 : 0)) return {ok: false, why: 'limite por hora'}
 if (u.nd >= AI_CONFIG.maxCallsPerDay - res) return {ok: false, why: 'limite do dia'}
 return {ok: true}
}
// ---------- cache (task + contexto + versão), guardado no navegador ----------
function aiCacheGet(k) {
 if (!AI.cache) { try { AI.cache = JSON.parse(localStorage.getItem(AI_CACHE_KEY) || '{}') } catch (e) { AI.cache = {} } }
 let v = AI.cache[k]; return v ? v.d : undefined
}
function aiCachePut(k, d) {
 aiCacheGet(''); AI.cache[k] = {d, t: AI.now()}
 let ks = Object.keys(AI.cache); if (ks.length > AI_CONFIG.cacheMax) { ks.sort((a, b) => AI.cache[a].t - AI.cache[b].t); for (let i = 0; i < ks.length - AI_CONFIG.cacheMax; i++) delete AI.cache[ks[i]] }
 try { localStorage.setItem(AI_CACHE_KEY, JSON.stringify(AI.cache)) } catch (e) {}
}
// ---------- execução ----------
// devolve sempre {data, src: 'gemini'|'cache'|'local', why?}; nunca rejeita
function aiRun(task, ctx, opt) {
 opt = opt || {}
 let T = AI_TASKS[task]
 const local = why => {
  AI.m.offline++
  let d = null; try { d = T.offline(ctx) } catch (e) { console.error(e) }
  return {data: d, src: 'local', why}
 }
 let can = aiCanCall(task); if (!can.ok && !(opt.force && AI_CONFIG.enabled && aiProvider())) return Promise.resolve(local(can.why))   // force: botão Testar
 let ck = T.cacheKey ? task + ':' + aiHash(JSON.stringify(T.cacheKey(ctx))) + ':' + AI_CONFIG.version : null
 if (ck) { let c = aiCacheGet(ck); if (c !== undefined) { let v = aiCheck(T, c, ctx); if (v) { AI.m.cache++; return Promise.resolve({data: v, src: 'cache'}) } } }
 if (ck && AI.inflight.has(ck)) return AI.inflight.get(ck)
 let pr = new Promise(res => { AI.q.push({task, ctx, opt, res, local, ck, at: AI.now()}); aiPump() })
 if (ck) { AI.inflight.set(ck, pr); pr.then(() => AI.inflight.delete(ck)) }
 return pr
}
function aiCheck(T, data, ctx) {
 let e = aiValidate(T.schema, data)
 if (e) return null
 try { return T.check ? T.check(data, ctx) : data } catch (x) { console.error(x); return null }
}
function aiPump() {
 while (AI.active < AI_CONFIG.maxConcurrent && AI.q.length) {
  let j = AI.q.shift()
  if (j.opt.signal && j.opt.signal.aborted) { j.res({data: null, src: 'local', why: 'cancelado', cancelled: true}); continue }
  // nada de mandar acúmulo antigo quando a rede volta: tarefa automática velha vira local
  let can = aiCanCall(j.task)
  if (!can.ok || (AI_TASKS[j.task].prio === 'auto' && AI.now() - j.at > 60000)) { j.res(j.local(can.why || 'fila antiga')); continue }
  AI.active++
  aiCall(j).then(r => j.res(r)).finally(() => { AI.active--; aiPump() })
 }
}
function aiErrKind(e) { return e && e.status ? 'http' + e.status : e && e.name === 'AbortError' ? 'timeout' : e && e.kind || 'rede' }
// explicação em português do último erro, para o jogador entender o que fazer
function aiErrHuman(e) {
 if (!e) return 'erro desconhecido'
 let d = (e.detail || '').toLowerCase()
 if (e.name === 'AbortError') return 'a IA demorou demais para responder (tempo esgotado)'
 if (e.auth || /api_key_invalid|api key not valid/.test(d)) return 'chave inválida: confira se copiou a chave inteira, sem espaços'
 if (e.status === 403) return 'chave sem permissão para o Gemini (crie a chave no Google AI Studio)'
 if (e.status === 401) return e.message === 'sem chave' ? 'nenhuma chave guardada' : 'chave recusada (401)'
 if (e.status === 429) return 'limite de uso da sua chave atingido: tente de novo mais tarde'
 if (e.status === 404) return 'modelo indisponível para esta chave'
 if (e.status === 400) return 'pedido recusado pela API (400)' + (e.detail ? ': ' + e.detail.slice(0, 90) : '')
 if (e.status >= 500) return 'servidor da IA instável (' + e.status + '): tente de novo'
 if (e.kind === 'json') return 'a IA respondeu num formato inválido'
 if (e.kind === 'validacao') return 'a resposta da IA foi recusada pela checagem de fatos'
 return 'sem conexão com a IA (internet ou bloqueio do navegador)'
}
async function aiCall(j) {
 let T = AI_TASKS[j.task], P = aiProvider(), t0 = AI.now(), tries = 0, err = null
 let req = {task: j.task, model: AI_CONFIG.model, system: T.system(j.ctx), user: JSON.stringify(T.user(j.ctx)), schema: T.schema, maxOut: T.maxOut || 400, think: T.think || 'minimal'}
 while (tries <= AI_CONFIG.retries) {
  if (j.opt.signal && j.opt.signal.aborted) return {data: null, src: 'local', why: 'cancelado', cancelled: true}
  let ac = new AbortController(), to = setTimeout(() => ac.abort(), T.timeoutMs || AI_CONFIG.timeoutMs)
  if (j.opt.signal) j.opt.signal.addEventListener('abort', () => ac.abort(), {once: true})
  aiUseAdd(); AI.m.calls++
  try {
   let r = await P.call(Object.assign({signal: ac.signal}, req))
   clearTimeout(to)
   let data; try { data = typeof r.text === 'string' ? JSON.parse(r.text) : r.data } catch (x) { let e = new Error('JSON inválido'); e.kind = 'json'; throw e }
   let v = aiCheck(T, data, j.ctx)
   if (!v) { AI.m.rejected++; let e = new Error('resposta recusada pela validação'); e.kind = 'validacao'; throw e }
   let ms = AI.now() - t0, u = r.usage || {}
   AI.m.ok++; AI.m.ms += ms; AI.m.tin += u.in | 0; AI.m.tout += u.out | 0
   aiLog({task: j.task, ms, tin: u.in | 0, tout: u.out | 0, ok: 1, model: r.model || req.model})
   AI.br.fails = 0; AI.last = {ok: true, model: r.model || req.model, ms, at: Date.now(), task: j.task}
   if (j.ck) aiCachePut(j.ck, data)
   return {data: v, src: 'gemini'}
  } catch (e) {
   clearTimeout(to)
   if (j.opt.signal && j.opt.signal.aborted) return {data: null, src: 'local', why: 'cancelado', cancelled: true}
   err = e; let k = aiErrKind(e); AI.m.err[k] = (AI.m.err[k] || 0) + 1; AI.last = {ok: false, why: aiErrHuman(e), at: Date.now(), task: j.task}
   aiLog({task: j.task, ms: AI.now() - t0, ok: 0, err: k})
   if (e.status === 401 || e.status === 403 || e.auth) { AI.br.auth = true; AI.br.why = aiErrHuman(e); break }
   if (e.status === 429) { let ra = Math.min(3600, e.retryAfter || 60); AI.br.until = AI.now() + ra * 1000; AI.br.why = 'limite da API (429)'; break }
   if (e.status === 404) { (j.tried = j.tried || []).push(req.model); let nx = [AI_CONFIG.model].concat(AI_CONFIG.fallbackModels).find(m => !j.tried.includes(m)); if (nx) { req.model = nx; continue } }
   if (k === 'json' || k === 'validacao' || (e.status && e.status < 500)) break
   tries++
   if (tries <= AI_CONFIG.retries) await new Promise(r => setTimeout(r, 600 * Math.pow(2, tries)))
  }
 }
 if (++AI.br.fails >= 3) { AI.br.until = AI.now() + 5 * 60000; AI.br.why = 'pausa após erros seguidos'; AI.br.fails = 0 }
 return j.local(aiErrKind(err))
}
function aiLog(o) { o.t = AI.now(); AI.log.unshift(o); if (AI.log.length > 60) AI.log.length = 60 }
function aiCost() {
 let p = AI_CONFIG.price
 if (p.inUSD == null || p.outUSD == null) return null
 return (AI.m.tin * p.inUSD + AI.m.tout * p.outUSD) / 1e6
}
function aiStatusTxt() {
 let c = aiCanCall('dialogo'), u = aiUse()
 if (AI_BUILD !== 'ia') return 'Versão sem IA: tudo funciona com o modo local.'
 if (!AI_CONFIG.enabled) return 'IA desligada: o modo local está ativo.'
 return (c.ok ? 'IA ativa (' + AI_CONFIG.model + ')' : 'Modo local: ' + c.why) + ' · hoje ' + u.nd + '/' + AI_CONFIG.maxCallsPerDay + ' chamadas · nesta hora ' + u.nh + '/' + AI_CONFIG.maxCallsPerHour
}

// ---------- validação de esquema (subconjunto de JSON Schema) ----------
function aiValidate(S, v, p) {
 p = p || '$'
 if (v === null || v === undefined) return S.nullable ? null : p + ': vazio'
 switch (S.type) {
  case 'object': {
   if (typeof v !== 'object' || Array.isArray(v)) return p + ': não é objeto'
   for (let k of S.required || []) if (!(k in v)) return p + '.' + k + ': faltando'
   for (let k in S.properties || {}) if (k in v) { let e = aiValidate(S.properties[k], v[k], p + '.' + k); if (e) return e }
   return null
  }
  case 'array': {
   if (!Array.isArray(v)) return p + ': não é lista'
   if (S.maxItems !== undefined && v.length > S.maxItems) return p + ': itens demais'
   if (S.minItems !== undefined && v.length < S.minItems) return p + ': itens de menos'
   for (let i = 0; i < v.length; i++) { let e = aiValidate(S.items, v[i], p + '[' + i + ']'); if (e) return e }
   return null
  }
  case 'string':
   if (typeof v !== 'string') return p + ': não é texto'
   if (S.enum && !S.enum.includes(v)) return p + ': valor fora da lista'
   if (S.maxLength && v.length > S.maxLength) return p + ': texto longo demais'
   return null
  case 'integer': case 'number':
   if (typeof v !== 'number' || !isFinite(v) || (S.type === 'integer' && Math.round(v) !== v)) return p + ': não é número'
   if (S.minimum !== undefined && v < S.minimum) return p + ': abaixo do mínimo'
   if (S.maximum !== undefined && v > S.maximum) return p + ': acima do máximo'
   return null
  case 'boolean': return typeof v === 'boolean' ? null : p + ': não é sim/não'
 }
 return p + ': tipo desconhecido'
}
// texto vindo da IA: sem HTML, sem controles, tamanho limitado (sempre exibido com textContent)
function aiTxt(s, max) {
 s = String(s == null ? '' : s).replace(/<[^>]*>/g, '').replace(/[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim()
 return s.length > (max || 400) ? s.slice(0, (max || 400) - 1) + '…' : s
}
// ---------- idempotência das ações aplicadas pelo motor ----------
var AIV = {keys: [], ver: 0}
function aiOnce(key) { if (AIV.keys.includes(key)) return false; AIV.keys.push(key); if (AIV.keys.length > 600) AIV.keys.splice(0, AIV.keys.length - 600); return true }
