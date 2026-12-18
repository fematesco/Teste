// ===================== P0 · relógio único =====================
// Toda passagem de tempo (andar na rua, dormir, trabalhar pulando o tempo,
// viagens de ônibus) passa por advanceTime(). A virada do dia acontece em um
// só lugar, dayRollover(), exatamente uma vez por meia-noite.
const CLOCK = {rolls: 0, last: null, lastReason: ''}
function dayRollover(reason) {
 CLK.min -= 1440; CLK.day++
 CLOCK.rolls++; CLOCK.last = CLK.day; CLOCK.lastReason = reason || ''
 if (POP) { POP.done.clear(); POP.lent.clear(); popDay() }
 if (typeof vidaDay === 'function') vidaDay()
 emit('DAY_STARTED', {reason: reason || ''})
}
// minutes: minutos de jogo; reason: 'rua', 'skip', etc.;
// during(): roda depois de somar os minutos e antes da virada (necessidades do trecho)
function advanceTime(minutes, reason, during) {
 if (!(minutes > 0)) { if (during) during(); return 0 }
 CLK.min += minutes
 if (during) during()
 let n = 0
 while (CLK.min >= 1440 && n < 30) { dayRollover(reason); n++ }
 return n
}
