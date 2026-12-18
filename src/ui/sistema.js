// ===================== P0 · celular: aba Jogo, extrato no Banco, retratos =====================
const PH_TABS = [['jogo', 'Jogo']]
PH_ICON.jogo = '⚙️'
const PH_EXT = []      // (tab, html, ctx) → html: módulos acrescentam conteúdo às abas

// ---------- aba Jogo: salvamento, backup, exportar/importar, conferência ----------
PH_EXT.push((tab, h, {btn, acts, row}) => {
 if (tab !== 'jogo') return h
 let bi = saveBackupInfo(), k = ledgerCheck()
 h += '<h3>Jogo e salvamento</h3>'
 if (SAVE_X.err) h += '<p style="color:#ff8b8b">' + SAVE_X.err + '</p>'
 h += '<div class=kv>' + row('Formato do save', 'versão ' + SAVE_SCHEMA) + row('Semente da partida', String(SAVE_X.seed >>> 0)) +
  row('Dia de jogo', (CLK.day + 1) + ' · ' + clockTxt(CLK.min)) +
  row('Último salvamento', SAVE_X.lastOk ? new Date(SAVE_X.lastOk).toLocaleTimeString('pt-BR') : 'ainda não') +
  row('Backup', bi ? 'dia ' + (bi.day + 1) + ' · ' + clockTxt(bi.min) + (bi.why ? ' (' + bi.why + ')' : '') : 'ainda não') +
  row('Extrato conferido', k.ok ? '✓ saldo bate com os lançamentos' : '✗ diferença de ' + money(k.diff / 100)) + '</div>'
 h += '<p><small>O jogo salva sozinho a cada 30 segundos e guarda um backup a cada virada de dia. Exportar gera um arquivo JSON com toda a partida, que pode ser importado em outro navegador.</small></p>'
 h += btn('jSave', '💾 Salvar agora') + btn('jExp', '⬇️ Exportar arquivo') + btn('jCopy', '📋 Copiar save') + btn('jImp', '⬆️ Importar arquivo') + btn('jPaste', '📥 Colar save') + (bi ? btn('jBak', '↩️ Restaurar backup', 'warn') : '')
 acts.jSave = () => { gameSave(true); vidaTabs() }
 acts.jExp = () => {
  let txt = saveExportText(), a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([txt], {type: 'application/json'}))
  a.download = 'vida-na-ilha-dia' + (CLK.day + 1) + '.json'; document.body.appendChild(a); a.click(); a.remove()
  toast('Arquivo gerado. Se o download não começar, use "Copiar save".')
 }
 acts.jCopy = () => { let txt = saveExportText(); (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('Save copiado (' + Math.round(txt.length / 1024) + ' KB). Cole num arquivo de texto para guardar.'), () => saveShowText(txt)) }
 acts.jImp = () => {
  let inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json,.json,text/plain'
  inp.onchange = () => { let f = inp.files[0]; if (!f) return; f.text().then(saveImportAsk) }; inp.click()
 }
 acts.jPaste = () => saveShowText('', true)
 acts.jBak = () => vidaAsk('Restaurar o backup?', 'O jogo volta para o backup (' + (bi ? 'dia ' + (bi.day + 1) : '') + '). O save atual fica guardado à parte, e a página recarrega.', [
  {t: 'Restaurar e recarregar', fn: () => { let e = saveRestoreBackup(); if (e) toast(e); else location.reload() }}, {t: 'Cancelar', fn: () => vidaPhone(true)}])
 return h
})
function saveImportAsk(text) {
 let e = null, info = ''
 try { let r = saveParse(text); if (r.probs.length) e = r.probs.join(', '); else info = 'Dia ' + ((r.st.day | 0) + 1) + (r.st.vida ? ' · ' + money(r.st.vida.money) : '') }
 catch (x) { e = x.message }
 if (e) { vidaAsk('Não deu para importar', 'Arquivo inválido: ' + e + '. Nada foi alterado.', [{t: 'Ok', fn: () => {}}]); return }
 vidaAsk('Importar este save?', info + '. O save atual vira backup e a página recarrega.', [
  {t: 'Importar e recarregar', fn: () => { let er = saveImport(text); if (er) toast(er); else location.reload() }}, {t: 'Cancelar', fn: () => {}}])
}
function saveShowText(txt, paste) {
 let w = $('saveTxt')
 if (!w) { document.body.insertAdjacentHTML('beforeend', '<div id=saveTxt><div><b></b><textarea spellcheck=false></textarea><p><button class=ok>Importar</button> <button class=x>Fechar</button></p></div></div>'); w = $('saveTxt')
  w.querySelector('.x').onclick = () => w.hidden = true
  w.querySelector('.ok').onclick = () => { let t = w.querySelector('textarea').value.trim(); if (!t) return; w.hidden = true; saveImportAsk(t) } }
 w.hidden = false; w.querySelector('b').textContent = paste ? 'Cole aqui o save (JSON):' : 'Copie o texto abaixo e guarde num arquivo:'
 let ta = w.querySelector('textarea'); ta.value = txt; ta.readOnly = !paste; w.querySelector('.ok').hidden = !paste
 ta.focus(); if (!paste) ta.select()
}

// ---------- Banco: extrato com categorias e conferência ----------
PH_EXT.push((tab, h, {row}) => {
 if (tab !== 'banco' || !VIDA.on) return h
 let w = ledgerWeek(CLK.day), k = ledgerCheck(), cats = Object.entries(w.cats).sort((a, b) => a[1] - b[1])
 const m = c => money(c / 100)
 h += '<h4>Extrato</h4><p>' + sprImg('wallet', 44, 'ic') + ' Esta semana: entrou <b style="color:#8ff0a4">' + m(w.inc) + '</b>, saiu <b style="color:#ff8b8b">' + m(-w.exp) + '</b>. ' + (k.ok ? 'Saldo conferido ✓' : 'Diferença de ' + m(k.diff)) + '</p>'
 if (cats.length) h += '<div class=kv>' + cats.map(([c, v]) => row(TX_CAT[c] || c, (v > 0 ? '+' : '') + m(v))).join('') + '</div>'
 let last = LG.e.slice(0, 14)
 h += last.length ? '<ul class=log>' + last.map(e => '<li><i>D' + (e.day + 1) + ' ' + clockTxt(e.min) + '</i> ' + (TX_CAT[e.cat] || e.cat) + (e.note ? ' · ' + e.note : '') + ' <b style="color:' + (e.c > 0 ? '#8ff0a4' : '#ffb3b3') + '">' + (e.c > 0 ? '+' : '') + m(e.c) + '</b></li>').join('') + '</ul>' : '<p><small>Os lançamentos aparecem aqui a partir de agora.</small></p>'
 return h
})

// ---------- conversa: retrato de quem fala ----------
const SAY_FACE = {}
{
 let tm = vidaTalkMenu
 vidaTalkMenu = function (w) { let r = w && w.res; if (r >= 0) SAY_FACE[popName(r).first] = r; SPR_ASK_NPC = r >= 0 ? r : null; try { return tm.apply(this, arguments) } finally { SPR_ASK_NPC = null } }
 let tk = vidaTalk
 vidaTalk = function (w) { let r = w && w.res; for (let k in SAY_FACE) delete SAY_FACE[k]; if (r >= 0) SAY_FACE[popName(r).first] = r; return tk.apply(this, arguments) }
 let nl = nextLine
 nextLine = function () {
  let r = nl.apply(this, arguments)
  try { let l = DI.line, e = DI.ui.say; if (l && SAY_FACE[l.who] !== undefined && typeof VIDA !== 'undefined' && VIDA.on) { e.insertAdjacentHTML('afterbegin', npcPortrait(SAY_FACE[l.who], 64)); e.classList.add('face') } else if (e) e.classList.remove('face') } catch (x) {}
  return r
 }
}
// ---------- vidaTabs: ícones dos sprites nos cartões ----------
{
 let vt = vidaTabs
 vidaTabs = function () { let r = vt.apply(this, arguments); try { sprDecorate($('vBody')) } catch (e) {} return r }
}
{
 let st = document.createElement('style'); st.textContent = `
#saveTxt{position:fixed;inset:0;z-index:60;background:#000a;display:flex;align-items:center;justify-content:center}
#saveTxt[hidden]{display:none}
#saveTxt>div{background:#173B45;color:#fff;border-radius:14px;padding:14px;width:min(92vw,640px);box-shadow:0 10px 40px #000a}
#saveTxt textarea{width:100%;height:min(50vh,320px);margin:8px 0;font:12px monospace;border-radius:8px;border:1px solid #E5B85B;background:#0b1f25;color:#F5EAD6}
#saveTxt button{min-height:44px;min-width:110px;border-radius:10px;border:0;font-weight:700;background:#E5B85B;color:#173B45}
#saveTxt button.x{background:#F5EAD6}
.face{padding-left:86px!important;min-height:76px}
.face>.spr.pt{position:absolute;left:10px;top:50%;transform:translateY(-50%)}
`; document.head.appendChild(st)
}
