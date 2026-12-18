// ===================== Ilha Viva AI · IlhaChat =====================
// Conversas no celular: lista com retratos, não lidas, hora do jogo, grupos e resposta livre.
// Morador só manda mensagem quando um acontecimento validado justifica (convite, proposta,
// novidade real). Respeita sono e trabalho de quem manda, limita avisos por dia e nunca
// interrompe quem está dirigindo. Textos de aviso vêm de modelos locais (sem chamada por aviso).
PH_ICON.chat = '💬'
var CHAT = {th: {}, seq: 0, pend: [], nd: -1, nn: 0, sel: null}
savePart('chat', () => CHAT, d => { CHAT = Object.assign({th: {}, seq: 0, pend: [], nd: -1, nn: 0, sel: null}, d || {}); CHAT.sel = null }, () => { CHAT = {th: {}, seq: 0, pend: [], nd: -1, nn: 0, sel: null} })
const CHAT_MAX = 40, CHAT_TOAST_DAY = 6
function aiEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]) }
function chatTh(id) { return CHAT.th[id] || (CHAT.th[id] = {m: [], un: 0}) }
function chatName(id) { return id === 'g:trab' ? '👷 Galera do trabalho' : id === 'g:fam' ? '🏠 Família' : popName(+id).full }
// entrega: agora (se quem manda pode) ou no próximo horário livre dele
function chatPost(from, txt, o) {
 o = o || {}
 if (o.key && (CHAT.pend.some(p => p.key === o.key) || Object.values(CHAT.th).some(T => T.m.some(m => m.key === o.key)))) return null
 let at = absNow()
 if (typeof from === 'number' && from >= 0 && !o.now) { for (let k = 0; k < 48 && npcBusy(from, dayOf(at), minOf(at)) && /dormindo|trabalhando/.test(npcBusy(from, dayOf(at), minOf(at))); k++) at += 30 }
 let msg = {id: 'c' + (++CHAT.seq), th: o.th || String(from), f: from, t: aiTxt(txt, 500), at, ev: o.ev || null, key: o.key || null, who: o.who}
 if (at <= absNow() + 1) chatDeliver(msg); else CHAT.pend.push(msg)
 return msg
}
function chatDeliver(m) {
 let T = chatTh(m.th); T.m.push(m); if (T.m.length > CHAT_MAX) T.m.splice(0, T.m.length - CHAT_MAX)
 if (m.f !== 'eu') { T.un++; chatNotify(m) }
 evBadge()
}
function chatNotify(m) {
 if (CHAT.nd !== CLK.day) { CHAT.nd = CLK.day; CHAT.nn = 0 }
 if (CHAT.nn >= CHAT_TOAST_DAY) return
 // dirigindo: o aviso espera o carro parar
 if (!onFoot && !RIDE && Math.hypot(vx, vt) > 1.5) { CHAT.waitToast = true; return }
 CHAT.nn++
 setTimeout(() => { try { toast('💬 ' + chatName(m.th).replace(/^\S+ /, '') + ': ' + (m.t.length > 60 ? m.t.slice(0, 58) + '…' : m.t)) } catch (e) {} }, 400)
}
function chatUnread() { return Object.values(CHAT.th).reduce((a, T) => a + (T.un || 0), 0) }
function chatTick() {
 let now = absNow()
 if (CHAT.pend.length) { let due = CHAT.pend.filter(p => p.at <= now); if (due.length) { CHAT.pend = CHAT.pend.filter(p => p.at > now); due.forEach(chatDeliver) } }
 if (CHAT.waitToast && (onFoot || Math.hypot(vx, vt) < .5)) { CHAT.waitToast = false; let n = chatUnread(); if (n) toast('💬 ' + n + ' mensage' + (n > 1 ? 'ns' : 'm') + ' no IlhaChat') }
}
// ---------- quando os moradores escrevem (só por acontecimento real) ----------
subscribe('EVENT_OFFERED', e => {
 if (e.r < 0) return
 let ev = evGet(e.id); if (!ev) return
 let txt = evText(ev).replace(/^"|"$/g, '')
 chatPost(e.r, txt.length > 8 ? txt : evTitle(ev), {ev: ev.id, key: 'ev:' + ev.id})
})
subscribe('APPT_MISSED', e => { if (e.r >= 0 && VIDA.rel[e.r]) chatPost(e.r, ['Fiquei te esperando… aconteceu alguma coisa?', 'Poxa, você não apareceu. Tá tudo bem?', 'Esperei um tempão. Da próxima avisa, né?'][Math.floor(srand('miss', e.id) * 3)], {key: 'miss:' + e.id}) })
subscribe('APPT_ATTENDED', e => { if (e.r >= 0 && VIDA.rel[e.r] && srand('thx', e.id) < .6) chatPost(e.r, ['Valeu por hoje! Foi muito bom.', 'Adorei hoje, vamos repetir!', 'Obrigado pela companhia 😄'][Math.floor(srand('thx2', e.id) * 3)], {key: 'att:' + e.id}) })
subscribe('PROMOTION_ACCEPTED', e => {
 let co = Object.keys(VIDA.rel).map(Number).filter(r => VIDA.job && POP.rJob[r] === VIDA.job.e && VIDA.rel[r].st >= 1).slice(0, 2)
 co.forEach((r, i) => chatPost(r, ['Parabéns pela promoção! Merecido!', 'Agora é chefe, hein? Paga um café!'][i], {th: 'g:trab', who: r, key: 'promo:' + CLK.day + ':' + r}))
})
subscribe('NPC_LIFE', e => { if (e.r >= 0 && VIDA.rel[e.r] && e.msg) chatPost(e.r, e.msg, {key: 'life:' + e.id}) })
// convite pelo chat: aceitar, recusar ou propor outro horário (agenda real, prazo real)
{
 let D = EV_DEFS.convite_saida
 if (D) {
  let op = D.opts
  D.opts = ev => op(ev).concat([{id: 'remarcar', t: 'Propor outro horário', fn: ev => {
   let F = FUN.find(f => f.id === ev.data.f); if (!F) return {keep: true, txt: 'Esse lugar não existe mais.'}
   let a = agSlots(ev.r, 120, 4, F, [10, 15, 18, 19, 20]).find(s => s.ok && s.a > ev.data.at); if (!a) return {keep: true, txt: evNm(ev.r) + ' não tem outro horário livre esta semana.'}
   agAdd({kind: 'encontro', r: ev.r, label: F.n + ' com ' + evNm(ev.r), lugar: F.n, X: F.X, Z: F.Z, at: a.a, dur: 120, cost: F.a[0][2]})
   chatPost(ev.r, 'Fechado, ' + whenTxt(a.a) + ' então!', {now: true})
   return 'Remarcado para ' + whenTxt(a.a)
  }}])
 }
}
// ---------- resposta livre no chat (mesma memória da conversa cara a cara) ----------
async function chatReply(id, txt) {
 txt = aiTxt(txt, 240); if (!txt) return
 let r = +id, T = chatTh(id)
 T.m.push({id: 'c' + (++CHAT.seq), th: id, f: 'eu', t: txt, at: absNow()})
 convAdd(r, 'p', txt)
 T.typing = true; if (vTab === 'chat') vidaTabs()
 let ctx = aiNpcCtx(r, txt), res = await aiRun('dialogo', {ctx, said: txt, onde: 'por mensagem no celular', canal: 'chat'})
 T.typing = false
 let d = res.data || dialogOffline({ctx, said: txt})
 aiTalkApply(r, d, 'chat')
 let busy = npcBusy(r, CLK.day, CLK.min), m = chatPost(r, d.speech, {})
 if (m && m.at > absNow() + 1) toast(popName(r).first + ' está ' + busy + ': responde depois.')
 for (let a of d.proposedActions || []) if (a.type === 'convidar_sair') { let F = FUN.find(f => f.id === a.placeId); if (F) T.prop = {F: F.id, day: CLK.day} }
 if (vTab === 'chat') vidaTabs()
}
// ---------- aba IlhaChat ----------
PH_EXT.push((tab, h, {btn, acts}) => {
 if (tab !== 'chat' || !VIDA.on) return h
 let ids = Object.keys(CHAT.th).filter(k => CHAT.th[k].m.length).sort((a, b) => (CHAT.th[b].m[CHAT.th[b].m.length - 1].at) - (CHAT.th[a].m[CHAT.th[a].m.length - 1].at))
 let sel = CHAT.sel
 if (sel && CHAT.th[sel]) {
  let T = CHAT.th[sel], r = +sel, grp = sel.startsWith('g:')
  T.un = 0; evBadge()
  h += '<h3>' + (grp ? '' : npcPortrait(r, 40) + ' ') + aiEsc(chatName(sel)) + '</h3>' + btn('chBack', '← Conversas')
  if (!grp) { let R = VIDA.rel[r]; h += '<p><small>' + aiEsc(jobInfo(r).txt) + (R ? ' · amizade ' + Math.round(R.a) : '') + ' · ' + aiEsc(npcBusy(r, CLK.day, CLK.min) || 'livre agora') + '</small></p>' }
  h += '<div class=chatBox>'
  T.m.slice(-25).forEach((m, k) => {
   let me = m.f === 'eu', who = grp && !me ? popName(m.who ?? m.f).first + ': ' : ''
   h += '<div class="cm ' + (me ? 'cme' : 'cnpc') + '"><small>' + DOW_TXT[dayOf(m.at) % 7].slice(0, 3) + ' ' + clockTxt(minOf(m.at)) + '</small><br>' + aiEsc(who + m.t)
   let ev = m.ev && evGet(m.ev)
   if (ev && ev.st === 'available') {
    h += '<br><small>Prazo: ' + whenTxt(ev.exp) + '</small><br>'
    evOpts(ev).forEach((o, j) => { let id = 'cev' + k + '_' + j; h += btn(id, o.t, o.off ? 'dim' : o.decline ? 'warn' : ''); acts[id] = () => { if (o.off) return toast('Não dá: ' + o.t); let res = evResolve(ev.id, o.id); if (res) { toast(res); chatTh(sel).m.push({id: 'c' + (++CHAT.seq), th: sel, f: 'eu', t: o.t, at: absNow()}) } vidaTabs() } })
   } else if (ev) h += '<br><small>' + (ev.st === 'expired' ? '⌛ expirou' : '✓ ' + aiEsc(ev.res || 'respondido')) + '</small>'
   h += '</div>'
  })
  if (T.typing) h += '<div class="cm cnpc"><i>digitando…</i></div>'
  h += '</div>'
  if (T.prop && T.prop.day === CLK.day && !grp) { let F = FUN.find(f => f.id === T.prop.F); if (F) { h += btn('chInv', '📅 Marcar ' + F.ic + ' ' + F.n); acts.chInv = () => { T.prop = null; aiInvite(r, F); vidaTabs() } } }
  if (!grp) { h += '<form class=chatF data-th="' + aiEsc(sel) + '"><input maxlength=240 placeholder="Mensagem…" aria-label="Mensagem" autocomplete=off><button>Enviar</button></form>' }
  acts.chBack = () => { CHAT.sel = null; vidaTabs() }
  setTimeout(chatFormHook, 0)
  return h
 }
 h += '<h3>IlhaChat</h3><p><small>Mensagens dos seus contatos. Eles escrevem quando acontece algo de verdade: convites, propostas, novidades. Quem está dormindo ou trabalhando responde depois.</small></p>'
 if (!ids.length) h += '<p>Nenhuma conversa ainda. Converse com as pessoas na rua e troque contato: elas vão aparecer aqui.</p>'
 ids.forEach((id, k) => {
  let T = CHAT.th[id], m = T.m[T.m.length - 1], grp = id.startsWith('g:')
  h += '<div class=card>' + (grp ? '' : npcPortrait(+id, 48)) + '<b>' + aiEsc(chatName(id)) + '</b>' + (T.un ? ' <span class=badge>' + T.un + '</span>' : '') + '<br><small>' + clockTxt(minOf(m.at)) + ' · ' + aiEsc(m.t.slice(0, 70)) + '</small>' + btn('chO' + k, 'Abrir') + '</div>'
  acts['chO' + k] = () => { CHAT.sel = id; vidaTabs() }
 })
 let cs = Object.keys(VIDA.rel).map(Number).filter(r => VIDA.rel[r].st >= 1 && !CHAT.th[r]).slice(0, 8)
 if (cs.length) { h += '<h4>Mandar mensagem</h4>'; cs.forEach((r, k) => { h += btn('chN' + k, aiEsc(popName(r).first)); acts['chN' + k] = () => { chatTh(String(r)); CHAT.sel = String(r); vidaTabs() } }) }
 return h
})
function chatFormHook() {
 let f = document.querySelector('#vPhone form.chatF'); if (!f || f.dataset.ok) return
 f.dataset.ok = 1
 let i = f.querySelector('input')
 for (let ev of ['keydown', 'keyup']) i.addEventListener(ev, e => e.stopPropagation())
 f.onsubmit = e => { e.preventDefault(); let v = i.value; i.value = ''; chatReply(f.dataset.th, v) }
 let bx = document.querySelector('#vPhone .chatBox'); if (bx) bx.scrollTop = bx.scrollHeight
}
{
 let st = document.createElement('style')
 st.textContent = `.chatBox{max-height:46vh;overflow-y:auto;padding:4px}.cm{margin:6px 0;padding:8px 10px;border-radius:12px;max-width:86%;overflow-wrap:anywhere}.cme{background:#319879;margin-left:auto}.cnpc{background:#0d2a33}.cm small{opacity:.75}
.chatF{display:flex;gap:6px;margin-top:6px}.chatF input{flex:1;min-height:44px;border-radius:10px;border:1px solid #E5B85B;padding:0 10px;font-size:16px}.chatF button{min-height:44px;min-width:70px}.badge{background:#c0392b;color:#fff;border-radius:9px;padding:0 6px;font-size:12px}`
 document.head.appendChild(st)
}
// o selo do celular também conta mensagens não lidas
evBadge = function () {
 try {
  let b = $('vTel'); if (!b) return
  let nx = agNext(), n = evPending().length + (nx && nx.at - absNow() <= 120 ? 1 : 0) + chatUnread(), v = n ? String(n) : ''
  if (b.dataset.n !== v) { if (v) b.dataset.n = v; else delete b.dataset.n }
 } catch (e) {}
}
// entrega das mensagens agendadas (a cada segundo de jogo rodando)
{ let tk = vida15Tick; vida15Tick = function (dt) { let r = tk.apply(this, arguments); try { if ((CHAT.tk = (CHAT.tk || 0) - dt) <= 0) { CHAT.tk = 1; chatTick() } } catch (e) { console.error(e) } return r } }
