// ===================== Ilha Viva AI · Jornal da Ilha, Rádio e Mural =====================
// Uma edição por dia simulado, feita na hora em que alguém abre o jornal, a partir do EventLog
// confirmado do dia anterior. Cada nota cita os ids dos fatos. Sem notícias reais, crimes ou
// números inventados; tudo marcado como ficção. Edição arquivada nunca é refeita.
var JORNAL = {ed: {}}
savePart('jornal', () => JORNAL, d => { JORNAL = d && d.ed ? d : {ed: {}} }, () => { JORNAL = {ed: {}} })
const JN_CAT = ELOG_CAT
const AI_SYS_JN = 'Você é editor do Jornal da Ilha, um jornal FICTÍCIO de um jogo de simulação na Ilha do Governador. Escreva de 1 a 5 notas curtas em português do Brasil, ' +
 'usando SOMENTE os fatos recebidos. Cada nota cita em factIds os ids dos fatos que usou. Não invente pessoas, lugares, números, crimes ou acontecimentos; ' +
 'não use notícias reais. headline até 70 caracteres; summary até 220. Tom leve de jornal de bairro. bairro: um dos bairros dos fatos ou vazio.'
aiTask('jornal', {
 prio: 'auto', maxOut: 600,
 schema: {type: 'object', required: ['items'], properties: {items: {type: 'array', maxItems: 5, items: {type: 'object', required: ['headline', 'summary', 'category', 'factIds'], properties: {
  headline: {type: 'string', maxLength: 100}, summary: {type: 'string', maxLength: 320}, bairro: {type: 'string', nullable: true, maxLength: 40}, category: {type: 'string', enum: JN_CAT}, factIds: {type: 'array', minItems: 1, maxItems: 4, items: {type: 'string'}}}}}}},
 system: () => AI_SYS_JN,
 user: c => ({edicao_do_dia: c.day + 1, fatos: c.facts.map(f => ({id: f.id, fato: f.txt, bairro: f.bairro, categoria: f.cat}))}),
 cacheKey: c => [c.day, c.facts.map(f => f.id)],
 check: (d, c) => jnCheck(d, c),
 offline: c => jnOffline(c)
})
function jnCheck(d, c) {
 let ids = new Map(c.facts.map(f => [f.id, f])), out = []
 for (let it of d.items || []) {
  let fs = (it.factIds || []).filter(id => ids.has(id)); if (!fs.length || fs.length !== it.factIds.length) continue
  let src = fs.map(id => ids.get(id).txt + ' ' + (c.day + 1)).join(' '), txt = it.headline + ' ' + it.summary
  if ((txt.match(/\d+/g) || []).some(n => !src.includes(n))) continue                    // número que não está nos fatos
  if (/assalt|tirote|crime|mort|polícia|tráfico|bala/i.test(txt)) continue
  let b = it.bairro && fs.some(id => ids.get(id).bairro === it.bairro) ? it.bairro : (ids.get(fs[0]).bairro || '')
  out.push({h: aiTxt(it.headline, 90), s: aiTxt(it.summary, 260), b, cat: JN_CAT.includes(it.category) ? it.category : ids.get(fs[0]).cat, f: fs})
 }
 return out.length ? {items: out} : null
}
const JN_HEAD = {
 emprego: f => 'Mudança de emprego na Ilha', vida_morador: f => /namorar/.test(f.txt) ? 'Romance no bairro' : /aposent/.test(f.txt) ? 'Uma aposentadoria merecida' : /curso/.test(f.txt) ? 'De volta aos estudos' : /mudou/.test(f.txt) ? 'Vizinhança nova' : /contratou/.test(f.txt) ? 'Oficina gera emprego' : 'Novidades na vizinhança',
 mutirao: f => 'Mutirão mobiliza moradores', mutirao_ilha: f => 'Mutirão mobiliza moradores', inauguracao: f => 'Inauguração na Ilha', formatura: f => 'Formatura no bairro', noticia: f => 'Mercado de trabalho', promocao: f => 'Promoção no trabalho',
 encontro: f => 'Encontro de amigos', ajuda: f => 'Solidariedade na vizinhança', taxi: f => 'Pelas ruas da Ilha', conheceu: f => 'Novas amizades'
}
function jnOffline(c) {
 let pri = f => (f.pub ? 3 : 0) + (f.type === 'vida_morador' || f.type === 'inauguracao' || f.type === 'mutirao' || f.type === 'mutirao_ilha' ? 2 : 0) + (f.me ? 1 : 0)
 let items = c.facts.slice().sort((a, b) => pri(b) - pri(a)).slice(0, 5).map(f => ({h: (JN_HEAD[f.type] || (() => 'Aconteceu na Ilha'))(f), s: f.txt, b: f.bairro || '', cat: f.cat, f: [f.id]}))
 return {items}
}
// notas locais quando o dia foi calmo (sem inventar fatos: só o que o jogo tem de verdade)
function jnNotes(day) {
 let n = [], F = funList(), f = F[Math.floor(srand('jnF', day) * F.length)]
 if (f) n.push({h: 'Agenda de lazer', s: f.ic + ' ' + f.n + ' abre das ' + f.h[0] + 'h às ' + (f.h[1] > 24 ? f.h[1] - 24 : f.h[1]) + 'h. Boa pedida para aliviar o estresse da semana.', b: '', cat: 'lazer', f: [], nota: true})
 try { if (POP.stats) n.push({h: 'Emprego em números', s: 'Ontem a Ilha teve ' + POP.stats.hired + ' contratações e ' + POP.stats.fired + ' demissões, segundo o próprio jogo.', b: '', cat: 'trabalho', f: [], nota: true}) } catch (e) {}
 return n
}
function jnFacts(day) { return ELOG.e.filter(f => f.day === day && f.type !== 'taxi' && f.type !== 'bico').slice(0, 12) }
// edição do dia (só de dias que já terminaram); nunca refaz uma edição arquivada
async function jornalEdicao(day) {
 if (day === undefined) day = CLK.day - 1
 if (day < 0 || day >= CLK.day) return null
 if (JORNAL.ed[day]) return JORNAL.ed[day]
 if (JORNAL.busy === day) return null
 JORNAL.busy = day
 let facts = jnFacts(day), items = []
 let src = 'local'
 if (facts.length) { let r = await aiRun('jornal', {day, facts}); items = (r.data && r.data.items) || jnOffline({day, facts}).items; src = r.src }
 if (items.length < 2) items = items.concat(jnNotes(day)).slice(0, 4)
 JORNAL.busy = null
 if (JORNAL.ed[day]) return JORNAL.ed[day]
 let ed = {day, items, src, at: absNow()}
 JORNAL.ed[day] = ed
 // o que saiu no jornal vira público: todo morador pode saber
 for (let it of items) for (let id of it.f) { let f = factGet(id); if (f) { f.pub = true; if (f.me) emit('PLAYER_IN_NEWS', {id}) } }
 let ks = Object.keys(JORNAL.ed).map(Number).sort((a, b) => a - b); while (ks.length > 30) delete JORNAL.ed[ks.shift()]
 return ed
}
function jnHtml(ed) {
 if (!ed) return '<p>A edição de hoje ainda está sendo impressa…</p>'
 return '<div class=jn><div class=jnTop><b>JORNAL DA ILHA</b><small>Edição do dia ' + (ed.day + 1) + ' · ' + DOW_TXT[ed.day % 7] + ' · ficção do jogo' + (ed.src === 'gemini' || ed.src === 'cache' ? ' · ✨ redação com IA' : '') + '</small></div>' +
  ed.items.map(it => '<div class=jnI><small>' + aiEsc((it.b ? it.b + ' · ' : '') + it.cat) + '</small><h4>' + aiEsc(it.h) + '</h4><p>' + aiEsc(it.s) + '</p>' + (it.f.length ? '<small class=jnF>fatos: ' + it.f.join(', ') + '</small>' : '<small class=jnF>nota da redação</small>') + '</div>').join('') + '</div>'
}
// ---------- Rádio (voz local do aparelho, se houver) ----------
function radioLer(ed) {
 if (!('speechSynthesis' in window)) return toast('Este aparelho não tem voz para o rádio.')
 speechSynthesis.cancel()
 let txt = 'Rádio da Ilha. ' + (ed ? ed.items.map(it => it.h + '. ' + it.s).join(' ') : 'Bom dia, Ilha!') + ' Você ouviu a Rádio da Ilha.'
 let u = new SpeechSynthesisUtterance(txt); u.lang = 'pt-BR'; u.rate = 1.05
 speechSynthesis.speak(u)
}
// ---------- Mural da Ilha (rede social com fatos reais, sem chamadas à API) ----------
const MURAL_T = {
 vida_morador: f => /namorar/.test(f.txt) ? 'Oficialmente namorando! 🥰' : /aposent/.test(f.txt) ? 'A aposentadoria chegou! Agora é praia ☀️' : /curso/.test(f.txt) ? 'Começando um curso novo, me desejem sorte 📚' : /mudou/.test(f.txt) ? 'Casa nova! 🏠' : /contratou/.test(f.txt) ? 'A equipe da oficina cresceu 🔧' : /vendeu o carro/.test(f.txt) ? 'Agora sou passageiro de ônibus 🚌' : /emprego/.test(f.txt) ? 'Emprego novo! 💼' : 'Novidade por aqui!',
}
function muralPosts() {
 return ELOG.e.filter(f => f.who.length && MURAL_T[f.type]).slice(0, 20).map(f => {
  let r = f.who[0], likes = 3 + Math.floor(srand('like', f.id) * 40) + (VIDA.rel[r] ? 5 : 0)
  return {r, f, t: aiTxt(MURAL_T[f.type](f), 200), likes}
 })
}
{
 let st = document.createElement('style')
 st.textContent = `.jn{background:#F5EAD6;color:#173B45;border-radius:10px;padding:10px;font-family:Georgia,serif}.jnTop{border-bottom:3px double #173B45;margin-bottom:6px}.jnTop b{font-size:22px;letter-spacing:2px;display:block}.jnI{border-bottom:1px solid #173B4533;padding:6px 0}.jnI h4{margin:2px 0;font-size:17px}.jnI p{margin:2px 0}.jnF{opacity:.6;font-family:Arial}`
 document.head.appendChild(st)
}
