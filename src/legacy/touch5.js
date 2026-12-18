// ---------- controles de toque: joystick a pé + pedais deslizáveis ----------
var TJ={on:false,jx:0,jy:0,id:null}
;(function(){
 const touchy=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
 const css=document.createElement('style')
 css.textContent=`
*{-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
@media (hover:none){button:hover:not(.on):not(#start){color:#fff;background:#0d161fb8;border-color:#ffffff59}}
body.touch *{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
body.touch button{background:#0d161fb8}
body.touch button.on{background:#ffb22e;color:#15191a;transform:scale(.94)}
body.touch .pad button{min-width:84px;height:76px;font-size:15px}
body.touch .pad button#a,body.touch .pad button#d{font-size:30px}
body.touch.tfoot footer .pad{visibility:hidden}
#tjoy{position:fixed;left:0;top:0;width:132px;height:132px;margin:-66px 0 0 -66px;border-radius:50%;border:2px solid #ffffff70;background:radial-gradient(circle,#ffffff14 0,#0d161f66 70%);z-index:2;pointer-events:none;display:none;opacity:.55;will-change:transform}
#tjoy.live{opacity:1;border-color:#ffc457}
#tjoy i{position:absolute;left:50%;top:50%;width:58px;height:58px;margin:-29px 0 0 -29px;border-radius:50%;background:#ffb22ee6;box-shadow:0 2px 10px #0008;will-change:transform}
#tjoy b{position:absolute;left:0;right:0;top:-22px;text-align:center;font:800 10px Arial;letter-spacing:2px;color:#fff;text-shadow:0 1px 4px #000}
body.touch.tfoot.playing #tjoy{display:block}
#tjoy.live b{display:none}
body.touch #v6prompt{display:none!important}
@media (orientation:landscape) and (min-height:600px){body.touch #v6btns{top:auto;bottom:calc(3vw + 322px)}}
@media (orientation:landscape) and (min-height:500px) and (max-height:599px){body.touch #v6wal{bottom:calc(3vw + 84px);width:min(260px,34vw);padding:6px 10px}body.touch #v6btns{top:auto;bottom:calc(3vw + 84px);right:calc(3vw + min(260px,34vw) + 10px);flex-direction:row}body.touch #areaCard{max-width:min(300px,40vw);padding:8px 12px}}
@media(max-width:700px),(max-height:500px){body.touch .pad button{min-width:54px;height:62px;padding:6px 8px;font-size:12px}body.touch .pad button#a,body.touch .pad button#d{font-size:26px}body.touch footer{gap:6px}#tjoy{width:116px;height:116px;margin:-58px 0 0 -58px}}`
 document.head.appendChild(css)
 addEventListener('gesturestart',e=>e.preventDefault())
 addEventListener('dblclick',e=>e.preventDefault())
 if(!touchy)return
 document.body.classList.add('touch')
 const joy=document.createElement('div');joy.id='tjoy';joy.innerHTML='<b>ANDAR</b><i></i>';document.body.appendChild(joy)
 const knob=joy.firstChild.nextSibling
 const btn={a:$('a'),d:$('d'),s:$('s'),w:$('w')}
 // os botões passam a ser tratados por aqui; mouse e caneta seguem pelo caminho antigo
 for(let k in btn){
  let down=btn[k].onpointerdown,lost=btn[k].onlostpointercapture
  btn[k].onpointerdown=e=>{if(e.pointerType==='touch')return;down&&down(e)}
  btn[k].onlostpointercapture=e=>{if(e.pointerType==='touch')return;lost&&lost(e)}
 }
 const fingers=new Map(),held={a:false,d:false,s:false,w:false}
 let rects=null
 const home=()=>({x:max(90,innerWidth*.13),y:innerHeight-max(innerHeight<500?72:110,innerHeight*.2)})
 let base=home()
 function place(x0,y0,kx,ky){
  joy.style.transform=`translate3d(${x0}px,${y0}px,0)`
  knob.style.transform=`translate3d(${kx}px,${ky}px,0)`
 }
 place(base.x,base.y,0,0)
 function measure(){
  rects={}
  for(let k in btn){let el=btn[k],r=el.getBoundingClientRect();if(r.width&&getComputedStyle(el.parentNode).visibility!=='hidden')rects[k]=r}
 }
 addEventListener('resize',()=>{rects=null;if(!TJ.on){base=home();place(base.x,base.y,0,0)}})
 function hit(px,py){
  if(!rects)measure()
  let best=null,bd=18
  for(let k in rects){
   let r=rects[k],dx=max(r.left-px,0,px-r.right),dy=max(r.top-py,0,py-r.bottom),d=hypot(dx,dy)
   if(d<bd){bd=d;best=k}
  }
  return best
 }
 function sync(){
  let want={a:false,d:false,s:false,w:false}
  for(let f of fingers.values())if(f.k)want[f.k]=true
  for(let k in want)if(want[k]!==held[k]){held[k]=want[k];control(k,want[k])}
 }
 function stick(f,px,py){
  let R=joy.offsetWidth*.5||60,dx=px-f.x0,dy=py-f.y0,m=hypot(dx,dy)
  if(m>R){f.x0+=dx*(1-R/m);f.y0+=dy*(1-R/m);dx=px-f.x0;dy=py-f.y0;m=R}
  TJ.jx=dx/R;TJ.jy=-dy/R
  place(f.x0,f.y0,dx,dy)
 }
 const blocked='#v6btns,header,#panel,#atlas,#mini,#v6say,#odo,input,label,a,select'
 function start(e){
  let claimed=false
  for(let T of e.changedTouches){
   let el=T.target
   if(el&&el.closest&&(el.closest(blocked)||(el.closest('button')&&!el.closest('.pad'))))continue
   if(inMap||!$('panel').hidden)continue
   let k=document.body.classList.contains('tfoot')?null:hit(T.clientX,T.clientY)
   if(k){fingers.set(T.identifier,{k});claimed=true;continue}
   if(onFoot&&!TJ.on&&T.clientX<innerWidth*.5&&T.clientY>innerHeight*.28){
    if(!running&&window.ready)play()
    let f={joy:true,x0:T.clientX,y0:T.clientY};fingers.set(T.identifier,f)
    TJ.on=true;TJ.id=T.identifier;joy.classList.add('live');stick(f,T.clientX,T.clientY);claimed=true
   }
   else if(running&&T.clientX>=innerWidth*.5&&![...fingers.values()].some(q=>q.cam)){
    fingers.set(T.identifier,{cam:true,lx:T.clientX});CAMO.held=true;claimed=true
   }
  }
  if(claimed){e.preventDefault();sync()}
 }
 function move(e){
  let claimed=false
  for(let T of e.changedTouches){
   let f=fingers.get(T.identifier);if(!f)continue
   claimed=true
   if(f.cam){camDrag(T.clientX-f.lx);f.lx=T.clientX}
   else if(f.joy)stick(f,T.clientX,T.clientY)
   else{let k=hit(T.clientX,T.clientY);if(k!==f.k){f.k=k}}
  }
  if(claimed){e.preventDefault();sync()}
 }
 function end(e){
  let claimed=false
  for(let T of e.changedTouches){
   let f=fingers.get(T.identifier);if(!f)continue
   claimed=true;fingers.delete(T.identifier)
   if(f.joy)release()
   if(f.cam)CAMO.held=false
  }
  if(claimed){e.preventDefault();sync()}
 }
 function release(){
  TJ.on=false;TJ.id=null;TJ.jx=TJ.jy=0;joy.classList.remove('live')
  base=home();place(base.x,base.y,0,0)
 }
 document.addEventListener('touchstart',start,{passive:false})
 document.addEventListener('touchmove',move,{passive:false})
 document.addEventListener('touchend',end,{passive:false})
 document.addEventListener('touchcancel',end,{passive:false})
 // acompanha o modo (a pé ou no carro) sem mexer no DOM a cada quadro
 let foot=null,play0=null
 ;(function watch(){
  let f=!!onFoot,p=!!running&&!inMap
  if(f!==foot){
   foot=f;document.body.classList.toggle('tfoot',f);rects=null
   for(let id of [...fingers.keys()]){let q=fingers.get(id);if(q.joy&&!f){fingers.delete(id);release()}else if(q.k&&f)fingers.delete(id)}
   sync()
  }
  if(p!==play0){play0=p;document.body.classList.toggle('playing',p);if(!p&&TJ.on){for(let [id,q] of fingers)if(q.joy)fingers.delete(id);release()}}
  requestAnimationFrame(watch)
 })()
})()
