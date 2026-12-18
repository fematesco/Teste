// ===================== Ilha Viva AI · ajustes (aba Jogo) =====================
// Ligar/desligar, modo econômico, endpoint do Worker, chave só para teste privado (fica no
// navegador, nunca no save), preços para estimar custo e o painel de consumo.
aiTask('ping', {prio: 'dialog', maxOut: 20, schema: {type: 'object', required: ['ok'], properties: {ok: {type: 'boolean'}}}, system: () => 'Responda {"ok": true}.', user: () => ({teste: true}), offline: () => null})
PH_EXT.push((tab, h, {btn, acts, row}) => {
 if (tab !== 'jogo') return h
 h += '<h3>Inteligência artificial</h3>'
 if (AI_BUILD !== 'ia') return h + '<p>Esta é a <b>versão sem IA</b> do Vida na Ilha: conversas, jornal, IlhaChat, Diretor de Vida, entrevistas e a vida dos moradores funcionam com o modo local, sem internet e sem chave.</p>'
 let u = aiUse(), m = AI.m, cost = aiCost()
 // status grande e claro: está funcionando? por que não?
 let st = aiHealth()
 h += '<div class="card aiHealth ' + st.cls + '" id=aiHealth><b>' + st.ic + ' ' + aiEsc(st.t) + '</b><br><small>' + aiEsc(st.sub) + '</small></div>'
 if (st.cls !== 'ok' && aiDirectAllowed() && !AI_CONFIG.endpoint) h += '<details class=card' + (aiKey() ? '' : ' open') + '><summary><b>Como ligar a IA (2 minutos)</b></summary><small>1. Abra <b>aistudio.google.com</b> e entre com sua conta Google.<br>2. Toque em <b>Get API key</b> → <b>Create API key</b> e copie a chave.<br>3. Cole no campo <b>Chave da API</b> abaixo e toque em <b>Guardar</b>.<br>4. Toque em <b>🔌 Testar conexão</b>. Se aparecer ✅, as conversas passam a usar a IA.<br>A chave fica só neste navegador: não vai para o save nem para ninguém.</small></details>'
 h += '<p><small>' + aiEsc(aiStatusTxt()) + '</small></p>'
 h += btn('aiOn', AI_CONFIG.enabled ? '✨ IA ligada (desligar)' : '💬 Modo local (ligar IA)') + btn('aiEco', AI_CONFIG.economy ? '🌿 Econômico: só conversas e entrevistas' : '⚡ Normal: IA também no jornal, diretor e moradores')
 acts.aiOn = () => { aiPrefSet({off: AI_CONFIG.enabled}); vidaTabs() }
 acts.aiEco = () => { aiPrefSet({economy: !AI_CONFIG.economy}); vidaTabs() }
 h += '<div class=kv>' + row('Modelo', AI_CONFIG.model + ' (reserva: ' + AI_CONFIG.fallbackModels.join(', ') + ')') +
  row('Uso hoje', u.nd + ' de ' + AI_CONFIG.maxCallsPerDay + ' chamadas · nesta hora ' + u.nh + '/' + AI_CONFIG.maxCallsPerHour) +
  row('Respostas', m.ok + ' com IA · ' + m.cache + ' do cache · ' + m.offline + ' locais') +
  row('Tokens', m.tin + ' entrada · ' + m.tout + ' saída' + (m.ok ? ' · ' + Math.round(m.ms / m.ok) + ' ms em média' : '')) +
  row('Erros', Object.keys(m.err).length ? Object.entries(m.err).map(([k, v]) => k + ' ' + v).join(', ') : 'nenhum') +
  row('Custo estimado', cost == null ? 'preço não configurado (veja a tabela oficial e preencha abaixo)' : 'US$ ' + cost.toFixed(4) + ' nesta sessão (estimativa, não é garantia)') + '</div>'
 h += '<p><small>Endpoint do Worker (para usar a IA numa página pública, com a chave guardada no servidor):</small></p><form class=chatF id=aiEpF><input id=aiEp maxlength=200 placeholder="https://vida-ilha-ia.SEU.workers.dev" aria-label="Endpoint"><button>Salvar</button></form>'
 if (aiDirectAllowed()) {
  let has = !!aiKey()
  h += '<p><small>Teste privado neste computador (arquivo local ou localhost): ' + (has ? 'chave encontrada ✓ (não é mostrada nem salva no save)' : 'cole uma chave da API Gemini; ela fica só neste navegador') + '</small></p>'
  h += '<form class=chatF id=aiKeyF><input id=aiKey type=password autocomplete=off maxlength=200 placeholder="Chave da API (só teste privado)" aria-label="Chave da API"><button>Guardar</button></form>' + (has ? btn('aiKeyDel', 'Apagar chave deste navegador') : '')
  acts.aiKeyDel = () => { try { localStorage.removeItem(AI_KEY_KEY) } catch (e) {} AI.br.auth = false; AI.last = null; vidaTabs() }
 } else h += '<p><small>Nesta página pública a chave nunca é usada no navegador: configure o endpoint do Worker.</small></p>'
 h += '<p><small>Preço por 1 milhão de tokens (US$), para estimar o custo:</small></p><form class=chatF id=aiPrF><input id=aiPi inputmode=decimal placeholder="entrada" aria-label="Preço de entrada"><input id=aiPo inputmode=decimal placeholder="saída" aria-label="Preço de saída"><button>Salvar</button></form>'
 h += '<p><small>Limite de chamadas por dia (protege sua cota):</small></p>' + [60, 200, 500].map(n => btn('aiDay' + n, (AI_CONFIG.maxCallsPerDay === n ? '● ' : '') + n + ' por dia')).join('')
 for (let n of [60, 200, 500]) acts['aiDay' + n] = () => { aiPrefSet({perDay: n}); vidaTabs() }
 h = h.replace("<h3>Inteligência artificial</h3>", "<h3>Inteligência artificial</h3>" + btn('aiTest', '🔌 Testar conexão (1 chamada)'))
 acts.aiTest = async () => {
  // o teste sempre tenta de verdade: limpa a pausa e o bloqueio de chave anteriores
  AI.br = {until: 0, fails: 0, why: '', auth: false}
  let hb = $('aiHealth'); if (hb) { hb.className = 'card aiHealth wait'; hb.innerHTML = '<b>⏳ Testando a conexão com o Gemini…</b>' }
  let t0 = Date.now(), r = await aiRun('ping', {}, {force: true})
  if (r.src === 'gemini') toast('✅ IA funcionando: o Gemini respondeu em ' + (Date.now() - t0) + ' ms')
  else toast('✗ A IA não respondeu: ' + ((AI.last && !AI.last.ok && AI.last.why) || r.why || 'modo local'), 6000)
  vidaTabs()
 }
 setTimeout(aiSetHook, 0)
 return h
})
function aiSetHook() {
 const hook = (id, fn) => { let f = $(id); if (!f || f.dataset.ok) return; f.dataset.ok = 1; f.querySelectorAll('input').forEach(i => { for (let ev of ['keydown', 'keyup']) i.addEventListener(ev, e => e.stopPropagation()) }); f.onsubmit = e => { e.preventDefault(); fn(f); vidaTabs() } }
 let ep = $('aiEp'); if (ep && !ep.value) ep.value = AI_CONFIG.endpoint || ''
 hook('aiEpF', f => { let v = f.querySelector('input').value.trim(); if (v && !/^https:\/\//.test(v)) return toast('O endpoint precisa começar com https://'); aiPrefSet({endpoint: v}); AI.br = {until: 0, fails: 0, why: '', auth: false}; toast(v ? 'Endpoint salvo' : 'Endpoint removido') })
 hook('aiKeyF', f => { let v = f.querySelector('input').value.trim(); f.querySelector('input').value = ''; if (v.length < 20) return toast('Chave muito curta'); try { localStorage.setItem(AI_KEY_KEY, v) } catch (e) {} AI.br = {until: 0, fails: 0, why: '', auth: false}; AI.last = null; toast('Chave guardada só neste navegador') })
 hook('aiPrF', f => { let a = parseFloat(($('aiPi').value || '').replace(',', '.')), b = parseFloat(($('aiPo').value || '').replace(',', '.')); if (!(a >= 0 && b >= 0)) return toast('Preencha os dois preços'); aiPrefSet({priceIn: a, priceOut: b}); toast('Preços salvos') })
}

// semáforo da IA para o jogador: verde (funcionando), amarelo (pronta, ainda sem teste), vermelho (motivo)
function aiHealth() {
 if (AI_BUILD !== 'ia') return {cls: 'off', ic: '💬', t: 'Versão sem IA', sub: 'Tudo funciona no modo local.'}
 if (!AI_CONFIG.enabled) return {cls: 'off', ic: '⏸', t: 'IA desligada', sub: 'Toque em "Modo local (ligar IA)" para ligar.'}
 if (!aiProvider()) {
  if (AI_CONFIG.endpoint) return {cls: 'bad', ic: '⚠️', t: 'Endpoint configurado, mas indisponível', sub: AI_CONFIG.endpoint}
  if (!aiDirectAllowed()) return {cls: 'bad', ic: '🔒', t: 'IA bloqueada nesta página pública', sub: 'Por segurança a chave só funciona com o arquivo aberto no seu aparelho (baixe o index.html) ou com um endpoint (Worker). Sem isso, as conversas usam o modo local.'}
  return {cls: 'bad', ic: '🔑', t: 'Falta a chave da API', sub: 'Siga os passos abaixo: cole a chave e toque em Testar.'}
 }
 let L = AI.last
 if (L && !L.ok && (AI.br.auth || Date.now() - L.at < 30 * 60e3)) return {cls: 'bad', ic: '❌', t: 'A IA não está respondendo', sub: L.why + ' · ' + new Date(L.at).toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'})}
 if (L && L.ok) return {cls: 'ok', ic: '✅', t: 'IA funcionando', sub: 'Última resposta do ' + L.model + ' em ' + L.ms + ' ms (' + new Date(L.at).toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'}) + ')'}
 let c = aiCanCall('dialogo')
 if (!c.ok) return {cls: 'bad', ic: '⏸', t: 'IA em pausa', sub: c.why}
 return {cls: 'wait', ic: '🟡', t: 'Chave encontrada: toque em Testar conexão', sub: 'Modelo ' + AI_CONFIG.model}
}
{
 let st = document.createElement('style')
 st.textContent = '#vBody .aiHealth{border:2px solid #ffffff30}#vBody .aiHealth.ok{border-color:#59d98e;background:#12352a}#vBody .aiHealth.bad{border-color:#ff7a59;background:#3a1d16}#vBody .aiHealth.wait{border-color:#ffbf44}#vBody .aiHealth b{font-size:15px}#vBody details summary{cursor:pointer}'
 document.head.appendChild(st)
}
