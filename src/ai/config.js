// ===================== Ilha Viva AI · configuração =====================
// O motor do jogo é a fonte da verdade: a IA interpreta, sugere e narra. Nada essencial
// depende da rede. Sem chave, sem rede ou no limite de uso, tudo segue com o modo local.
//
// Chave: NUNCA vai no código, no save, em logs ou em exportações.
//  - Teste privado: arquivo ai.config.local.js (ignorado pelo Git) ao lado do index.html:
//      window.AI_LOCAL = { apiKey: "SUA_CHAVE" }
//  - Público (GitHub Pages): um Worker com o segredo GEMINI_API_KEY (server/worker.js);
//    o jogo chama só o endpoint, configurado em Jogo → Inteligência artificial.
//  - O modo direto (chave no navegador) só funciona em file:// ou localhost.
var AI_BUILD = typeof AI_BUILD_FLAG !== 'undefined' ? AI_BUILD_FLAG : 'ia'   // 'ia' ou 'local' (versão sem IA)
const AI_CONFIG = {
 enabled: true,
 provider: 'gemini',
 // modelo mais econômico estável com saída estruturada (validado em dez/2026);
 // gemini-2.5-flash-lite não está mais disponível para chaves novas
 model: 'gemini-3.5-flash-lite',
 fallbackModels: ['gemini-3.1-flash-lite', 'gemini-flash-lite-latest', 'gemini-2.5-flash-lite'],
 endpoint: '',                 // URL do Worker (ex.: https://vida-ia.SEU.workers.dev/api/ai)
 maxCallsPerHour: 40,
 maxCallsPerDay: 200,
 maxConcurrent: 2,
 timeoutMs: 10000,
 retries: 1,
 reserve: {dialog: 6, interview: 4},   // chamadas guardadas no dia para conversa e entrevista
 economy: false,               // modo econômico: só conversa e entrevista usam a API
 // preços por 1 milhão de tokens em US$ (A CONFIRMAR na página oficial de preços;
 // a página não pôde ser consultada daqui). null = custo não estimado.
 price: {inUSD: null, outUSD: null},
 cacheMax: 120,
 version: 1
}
// preferências do jogador (fora do save; nunca guardam a chave dentro do save)
const AI_PREF_KEY = 'vida_ai_pref', AI_KEY_KEY = 'vida_ai_key', AI_USE_KEY = 'vida_ai_use', AI_CACHE_KEY = 'vida_ai_cache'
function aiPref() { try { return JSON.parse(localStorage.getItem(AI_PREF_KEY) || '{}') } catch (e) { return {} } }
function aiPrefSet(o) { let p = Object.assign(aiPref(), o); try { localStorage.setItem(AI_PREF_KEY, JSON.stringify(p)) } catch (e) {} aiApplyPref(); return p }
function aiApplyPref() {
 let p = aiPref()
 if (p.off !== undefined) AI_CONFIG.enabled = !p.off
 if (p.economy !== undefined) AI_CONFIG.economy = !!p.economy
 if (typeof p.endpoint === 'string') AI_CONFIG.endpoint = p.endpoint
 if (p.priceIn != null) AI_CONFIG.price.inUSD = +p.priceIn
 if (p.priceOut != null) AI_CONFIG.price.outUSD = +p.priceOut
 if (p.perDay >= 20 && p.perDay <= 1000) { AI_CONFIG.maxCallsPerDay = +p.perDay; AI_CONFIG.maxCallsPerHour = Math.max(20, Math.round(p.perDay / 5)) }
 if (AI_BUILD !== 'ia') AI_CONFIG.enabled = false
}
// onde o modo direto é permitido (nunca em página pública)
// file:// (computador), content:// (arquivo baixado aberto no Android), localhost
function aiDirectAllowed() { try { let h = location.hostname, pr = location.protocol; return pr === 'file:' || pr === 'content:' || h === 'localhost' || h === '127.0.0.1' || (h === '' && pr !== 'https:' && pr !== 'http:') } catch (e) { return false } }
function aiKey() {
 if (AI_BUILD !== 'ia' || !aiDirectAllowed()) return ''
 try { if (window.AI_LOCAL && typeof AI_LOCAL.apiKey === 'string' && AI_LOCAL.apiKey.length > 20) return AI_LOCAL.apiKey } catch (e) {}
 try { return localStorage.getItem(AI_KEY_KEY) || '' } catch (e) { return '' }
}
aiApplyPref()
