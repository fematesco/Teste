// ===================== Ilha Viva AI · ajustes (aba Jogo) =====================
// Ligar/desligar, modo econômico, endpoint do Worker, chave só para teste privado (fica no
// navegador, nunca no save), preços para estimar custo e o painel de consumo.
aiTask('ping', {prio: 'dialog', maxOut: 20, schema: {type: 'object', required: ['ok'], properties: {ok: {type: 'boolean'}}}, system: () => 'Responda {"ok": true}.', user: () => ({teste: true}), offline: () => null})
PH_EXT.push((tab, h, {btn, acts, row}) => {
 if (tab !== 'jogo') return h
 h += '<h3>Inteligência artificial</h3>'
 if (AI_BUILD !== 'ia') return h + '<p>Esta é a <b>versão sem IA</b> do Vida na Ilha: conversas, jornal, IlhaChat, Diretor de Vida, entrevistas e a vida dos moradores funcionam com o modo local, sem internet e sem chave.</p>'
 let u = aiUse(), m = AI.m, cost = aiCost()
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
  acts.aiKeyDel = () => { try { localStorage.removeItem(AI_KEY_KEY) } catch (e) {} AI.br.auth = false; vidaTabs() }
 } else h += '<p><small>Nesta página pública a chave nunca é usada no navegador: configure o endpoint do Worker.</small></p>'
 h += '<p><small>Preço por 1 milhão de tokens (US$), para estimar o custo:</small></p><form class=chatF id=aiPrF><input id=aiPi inputmode=decimal placeholder="entrada" aria-label="Preço de entrada"><input id=aiPo inputmode=decimal placeholder="saída" aria-label="Preço de saída"><button>Salvar</button></form>'
 h += btn('aiTest', '🔌 Testar conexão (1 chamada)')
 acts.aiTest = async () => { let t0 = Date.now(), r = await aiRun('ping', {}); toast(r.src === 'gemini' ? '✓ Gemini respondeu em ' + (Date.now() - t0) + ' ms' : '✗ Sem IA: ' + (r.why || 'modo local')); vidaTabs() }
 setTimeout(aiSetHook, 0)
 return h
})
function aiSetHook() {
 const hook = (id, fn) => { let f = $(id); if (!f || f.dataset.ok) return; f.dataset.ok = 1; f.querySelectorAll('input').forEach(i => { for (let ev of ['keydown', 'keyup']) i.addEventListener(ev, e => e.stopPropagation()) }); f.onsubmit = e => { e.preventDefault(); fn(f); vidaTabs() } }
 let ep = $('aiEp'); if (ep && !ep.value) ep.value = AI_CONFIG.endpoint || ''
 hook('aiEpF', f => { let v = f.querySelector('input').value.trim(); if (v && !/^https:\/\//.test(v)) return toast('O endpoint precisa começar com https://'); aiPrefSet({endpoint: v}); AI.br = {until: 0, fails: 0, why: '', auth: false}; toast(v ? 'Endpoint salvo' : 'Endpoint removido') })
 hook('aiKeyF', f => { let v = f.querySelector('input').value.trim(); f.querySelector('input').value = ''; if (v.length < 20) return toast('Chave muito curta'); try { localStorage.setItem(AI_KEY_KEY, v) } catch (e) {} AI.br = {until: 0, fails: 0, why: '', auth: false}; toast('Chave guardada só neste navegador') })
 hook('aiPrF', f => { let a = parseFloat(($('aiPi').value || '').replace(',', '.')), b = parseFloat(($('aiPo').value || '').replace(',', '.')); if (!(a >= 0 && b >= 0)) return toast('Preencha os dois preços'); aiPrefSet({priceIn: a, priceOut: b}); toast('Preços salvos') })
}
