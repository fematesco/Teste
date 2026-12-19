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
// Ilustrações locais do celular, compartilhadas pelas listas e pelos cartões.
const phoneArt=new Map()
function sprSrc(id,big,person){
 const item=SPR.items[id],face=SPR.portraits[id]
 if(!item&&!face)return null
 const variant=person>=0?Math.floor(hh(person,762)*18):0
 const key=id+'_'+variant
 if(phoneArt.has(key))return phoneArt.get(key)
 const blue='#2d6087',navy='#17364e',mint='#4edab6',red='#ed654e',gold='#ffbe53',paper='#fff0d3',ink='#262235',brown='#7c3c2f'
 let art=''
 function path(fill,d,line='none',width=0){art+='<path fill="'+fill+'" d="'+d+'" stroke="'+line+'" stroke-width="'+width+'"/>'}
 function stroke(col,d,w=3){path('none',d,col,w)}
 function oval(fill,x,y,a,b=a){art+='<ellipse fill="'+fill+'" cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'"/>'}
 function box(fill,x,y,w,h,r=2){art+='<rect fill="'+fill+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"/>'}
 if(face){
  const n=Object.keys(SPR.portraits).indexOf(id),fem=face==='f',older=id==='retiree_m'||person>=0&&POP.rAge[person]>59
  const skin=['#a45735','#eeb48a','#7a402d','#bc704d','#f6c89c','#683726'][variant%6]
  const hair=older?'#bfb8ad':[ink,'#472922','#301d20'][Math.floor(variant/6)]
  const coat=[gold,blue,red,navy,blue,'#b36738',mint,'#6a8f86','#883e55',paper,'#ee932a',paper][n]
  box(['#84c9c5','#f4ae68','#beb2dc','#96bcdd'][(n+variant)%4],0,0,100,100,13)
  oval('#ffffff36',71,28,38)
  if(fem){oval(hair,50,48,34,38);if(variant%2)oval(hair,66,21,17)}
  path(coat,'M4 104Q5 72 38 73H62Q95 74 96 104Z')
  path('#0002','M5 104Q12 84 25 82L23 104ZM95 104Q88 84 75 82L77 104Z')
  box(skin,40,60,20,25,7);path('#411a213d','M40 63H60V71L40 78Z')
  for(const i of [22,78])oval(skin,i,47,5,8)
  oval(hair,50,35,30,29)
  path(skin,'M24 36Q25 14 50 14Q75 14 76 36L74 55Q69 74 50 74Q29 73 26 55Z')
  path('#58221a20','M30 24Q24 64 49 74Q22 72 24 33Z')
  if(variant%3===0)path(hair,'M20 40Q19 6 50 7Q81 7 80 40L62 24Q44 35 28 31L24 44Z')
  else if(variant%3===1){for(let j=0;j<6;j++)oval(hair,25+10*j,22+Math.abs(j-2.5)*2,9,9)}
  else path(hair,'M21 45Q12 11 42 6Q77 1 79 40Q57 35 42 19L29 30L23 45Z')
  for(const x of [39,61]){
   stroke(hair,'M'+(x-5)+' 39q5 -2 10 0',2.6)
   oval(ink,x,46,2.75,3.75);oval('white',x+1,45,.8)
  }
  stroke('#712b2659','M50 48l-2 6h4',2)
  if(!fem&&(n===1||n===5||older))path(hair,'M26 50Q34 62 42 57Q50 54 58 57Q68 62 74 50L72 62Q50 89 28 62Z')
  stroke(!fem&&(n===1||n===5||older)?paper:brown,'M43 61q7 6 14 0',2.6)
  if([0,3,7,8].includes(n))stroke(navy,'M27 43h19v5a8 8 0 0 1-17 0zM73 43H54v5a8 8 0 0 0 17 0zM46 45h8',2.1)
  if([1,4,10].includes(n)){path(coat,'M20 30Q20 4 50 4T80 30Z');box(navy,19,26,65,6,3);box(gold,45,13,12,8)}
  if(n===9){for(let i of [31,50,69])oval('white',i,14,14,13);box(paper,23,16,54,13)}
  if(n===5){oval(gold,50,24,42,6);box('#d19341',26,4,48,20,9);box(navy,26,17,48,5)}
  if(n===11){box('white',29,6,42,21,5);box(red,47,8,6,16);box(red,42,13,16,6)}
  if(fem)for(const x of [23,77])oval(gold,x,55,2.2)
  path('#ffffffcb','M30 75L40 72L50 84L60 72L70 75L60 91L50 85L40 91Z')
  if(n===3||n===8)path(red,'M46 85H54L52 91L56 101H44L48 91Z')
 }else{
  oval('#07182965',50,86,36,6)
  switch(id){
   case 'toolbox':stroke(paper,'M34 34V21H66V34',7);box(red,10,32,80,51,8);box('#ae3731',10,52,80,30,6);box(navy,10,50,80,5);for(let x of [25,65])box(gold,x,45,10,15);break
   case 'groceries':path(gold,'M24 61L36 14Q42 4 49 13L43 57Z');oval(mint,64,32,13,23);oval(red,41,39,14);path('#dd9758','M12 35H88L79 84H21Z');path('#ffcb7c','M12 35H88L85 49H15Z');stroke(brown,'M34 45v9a16 16 0 0 0 32 0v-9',5);break
   case 'water_bottle':box(blue,38,9,24,13);path('#71d7f3','M38 22H62Q77 39 73 48V78Q73 87 65 87H35Q27 87 27 78V48Q23 39 38 22');box(paper,26,42,48,26);oval(blue,50,55,7,9);stroke('white','M33 37l7-9');break
   case 'meal_plate':oval('#abc6d0',50,55,43,32);oval(paper,50,50,43,32);oval('#dcaf7d',50,50,35,24);oval(brown,36,51,20,17);oval('#fff',59,43,18,14);oval(gold,62,43,8);for(let i=0;i<4;i++)oval(i===3?red:'#64ac5e',50+i*7,62+i%2*4,7);break
   case 'coffee_mug':oval(paper,47,81,38,5);stroke(gold,'M68 41q39-3 6 25H63',8);path(red,'M14 33H73L67 67Q64 79 44 79Q21 79 20 67Z');oval(paper,44,33,30,8);oval(brown,44,34,25,5);for(let x of [36,51])stroke(paper,'M'+x+' 22q6-5 0-13');break
   case 'delivery_box':case 'gift_box':path(gold,'M12 32L49 17L88 31V74L50 90L12 74Z');path('#d98540','M12 32L50 46L88 31V74L50 90L12 74Z');path('#ad5537','M50 46L88 31V74L50 90Z');path(id==='gift_box'?red:paper,'M25 27L36 22L76 36V60L66 64V40Z');if(id==='gift_box')stroke(red,'M50 22C8 28 33-11 50 22C92-4 75 35 50 22',6);break
   case 'laptop':box(navy,13,18,74,53,4);box('#479eac',18,23,64,43);path(paper,'M13 70H87L98 81H2Z');box(blue,2,80,96,5);stroke(mint,'M26 54L41 45L53 50L71 32',4);break
   case 'textbooks':for(let j=0;j<3;j++){let y=23*j+18,x=j%2?19:11;box([gold,red,mint][j],x,y,68,22,5);box(paper,x+7,y+4,61,14);box('#0003',x+9,y+10,57,2)}break
   case 'wallet':box(brown,9,21,81,59,9);box(mint,19,16,58,22);box('#bf6640',9,30,81,51,8);box(gold,57,44,38,20,6);oval(brown,68,54,4);break
   case 'house_key':stroke(gold,'M57 43L23 77M34 68l9 9M23 77l7 7',10);oval(gold,65,32,23);oval(navy,65,32,13);stroke(paper,'M66 15a17 17 0 0 1 16 15');break
   case 'potted_plant':for(let j=0;j<3;j++)oval(['#379968','#58c981',mint][j],30+j*19,j===1?29:40,13,21);path('#c45636','M25 54H75L69 86H31Z');box('#fb9956',20,50,60,11);break
   case 'bike_helmet':path(mint,'M9 57Q12 16 48 16Q80 16 87 49L97 57Z');path(navy,'M8 57H85L34 70H14Z');stroke(paper,'M33 68L53 85L69 62',5);stroke(blue,'M29 39L40 29M49 38L59 29',6);break
   case 'football':oval(paper,50,50,38);path(navy,'M50 32L68 44L61 63H39L32 44ZM36 16L50 23L65 16L50 12ZM13 39L22 47L18 62L12 55ZM84 34L78 48L86 61L88 46ZM33 75L54 81L66 76L60 87H39Z');break
   case 'fishing_kit':stroke(gold,'M12 86L65 11L83 23',5);stroke(paper,'M83 23V70q-10 17-15 0',3);oval(red,83,56,7,11);oval(mint,33,69,12);oval(navy,33,69,6);break
   case 'pet_leash':stroke(red,'M27 47C-3 11 38 3 36 33S13 83 51 76Q76 73 78 44',9);stroke(gold,'M77 45V20h13v12',6);break
  }
 }
 const data='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="192" height="192" stroke-linecap="round" stroke-linejoin="round">'+art+'</svg>')
 if(phoneArt.size>90)phoneArt.clear()
 phoneArt.set(key,data)
 return data
}

// troca a miniatura pelo PNG e, se nada carregar, mostra o ícone de texto
function sprFail(img) {
 if (!img.dataset.png) { img.dataset.png = 1; let s = img.getAttribute('data-full'); if (s) { img.src = s; return } }
 img.parentNode.classList.add('fail')
}
function sprImg(id, size, cls, person) {
 let src = sprSrc(id, size > 120, person), full = src
 let meta = SPR.items[id], alt = meta ? meta[0] : 'Retrato', em = meta ? meta[1] : '🙂'
 if (!src) return ''
 return '<span class="spr' + (cls ? ' ' + cls : '') + '" style="--s:' + (size || 48) + 'px"><img src="' + src + '" data-full="" alt="' + alt + '" loading="lazy" decoding="async" draggable="false" onerror="sprFail(this)"><i aria-hidden="true">' + em + '</i></span>'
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
function npcPortrait(r, size) { try { return sprImg(npcPortraitId(r), size || 56, 'pt',r) } catch (e) { return '' } }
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
