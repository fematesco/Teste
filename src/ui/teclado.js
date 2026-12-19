// ===== v23 · teclado, guia de teclas e retoques de interface =====
// Feito fora deste repositório (em outra IA) sobre a v22 e trazido de volta para cá.
// Atalhos de teclado por tela, rótulos das teclas nos botões, guia de controles (Ajuda)
// e ajustes de estilo do painel inicial.
{
 const s=document.createElement('style')
 s.textContent=`
 #panel{background:linear-gradient(90deg,#041322f5,#0a2135c9 23%,transparent 60%)}
 #title{line-height:.95}
 #vBody #shopQuery{width:100%;padding:11px 12px;border-radius:10px;color:#fff;font:16px Arial;background:#0a1927;border:1px solid #60d3c0;touch-action:auto;user-select:text;-webkit-user-select:text}
 #shopQuery::placeholder{color:#c1d4d5}
 #shopFound{margin:6px 0 12px}
 #vBody #shopFound button{display:block;width:100%;text-align:left;padding:11px;line-height:1.4}
 #title em{color:#ffbd48}
 #panel #desc{line-height:1.47;letter-spacing:.1px}
 #islandActions{display:flex;align-items:stretch;gap:8px;flex-wrap:wrap;max-width:54vw;margin-top:2.5vh}
 #islandActions button{margin:0;border-radius:12px;padding:14px 16px}
 #islandActions #vidaBtn{background:#69efc1;border-color:#69efc1}
 #islandActions #start:after{margin-left:12px}
 #islandActions button:hover{background:#fff;color:#0a1b26}
 #fleetPicker{background:#0b2135cc}
 #panel .garage{margin-top:2vh;margin-bottom:.8vh}
 #panel .swatch{background:linear-gradient(150deg,#fffc,transparent 44%,#0007),var(--col)}
 body.vida:not(.inside) header{padding-top:41px;padding-bottom:0}
 body.vida:not(.inside) #vBar{top:6px;padding:5px 13px}
 body.vida:not(.inside) #v6obj,body.vida:not(.inside) #areaCard{top:96px;bottom:auto}
 body.vida:not(.inside) #v6prompt{bottom:6%}
 body.vida:not(.inside) #vGps:not([hidden]){top:91px;max-width:37vw}
 body.vida:has(#vGps:not([hidden])) #areaCard{display:none}
 body.touch.tfoot #hud{position:absolute;bottom:3.8vh;right:4vw;text-align:right}
 body.touch.tfoot #hud #gear{display:inline}
 body.touch.tfoot #hud #speed{font-size:36px}
 body.touch.tfoot #odo{display:none}
 body.touch #areaCard{display:none}
 body.inside #vBar{display:none}
 @media(orientation:portrait){
  #panel{padding:3.6vh 5vw 0;background:linear-gradient(#07182af7,#0a1e34da 29%,#0b1c3060 48%,transparent 68%)}
  #panel #desc{max-width:89vw}
  #panel #title{font-size:min(9.65vw,5vh);margin:1.3vh 0}
  #panel #fleetPicker{width:90vw;max-width:490px}
  #panel #hourPick{margin:1vh 0 0;gap:4px;width:90vw}
  #panel #hourPick button{padding:7px 3px;font-size:clamp(8px,2.25vw,12px);flex:1 0 auto;white-space:nowrap}
  #panel #hourPick small{display:none}
  #panel .mixers{margin-top:1.3vh}
  #panel .garage{margin:1.3vh 0 .4vh}
  #islandActions{gap:6px;margin-top:1.6vh;width:90vw;max-width:520px}
  #islandActions button{font-size:clamp(9px,2.68vw,13px);padding:12px 4px;flex:1 0 auto}
  #islandActions #start:after{display:none}
  body.vida:not(.inside) #v6obj{top:101px;width:54vw;font-size:10px}
  body.vida:not(.inside) header{padding:38px 2vw 4px}
  body.vida:not(.inside) #vGps:not([hidden]){top:208px;max-width:60vw;left:auto;right:3vw;transform:none}
  body.vida:not(.inside) #loc{max-width:30vw;font-size:11px;overflow:hidden;max-height:54px}
  body.vida:not(.inside) header button{font-size:10px;padding:8px 5px}
  body.vida:not(.inside) #mini{top:max(101px,12vh)}
  body.touch.tfoot #hud{right:6vw;bottom:6vh}
  body.touch.tfoot #v6btns{bottom:26vh}
  #casaBtns button{font-size:10px;padding:8px}
 }
 @media(orientation:portrait) and (max-height:740px){#panel #desc{display:none}#panel .mixers span{font-size:10px}}
 @media(orientation:landscape) and (max-height:500px){
  #islandActions{gap:6px;margin-top:2vh}
  #islandActions button{font-size:10px;padding:10px}
  #islandActions #start:after{display:none}
  #panel #fleetPicker{padding:5px;margin-top:1vh}
  #panel .mixers{margin-top:1vh}
  #panel .garage{margin-top:1.8vh}
  body.vida:not(.inside) header{padding-top:6px}
  body.vida:not(.inside) #vBar{top:6px;left:44%;font-size:10px;gap:5px;padding:4px 8px}
  body.vida:not(.inside) #v6obj{top:55px}
  body.vida:not(.inside) #vGps:not([hidden]){top:36px;left:43%}
  body.touch.tfoot #hud{right:11vw;bottom:6vh}
 }
 @media(orientation:landscape) and (max-width:740px){body.vida:not(.inside) #vBar{left:38%;font-size:9px;gap:4px}body.vida:not(.inside) #loc{max-width:22vw}}
 @media(orientation:landscape) and (min-height:591px) and (max-height:735px){#panel #help{display:none}#panel #title{font-size:7.9vh}}
 `
 document.head.appendChild(s)
}
// Teclado por tela. A mesma tabela alimenta os atalhos e os rótulos dos botões.
;(()=>{
 const body=document.body
 const apps={hoje:'i',agenda:'a',chat:'c',ir:'g',trab:'t',bicos:'b',estudo:'e',banco:'d',saude:'s',cont:'o',carros:'r',imov:'m',casa:'l',news:'n',ilha:'p',jogo:'j',empresas:'u',negocios:'z',familia:'f'}
 const placeKeys='1234567890qertyuopjklzxcbn'
 const street={garageBtn:'g',mapBtn:'m',cam:'c',mute:'n',pause:'p',reset:'r',vTel:'v',vBar:'v',vBike:'b',vRun:'l',vTaxi:'t',v6act:'f',odo:'o'}
 const menuKeys={prevCar:'arrowleft',nextCar:'arrowright',orbit:'c',vidaBtn:'v',start:'p',goMap:'m',saveBtn:'s',vTelP:'v',contBtn:'enter'}
 const mapKeys={return:'escape',minus:'-',plus:'+',follow:'f',allMap:'i',jump:'enter'}
 const homeKeys={sair:'escape',tel:'v',modo:'o',gir:'r',guard:'g',vend:'x'}
 const rideKeys={fast:'1',skip:'2',talk:'3',stop:'4',map:'5'}
 const pretty={arrowleft:'←',arrowright:'→',arrowup:'↑',arrowdown:'↓',escape:'Esc',enter:'Enter',shift:'Shift',tab:'Tab',' ':'Espaço',pageup:'PgUp',pagedown:'PgDn'}
 const label=k=>pretty[k]||k.toUpperCase()
 const marked=(el,k)=>{
  if(!el)return
  if(k&&el.dataset.key===label(k))return
  if(!k){el.removeAttribute('data-key');el.removeAttribute('aria-keyshortcuts');return}
  el.dataset.key=label(k)
  el.setAttribute('aria-keyshortcuts',({arrowleft:'ArrowLeft',arrowright:'ArrowRight',arrowup:'ArrowUp',arrowdown:'ArrowDown',escape:'Escape',enter:'Enter',pageup:'PageUp',pagedown:'PageDown'})[k]||k.toUpperCase())
 }
 const all=(scope,selector)=>scope?[...scope.querySelectorAll(selector)]:[]
 const shown=b=>!!b&&!b.disabled&&!b.hidden&&b.getClientRects().length>0&&getComputedStyle(b).visibility!=='hidden'
 const opened=id=>!!$(id)&&!$(id).hidden
 const focusable=scope=>all(scope,'button,input,textarea,select,summary,a[href],[tabindex="0"]').filter(shown)
 function focus(el){
  if(!el)return
  el.focus({preventScroll:true})
  el.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function press(el){
  if(!shown(el))return false
  if(el.id==='v6act')v6action()
  else el.click()
  return true
 }
 function mode(){
  if(opened('vFade'))return 'vFade'
  if(opened('vAsk'))return 'vAsk'
  for(const id of ['saveTxt','aiTalk','aiIntv','manP','vPhone','casa','atlas','panel'])if(opened(id))return id
  return 'street'
 }
 const pressed=new Map()
 function release(raw){
  const key=pressed.get(raw)
  pressed.delete(raw)
  if(!key||[...pressed.values()].includes(key))return
  keys[key]=false
  if('wasd'.includes(key)&&key.length===1)$(key).classList.remove('on')
 }
 function releaseAll(){
  for(let key of [...pressed.keys()])release(key)
 }
 addEventListener('blur',releaseAll,true)
 addEventListener('keyup',e=>release(e.key.toLowerCase()),true)
 const enabled=()=>body.classList.contains('ksDesktop')
 if(matchMedia('(any-pointer:fine)').matches||!mobile&&!matchMedia('(pointer:coarse)').matches)body.classList.add('ksDesktop')
 body.insertAdjacentHTML('beforeend',`
 <button id="keysHelp" aria-keyshortcuts="H" type="button"><span id="keysWalk"></span><kbd>H</kbd> Teclas</button>
 <div id="keysTips"><span><kbd>← →</kbd> Escolher veículo</span><span><kbd>↑ ↓</kbd> Pintura</span><span><kbd>Tab</kbd> Navegar</span><span><kbd>Enter</kbd> Confirmar</span></div>
 <dialog id="keysGuide" aria-labelledby="keysTitle">
 <div class="kgHead"><div><small>VIDA NA ILHA</small><h2 id="keysTitle">Controles do teclado</h2></div><button id="keysBack">Voltar · Esc</button></div>
 <div class="kgGrid"></div><p>As letras junto aos ícones funcionam na tela aberta. Para trocar as teclas da rua, abra o celular e entre em Jogo → Acessibilidade.</p>
 </dialog>`)
 $('mapFrame').insertAdjacentHTML('beforeend','<span id=keysAim></span><span id=keysMap><kbd>↑ ↓ ← →</kbd> Mover mapa　 <kbd>Enter</kbd> Selecionar rua</span>')
 const guide=$('keysGuide')
 const kbd=k=>'<kbd>'+aiEsc(label(k))+'</kbd>'
 function guideOpen(){
  releaseAll()
  const garage=!running&&!$('panel').hidden
  let blocks=[
   ['Movimento e ações',[['Andar ou dirigir',...Array.from('wasd',a11yTeclaDe)],['Interagir ou entrar',a11yTeclaDe('f')],['Correr ou pedalar forte','shift'],['Manter corrida',a11yTeclaDe('l')],['Montar ou descer',a11yTeclaDe('b')],['Chamar táxi',a11yTeclaDe('t')],['Girar a câmera',a11yTeclaDe('j'),a11yTeclaDe('k')]]],
   ['Na rua',[['Celular',a11yTeclaDe('v')],['GPS direto',a11yTeclaDe('x')],['Mapa',a11yTeclaDe('m')],['Câmera',a11yTeclaDe('c')],['Som',a11yTeclaDe('n')],['Garagem e pausa',a11yTeclaDe('g'),a11yTeclaDe('p')],['Reposicionar',a11yTeclaDe('r')],['Zerar trecho',a11yTeclaDe('o')]]],
   ['Menus e celular',[['Próximo controle','tab'],['Escolher','↑ ↓ ← →'],['Confirmar ou avançar','enter'],['Opções numeradas','1 – 9'],['GPS no celular','g'],['Buscar no GPS','/'],['Voltar','escape']]],
   ['Dentro de casa',[['Escolher móvel','q','e'],['Usar móvel','f'],['Modo obra','o'],['Mover no modo obra','↑ ↓ ← →'],['Girar móvel','r'],['Girar câmera','a','d'],['Zoom','-','+']]]
  ]
  if(inMap)blocks.unshift(['Mapa',[['Mover','↑ ↓ ← →'],['Aproximar ou afastar','+','-'],['Centralizar','f'],['Ilha inteira','i'],['Marcar e confirmar','enter']]])
  if(garage){
   const help=VIDA.on?[['Continuar','enter'],['Salvar','s'],['Celular','v'],['Mapa','m']]:[
    ...($('vidaBtn').hidden?[]:[['Vida na Ilha','v']]),['Passeio livre ou continuar','p'],['Trocar veículo','← →'],['Escolher cor','↑ ↓'],['Horário','1 – 4'],['Girar carro','c']]
   blocks.unshift(['Garagem',help])
  }
  if(casaIsOpen())blocks.unshift(blocks.pop())
  guide.querySelector('.kgGrid').innerHTML=blocks.map(([name,rows])=>'<section><h3>'+name+'</h3>'+rows.map(([desc,...ks])=>'<div class=kgRow>'+desc+'<span>'+ks.map(kbd).join('')+'</span></div>').join('')+'</section>').join('')
  guide.showModal();guide.scrollTop=0
 }
 function guideClose(){
  if(!guide.open)return
  guide.close()
  if(document.activeElement===$('keysHelp'))$('keysHelp').blur()
  if(casaIsOpen()){cancelAnimationFrame(CASA.raf);CASA.last=performance.now();CASA.raf=requestAnimationFrame(casaLoop)}
  else if(running){cancelAnimationFrame(runId);last=performance.now();runId=requestAnimationFrame(frame)}
 }
 $('keysBack').onclick=guideClose
 $('keysHelp').onclick=guideOpen
 guide.addEventListener('cancel',e=>{e.preventDefault();guideClose()})
 function tagList(els,numbered=true){
  let visible=numbered?els.filter(shown).slice(0,9):[]
  for(let b of els){const pos=visible.indexOf(b);marked(b,pos<0?null:String(pos+1))}
 }
 function streetLabels(){
  for(let [id,key] of Object.entries(street))marked($(id),a11yTeclaDe(key))
  const walk=Array.from('wasd',a11yTeclaDe).map(label).join(' ')
  const content=kbd(walk)+' Mover　'+(VIDA.on?kbd(a11yTeclaDe('x'))+' GPS　':'')
  if($('keysWalk').innerHTML!==content)$('keysWalk').innerHTML=content
  marked($('entHud')?.querySelector('button'),'0')
 }
 function menuLabels(){
  for(let [id,k] of Object.entries(menuKeys))marked($(id),k)
  if($('vidaBtn').hidden&&$('contBtn').hidden)marked($('start'),'enter')
  all($('swatches'),'button').forEach((b,i)=>marked(b,String(i+5)))
  all($('hourPick'),'button').forEach((b,i)=>marked(b,String(i+1)))
 }
 function phoneLabels(){
  if(!opened('vPhone'))return
  marked($('vClose'),'escape')
  for(let b of all($('vTabs'),'button'))marked(b,apps[b.dataset.t])
  const v=$('vBody')
  tagList(all(v,'button:not(.sub button):not(.pager button)'))
  for(let b of all(v,'.pager button'))marked(b,b.dataset.p==='-1'?'pageup':'pagedown')
  if($('shopQuery'))$('shopQuery').placeholder='Buscar loja ou rua  ( / )'
 }
 function homeLabels(){
  if(!casaIsOpen()||!$('casa'))return
  for(let b of all($('casaBtns'),'button'))marked(b,homeKeys[b.dataset.k])
  tagList(all($('casaInv'),'button'))
  if(!$('keysHome'))$('casa').insertAdjacentHTML('beforeend','<div id=keysHome></div>')
  const obj=CASA.sel,edit=CASA.mode==='obra'
  const name=obj?ITEM[obj.userData.it.id].name:'Escolha um móvel'
  $('keysHome').innerHTML='<strong>'+aiEsc(name)+'</strong><kbd>Q</kbd><kbd>E</kbd> Selecionar　'+(edit?'<kbd>↑ ↓ ← →</kbd> Mover　<kbd>R</kbd> Girar':'<kbd>F</kbd> Usar')+'　<kbd>A D</kbd> Câmera　<kbd>− +</kbd> Zoom'
 }
 function refresh(){
  if(!enabled())return
  const state=mode()
  if(state!=='street')releaseAll()
  if(state==='vPhone')phoneLabels()
  else if(state==='saveTxt'){marked($('saveTxt').querySelector('.x'),'escape');marked($('saveTxt').querySelector('.ok'),'enter')}
  else if(state==='casa')homeLabels()
  else if(state==='vAsk'){tagList(all($('vAskO'),'button'));marked($('vAskX'),'escape')}
  else if(state==='manP'||state==='aiIntv')tagList(all($(state),'button'))
  else if(state==='aiTalk'){tagList(all($('aiTalk'),'.atQ button,.atA button'));marked($('aiTalk').querySelector('.atX'),'escape')}
  else if(state==='panel')menuLabels()
  else if(state==='street'){
   streetLabels()
   for(let b of all($('rideHud'),'button'))marked(b,rideKeys[b.dataset.a])
  }
 }
 for(let [id,key] of Object.entries(mapKeys))marked($(id),key)
 all($('places'),'button').forEach((b,i)=>{if(placeKeys[i])marked(b,placeKeys[i])})
 document.addEventListener('click',e=>{
  if(!enabled())return
  if(e.target.closest('#vBody .sub, #vBody .pager'))queueMicrotask(phoneLabels)
  if(e.target.closest('[data-a="a11k0"]'))queueMicrotask(streetLabels)
 },true)
 document.addEventListener('input',e=>{if(enabled()&&e.target.id==='shopQuery')queueMicrotask(phoneLabels)},true)
 // As telas recriam botões em resposta a ações. Observar apenas as regiões interativas.
 const roots=new Set(['saveTxt','entHud','panel','atlas','vPhone','vAsk','vFade','manP','aiTalk','aiIntv','casa','rideHud'])
 const observe=new MutationObserver(changes=>{
  if(!enabled())return
  for(let m of changes){
   if(m.type==='attributes'&&m.attributeName==='hidden'&&m.oldValue!==null&&m.target.hidden)continue
   if(m.type==='childList'&&(![...m.addedNodes].some(n=>n.nodeType===1&&n.id!=='keysHome'&&(n.matches('button,input,textarea')||n.querySelector('button,input,textarea')))))continue
   if(m.target.closest?.('#keysHome'))continue
   refresh();break
  }
 })
 function monitor(el){
  if(roots.has(el.id)){
   observe.observe(el,{attributes:true,attributeFilter:['hidden'],attributeOldValue:true,subtree:true,childList:true})
  }
 }
 for(let id of roots)if($(id))monitor($(id))
 new MutationObserver(records=>{
  let dirty=false
  for(let r of records)for(let el of r.addedNodes)if(el.nodeType===1){
   monitor(el)
   if(roots.has(el.id)||street[el.id]||el.id==='vTelP')dirty=true
  }
  if(dirty){streetLabels();refresh()}
 }).observe(body,{childList:true})
 streetLabels();refresh()
 function switchApp(k){
  const b=$('vTabs').querySelector('[data-t="'+k+'"]')
  if(!press(b))return
  focus($('vTabs').querySelector('.on'))
 }
 function selectNext(scope,step,selector){
  const list=selector?all(scope,selector).filter(shown):focusable(scope)
  if(!list.length)return
  const idx=list.indexOf(document.activeElement)
  focus(list[idx<0?(step>0?0:list.length-1):(idx+step+list.length)%list.length])
 }
 function activeIn(scope){return scope.contains(document.activeElement)&&shown(document.activeElement)}
 function moveFocus(scope,e,k){
  if(k==='tab'){selectNext(scope,e.shiftKey?-1:1);return true}
  if(k.startsWith('arrow')){
   const dir=k==='arrowleft'||k==='arrowup'?-1:1
   selectNext(scope,dir)
   return true
  }
  if(k==='enter'||k===' '){
   if(activeIn(scope))press(document.activeElement)
   else selectNext(scope,1)
   return true
  }
  return false
 }
 function pickNumber(scope,k){
  return /^[1-9]$/.test(k)&&press(scope.querySelector('button[data-key="'+k+'"]'))
 }
 function phoneKey(e,k){
  const phone=$('vPhone'),nav=$('vTabs'),page=$('vBody')
  if(k==='escape'||k==='v'){press($('vClose'));return}
  if(k==='/'&&shown($('shopQuery'))){focus($('shopQuery'));return}
  const app=Object.keys(apps).find(id=>apps[id]===k)
  if(app){switchApp(app);return}
  if(pickNumber(page,k))return
  if(['pageup','pagedown'].includes(k)){
   if(!press(page.querySelector('.pager button[data-p="'+(k==='pageup'?'-1':'1')+'"]')))page.scrollBy(0,(k==='pageup'?-1:1)*page.clientHeight*.75)
   phoneLabels();return
  }
  const item=document.activeElement
  if(k==='arrowdown'&&item.closest?.('.sub')){
   const first=focusable(page).find(b=>!b.closest('.sub'))
   if(first){focus(first);return}
  }
  if(k==='tab'){
   if(!activeIn(phone)||nav.contains(item))selectNext(page,e.shiftKey?-1:1)
   else selectNext(phone,e.shiftKey?-1:1)
   return
  }
  if(nav.contains(item)||!phone.contains(item)){
   if(k==='arrowright'||k==='enter'||k===' '){
    if(nav.contains(item)&&!item.classList.contains('on')&&k!=='arrowright'){switchApp(item.dataset.t);return}
    selectNext(page,1);return
   }
   if(k==='arrowup'||k==='arrowdown'||k==='arrowleft'){
    const list=all(nav,'button'),i=list.indexOf(nav.querySelector('.on'))
    if(k==='arrowleft')focus(list[i])
    else switchApp(list[(i+list.length+(k==='arrowup'?-1:1))%list.length].dataset.t)
    return
   }
  }
  if(k==='arrowleft'&&!item.closest?.('.sub')){focus(nav.querySelector('.on'));return}
  if(item.closest?.('.sub')&&(k==='arrowleft'||k==='arrowright')){
   selectNext(item.parentElement,k==='arrowleft'?-1:1)
   press(document.activeElement);phoneLabels();return
  }
  moveFocus(phone,e,k)
  if(k==='enter'||k===' ')phoneLabels()
 }
 function chooseFurniture(delta){
  const objs=CASA.objs
  if(!objs.length)return
  const i=objs.indexOf(CASA.sel)
  CASA.sel=objs[i<0?(delta>0?0:objs.length-1):(i+delta+objs.length)%objs.length]
  casaUI();homeLabels()
 }
 function homeKey(e,k){
  const edit=CASA.mode==='obra'
  if(k==='escape'){casaBtn('sair');return}
  if(k==='q'||k==='e'){chooseFurniture(k==='q'?-1:1);return}
  if(k==='v'){vidaPhone(true);return}
  if(k==='o'){casaBtn('modo');homeLabels();return}
  if(k==='a'||k==='d'){CASA.yaw+=(k==='a'?-1:1)*.145;return}
  if(k==='w'||k==='s'){CASA.pitch=cl(CASA.pitch+(k==='w'?1:-1)*.08,.35,1.35);return}
  if(k==='+'||k==='='||k==='-'){CASA.dist=cl(CASA.dist*(k==='-'?1.09:.91),3,30);return}
  if(edit&&pickNumber($('casaInv'),k))return
  if(edit&&['r','g','x'].includes(k)&&CASA.sel){casaBtn(({r:'gir',g:'guard',x:'vend'})[k]);homeLabels();return}
  if(k.startsWith('arrow')){
   if(!edit||!CASA.sel){chooseFurniture(k==='arrowleft'||k==='arrowup'?-1:1);return}
   let it=CASA.sel.userData.it,ox=it.x,oz=it.z,step=e.shiftKey?.4:.1
   const angle=Math.round(CASA.yaw/(PI/2))*PI/2
   const u=(k==='arrowright')-(k==='arrowleft'),v=(k==='arrowdown')-(k==='arrowup')
   it.x+=step*(u*cos(angle)+v*sin(angle));it.z+=step*(v*cos(angle)-u*sin(angle));casaClamp(it)
   if(casaHit(it)){it.x=ox;it.z=oz}
   CASA.sel.position.set(it.x,0,it.z);return
  }
  if(k==='f'||(k==='enter'&&!activeIn($('casa')))){
   if(!CASA.sel)chooseFurniture(1)
   else if(!edit)casaUse(CASA.sel.userData.it)
   return
  }
  moveFocus($('casa'),e,k)
 }
 function mapKey(e,k){
  if(k==='escape'||k==='m'){showMap();return}
  if(k==='tab'){selectNext($('atlas'),e.shiftKey?-1:1);return}
  if(k==='enter'&&activeIn($('atlas'))){press(document.activeElement);return}
  if(k==='enter'||k===' '){
   if(!press($('jump'))&&!chooseMapRoad(0,0))$('keysMap').textContent='Aproxime o centro da rua e pressione Enter'
   return
  }
  if(k.length===1&&placeKeys.includes(k)){press($('places').children[placeKeys.indexOf(k)]);return}
  if(!['+','-','=','f','i','w','a','s','d','arrowup','arrowleft','arrowdown','arrowright'].includes(k))return
  if(activeIn($('atlas')))document.activeElement.blur()
  selectedRoad=null;$('jump').hidden=true
  $('keysMap').innerHTML='<kbd>↑ ↓ ← →</kbd> Mover mapa　 <kbd>Enter</kbd> Selecionar rua'
  const button={'+':'plus','=':'plus','-':'minus',f:'follow',i:'allMap'}[k]
  if(button){press($(button));return}
  if(mapView.zoom===1)mapView.zoom=1.5
  const d=(e.shiftKey?1450:335)/mapView.zoom
  mapView.x=cl(mapView.x+(['arrowright','d'].includes(k)-['arrowleft','a'].includes(k))*d,-6771,4541)
  mapView.z=cl(mapView.z+(['arrowup','w'].includes(k)-['arrowdown','s'].includes(k))*d,-2649,3797)
  redraw()
 }
 function menuKey(e,k){
  const panel=$('panel')
  if(k==='escape'&&$('credits').open){$('credits').open=false;return}
  if(k==='enter'&&!activeIn(panel)){
   if(!press($('contBtn'))&&!press($('vidaBtn')))press($('start'))
   return
  }
  if((k==='g'||k==='escape')&&CLK.started){press($('start'));return}
  if(k==='v'){if(!press($('vTelP')))press($('vidaBtn'));return}
  if(k==='arrowup'||k==='arrowdown'){
   const colors=all($('swatches'),'.swatch'),i=colors.indexOf($('swatches').querySelector('.selected'))
   press(colors[(i+(k==='arrowup'?-1:1)+colors.length)%colors.length]);return
  }
  if(/^[5-9]$/.test(k)){press($('swatches').children[Number(k)-5]);return}
  if(/^[1-4]$/.test(k)){press(all($('hourPick'),'button')[Number(k)-1]);return}
  for(let [id,code] of Object.entries(menuKeys))if(code===k&&press($(id)))return
  moveFocus(panel,e,k)
 }
 function streetKeyDown(e,raw){
  const k=A11Y.teclas[raw]||raw
  const motion=({arrowleft:'a',arrowright:'d',arrowup:'w',arrowdown:'s'})[k]||k
  if(['w','a','s','d','shift','j','k'].includes(motion)){
   pressed.set(raw,motion)
   if(motion.length===1&&'wasd'.includes(motion))control(motion,true)
   else keys[motion]=true
   return
  }
  if(k==='escape'){pause();return}
  if(k==='tab'&&VIDA.on){vidaPhone(true);return}
  if(k==='x'&&VIDA.on){vTab='ir';vSub.ir=0;vidaPhone(true);return}
  if(DI?.line&&['enter',' ','f','e'].includes(k)){nextLine();return}
  if(k==='f'||k==='e'||k==='enter'||k===' '){v6action();return}
  if(k==='v'&&VIDA.on){vidaPhone(true);return}
  if(k==='b'&&VIDA.on){bikeToggle();return}
  if(k==='l'&&onFoot){runUI();press($('vRun'));return}
  if(k==='t'&&VIDA.on&&onFoot&&!RIDE){taxiBtnTick();press($('vTaxi'));return}
  if(k==='0'&&opened('entHud')){press($('entHud').querySelector('button'));return}
  if(RIDE&&pickNumber($('rideHud'),k))return
  for(const [id,key] of Object.entries(street))if(key===k&&press($(id)))return
 }
 function remap(raw){
  const action=a11yCaptura
  a11yCaptura=null
  if(raw!=='escape'){
   if(!/^[a-z0-9]$/.test(raw)||raw==='h'||/^[0-5]$/.test(raw)){
    toast('Escolha uma letra livre ou um número de 6 a 9.')
   }else{
    const old=a11yTeclaDe(action),used=A11Y.teclas[raw]||raw
    delete A11Y.teclas[old];delete A11Y.teclas[raw]
    if(used!==action&&used!==old&&A11Y_ACOES.some(([k])=>k===used))A11Y.teclas[old]=used
    if(raw!==action)A11Y.teclas[raw]=action
    a11ySalva()
    toast(A11Y_ACOES.find(a=>a[0]===action)[1]+' · '+label(raw))
   }
  }
  streetLabels();vidaTabs()
 }
 function consume(e){e.preventDefault();e.stopImmediatePropagation()}
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing||!window.ready)return
  const k=e.key.toLowerCase()
  if(!enabled()){body.classList.add('ksDesktop');refresh()}
  if(a11yCaptura){
   consume(e);if(!e.repeat)remap(k)
   return
  }
  if(guide.open){
   if(['escape','h','?'].includes(k)){consume(e);if(!e.repeat)guideClose()}
   else if(['arrowdown','arrowup','pagedown','pageup'].includes(k)){consume(e);guide.scrollTop+=({arrowdown:50,arrowup:-50,pagedown:guide.clientHeight*.8,pageup:-guide.clientHeight*.8})[k]}
   return
  }
  const scope=mode(),target=e.target
  const edit=target.matches?.('input,select,textarea,[contenteditable=true]')
  if(edit&&shown(target)){
   if(k==='escape'){consume(e);if(scope==='saveTxt')$('saveTxt').hidden=true;else target.blur();return}
   if(k==='tab'){
    consume(e);selectNext($(scope),e.shiftKey?-1:1)
   }else if(target.id==='shopQuery'&&(k==='enter'||k==='arrowdown')){
    consume(e);const first=$('shopFound').querySelector('button')
    if(first){if(k==='enter')press(first);else focus(first)}
   }else if(k==='enter'&&target.type==='range'){consume(e);target.blur()}
   return
  }
  if(!['shift','tab','enter','escape','arrowup','arrowdown','arrowleft','arrowright','pageup','pagedown'].includes(k)&&k.length!==1)return
  if(k==='shift'&&scope!=='street')return
  if(e.repeat&&scope!=='street'&&pressed.has(k)){consume(e);return}
  if(k==='tab'&&scope==='street'&&!VIDA.on){consume(e);guideOpen();return}
  consume(e)
  if(e.repeat&&(scope==='street'||(!k.startsWith('arrow')&&!(['atlas','casa'].includes(scope)&&['a','w','d','s','=','+','-'].includes(k)))))return
  if(k==='h'||k==='?'){guideOpen();return}
  if(scope==='vFade')return
  if(scope==='street'){if(running)streetKeyDown(e,k);return}
  releaseAll()
  if(scope==='panel')menuKey(e,k)
  else if(scope==='atlas')mapKey(e,k)
  else if(scope==='casa')homeKey(e,k)
  else if(scope==='vPhone')phoneKey(e,k)
  else{
   const layer=$(scope)
   if(k==='escape'){
    if(scope==='saveTxt')$('saveTxt').hidden=true
    else if(scope==='vAsk')press($('vAskX'))
    else if(scope==='aiTalk')press(layer.querySelector('.atX'))
    else if(scope==='manP')press(all(layer,'button').find(b=>/voltar|fechar/i.test(b.textContent)))
    else if(scope==='aiIntv')focus(layer.querySelector('.ivX'))
   }else if(scope==='saveTxt'&&k==='enter'&&!activeIn(layer))press(layer.querySelector('.ok'))
   else if(!pickNumber(layer,k))moveFocus(layer,e,k)
  }
 },true)
})()

