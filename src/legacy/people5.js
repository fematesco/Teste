// ---------- pessoas: corpo articulado, roupas e cabelos variados ----------
var PP=null
function ppPools(){
 if(PP)return PP
 let sh=new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.2,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
 PP={
  torso:pool('p5torso',new T.CylinderGeometry(.5,.41,1,12),solid,260),
  limb:pool('p5limb',new T.CylinderGeometry(.5,.4,1,8),solid,2600),
  ball:pool('p5ball',new T.SphereGeometry(1,12,8),solid,2200),
  box:pool('p5box',new T.BoxGeometry(1,1,1),solid,1500),
  skirt:pool('p5skirt',new T.CylinderGeometry(.36,.5,1,12),solid,120),
  shadow:pool('p5shadow',new T.CircleGeometry(1,18).rotateX(-PI/2),sh,260)
 }
 PP.shadow.castShadow=PP.shadow.receiveShadow=false
 return PP
}
const P5={
 skin:[0x3f2418,0x5e3522,0x7b462c,0x96603d,0xb07650,0xc98f66,0xe0ae86,0xf2c9a6],
 hair:[0x0e0a08,0x1c120c,0x2e1d12,0x4a2f1c,0x6b4a2a,0x9a7444,0xc9a46a,0x9c9a98,0x6e2a1c],
 shirt:[0xffffff,0xfde7bb,0x2a6584,0xc23727,0x1a2a2b,0xf5bf32,0x1c8561,0xff7a59,0x7a4bd1,0x2fc0c8,0xe94e77,0x9ccc65,0x3d4656,0xffb7c5,0x0f4c81,0xe2412f],
 pants:[0x273344,0x3b5278,0x1d1f24,0xc9b38a,0x5b6b3a,0xe9e4da,0x6a2b3a,0x2f6f9f,0x8a8f96],
 shoe:[0xf2f2f2,0x1b1c1f,0x2b5fa8,0xd23a3a,0x8a5a32],
 flip:[0xffd166,0x2fc0c8,0x22aa55,0xffffff,0xff5fa2,0x1b1c1f],
 cap:[0xc8102e,0x111111,0x1f4fa8,0xffffff,0x2a7a3a,0xf5bf32]
}
function ppick(a,r){return a[floor(r*a.length)%a.length]}
function makeLook(o){
 let n=0,R=o&&o.res!==undefined?()=>hh(o.res,90,n++):Math.random,old=o&&o.res!==undefined?POP.rAge[o.res]>=62:R()<.12
 let lk={
  skin:ppick(P5.skin,R()),hair:old?ppick([0x9c9a98,0xd8d6d2,0x7a7876],R()):ppick(P5.hair,R()),
  shirt:ppick(P5.shirt,R()),pants:ppick(P5.pants,R()),
  hs:ppick([0,0,0,1,1,2,3,4,4,5,5],R()),sl:ppick([0,1,1,1,1,2],R()),
  lg:ppick([0,0,0,1,1,1,1,2,3],R()),w:.9+R()*.26,
  flip:R()<.42,cap:ppick(P5.cap,R()),old
 }
 lk.shoe=lk.flip?ppick(P5.flip,R()):ppick(P5.shoe,R())
 if(lk.lg===3)lk.pants=lk.shirt
 if(o){o.skin=lk.skin;if(!o.shirt0)o.shirt=lk.shirt;o.look=lk}
 return lk
}
const HERO_LOOK={skin:0xb87850,hair:0x2a1a12,shirt:0xff5fa2,pants:0x24406a,hs:4,cap:0x23345a,sl:1,lg:1,w:1,flip:false,shoe:0xf2f2f2,aim:true}
const CAST_LOOK={
 tia:{hs:2,lg:3,sl:1,w:1.14,flip:true,shoe:0xff5fa2,tray:true},
 cla:{hs:2,lg:2,sl:2,w:1.08,shoe:0x5a3a6a},
 fj:{hs:1,lg:0,sl:2,w:1,shoe:0x1b1c1f},
 man:{hs:5,lg:1,sl:1,w:1.12,flip:true,shoe:0x2fc0c8},
 barao:{hs:5,lg:0,sl:2,w:1.05,shoe:0x111111}
}
function castLook(id,c){return Object.assign({skin:c.skin,hair:c.hair,shirt:c.shirt,pants:c.pants},CAST_LOOK[id]||{})}
// desenha uma pessoa; ph é a fase da passada (radianos), amp a amplitude (0 parado, 1 andando, >1 correndo)
function drawPerson(L,Hd,X,Z,a,ph,fall,k,skin,shirt,pants,hair,Y,lk,amp){
 let P=ppPools()
 Y??=base(X,Z)
 lk=lk||{skin,shirt,pants:pants||0x273344,hair:hair||0x2a1a12,hs:0,sl:1,lg:0,w:1,shoe:0x1b1c1f}
 skin=skin??lk.skin;shirt=shirt??lk.shirt
 amp=amp??(ph?1:0);ph=ph||0
 let dist=hypot(X-x,Z-t),near=dist<26,mid=dist<70
 let walk=(1-fall)*amp,S=sin(ph),Cc=cos(ph)
 let lean=-(1-fall)*.09*max(0,amp-1)+(lk.old?-.05:0)
 let ang=fall*PI/2+lean,cf=cos(ang),sf=sin(ang),lift=fall*.2
 let s=sin(a),c=cos(a),W=lk.w||1
 // pernas primeiro, para apoiar o pé mais baixo no chão
 let legs=[],minY=9
 for(let i of [-1,1]){
  let th=i*S*.42*min(1.3,walk),kb=walk*(.1+.62*max(0,i*Cc))
  let hx=i*.095*W,hy=.94,ky=hy-.45*cos(th),kd=.45*sin(th),sh=th-kb,ay=ky-.43*cos(sh),ad=kd+.43*sin(sh)
  legs.push([i,hx,hy,ky,kd,ay,ad,sh]);minY=min(minY,ay)
 }
 let dy=fall>0?0:cl(.075-minY,-.12,.12)*(1-fall)+.012*walk*abs(Cc)
 function tf(A,B,D){B+=dy;let B2=B*cf+D*sf,D2=D*cf-B*sf;return [X+k*(A*c+D2*s),Y+lift+k*B2,Z+k*(D2*c-A*s)]}
 function seg(m,col,A,B1,D1,B2,D2,w,d){
  let p=tf(A,(B1+B2)/2,(D1+D2)/2),len=hypot(B1-B2,D1-D2)
  put(m,col,p[0],p[1],p[2],k*w,k*len,k*d,-a,atan2(D2-D1,B1-B2)+ang)
 }
 function at(m,col,A,B,D,w,h,d,tl=0){let p=tf(A,B,D);put(m,col,p[0],p[1],p[2],k*w,k*h,k*d,-a,tl+ang)}
 let pants2=lk.lg===3?shirt:lk.pants
 // pernas e pés
 for(let [i,hx,hy,ky,kd,ay,ad,sh] of legs){
  let upper=lk.lg===2||lk.lg===3?skin:pants2,lower=lk.lg===0?pants2:skin
  seg(P.limb,upper,hx,hy,0,ky,kd,lk.lg===1?.165:.15,lk.lg===1?.17:.155)
  seg(P.limb,lower,hx,ky,kd,ay,ad,.115,.12)
  let fd=ad+.055,ft=(sh-.0)*.25
  if(lk.flip){at(P.box,skin,hx,ay-.04,fd,.085,.05,.2,ft);at(P.box,lk.shoe,hx,ay-.07,fd,.1,.022,.25,ft)}
  else at(P.box,lk.shoe,hx,ay-.04,fd,.11,.085,.25,ft)
 }
 // quadril, tronco, saia
 at(P.ball,pants2,0,.97,0,.17*W,.11,.12)
 let tw=lean*.5
 at(P.torso,shirt,0,1.215,0,.40*W,.49,.235,tw)
 if(lk.lg===2||lk.lg===3)at(P.skirt,pants2,0,.82,0,.42*W,.36,.32)
 // braços
 for(let i of [-1,1]){
  let ua=-i*S*.38*min(1.3,walk)+.06,eb=.12+walk*(.22+.25*max(0,-i*S))
  let it=fall<.4?lk.item:null
  if(lk.aim&&fall<.5){ua=i>0?1.02:.72;eb=i>0?.38:.75}
  else if(lk.tray&&fall<.5){ua=.35;eb=1.15}
  else if(lk.gest!=null&&i>0&&fall<.5){ua=.5+.3*sin(lk.gest*4.3);eb=1.05+.35*sin(lk.gest*6.1+1)}
  else if(it==='board'&&i>0){ua=.05;eb=.3}
  else if(it==='umbrella'&&i>0){ua=.55;eb=1.25}
  else if(it==='bag'&&i<0)ua*=.35
  let sx=i*.218*W,sy=1.405,ey=sy-.28*cos(ua),ed=.28*sin(ua),fa=ua+eb,wy=ey-.25*cos(fa),wd=ed+.25*sin(fa)
  let up=lk.sl===0?skin:shirt,lo=lk.sl===2?shirt:skin
  if(mid)at(P.ball,lk.sl===0?skin:shirt,sx*.93,sy-.005,0,.062*W,.06,.07)
  seg(P.limb,up,sx+i*.01,sy,0,ey,ed,.098,.098)
  seg(P.limb,lo,sx+i*.02,ey,ed,wy,wd,.08,.08)
  if(mid)at(P.ball,skin,sx+i*.02,wy-.045*cos(fa),wd+.045*sin(fa),.043,.052,.043)
  if(it==='bag'&&i<0)at(P.box,lk.itemC,sx-.03,wy-.21,wd,.13,.27,.25)
  if(it==='umbrella'&&i>0){seg(P.limb,0x3a3a3a,sx+.03,wy-.08,wd+.06,wy+1.05,wd-.62,.028,.028);seg(P.limb,lk.itemC,sx+.03,wy+.42,wd-.25,wy+.98,wd-.58,.085,.085)}
 }
 if(lk.item==='board'&&fall<.4)at(P.box,lk.itemC,.315*W,1.0,.04,.05,.52,1.0)
 // pescoço e cabeça (a cabeça pode virar para olhar os lados)
 seg(P.limb,skin,0,1.45,0,1.545,.01,.085,.085)
 if(lk.headA){a+=lk.headA;s=sin(a);c=cos(a)}
 let hy=1.645
 at(P.ball,skin,0,hy,.006,.098,.118,.106)
 if(near){
  at(P.box,skin,0,hy-.012,.104,.028,.042,.03)
  for(let i of [-1,1])at(P.box,0x171210,i*.038,hy+.014,.096,.026,.02,.012)
  if(lk.hs!==4)for(let i of [-1,1])at(P.box,lk.hair,i*.038,hy+.04,.099,.034,.009,.01)
 }
 let hr=lk.hair
 switch(lk.hs){
  case 1:at(P.ball,hr,0,hy+.045,-.012,.106,.088,.114);at(P.box,hr,0,hy-.1,-.07,.2,.26,.07);for(let i of [-1,1])at(P.box,hr,i*.09,hy-.04,-.02,.035,.17,.11);break
  case 2:at(P.ball,hr,0,hy+.045,-.012,.104,.086,.112);at(P.ball,hr,0,hy+.12,-.075,.055,.05,.055);break
  case 3:at(P.ball,hr,0,hy+.055,-.012,.138,.118,.138);break
  case 4:at(P.ball,hr,0,hy+.03,-.02,.103,.08,.108);at(P.torso,lk.cap||0x23345a,0,hy+.085,-.005,.218,.075,.228);at(P.box,lk.cap||0x23345a,0,hy+.06,.125,.17,.016,.13,-.12);break
  case 5:at(P.ball,hr,0,hy+.028,-.008,.101,.096,.11);break
  default:at(P.ball,hr,0,hy+.042,-.014,.104,.085,.112)
 }
 let hp=tf(0,hy,0)
 if(lk.headA){a-=lk.headA;s=sin(a);c=cos(a)}
 // sombra no chão
 if(mid&&fall<.5)put(P.shadow,null,X,Y+.03,Z,k*.36*W,1,k*.36,-a)
 return hp
}
function ppFlush(){if(!PP)return;for(let k in PP){let m=PP[k];m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}
