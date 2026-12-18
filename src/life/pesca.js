// ===================== P3 · pesca (lazer com renda) =====================
// Escolher o lugar, lançar, esperar a boia afundar e puxar no momento certo (janela curta).
// 5 lançamentos por saída (20 min de jogo cada). O peixe vai para a despensa (receitas) ou é
// vendido para os restaurantes da Ribeira. No Torneio de pesca da Ribeira, o maior peixe ganha.
var PESCA = {rec: 0, tot: 0, kg: 0}
savePart('pesca', () => PESCA, d => { PESCA = Object.assign({rec: 0, tot: 0, kg: 0}, d || {}) }, () => { PESCA = {rec: 0, tot: 0, kg: 0} })
const PESCA_LUG = {
 pier: {n: 'Píer', ic: '🪵', p: .58, kg: [.3, 1.4], sp: ['tainha', 'corvina', 'pescadinha', 'bagre']},
 pedra: {n: 'Pedras do costão', ic: '🪨', p: .42, kg: [.6, 3.2], sp: ['robalo', 'corvina', 'tainha', 'bagre']},
 areia: {n: 'Beira da areia', ic: '🏖️', p: .64, kg: [.15, .8], sp: ['sardinha', 'pescadinha', 'tainha']}
}
const PESCA_PRECO = {tainha: 18, corvina: 24, pescadinha: 20, bagre: 12, robalo: 42, sardinha: 14}
var PS = null            // saída em andamento (memória)
var PESCA_FORCE = 0      // gancho de teste: 1 = sempre morde e as esperas ficam curtas
function pescaLugarOk() {
 if (typeof POP === 'undefined' || !POP) return null
 for (let id of ['ribeira', 'bica', 'zumbi', 'bandeira', 'pitang']) { let p = POP.poiIdx[id]; if (p >= 0 && Math.hypot(POP.PX[p] - x, POP.PZ[p] - t) < 220) return placeName(p) }
 try { let F = funList().find(f => f.id === 'pier'); if (F && Math.hypot(F.X - x, F.Z - t) < 120) return F.n } catch (e) {}
 return null
}
function pescaIniciar(o) {
 o = o || {}
 if (PS) return
 let lugar = pescaLugarOk(); if (!lugar) return toast('Vá até uma praia ou o píer da Ribeira para pescar.')
 if (typeof MAN !== 'undefined' && MAN) return toast('Termine o que está fazendo antes.')
 vidaAsk('🎣 Pescar · ' + lugar, 'Escolha o lugar. Píer: peixe médio e frequente. Pedras: mais difícil, peixe maior (até robalo). Areia: peixe pequeno, morde muito.' + (o.torneio ? ' Torneio valendo: o maior peixe leva R$ 200.' : ''),
  Object.entries(PESCA_LUG).map(([k, L]) => ({t: L.ic + ' ' + L.n, fn: () => { PS = {k, L, lanc: 0, peixes: [], tor: o.torneio || null, lugar, force: !!PESCA_FORCE}; pescaLancar() }})).concat([{t: 'Voltar', fn: () => {}}]))
}
function pescaLancar() {
 if (!PS) return
 if (PS.lanc >= 5) return pescaFim()
 PS.lanc++; PS.st = 'espera'; PS.bite = null
 let seed = CLK.day * 31 + PS.lanc + PESCA.tot * 7, morde = srand('psM', seed) < PS.L.p * (typeof climaMix === 'function' && climaMix().cloud > .5 ? 1.12 : 1)
 PS.morde = morde || PS.force; PS.seed = seed
 manPanel('🎣 Lançamento ' + PS.lanc + ' de 5 · ' + PS.L.n, '<p style="font-size:28px;text-align:center;margin:14px 0" id=psBoia>〰️〰️🟠〰️〰️</p><p id=psTxt style="text-align:center">Esperando o peixe… puxe só quando a boia afundar.</p><small>Na sacola: ' + (PS.peixes.length ? PS.peixes.map(f => f.sp + ' ' + f.kg.toFixed(1).replace('.', ',') + ' kg').join(', ') : 'nada ainda') + '</small>',
  [{t: '🎣 Puxar!', cls: 'ok', fn: pescaPuxar}, {t: 'Parar de pescar', cls: 'alt', fn: pescaFim}])
 let wait = PS.force ? 50 : 1800 + srand('psW', seed) * 4200
 clearTimeout(PS.tm)
 PS.tm = setTimeout(() => {
  if (!PS || PS.st !== 'espera') return
  if (!PS.morde) { PS.st = 'nada'; let el = document.getElementById('psTxt'); if (el) el.textContent = 'Nada mordeu dessa vez. Lance de novo.'; PS.tm = setTimeout(() => { if (PS && PS.st === 'nada') pescaProx('Nada mordeu.') }, PS.force ? 10 : 1300); return }
  PS.st = 'morde'; PS.bite = performance.now()
  let b = document.getElementById('psBoia'); if (b) b.textContent = '〰️💦🔴💦〰️'
  let tx = document.getElementById('psTxt'); if (tx) tx.textContent = 'AFUNDOU! PUXA!'
  PS.tm = setTimeout(() => { if (PS && PS.st === 'morde') { PS.st = 'fugiu'; pescaProx('Demorou para puxar: o peixe soltou a isca.') } }, PS.force ? 1500 : 1300)
 }, wait)
}
function pescaPuxar() {
 if (!PS) return
 if (PS.st === 'espera') { clearTimeout(PS.tm); PS.st = 'cedo'; return pescaProx('Puxou cedo demais: o peixe se assustou.') }
 if (PS.st !== 'morde') return
 clearTimeout(PS.tm); PS.st = 'pegou'
 let [a, b] = PS.L.kg, r = srand('psK', PS.seed), kg = Math.round((a + (b - a) * r * r) * 10) / 10
 let sp = PS.L.sp[Math.floor(srand('psS', PS.seed) * PS.L.sp.length)]
 if (sp === 'robalo') kg = Math.max(kg, 1.6)
 PS.peixes.push({sp, kg})
 pescaProx('🐟 Pegou ' + (sp === 'corvina' || sp === 'tainha' || sp === 'pescadinha' || sp === 'sardinha' ? 'uma ' : 'um ') + sp + ' de ' + kg.toFixed(1).replace('.', ',') + ' kg!')
}
function pescaProx(txt) {
 if (!PS) return
 manPanel('🎣 ' + PS.L.n, '<p>' + txt + '</p><small>Na sacola: ' + (PS.peixes.length ? PS.peixes.map(f => f.sp + ' ' + f.kg.toFixed(1).replace('.', ',') + ' kg').join(', ') : 'nada ainda') + ' · lançamentos: ' + PS.lanc + '/5</small>',
  [PS.lanc < 5 ? {t: '🎣 Lançar de novo', cls: 'ok', fn: pescaLancar} : null, {t: PS.lanc < 5 ? 'Parar de pescar' : 'Terminar', cls: PS.lanc < 5 ? 'alt' : 'ok', fn: pescaFim}])
}
function pescaFim() {
 let S = PS; if (!S) return
 clearTimeout(S.tm); PS = null; manClose()
 let kg = S.peixes.reduce((a, f) => a + f.kg, 0), maior = S.peixes.reduce((m, f) => f.kg > m.kg ? f : m, {kg: 0, sp: ''})
 let mins = Math.max(20, S.lanc * 20)
 vidaSkip(mins, 'Pescando em ' + S.lugar + '…', () => {
  PESCA.tot += S.peixes.length; PESCA.kg = Math.round((PESCA.kg + kg) * 10) / 10; if (maior.kg > PESCA.rec) PESCA.rec = maior.kg
  VIDA.humor = Math.min(100, VIDA.humor + 4 + S.peixes.length * 2); vidaRelax(8 + S.peixes.length * 2, 'pesca')
  let tor = S.tor, premio = 0
  if (tor) {
   let rival = Math.round((1.6 + srand('psR', tor.day) * 1.4) * 10) / 10
   if (maior.kg > rival) { premio = 200; transact({id: 'pesca:tor:' + tor.id, amountCents: 20000, category: 'evento', source: 'torneio', note: 'Prêmio do torneio de pesca (' + maior.sp + ' de ' + maior.kg.toFixed(1).replace('.', ',') + ' kg)'}); toast('🏆 Seu ' + maior.sp + ' foi o maior do torneio! +R$ 200') }
   CAL.done[tor.id] = 1
   try { POP.news = [{day: CLK.day, txt: '🎣 Torneio de pesca da Ribeira: ' + (premio ? 'o maior peixe foi ' + (VIDA.name === 'Você' ? 'de um morador' : 'de ' + VIDA.name) + ', ' + maior.sp + ' de ' + maior.kg.toFixed(1).replace('.', ',') + ' kg.' : 'o vencedor tirou um peixe de ' + rival.toFixed(1).replace('.', ',') + ' kg.'), b: 'Ribeira'}].concat(POP.news || []).slice(0, 60) } catch (e) {}
   emit('CAL_ATTENDED', {id: tor.id, def: 'pesca'})
  }
  if (!S.peixes.length) { vidaNote('🎣 Pescaria em ' + S.lugar + ': hoje o peixe não quis nada, mas a cabeça descansou.'); return }
  let valor = Math.round(S.peixes.reduce((a, f) => a + f.kg * PESCA_PRECO[f.sp], 0))
  vidaAsk('🎣 ' + S.peixes.length + ' peixe(s) · ' + kg.toFixed(1).replace('.', ',') + ' kg', 'O que fazer com o peixe?', [
   {t: '🧊 Levar para casa (vira ingrediente: ' + Math.max(1, Math.round(kg)) + ' 🐟)', fn: () => { if (typeof ingAdd === 'function') ingAdd({peixe: Math.max(1, Math.round(kg))}); vidaNote('🎣 Pescou ' + kg.toFixed(1).replace('.', ',') + ' kg e levou para casa.') }},
   {t: '💵 Vender para um restaurante da Ribeira (' + money(valor) + ')', fn: () => { transact({amountCents: valor * 100, category: 'bico', source: 'pesca', note: 'Venda de peixe (' + kg.toFixed(1).replace('.', ',') + ' kg)'}); vidaNote('🎣 Vendeu ' + kg.toFixed(1).replace('.', ',') + ' kg de peixe por ' + money(valor) + '.') }}])
  emit('FISHING_DONE', {n: S.peixes.length, kg})
 })
}
// píer da Ribeira (Diversão): acrescenta a pesca de verdade
if (typeof funMenu === 'function') {
 let fm = funMenu
 funMenu = function (F) {
  if (!F || F.id !== 'pier') return fm.apply(this, arguments)
  let ask = vidaAsk
  vidaAsk = function (title, txt, opts) { return ask.call(this, title, txt, [{t: '🎣 Pescar de verdade (minijogo, 5 lançamentos)', fn: () => pescaIniciar({})}].concat(opts || [])) }
  try { return fm.apply(this, arguments) } finally { vidaAsk = ask }
 }
}
// aba Hoje: perto da água aparece o atalho
PH_EXT.push((tab, h, {btn, acts}) => {
 if (tab !== 'hoje' || !VIDA.on) return h
 let l = pescaLugarOk()
 if (l) { h += '<div class=card><b>🎣 Dá para pescar aqui</b><br><small>' + l + (PESCA.tot ? ' · seu recorde: ' + PESCA.rec.toFixed(1).replace('.', ',') + ' kg' : '') + '</small><br>' + btn('pescar', '🎣 Pescar') + '</div>'; acts.pescar = () => { vidaPhone(false); pescaIniciar({}) } }
 return h
})
