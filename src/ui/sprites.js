// ===================== P0 · sprites 2D (itens e retratos) =====================
// Arte original do pacote "Vida na Ilha · Recursos visuais" (assets/manifest.json).
// Listas usam a miniatura WebP de 192 px (assets/sprites/thumb); detalhes usam o PNG
// original. Se a imagem não carregar, aparece um ícone simples no lugar.
const SPR = {
 base: 'assets/sprites/',
 items: {
  groceries: ['Compras de mercado', '🛒'], water_bottle: ['Garrafa de água', '💧'], meal_plate: ['Prato feito', '🍽'],
  coffee_mug: ['Caneca de café', '☕'], toolbox: ['Caixa de ferramentas', '🧰'], delivery_box: ['Caixa de entrega', '📦'],
  potted_plant: ['Planta em vaso', '🪴'], bike_helmet: ['Capacete de bicicleta', '🚲'], laptop: ['Notebook', '💻'],
  textbooks: ['Livros de estudo', '📚'], house_key: ['Chave de casa', '🔑'], wallet: ['Carteira', '👛'],
  football: ['Bola de futebol', '⚽'], fishing_kit: ['Kit de pesca', '🎣'], pet_leash: ['Coleira', '🐾'], gift_box: ['Presente', '🎁']
 },
 portraits: {
  student_f: 'f', mechanic_m: 'm', shopkeeper_f: 'f', office_worker_m: 'm', bus_driver_f: 'f', fisherman_m: 'm',
  athlete_f: 'f', retiree_m: 'm', manager_f: 'f', cook_m: 'm', courier_m: 'm', health_worker_f: 'f'
 },
 pick: {}            // retrato escolhido por morador (estável, salvo)
}
function sprSrc(id, big) {
 let k = SPR.items[id] ? 'items' : SPR.portraits[id] ? 'portraits' : null
 if (!k) return null
 return SPR.base + (big ? k + '/' + id + '.png' : 'thumb/' + k + '/' + id + '.webp')
}
// troca a miniatura pelo PNG e, se nada carregar, mostra o ícone de texto
function sprFail(img) {
 if (!img.dataset.png) { img.dataset.png = 1; let s = img.getAttribute('data-full'); if (s) { img.src = s; return } }
 img.parentNode.classList.add('fail')
}
function sprImg(id, size, cls) {
 let src = sprSrc(id, size > 120), full = sprSrc(id, true)
 let meta = SPR.items[id], alt = meta ? meta[0] : 'Retrato', em = meta ? meta[1] : '🙂'
 if (!src) return ''
 return '<span class="spr' + (cls ? ' ' + cls : '') + '" style="--s:' + (size || 48) + 'px"><img src="' + src + '" data-full="' + full + '" alt="' + alt + '" loading="lazy" decoding="async" draggable="false" onerror="sprFail(this)"><i aria-hidden="true">' + em + '</i></span>'
}
// retrato estável por morador: escolhido uma vez (gênero, idade e trabalho na época) e guardado
function npcPortraitId(r) {
 if (SPR.pick[r]) return SPR.pick[r]
 let nm = popName(r), fem = !!nm.fem, age = POP.rAge[r] | 0, job = ''
 try { job = (jobInfo(r).txt || '').toLowerCase() } catch (e) {}
 const has = (...w) => w.some(k => job.includes(k))
 let id = null
 if (age >= 62 && !fem) id = 'retiree_m'
 else if (has('mecânic', 'oficina', 'borrach')) id = fem ? null : 'mechanic_m'
 else if (has('motorista', 'ônibus', 'cobrador')) id = fem ? 'bus_driver_f' : 'courier_m'
 else if (has('pesca', 'pescador', 'barca', 'marinh')) id = fem ? null : 'fisherman_m'
 else if (has('cozinh', 'chapeiro', 'padeir', 'pizzai', 'churrasq')) id = fem ? 'shopkeeper_f' : 'cook_m'
 else if (has('entreg', 'motoboy', 'estoqu', 'logíst', 'carga')) id = fem ? null : 'courier_m'
 else if (has('enferm', 'médic', 'saúde', 'farmác', 'dentist', 'cuidador')) id = fem ? 'health_worker_f' : null
 else if (has('gerente', 'diretor', 'coorden', 'supervis', 'advog', 'engenh')) id = fem ? 'manager_f' : 'office_worker_m'
 else if (has('vend', 'caixa', 'atend', 'balcon', 'repositor', 'feirant', 'comerci')) id = fem ? 'shopkeeper_f' : null
 else if (has('professor de educação física', 'personal', 'instrutor', 'salva-vidas')) id = fem ? 'athlete_f' : null
 else if (has('assistente', 'analista', 'auxiliar admin', 'recepcion', 'escritório', 'programad', 'técnico')) id = fem ? 'manager_f' : 'office_worker_m'
 else if (age < 24) id = fem ? 'student_f' : null
 if (!id) {
  let l = Object.keys(SPR.portraits).filter(k => SPR.portraits[k] === (fem ? 'f' : 'm'))
  if (age < 50) l = l.filter(k => k !== 'retiree_m')
  id = l[Math.floor(hh(r, 4242) * l.length)]
 }
 SPR.pick[r] = id
 return id
}
function npcPortrait(r, size) { try { return sprImg(npcPortraitId(r), size || 56, 'pt') } catch (e) { return '' } }
savePart('portraits', () => ({...SPR.pick}), d => { SPR.pick = d && typeof d === 'object' ? {...d} : {} }, () => { SPR.pick = {} })

// ícones nas telas do celular: título do cartão → sprite (só quando há correspondência clara)
const SPR_CARD = [
 [/Entregas|mudança|Caixa de entrega/i, 'delivery_box'], [/Consert|Mecânic|oficina|Técnico em mecânica/i, 'toolbox'],
 [/Freela|informática|sistemas|computador|notebook/i, 'laptop'], [/aulas particulares|Ensino médio|Faculdade|Escola de|Curso|Biblioteca/i, 'textbooks'],
 [/feira livre|Supermercado|mercado|Hortifruti|Feira de artesanato/i, 'groceries'], [/Garçom|Restaurante|lanchonete|Churrasc/i, 'meal_plate'],
 [/Padaria|Bar mais perto|café/i, 'coffee_mug'], [/Lavar carros/i, 'water_bottle'], [/Píer|pesca/i, 'fishing_kit'],
 [/Quadra|skate|Futevôlei|Academia|Caiaque|Clube|Estádio|futebol|Pelada|vôlei/i, 'football'],
 [/bicicleta|Autoescola/i, 'bike_helmet'], [/Casa de |^Casa$|Imóve|aluguel|Apartamento|Barraco|Kitnet|Onde moro/i, 'house_key'],
 [/Banco|Empréstimo|Financeira|Agiota|Financiamento|Cheque/i, 'wallet'], [/Presente|presentes|Magazine/i, 'gift_box'],
 [/[Pp]lanta|vaso|jardim/i, 'potted_plant']
]
function sprForText(t) { for (let [re, id] of SPR_CARD) if (re.test(t)) return id; return null }
function sprDecorate(root) {
 if (!root) return
 for (let c of root.querySelectorAll('.card')) {
  if (c.querySelector('.spr')) continue
  let b = c.querySelector('b'); if (!b) continue
  let id = sprForText(b.textContent); if (!id) continue
  c.classList.add('hasSpr'); c.insertAdjacentHTML('afterbegin', sprImg(id, 44, 'ic'))
 }
}
// cabeçalho das perguntas (mercado, oficina, banco…) ganha a ilustração do assunto
{
 let ask = vidaAsk
 vidaAsk = function (title, txt, opts) {
  let r = ask.apply(this, arguments)
  try {
   let T = $('vAskT'), old = $('vAsk').querySelector('.askSpr'); if (old) old.remove()
   let id = SPR_ASK_NPC !== null ? null : sprForText(String(title || ''))
   let html = SPR_ASK_NPC !== null ? npcPortrait(SPR_ASK_NPC, 72) : id ? sprImg(id, 64, 'ic') : ''
   if (html && T) { T.insertAdjacentHTML('beforebegin', '<div class=askSpr>' + html + '</div>') }
  } catch (e) {}
  return r
 }
}
var SPR_ASK_NPC = null            // morador da conversa atual (retrato na pergunta)
{
 let st = document.createElement('style'); st.textContent = `
.spr{position:relative;display:inline-flex;align-items:center;justify-content:center;width:var(--s);height:var(--s);aspect-ratio:1;flex:none;vertical-align:middle}
.spr img{width:100%;height:100%;object-fit:contain;display:block}
.spr i{display:none;font-style:normal;font-size:calc(var(--s)*.62);line-height:1}
.spr.fail img{display:none}.spr.fail i{display:block}
.spr.pt{border-radius:50%;overflow:hidden;background:#F5EAD6;box-shadow:0 0 0 2px #E5B85B}
.spr.pt img{object-fit:cover;object-position:50% 18%}
#vPhone .card.hasSpr,.card.hasSpr{position:relative;padding-left:62px!important;min-height:56px}
#vPhone .card.hasSpr>.spr.ic,.card.hasSpr>.spr.ic{position:absolute;left:9px;top:9px}
.card>.spr.pt{float:left;margin:0 10px 4px 0}
.askSpr{display:flex;justify-content:center;margin:-4px 0 6px}
`; document.head.appendChild(st)
}
