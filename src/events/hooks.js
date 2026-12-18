// ===================== P0 · eventos de domínio emitidos pelos sistemas existentes =====================
{
 let co = vidaClockOut
 vidaClockOut = function (early) {
  let J = VIDA.job, w0 = J ? J.worked : 0, m0 = cents(DI.money)
  let r = co.apply(this, arguments)
  if (J && J.worked > w0) emit('WORK_COMPLETED', {job: J.title, e: J.e, pay: cents(DI.money) - m0, early: !!early})
  return r
 }
 let pw = vidaPayWeek
 vidaPayWeek = function () {
  let m0 = cents(DI.money), r = pw.apply(this, arguments)
  emit('BILL_PAID', {total: m0 - cents(DI.money), unpaid: !!VIDA.sujo})
  return r
 }
 let af = vidaAff
 vidaAff = function (r, d, quiet) {
  let R0 = VIDA.rel && VIDA.rel[r], a0 = R0 ? R0.a : 0, st0 = R0 ? R0.st : null
  let out = af.apply(this, arguments)
  let R1 = VIDA.rel && VIDA.rel[r]
  if (R1 && (R1.a !== a0 || R1.st !== st0)) emit('RELATION_CHANGED', {r, d: R1.a - a0, st: R1.st, st0})
  return out
 }
 // fim de um "pular tempo" (bico, aula, lazer, sono…)
 let sk = vidaSkip
 vidaSkip = function (mins, txt, done, sleeping) {
  let d2 = function () { let r = done ? done.apply(this, arguments) : undefined; emit('TIME_SKIPPED', {mins, txt: txt || '', sleeping: !!sleeping}); return r }
  return sk.call(this, mins, txt, d2, sleeping)
 }
}
