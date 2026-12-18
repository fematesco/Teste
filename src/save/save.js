// ===================== P0 · salvamento versionado =====================
// O save continua no mesmo lugar (localStorage 'ilhagt-save') e mantém todas as
// chaves antigas (v:1, vida, pop…), para que versões anteriores ainda o leiam.
// Novas chaves: schemaVersion, seed, worldDay, player, ledger, npcDeltas, events,
// progress. Cada sistema novo se registra em SAVE_PARTS com save/load/reset.
const SAVE_SCHEMA = 2
const SAVE_BAK = SAVE_KEY + '-backup'
const SAVE_X = {seed: 0, err: null, lastOk: 0, migratedFrom: null}
const SAVE_PARTS = []
function savePart(key, save, load, reset) { SAVE_PARTS.push({key, save, load, reset}) }
savePart('ledger', () => ledgerState(), d => ledgerLoad(d), () => {})

function hashSeed(n) { let h = 2166136261 ^ (n | 0); h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^ (h >>> 16)) >>> 0 }
// número pseudoaleatório reprodutível a partir da semente da partida
function srand(...k) { let h = SAVE_X.seed >>> 0; for (let v of k) h = hashSeed(h ^ (typeof v === 'string' ? [...v].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7) : v | 0)); return h / 4294967296 }

// ---------- migração: funções puras (não tocam no jogo) ----------
const SAVE_MIGRATIONS = {
 1: st => {
  let o = JSON.parse(JSON.stringify(st))
  o.schemaVersion = 2
  o.seed = Number.isFinite(o.seed) ? o.seed >>> 0 : hashSeed(o.at || 1)
  o.worldDay = o.day | 0
  o.ledger = o.ledger || null                 // criado na carga a partir do saldo salvo
  o.npcDeltas = o.npcDeltas || {}
  o.events = o.events || {}
  o.progress = o.progress || {}
  if (o.vida && !o.player) o.player = {money: Math.round((+o.vida.money || 0) * 100), job: o.vida.job ? {title: o.vida.job.title} : null}
  return o
 }
}
function saveMigrate(st) {
 let v = st.schemaVersion || 1, from = v
 while (v < SAVE_SCHEMA) { let f = SAVE_MIGRATIONS[v]; if (!f) throw new Error('sem migração de ' + v); st = f(st); v = st.schemaVersion }
 return {st, from}
}
// validação de tipos e limites; devolve a lista de problemas (vazia = ok)
function saveValidate(st) {
 let p = []
 const num = (v, a, b) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b
 if (!st || typeof st !== 'object') return ['não é um objeto']
 if (st.v !== 1) p.push('versão base desconhecida')
 if (!num(st.min, 0, 1440)) p.push('hora inválida')
 if (!num(st.day || 0, 0, 1e6)) p.push('dia inválido')
 if (!num(st.x, -1e5, 1e5) || !num(st.t, -1e5, 1e5)) p.push('posição inválida')
 if (st.vida) {
  if (!num(st.vida.money, -1e9, 1e10)) p.push('dinheiro inválido')
  if (st.vida.rel && typeof st.vida.rel !== 'object') p.push('contatos inválidos')
 }
 if (st.events && typeof st.events !== 'object') p.push('eventos inválidos')
 return p
}
function saveParse(raw) {
 let st = JSON.parse(raw)
 let m = saveMigrate(st), probs = saveValidate(m.st)
 return {st: m.st, from: m.from, probs}
}
// leitura usada pelo menu ("Continuar") e pelo carregamento
function saveRead() {
 // chamado também pela tela inicial antes deste módulo terminar de carregar: leitura simples
 if (typeof SAVE_READY === 'undefined' || !SAVE_READY) { try { let s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); return s && s.v === 1 ? s : null } catch (e) { return null } }
 let raw = null
 try { raw = localStorage.getItem(SAVE_KEY) } catch (e) { return null }
 if (!raw) return null
 try {
  let r = saveParse(raw)
  if (r.probs.length) throw new Error(r.probs.join(', '))
  SAVE_X.err = null; SAVE_X.migratedFrom = r.from < SAVE_SCHEMA ? r.from : null
  return r.st
 } catch (e) {
  // nunca descarta em silêncio: o save com problema fica guardado e o jogo avisa
  SAVE_X.err = 'O salvamento principal está com problema (' + e.message + '). Ele foi mantido; use CELULAR → Jogo para restaurar o backup ou importar um arquivo.'
  try { localStorage.setItem(SAVE_KEY + '-problema', raw) } catch (e2) {}
  try { let b = localStorage.getItem(SAVE_BAK); if (b) { let r = saveParse(b); if (!r.probs.length) return r.st } } catch (e3) {}
  return null
 }
}
// acrescenta as chaves novas ao objeto que gameSave() monta
function saveEnvelope(st) {
 st.schemaVersion = SAVE_SCHEMA; st.seed = SAVE_X.seed >>> 0; st.worldDay = CLK.day
 if (typeof VIDA !== 'undefined' && VIDA.on) {
  let V = VIDA
  st.player = {money: cents(DI.money), job: V.job ? {e: V.job.e, title: V.job.title, sal: V.job.sal} : null,
   home: V.home ? {i: V.home.i, own: !!V.home.own} : null, car: V.car ? {kind: V.car.kind, year: V.car.year} : null,
   contacts: Object.keys(V.rel || {}).length, kids: (V.kids || []).length}
 }
 for (let p of SAVE_PARTS) { try { st[p.key] = p.save() } catch (e) { console.error('[save]', p.key, e) } }
 SAVE_X.lastOk = Date.now()
 return st
}
// depois que gameLoad() terminou: restaura os sistemas novos
function saveRestore(st) {
 SAVE_X.seed = Number.isFinite(st.seed) ? st.seed >>> 0 : hashSeed(st.at || 1)
 for (let p of SAVE_PARTS) { try { p.load(st[p.key], st) } catch (e) { console.error('[load]', p.key, e) } }
 emit('GAME_LOADED', {from: SAVE_X.migratedFrom})
 if (SAVE_X.migratedFrom) toast('Salvamento antigo atualizado para o formato novo · nada foi perdido', 5000)
}
function saveNewGame() {
 SAVE_X.seed = (Math.random() * 4294967296) >>> 0
 for (let p of SAVE_PARTS) { try { p.reset() } catch (e) { console.error('[new]', p.key, e) } }
}
// backup do slot: uma cópia por dia de jogo (na virada) e antes de importar
function saveBackup(why) {
 try { let raw = localStorage.getItem(SAVE_KEY); if (raw) { localStorage.setItem(SAVE_BAK, raw); localStorage.setItem(SAVE_BAK + '-info', JSON.stringify({at: Date.now(), why})) } } catch (e) {}
}
function saveBackupInfo() {
 try { let i = JSON.parse(localStorage.getItem(SAVE_BAK + '-info') || 'null'), b = localStorage.getItem(SAVE_BAK); if (!b) return null; let s = JSON.parse(b); return {at: i && i.at, why: i && i.why, day: s.day | 0, min: s.min} } catch (e) { return null }
}
subscribe('DAY_STARTED', () => { if (typeof VIDA !== 'undefined' && VIDA.on) { gameSave(false); saveBackup('virada do dia') } })
function saveExportText() { gameSave(false); return localStorage.getItem(SAVE_KEY) || '' }
// importa um JSON (de arquivo ou colado): valida, guarda backup e recarrega o jogo
function saveImport(text) {
 let r
 try { r = saveParse(text) } catch (e) { return 'Arquivo inválido: ' + e.message }
 if (r.probs.length) return 'Arquivo com problema: ' + r.probs.join(', ')
 saveBackup('antes de importar')
 try { localStorage.setItem(SAVE_KEY, JSON.stringify(r.st)) } catch (e) { return 'Não deu para gravar neste navegador.' }
 return null
}
function saveRestoreBackup() {
 try {
  let b = localStorage.getItem(SAVE_BAK); if (!b) return 'Não há backup.'
  let r = saveParse(b); if (r.probs.length) return 'O backup também tem problema: ' + r.probs.join(', ')
  let cur = localStorage.getItem(SAVE_KEY); if (cur) localStorage.setItem(SAVE_KEY + '-antes-do-backup', cur)
  localStorage.setItem(SAVE_KEY, b); return null
 } catch (e) { return 'Erro: ' + e.message }
}

var SAVE_READY = true
