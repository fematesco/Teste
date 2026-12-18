// ===================== Ilha Viva AI · EventLog (fatos confirmados) =====================
// Só o motor escreve aqui, e só depois que algo aconteceu de verdade. Jornal, rádio, rede
// social, conversas e o Diretor de Vida leem daqui: a IA narra fatos, não inventa.
// who: moradores envolvidos (sabem do fato). pub: virou público (jornal/rádio) e todos sabem.
var ELOG = {seq: 0, e: []}
const ELOG_MAX = 400
const emL = s => /^(o|a|os|as) /.test(s || '') ? 'n' + s : 'em ' + (s || 'algum lugar')   // "no Píer", "na Padaria", "em Quadra…"
const ELOG_CAT = ['trabalho', 'comunidade', 'lazer', 'negocios', 'familia', 'transporte', 'educacao', 'cidade']
savePart('elog', () => ({seq: ELOG.seq, e: ELOG.e.slice(0, ELOG_MAX)}), d => { ELOG = {seq: d && d.seq | 0 || 0, e: d && Array.isArray(d.e) ? d.e.slice(0, ELOG_MAX) : []} }, () => { ELOG = {seq: 0, e: []} })
function logFact(type, o) {
 o = o || {}
 // fato repetido (mesma chave) não entra duas vezes
 if (o.key && ELOG.e.some(f => f.key === o.key)) return null
 let f = {id: 'f' + (++ELOG.seq), day: CLK.day, min: Math.floor(CLK.min), type, cat: ELOG_CAT.includes(o.cat) ? o.cat : 'cidade', txt: aiTxt(o.txt, 220), who: (o.who || []).filter(r => r >= 0), bairro: o.bairro || '', pub: !!o.pub, me: !!o.me}
 if (o.key) f.key = o.key
 if (o.place) f.place = o.place
 ELOG.e.unshift(f)
 if (ELOG.e.length > ELOG_MAX) ELOG.e.length = ELOG_MAX
 AIV.ver++
 emit('FACT_LOGGED', {id: f.id, type})
 return f
}
function factsOfDay(day) { return ELOG.e.filter(f => f.day === day) }
function factGet(id) { return ELOG.e.find(f => f.id === id) }
// o que um morador sabe: o que viveu (who) e o que virou público. Nada dos outros.
function factsKnownBy(r, n) { return ELOG.e.filter(f => f.who.includes(r) || f.pub).slice(0, n || 8) }
function factsAbout(r, n) { return ELOG.e.filter(f => f.who.includes(r)).slice(0, n || 6) }

// ---------- os sistemas que já existem viram fatos ----------
{
 const nm = r => popName(r).full, bai = r => { try { return npcBairro(r) } catch (e) { return '' } }
 subscribe('NPC_JOB_CHANGED', e => {
  let r = e.r, ji = jobInfo(r), know = VIDA.on && VIDA.rel[r]
  if (!know || e.auto) return              // a multidão vira estatística (popDay); a autonomia registra o próprio fato
  logFact('emprego', {who: [r], cat: 'trabalho', bairro: bai(r), txt: nm(r) + (ji.none ? ' ficou sem emprego.' : ' agora trabalha como ' + lc1(ji.txt) + '.'), key: 'job:' + r + ':' + CLK.day})
 })
 subscribe('APPT_ATTENDED', e => {
  let a = AG.list.find(q => q.id === e.id); if (!a || a.r < 0) return
  logFact(a.kind === 'ajuda' ? 'ajuda' : 'encontro', {who: [a.r], me: true, cat: a.kind === 'ajuda' ? 'comunidade' : 'lazer', bairro: bai(a.r), place: a.lugar, txt: (a.kind === 'ajuda' ? 'Você ajudou ' + nm(a.r) + (a.com ? ' ' + a.com : '') : 'Você e ' + nm(a.r) + ' se encontraram' + (a.lugar ? ' ' + emL(a.lugar) : '')) + '.', key: 'ag:' + a.id})
 })
 subscribe('APPT_MISSED', e => { let a = AG.list.find(q => q.id === e.id); if (!a || a.r < 0) return; logFact('faltou', {who: [a.r], me: true, cat: 'lazer', txt: 'Você não apareceu no compromisso com ' + nm(a.r) + '.', key: 'agm:' + a.id}) })
 subscribe('PROMOTION_ACCEPTED', e => logFact('promocao', {me: true, cat: 'trabalho', txt: 'Você foi promovido a ' + e.title + '.', key: 'promo:' + CLK.day}))
 subscribe('NPC_MET', e => logFact('conheceu', {who: [e.r], me: true, cat: 'comunidade', bairro: bai(e.r), txt: 'Você conheceu ' + nm(e.r) + '.', key: 'met:' + e.r}))
 subscribe('STORY_STEP', e => { if (e.story === 'mec' && e.stage === 'inaugurada') { let r = EVQ.story.mecR; logFact('inauguracao', {who: [r], me: true, pub: true, cat: 'negocios', bairro: bai(r), txt: 'Inaugurada a ' + mecShopName() + ', sociedade de ' + nm(r) + ' com você.', key: 'mec:inaug'}) } })
 subscribe('RIDE_DONE', e => { if (e.kind === 'taxi' && e.driver >= 0) logFact('taxi', {who: [e.driver], me: true, cat: 'transporte', txt: 'Você andou de táxi com ' + nm(e.driver) + '.', key: 'taxi:' + e.driver + ':' + CLK.day}) })
 subscribe('EVENT_RESOLVED', e => {
  if (e.r < 0 || !VIDA.rel[e.r]) return
  let ev = evGet(e.id); if (!ev) return
  logFact('decisao', {who: [e.r], me: true, cat: 'comunidade', txt: aiTxt(evTitle(ev), 90) + ': ' + aiTxt(ev.res || '', 110), key: 'ev:' + e.id})
 })
 subscribe('GIG_DONE', e => logFact('bico', {me: true, cat: 'trabalho', txt: 'Você fez um bico' + (e && e.n ? ': ' + e.n : '') + '.', key: 'gig:' + CLK.day + ':' + CLK.min}))
 // as notícias da vida da Ilha (contratações, promoções) já calculadas pelo jogo
 subscribe('DAY_STARTED', () => {
  try {
   let n = (POP && POP.news || []).filter(q => q.day === CLK.day - 1 || q.day === CLK.day).slice(0, 4)
   for (let q of n) logFact('noticia', {pub: true, cat: 'trabalho', txt: q.txt, key: 'pn:' + aiHash(q.txt) + ':' + q.day})
  } catch (e) {}
 })
}
