// ===================== P1 · moradores com vida própria =====================
// Traços, agenda (expediente, folga e sono), confiança, respeito, vínculo, memórias e
// reputação. Só os moradores que você conhece ganham estado extra (npcDeltas); o resto
// continua na simulação leve do POP.
var NPCX = {}                          // r → {tr, rs, mem[], tn, td, goal, ...}
var REP = {b: {}, p: {}}               // reputação por bairro e por profissão
var MEMSEQ = 0
var TALKING = null                     // morador da conversa em andamento
function npcX(r) { return NPCX[r] || (NPCX[r] = {tr: 10, rs: 0, mem: [], tn: 0, td: -1}) }
savePart('npcDeltas', () => ({x: NPCX, rep: REP, seq: MEMSEQ}),
 d => { NPCX = d && d.x && typeof d.x === 'object' ? d.x : {}; REP = d && d.rep ? d.rep : {b: {}, p: {}}; MEMSEQ = d && d.seq | 0 || 0 },
 () => { NPCX = {}; REP = {b: {}, p: {}}; MEMSEQ = 0 })

// ---------- traços (fixos, derivados da identidade do morador) ----------
function npcTraits(r) {
 return {soc: Math.round(hh(r, 901) * 100), amb: Math.round(hh(r, 902) * 100), org: Math.round(hh(r, 903) * 100), pru: Math.round(hh(r, 904) * 100)}
}
function traitTxt(r) {
 let t = npcTraits(r), o = []
 o.push(t.soc > 65 ? 'sociável' : t.soc < 35 ? 'reservad' + (popName(r).fem ? 'a' : 'o') : 'tranquil' + (popName(r).fem ? 'a' : 'o'))
 if (t.amb > 65) o.push('ambicios' + (popName(r).fem ? 'a' : 'o'))
 if (t.org > 65) o.push('organizad' + (popName(r).fem ? 'a' : 'o'))
 if (t.pru > 65) o.push('prudente'); else if (t.pru < 30) o.push('impulsiv' + (popName(r).fem ? 'a' : 'o'))
 return o.join(', ')
}
function npcBairro(r) { try { let h = city.homes[homeOf(r)]; return districts[h[6]]?.[0] || 'Ilha' } catch (e) { return 'Ilha' } }

// ---------- agenda: quando a pessoa está livre ----------
function npcShift(r) { let ji = jobInfo(r); return ji.shift ? {a: ji.shift[0], b: ji.shift[1], kid: !!ji.kid, place: ji.place} : null }
function npcWorksOn(r, day) { let ji = jobInfo(r); if (!ji.shift) return false; return ji.kid ? (day % 7) < 5 : trabalha(r, day) }
// devolve null se a pessoa está livre nesse dia/minuto, senão o motivo
function npcBusy(r, day, min) {
 min = ((min % 1440) + 1440) % 1440
 let s = npcShift(r)
 if (s) {
  let a = s.a - 40, b = s.b + 40, ov = s.b < s.a
  if (!ov && npcWorksOn(r, day) && min >= a && min <= b) return (s.kid ? 'na escola' : 'trabalhando') + ' até ' + clockTxt(s.b)
  if (ov && npcWorksOn(r, day) && min >= a) return 'no plantão da noite'
  if (ov && npcWorksOn(r, day - 1) && min <= b) return 'no plantão da noite'
  if ((ov || s.a >= 20 * 60) && min >= 8 * 60 && min < 15 * 60) return 'dormindo (trabalha à noite)'
 }
 if (!(s && (s.b < s.a || s.a >= 20 * 60)) && (min >= 23 * 60 + 30 || min < 6 * 60 + 30)) return 'dormindo'
 return null
}
function npcFolga(r) { let s = npcShift(r); if (!s || s.kid) return null; for (let d = CLK.day; d < CLK.day + 7; d++) if (!trabalha(r, d)) return DOW_TXT[d % 7].toLowerCase(); return null }
function npcRoutineTxt(r) {
 let ji = jobInfo(r), s = npcShift(r), o = []
 if (s) o.push((s.kid ? 'Aula' : 'Trabalha') + ' das ' + clockTxt(s.a) + ' às ' + clockTxt(s.b) + (ji.where ? ' n' + ji.where : '') + (npcFolga(r) ? ' · folga: ' + npcFolga(r) : ''))
 else o.push(ji.txt)
 o.push(s && (s.b < s.a || s.a >= 20 * 60) ? 'dorme de manhã' : 'dorme por volta das 23h30')
 return o.join(' · ')
}

// ---------- vínculo ----------
function npcBond(r) {
 let R = VIDA.rel[r]; if (!R) return 'desconhecido'
 if (VIDA.spouse === r || R.st >= 3) return 'parceiro'
 if (R.st === -1) return 'desafeto'
 if (VIDA.job && POP.rJob[r] === VIDA.job.e) return R.st >= 2 ? 'amizade e colega' : 'colega de trabalho'
 return R.st >= 2 ? 'amizade' : R.st === 1 ? 'contato' : 'conhecido'
}
function npcTrust(r) { return npcX(r).tr }
function trustAdd(r, d, why) { let X = npcX(r), b = X.tr; X.tr = cl(X.tr + d, -100, 100); if (X.tr !== b) emit('TRUST_CHANGED', {r, d: X.tr - b, why: why || ''}) }
function respAdd(r, d) { let X = npcX(r); X.rs = cl(X.rs + d, -100, 100) }
function repAdd(bairro, prof, d) {
 if (bairro) REP.b[bairro] = cl((REP.b[bairro] || 0) + d, -100, 100)
 if (prof) REP.p[prof] = cl((REP.p[prof] || 0) + d, -100, 100)
}
function repTxt() {
 let b = Object.entries(REP.b).filter(e => Math.abs(e[1]) >= 1).sort((a, c) => c[1] - a[1]).slice(0, 4)
 return b.length ? b.map(([k, v]) => k + ' ' + (v > 0 ? '+' : '') + Math.round(v)).join(' · ') : 'ainda ninguém fala de você'
}

// ---------- memórias (até 30 por pessoa) ----------
const MEM_T = {
 conheceu: {imp: 1, txt: m => 'Vocês se conheceram'},
 compareceu: {imp: 3, txt: m => 'Saíram juntos' + (m.d && m.d.lugar ? ': ' + m.d.lugar : '')},
 ajudou: {imp: 4, txt: m => 'Você ajudou' + (m.d && m.d.com ? ' ' + m.d.com : '')},
 faltou: {imp: -4, txt: m => 'Você não apareceu' + (m.d && m.d.lugar ? ' (' + m.d.lugar + ')' : '') + ' e não avisou'},
 desmarcou: {imp: -1, txt: m => 'Você desmarcou com antecedência'},
 recusou: {imp: -1, txt: m => 'Você recusou o convite' + (m.d && m.d.o ? ' para ' + m.d.o : '')},
 emprestou: {imp: 3, txt: m => 'Você emprestou ' + money((m.d && m.d.v || 0) / 100)},
 pagou: {imp: 3, txt: m => 'Pagou de volta o que devia'},
 calote: {imp: -3, txt: m => 'Não pagou o empréstimo no prazo'},
 perdoou: {imp: 3, txt: m => 'Você perdoou a dívida'},
 presente: {imp: 2, txt: m => 'Ganhou um presente seu'},
 sociedade: {imp: 5, txt: m => 'Vocês viraram sócios' + (m.d && m.d.o ? ' n' + m.d.o : '')},
 sem_socio: {imp: -2, txt: m => 'Você não quis entrar na sociedade'},
 emprego: {imp: 2, txt: m => m.d && m.d.t ? m.d.t : 'Mudou de emprego'},
 conquista: {imp: 4, txt: m => m.d && m.d.t ? m.d.t : 'Realizou um sonho'}
}
function memAdd(r, type, data, impact) {
 let X = npcX(r), T = MEM_T[type] || {imp: 1}
 let m = {id: 'm' + (++MEMSEQ), type, day: CLK.day, actor: data && data.actor || 'voce', target: r, impact: impact ?? T.imp, textKey: type}
 if (data) m.d = data
 X.mem.unshift(m)
 if (X.mem.length > 30) {
  // esquece primeiro o que é antigo e pequeno; o que marcou fica mais tempo
  let sc = q => Math.abs(q.impact) * (Math.abs(q.impact) >= 4 ? 3 : 1) - (CLK.day - q.day) * .15
  let worst = X.mem.reduce((w, q, i) => sc(q) < sc(X.mem[w]) ? i : w, 0); X.mem.splice(worst, 1)
 }
 emit('MEMORY_ADDED', {r, type, id: m.id})
 return m
}
function memText(m) { let T = MEM_T[m.type]; return (T ? T.txt(m) : m.type) }
// fala baseada numa lembrança real e recente (sem inventar fatos)
function npcRemember(r) {
 let X = NPCX[r]; if (!X || !X.mem.length) return null
 if (X.said === CLK.day) return null
 let m = X.mem.find(q => CLK.day - q.day <= 10 && q.type !== 'conheceu' && !q.told)
 if (!m) return null
 let L = m.d && m.d.lugar, line = null
 switch (m.type) {
  case 'compareceu': line = 'Aquele dia' + (L ? ' n' + L.replace(/^(o|a) /, '') : '') + ' foi bom demais! Bora repetir.'; break
  case 'ajudou': line = 'Valeu de novo pela força' + (m.d && m.d.com ? ' ' + m.d.com : '') + '. Não esqueço, viu?'; break
  case 'faltou': line = 'Fiquei te esperando' + (L ? ' n' + L.replace(/^(o|a) /, '') : '') + ' e você nem avisou… Tô meio chateado.'; break
  case 'emprestou': line = 'Não esqueci do dinheiro que te devo, tá?'; break
  case 'pagou': line = 'Agora estamos quites, né? Obrigado pela confiança.'; break
  case 'perdoou': line = 'Você foi muito parceiro com aquela dívida. Te devo uma.'; break
  case 'sociedade': line = 'E aí, sócio! A oficina é nossa.'; break
  case 'emprego': line = (m.d && m.d.fala) || null; break
  case 'recusou': line = null; break
 }
 if (!line) return null
 m.told = true; X.said = CLK.day
 return line
}

// ---------- conversa: retorno decrescente no mesmo dia; comunicação ajuda ----------
{
 let af = vidaAff
 vidaAff = function (r, d, quiet) {
  if (TALKING === r && d > 0 && typeof VIDA !== 'undefined' && VIDA.on) {
   let X = npcX(r); if (X.td !== CLK.day) { X.td = CLK.day; X.tn = 0 }
   d = d * [1, .6, .35, .2][Math.min(X.tn, 3)] * (1 + skLevel('comunicacao') / 150); X.tn++
   d = Math.round(d * 10) / 10
  }
  return af.call(this, r, d, quiet)
 }
 let tm = vidaTalkMenu
 vidaTalkMenu = function (w) { TALKING = w && w.res; return tm.apply(this, arguments) }
 let tk = vidaTalk
 vidaTalk = function (w, L, now) {
  let r = w && w.res
  if (r >= 0) {
   TALKING = r
   let first = !VIDA.rel[r]
   if (first) { setTimeout(() => { if (VIDA.rel[r]) { memAdd(r, 'conheceu', {lugar: ''}); emit('NPC_MET', {r}) } }, 0) }
   else { let rm = npcRemember(r); if (rm) now = rm }
   skGain('comunicacao', .3, 'conversa')
  }
  return tk.call(this, w, L, now)
 }
}
// as pessoas lembram quando a vida delas muda (emprego, promoção, demissão)
subscribe('NPC_JOB_CHANGED', e => {
 let r = e.r; if (typeof VIDA === 'undefined' || !VIDA.on || !VIDA.rel[r]) return
 let ji = jobInfo(r), fem = popName(r).fem
 let t = ji.none ? 'Ficou desempregad' + (fem ? 'a' : 'o') : 'Agora é ' + ji.txt
 memAdd(r, 'emprego', {t, fala: ji.none ? 'Perdi o emprego… Se souber de alguma vaga, me avisa.' : 'Novidade: agora sou ' + ji.txt.charAt(0).toLowerCase() + ji.txt.slice(1) + '!', actor: 'npc'})
 vidaNote(VIDA.rel[r].n + ': ' + t.charAt(0).toLowerCase() + t.slice(1) + '.')
})

// ---------- o compromisso marcado manda na localização da pessoa ----------
{
 let oe = ondeEsta
 ondeEsta = function (r) {
  let a = typeof agActiveFor === 'function' ? agActiveFor(r) : null
  if (a) return {X: a.X, Z: a.Z, txt: 'te esperando n' + a.label.replace(/^(o|a) /, '') + ' (encontro marcado)'}
  return oe.apply(this, arguments)
 }
}
