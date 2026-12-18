// ===================== P0 · eventos de domínio (emit/subscribe) =====================
// Acontecimentos do mundo (não são telas). Os sistemas consumidores reagem sem
// duplicar efeitos: quem emite não conhece quem escuta.
// Tipos usados: GAME_NEW, GAME_LOADED, DAY_STARTED, WORK_COMPLETED, BILL_PAID,
// NPC_JOB_CHANGED, RELATION_CHANGED, TX (movimento no extrato).
const BUS = {subs: {}, log: [], count: {}, depth: 0}
function subscribe(type, fn) {
 (BUS.subs[type] = BUS.subs[type] || []).push(fn)
 return () => { let l = BUS.subs[type]; let i = l.indexOf(fn); if (i >= 0) l.splice(i, 1) }
}
function emit(type, data) {
 let ev = Object.assign({type, day: CLK.day, min: Math.floor(CLK.min)}, data || {})
 BUS.log.unshift(ev); if (BUS.log.length > 80) BUS.log.length = 80
 BUS.count[type] = (BUS.count[type] || 0) + 1
 if (BUS.depth > 8) return ev            // proteção contra cascata infinita
 BUS.depth++
 try {
  for (let fn of (BUS.subs[type] || []).concat(BUS.subs['*'] || [])) {
   try { fn(ev) } catch (e) { console.error('[bus]', type, e) }
  }
 } finally { BUS.depth-- }
 return ev
}
