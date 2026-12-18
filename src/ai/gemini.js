// ===================== Ilha Viva AI · provedor Gemini (só na versão com IA) =====================
// REST generateContent com saída estruturada (responseSchema). Dois modos:
//  - endpoint (público): POST {task, model, system, user, schema, maxOut} → Worker com o segredo
//  - direto (teste privado em file:// ou localhost): chave de ai.config.local.js ou digitada
function aiGeminiSchema(S) {
 let o = {type: S.type.toUpperCase()}
 if (S.enum) o.enum = S.enum
 if (S.nullable) o.nullable = true
 if (S.type === 'object') { o.properties = {}; for (let k in S.properties) o.properties[k] = aiGeminiSchema(S.properties[k]); if (S.required) o.required = S.required; o.propertyOrdering = Object.keys(S.properties) }
 if (S.type === 'array') { o.items = aiGeminiSchema(S.items); if (S.maxItems !== undefined) o.maxItems = S.maxItems; if (S.minItems !== undefined) o.minItems = S.minItems }
 if ((S.type === 'integer' || S.type === 'number') && S.minimum !== undefined) o.minimum = S.minimum
 if ((S.type === 'integer' || S.type === 'number') && S.maximum !== undefined) o.maximum = S.maximum
 return o
}
function aiGeminiBody(req) {
 let gc = {responseMimeType: 'application/json', responseSchema: aiGeminiSchema(req.schema), maxOutputTokens: req.maxOut, temperature: .8}
 if (/^gemini-3/.test(req.model)) gc.thinkingConfig = {thinkingLevel: 'minimal'}
 else if (/flash-lite/.test(req.model)) gc.thinkingConfig = {thinkingBudget: 0}
 return {systemInstruction: {parts: [{text: req.system}]}, contents: [{role: 'user', parts: [{text: req.user}]}], generationConfig: gc}
}
const GeminiProvider = {
 name: 'gemini',
 async call(req) {
  let url, headers = {'Content-Type': 'application/json'}, body
  if (AI_CONFIG.endpoint) {
   // Worker público: sessão anônima assinada; a chave nunca passa pelo navegador
   let base = AI_CONFIG.endpoint.replace(/\/+$/, '').replace(/\/api\/ai$/, '')
   url = base + '/api/ai'; headers.Authorization = 'Bearer ' + await aiSession(base, req.signal)
   body = JSON.stringify({task: req.task, model: req.model, body: aiGeminiBody(req)})
  }
  else {
   let k = aiKey(); if (!k) { let e = new Error('sem chave'); e.status = 401; throw e }
   url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(req.model) + ':generateContent'
   headers['x-goog-api-key'] = k
   body = JSON.stringify(aiGeminiBody(req))
  }
  let r = await fetch(url, {method: 'POST', headers, body, signal: req.signal, credentials: 'omit', referrerPolicy: 'no-referrer'})
  if (r.status === 401 && AI_CONFIG.endpoint) { AI_SESS = null; let e = new Error('sessão expirou'); e.status = 503; throw e }   // renova na próxima
  if (!r.ok) { let e = new Error('HTTP ' + r.status); e.status = r.status; let ra = r.headers.get('Retry-After'); if (ra) e.retryAfter = +ra || 60; throw e }
  let j = await r.json()
  let c = j.candidates && j.candidates[0], text = c && c.content && c.content.parts && c.content.parts.map(p => p.text || '').join('')
  if (!text) { let e = new Error('resposta vazia'); e.kind = 'json'; throw e }
  let u = j.usageMetadata || {}
  return {text, usage: {in: u.promptTokenCount | 0, out: (u.candidatesTokenCount | 0) + (u.thoughtsTokenCount | 0)}, model: j.modelVersion || req.model}
 }
}
var AI_SESS = null
async function aiSession(base, signal) {
 if (AI_SESS && AI_SESS.base === base && AI_SESS.exp > Date.now() + 60000) return AI_SESS.token
 let r = await fetch(base + '/api/session', {method: 'POST', signal, credentials: 'omit', referrerPolicy: 'no-referrer'})
 if (!r.ok) { let e = new Error('sessão'); e.status = r.status; throw e }
 let j = await r.json(), exp = +(String(j.token).split('.')[1]) || Date.now() + 3600e3
 AI_SESS = {base, token: j.token, exp}
 return j.token
}
