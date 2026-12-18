// ---------- pedestres vivos: esquinas, travessias, grupos e objetos ----------
var LIFE={nodes:null,anch:new Map,cross:[],f:0,target:9,standN:0,hc:{}}
function lifeAnchor(X,Z,ox,oz,kind){
 let k=Math.round(X/3)+','+Math.round(Z/3);if(LIFE.anch.has(k))return
 let n=hypot(ox,oz)||1;LIFE.anch.set(k,{X,Z,ox:ox/n,oz:oz/n,kind,used:-999})
 if(LIFE.anch.size>4000)LIFE.anch.delete(LIFE.anch.keys().next().value)
}
function lifeNodes(){
 if(LIFE.nodes)return LIFE.nodes
 let m=LIFE.nodes=new Map,add=(k,r,end)=>{if(!m.has(k))m.set(k,[]);m.get(k).push({r,end})}
 for(let r of streets){add(r.x+','+r.z,r,0);add(r.X+','+r.Z,r,1)}
 return m
}
function nodeKey(r,end){return end?r.X+','+r.Z:r.x+','+r.z}
// distância da esquina em que a calçada deixa de cruzar as outras ruas
function nodeGap(r,end){
 let f=end?'lg1':'lg0';if(r[f]!==undefined)return r[f]
 let g=2.5;for(let q of lifeNodes().get(nodeKey(r,end))||[])if(q.r!==r)g=max(g,q.r.w+1.5)
 return r[f]=min(g,r.len*.4)
}
function lifeTurn(o,end){
 let r=o.r,list=lifeNodes().get(nodeKey(r,end));if(!list)return false
 let d0s=o.speed>0?r.sin:-r.sin,d0c=o.speed>0?r.cos:-r.cos,best=null,score=-9
 for(let q of list){
  if(q.r===r||q.r.len<14)continue
  let sg=q.end?-1:1,dot=q.r.sin*sg*d0s+q.r.cos*sg*d0c
  if(dot<-.85)continue
  let v=dot*.9+Math.random()*1.6;if(v>score){score=v;best=q}
 }
 if(!best)return false
 let q=best.r,start=!best.end,g=nodeGap(q,best.end),u0=start?g:q.len-g
 if(q.len<2*g+3)return false
 let w=q.w+1.1,pA=pointOn(q.drive[0],u0,w),pB=pointOn(q.drive[0],u0,-w)
 let cross=Math.random()<.32,nearA=hypot(pA[0]-o.X,pA[1]-o.Z)<hypot(pB[0]-o.X,pB[1]-o.Z)
 let L=nearA!==cross?w:-w,p=L===w?pA:pB
 if(wet(p[0],p[1])||base(p[0],p[1])<.1)return false
 let hits=false
 for(let f of [.2,.4,.6,.8]){let X=o.X+(p[0]-o.X)*f,Z=o.Z+(p[1]-o.Z)*f;if(near(X,Z).edge<-.2){hits=true;break}}
 o.path={X:p[0],Z:p[1],r:q,u:u0,L,sp:(start?1:-1)*abs(o.speed),cross:hits,look:0,wait:0}
 return true
}
// a rua está livre para atravessar?
function lifeClear(o,p){
 let M0=(o.X+p.X)/2,M1=(o.Z+p.Z)/2
 for(let q of flow){
  if(q.x===undefined||q.static)continue
  let dx=M0-q.x,dz=M1-q.z,dd=hypot(dx,dz)
  if(dd<7&&q.v>.5)return false
  if(dd<27&&q.v>1&&dx*sin(q.a)+dz*cos(q.a)>0)return false
 }
 if(!onFoot&&hypot(M0-x,M1-t)<27&&hypot(vx,vt)>1.5)return false
 return true
}
function pathStep(o,dt){
 let p=o.path,dx=p.X-o.X,dz=p.Z-o.Z,d=hypot(dx,dz)
 if(d>.05)o.a=atan2(dx,dz)
 if(p.cross&&!p.go){
  p.look+=dt;o.lookA=sin(p.look*3.1)*.75
  if(p.look>1.1){
   if(lifeClear(o,p)){p.go=true;o.lookA=0}
   else if((p.wait+=dt)>16){o.path=null;o.lookA=0;o.speed*=-1;return}
  }
  o.halt=true;return
 }
 o.halt=false
 if(p.cross&&!p.on){p.on=true;LIFE.cross.push(o)}
 let v=abs(o.speed)*(p.cross?1.3:1)*dt
 if(d<=v||d<.05){
  if(p.end){o.X=p.X;o.Z=p.Z;o.path=null;o.gone=true;return}
  o.X=p.X;o.Z=p.Z;o.r=p.r;o.u=p.u;o.L=p.L;o.speed=p.sp;o.path=null;return}
 o.X+=dx/d*v;o.Z+=dz/d*v
}
function roadStep(o,dt){
 let r=o.r
 o.u+=dt*o.speed
 let g0=nodeGap(r,0),g1=nodeGap(r,1)
 // com rota: no último trecho, entra no destino ao passar pela porta
 if(o.wr&&o.wi===o.wr.length-1){
  let du=cl(o.du,g0,r.len-g1)
  if(o.speed>0&&o.u>=du||o.speed<0&&o.u<=du){o.u=du;[o.X,o.Z]=pointOn(r.drive[0],o.u,o.L);routeArrive(o);return}
 }
 if(o.u>r.len-g1||o.u<g0){
  let end=o.u>r.len/2?1:0
  o.u=cl(o.u,g0,r.len-g1)
  if(o.wr){if(routeTurn(o,end))return;o.speed*=-1}
  else if(!(Math.random()<.88&&lifeTurn(o,end)))o.speed*=-1
  else return
 }
 let [X,Z]=pointOn(r.drive[0],o.u,o.L)
 // fora da calçada (caiu, fugiu ou saiu de um grupo): volta andando
 if(o.X!==undefined&&hypot(X-o.X,Z-o.Z)>.8){o.path={X,Z,r,u:o.u,L:o.L,sp:o.speed,cross:near((X+o.X)/2,(Z+o.Z)/2).edge<-.2,look:0,wait:0};return}
 o.X=X;o.Z=Z;o.a=atan2(r.sin,r.cos)+(o.speed>0?0:PI)
}
function standStep(o,dt){
 let g=o.group
 if(g){
  g.tT-=dt/max(1,g.members.length)
  if(g.tT<=0){g.tT=2+Math.random()*3;let live=g.members.filter(m=>m.stand&&!(m.down>0));g.talker=live[floor(Math.random()*live.length)]||null}
  if(elapsed>g.end)for(let m of g.members)m.stand=false
 }
 o.halt=true
}
function lifeItem(o,lk){
 if(o.item===undefined){
  let beach=!!(o.r&&o.r.name&&o.r.name.startsWith('Praia ')),R=Math.random()
  o.item=beach?(R<.2?'board':R<.42?'umbrella':R<.52?'bag':null):(R<.2?'bag':null)
 }
 if(lk.item!==o.item){lk.item=o.item;lk.itemC=o.item==='umbrella'?ppick([0xff5a36,0xffc94a,0x2fc0c8,0xe94e77],Math.random()):o.item==='bag'?ppick([0xf4f4f0,0xffd84a,0x3f7fd6,0xe8e1cf],Math.random()):0xf4f4ee}
}
function pedestrian(o,dt){
 if(o.down>0)return fallen(o,dt)
 if(o.scared>0){v6scared(o,dt);if(o.stand)o.stand=false}
 o.seen=LIFE.f
 let X0=o.X,Z0=o.Z
 o.halt=false;o.lookA=o.path&&o.path.cross&&!o.path.go?o.lookA:0
 if(o.until!==undefined)popStand(o)
 if(o.talkT>0){o.talkT-=dt;o.halt=true;o.a=atan2(x-o.X,t-o.Z)}
 else if(o.stand)standStep(o,dt)
 else if(o.path)pathStep(o,dt)
 else roadStep(o,dt)
 if(o.path&&!o.path.cross&&!o.halt&&dt>0&&o.X===X0)pathStep(o,dt)
 let X=o.X,Z=o.Z
 if(dt>0&&X0!==undefined){o.vx=(X-X0)/dt;o.vz=(Z-Z0)/dt}
 if(!onFoot&&hypot(X-x,Z-t)<2.1&&hypot(vx,vt)>2.2&&DI){knock(o,vx,vt,true);addHeat(.8);sfx('door',.8);return fallen(o,0)}
 if(!o.path&&!o.stand&&near(X,Z).edge<.31)return
 let Y=base(X,Z),k=o.size,lk=o.look||makeLook(o)
 lifeItem(o,lk)
 lk.headA=o.lookA||0
 lk.gest=o.talkT>0||o.stand&&o.group&&o.group.talker===o?elapsed+(o.seed||0):null
 if(o.halt){
  drawPerson(limb,headMesh,X,Z,o.a+(o.lookA||0)*.35,elapsed*1.3+(o.seed||X),0,k,null,o.shirt,0,0,Y,lk,.04)
 }else{
  let sp=abs(o.speed)*(o.path&&o.path.cross?1.3:1)
  o.ph=(o.ph||0)+sp*dt*(sp>2.2?3.2:4.75)
  drawPerson(limb,headMesh,X,Z,o.a,o.ph,0,k,null,o.shirt,0,0,Y,lk,sp>2.2?1.25:min(1,.55+sp*.35))
 }
 let g=o.group
 if(g&&g.umb&&g.members[0]===o&&PP){
  let U=g.umb,UY=base(U.X,U.Z)
  put(PP.limb,0xeeeeee,U.X,UY+1.1,U.Z,.05,2.2,.05,0)
  put(PP.skirt,U.col,U.X,UY+2.22,U.Z,2.4,.36,2.4,0)
 }
}
function lifeReserve(){let n=0;for(let w of walkers)if(w.stand)n++;LIFE.standN=n;return max(0,LIFE.target-n)}
function lifeGroups(){
 if(lifeReserve()<2)return
 let cands=[]
 for(let a of LIFE.anch.values()){
  let d=hypot(a.X-x,a.Z-t)
  if(d<(elapsed<.5?6:36)||d>125||elapsed-a.used<90)continue
  if(elapsed>=.5&&d<95&&v6seen(a.X,a.Z,2))continue
  cands.push(a)
 }
 let a=cands[floor(Math.random()*cands.length)]
 if(!a){
  // sem loja ou ponto por perto: conversa na calçada de uma rua movimentada
  let list=[];region(x,t,120,c=>c.paths.forEach(r=>{if(r.len>30&&r.quality>=2)list.push(r)}))
  let r=list[floor(Math.random()*list.length)];if(!r)return
  let side=Math.random()<.5?-1:1,u=8+Math.random()*(r.len-16),[X,Z]=pointOn(r.drive[0],u,side*(r.w+2.2)),d=hypot(X-x,Z-t)
  if(d<36||d>125||v6seen(X,Z,2))return
  a={X,Z,ox:r.cos*side,oz:-r.sin*side,kind:'street',used:0}
 }
 a.used=elapsed
 let cx=a.X+a.ox*.4,cz=a.Z+a.oz*.4,q=near(cx,cz),r=q.s;if(!r)return
 let n=2+(Math.random()<.45?1:0),g={talker:null,tT:0,kind:a.kind,members:[],end:elapsed+45+Math.random()*70}
 if(a.kind==='beach'&&Math.random()<.75)g.umb={X:cx-a.oz*1.7,Z:cz+a.ox*1.7,col:ppick([0xff5a36,0xffc94a,0xf2f2f0,0x2fc0c8],Math.random())}
 let homes=homesNear(cx,cz,1,LIFE.hc)
 for(let i=0;i<n;i++){
  let ang=i/n*2*PI+Math.random()*.6,R=.55+.12*n+Math.random()*.15,X=cx+sin(ang)*R,Z=cz+cos(ang)*R
  if(wet(X,Z)||base(X,Z)<.1||near(X,Z).edge<.25||homes.some(h=>inHome(h,X,Z,.15))||walkers.some(w=>w.X!==undefined&&hypot(w.X-X,w.Z-Z)<.7))continue
  let e=r.drive[0],u=cl((X-e.x)*e.s+(Z-e.z)*e.c,3,r.len-3),lat=(X-e.x)*e.c-(Z-e.z)*e.s
  let w={stand:true,group:g,X,Z,a:atan2(cx-X,cz-Z),u,L:(lat<0?-1:1)*(r.w+1.1),r,want:Math.random()<.15,
   speed:(Math.random()<.5?-1:1)*(1.02+Math.random()*.6),size:.91+.17*Math.random(),seed:Math.random()*9,
   item:a.kind==='beach'?null:Math.random()<.35?'bag':null}
  g.members.push(w);walkers.push(w)
 }
}
// carros param para quem está atravessando
function lifeYield(follow,o){
 for(let w of LIFE.cross)if(w.path&&w.path.on&&w.seen>=LIFE.f-2)follow(w.X,w.Z,.4,o.a+PI/2,0)
}
function lifeFrame(){LIFE.f++;if(LIFE.cross.length)LIFE.cross=LIFE.cross.filter(w=>w.path&&w.path.on&&w.seen>=LIFE.f-2)}

// ---------- câmera livre: arrastar gira em volta do jogador ----------
var CAMO={a:0,held:false,t:9}
function camOrbit(s,c,dt){
 if(CAMO.held)CAMO.t=0
 else{CAMO.t+=dt;if(CAMO.t>1.5)CAMO.a*=Math.exp(-dt*3.2)}
 if(abs(CAMO.a)<.002)CAMO.a=0
 if(!CAMO.a)return [s,c]
 let ca=cos(CAMO.a),sa=sin(CAMO.a)
 return [s*ca+c*sa,c*ca-s*sa]
}
function camDrag(dx){CAMO.a+=dx*.0068;CAMO.a=((CAMO.a+PI)%(2*PI)+2*PI)%(2*PI)-PI;CAMO.t=0}
;(function(){
 let el=ren.domElement,id=null,lx=0
 el.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0||!running||inMap)return;id=e.pointerId;lx=e.clientX;CAMO.held=true;el.setPointerCapture(id)})
 el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;camDrag(e.clientX-lx);lx=e.clientX})
 let up=e=>{if(e.pointerId!==id)return;id=null;CAMO.held=false}
 el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('lostpointercapture',up)
})()

// ---------- HUD com o celular deitado (altura < 500 px): nada se sobrepõe ----------
;(function(){
 let st=document.createElement('style')
 st.textContent=`@media (orientation:landscape) and (max-height:499px){
html body #v6obj{top:64px;right:3vw;left:auto;width:min(300px,36vw);padding:6px 10px;font-size:11px}
html body #v6obj b{font-size:13px}
html body #v6wal{top:calc(17vh + min(23vw,25vh) + 8px);bottom:auto;left:3vw;right:auto;width:auto;max-width:40vw;border-right:none;border-left:3px solid #ff5fa2;border-radius:0 10px 10px 0;align-items:flex-start;text-align:left;padding:4px 9px;font-size:10px;gap:1px;line-height:1.25}
html body #v6btns{top:auto;bottom:110px;right:3vw;left:auto;flex-direction:row;gap:7px}
html body #v6btns button{width:46px;height:46px;font-size:8.5px;letter-spacing:.5px}
html body #areaCard{display:none}
html body #tjoy b{display:none}
html body header{padding-top:6px;padding-bottom:4px}
html body #mini{top:calc(6px + 52px);width:min(23vw,21vh)}
html body #v6wal{top:calc(58px + min(23vw,21vh) + 8px)}
html body #hud{flex:0 0 auto}
}
@media (orientation:landscape) and (max-height:399px){
html body #tjoy{width:100px;height:100px;margin:-50px 0 0 -50px}
html body #tjoy b{display:none}
html body #tjoy i{width:46px;height:46px;margin:-23px 0 0 -23px}
}`
 document.head.appendChild(st)
})()
