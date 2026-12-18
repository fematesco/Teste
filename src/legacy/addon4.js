
// ===== Doce Ilha: a pé, armas de água, "com licença, me empresta?", fiscais, história e eventos =====
var onFoot=false,heroV=0,DI=null
// ---------- utilidades de colisão com prédios e água ----------
function homesNear(X,Z,r,cache){
 let key=floor(X/4)+','+floor(Z/4)+','+r
 if(cache&&cache.key===key)return cache.list
 let list=[]
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
  let c=at(X+i*48,Z+j*48);if(!c)continue
  for(let h of c.homes){let R=(h[2]+h[3])*.71+r+4;if(abs(h[0]-X)<R&&abs(h[1]-Z)<R)list.push(h)}
 }
 if(cache){cache.key=key;cache.list=list}
 return list
}
function circlePush(list,X,Z,rad,out){
 let px=0,pz=0,hit=0
 for(let h of list){
  let dx=X-h[0],dz=Z-h[1],hw=h[2]/2,hd=h[3]/2
  if(abs(dx)>hw+hd+rad||abs(dz)>hw+hd+rad)continue
  let cr=cos(h[4]),sr=sin(h[4]),u=dx*cr+dz*sr,v=dz*cr-dx*sr
  let qu=cl(u,-hw,hw),qv=cl(v,-hd,hd),eu=u-qu,ev=v-qv,dd=hypot(eu,ev),nu,nv,pen
  if(dd>=rad)continue
  if(dd>1e-4){nu=eu/dd;nv=ev/dd;pen=rad-dd}
  else{let fu=hw-abs(u),fv=hd-abs(v);if(fu<fv){nu=Math.sign(u)||1;nv=0;pen=fu+rad}else{nu=0;nv=Math.sign(v)||1;pen=fv+rad}}
  px+=(nu*cr-nv*sr)*pen;pz+=(nu*sr+nv*cr)*pen;hit++
 }
 out[0]=px;out[1]=pz;return hit
}
function inHome(h,X,Z,m){let dx=X-h[0],dz=Z-h[1],cr=cos(h[4]),sr=sin(h[4]);return abs(dx*cr+dz*sr)<h[2]/2+m&&abs(dz*cr-dx*sr)<h[3]/2+m}
const wet=(X,Z)=>base(X,Z)<-.25
// colisão do carro com prédios e com o mar (substitui o "muro" invisível na beira da rua)
const carCache={},P2=[0,0]
function v6world(ox,oz){
 if(!DI)return false
 let s=sin(yaw),c=cos(yaw),list=homesNear(x,t,spec.l+2,carCache),tx=0,tz=0,n=0
 for(let k of [-.64,0,.64]){
  let X=x+s*k*spec.l,Z=t+c*k*spec.l
  if(circlePush(list,X,Z,spec.w*1.02,P2)){tx+=P2[0];tz+=P2[1];n++}
 }
 if(!n){
  if(wet(x+s*spec.l*.7,t+c*spec.l*.7)&&base(x,t)<=base(ox,oz)+.02){x=ox;t=oz;tx=-(vx||1e-3);tz=-(vt||1e-3)}
  else return false
 }else{let pl=hypot(tx,tz);if(pl>1.2){tx*=1.2/pl;tz*=1.2/pl};x+=tx;t+=tz}
 let pl=hypot(tx,tz);if(pl<1e-6)return false
 let nx=tx/pl,nz=tz/pl,vn=vx*nx+vt*nz,tvx=vx-vn*nx,tvz=vt-vn*nz
 if(vn<0){
  let imp=-vn,R=reach(nx,nz)
  if(imp>1.2)impact(imp,x-nx*R,t-nz*R,nx,nz)
  ry*=.65;ry+=cl((c*nx-s*nz)*imp*.05,-1.2,1.2)
  let f=max(.45,1-.05*imp);tvx*=f;tvz*=f;vn=-vn*.22
 }
 tvx*=1-.55/120;tvz*=1-.55/120
 vx=tvx+vn*nx;vt=tvz+vn*nz
 let along=hypot(tvx,tvz)
 if(along>2){scrape=max(scrape,along);let R=reach(nx,nz);scrapeAt=[x-nx*R,t-nz*R,-tvx,-tvz];damage=min(1,damage+along*.00004)}
 return true
}
const camCache={}
function v6cam(){
 if(!DI)return
 let cx=cam.position.x,cz=-cam.position.z,list=homesNear(cx,cz,2,camCache)
 if(!list.length)return
 let ok=(X,Z)=>!list.some(h=>inHome(h,X,Z,.6))
 if(ok(cx,cz))return
 for(let f=.9;f>=0;f-=.1){let X=x+(cx-x)*f,Z=t+(cz-t)*f;if(ok(X,Z)){cam.position.x=X;cam.position.z=-Z;return}}
}

// ---------- trânsito com destino: ninguém some do nada ----------
function v6route(o,e){
 let T=o.chase?[x,t]:o.dest;if(!T)return 0
 return (hypot(e.x-T[0],e.z-T[1])-hypot(e.X-T[0],e.Z-T[1]))/max(e.r.len,8)*(o.chase?7:2.4)
}
function pickDest(o){
 let r=Math.random()
 if(o.kind===5||r<.2)return null
 if(r<.45){let s=stops[floor(Math.random()*stops.length)];return [s[1],s[2]]}
 let list=[];region(o.x,o.z,r<.75?380:900,c=>{if(c.homes.length)list.push(c.homes[floor(Math.random()*c.homes.length)])})
 let h=list[floor(Math.random()*list.length)]
 return h&&hypot(h[0]-o.x,h[1]-o.z)>90?[h[0],h[1]]:null
}
const fr6=new T.Frustum,m46=new T.Matrix4,sph6=new T.Sphere
function v6seen(X,Z,r=5){
 if(!DI)return false
 sph6.center.set(X,base(X,Z)+1.5,-Z);sph6.radius=r
 return fr6.intersectsSphere(sph6)&&hypot(X-cam.position.x,Z+cam.position.z)<300
}
function v6spawned(o){
 o.dest=pickDest(o);o.curb=0;o.destT=elapsed+150
 if(Math.random()<.35){let list=[];region(o.x,o.z,260,c=>{if(c.homes.length)list.push(c.homes[floor(Math.random()*c.homes.length)])});let h=list[floor(Math.random()*list.length)];if(h&&hypot(h[0]-o.x,h[1]-o.z)>70)o.dest=[h[0],h[1]]}
 if(o.kind===10)o.hp=3
}
function v6gone(o,d){
 if(d>340)return true
 if(o.keep)return false
 let seen=v6seen(o.x,o.z)
 if(o.chase&&d>230&&!seen){DI&&DI.lost++;return true}
 if(d>250&&!seen)return true
 if(o.stall>25&&d>70&&!seen)return true
 return false
}
function v6car(o,goal,dt,d){
 if(!DI)return goal
 let r=o.e.r
 if(o.pied>0){o.pied-=dt;goal=0}
 if(o.melado>0){o.melado-=dt;return 0}
 if(o.chase)return chaseGoal(o,goal,dt,d)
 if(o.dest&&!o.parkT){
  let dd=hypot(o.dest[0]-o.x,o.dest[1]-o.z)
  if(dd<60&&r.quality<=2&&r.w>=2.6&&r.len>14&&o.u>4&&o.u<r.len-7&&o.kind!==5)o.parkT=7+Math.random()*16
  else if(dd<22||o.destT<elapsed)o.dest=pickDest(o)
 }
 // dá passagem para a viatura da fiscalização
 if(!o.parkT&&DI.chasers.length)for(let q of DI.chasers){
  let A=o.x-q.x,B=o.z-q.z;if(A*A+B*B<900&&A*sin(q.a)+B*cos(q.a)>0&&cos(q.a-o.a)>.5){o.yieldT=3;break}
 }
 let base0=r.one?(o.kind===5?.37:.32)*r.w:r.w*.465,want=max(0,r.w-.95-base0)
 if(o.parkT>0||o.yieldT>0){
  o.curb+=cl(want-o.curb,-dt*.9,dt*.9)
  if(o.yieldT>0){o.yieldT-=dt;goal=min(goal,3.5)}
  else if(o.curb<want-.12)goal=min(goal,3)
  else{goal=0;o.parkT-=dt;if(o.parkT<=0){o.parkT=0;o.dest=pickDest(o);o.destT=elapsed+150}}
 }else if(o.curb>0){o.curb=max(0,o.curb-dt*.8);goal=min(goal,4)}
 if(onFoot&&o.v<.4&&o.stall>2.6&&d<11&&(o.honk||0)<elapsed){o.honk=elapsed+5;sfx('horn',max(.15,1-d/14))}
 return goal
}
function v6obs(follow,o){
 if(!DI)return
 if(DI.park&&onFoot)follow(DI.park.x,DI.park.t,fleet[DI.park.kind].l,DI.park.yaw,0)
}
function v6skip(o,q){return q.curb>.9&&!(o.curb>.3)}
function v6static(o,dt){
 let d=hypot(x-o.x,t-o.z)
 if(d>340&&!o.keep)return true
 if(o.melado>0)o.melado-=dt
 kick(o,dt)
 let X=o.x+o.kx,Z=o.z+o.kz,S=sin(o.a),K=cos(o.a),Y=base(X,Z),l=fleet[o.kind].ax,F=H(X+l*S,Z+l*K),B=H(X-l*S,Z-l*K)
 put(crowd.get(o.kind),o.color,X,(Y*2+F+B)*.25+.013,Z,1,1,1,-(o.a+o.ks),atan2(F-B,2*l),0)
 if(o.blitz&&!(o.melado>0)&&d<24&&running){o.throwT=(o.throwT??1.2)-dt;if(o.throwT<=0){o.throwT=2.6-min(1.2,DI.heat*.2);enemySpray(o)}}
 return false
}
function staticCar(kind,color,X,Z,a,extra){
 let o={static:true,kind,color,x:X,z:Z,a,u:0,v:0,len:fleet[kind].l,stall:0,dwell:1e9,curb:0,...extra};kick(o,0);flow.push(o);return o
}

// ---------- pessoas: queda, fuga e desenho ----------
function drawPerson(L,Hd,X,Z,a,phase,fall,k,skin,shirt,pants,hair,Y){
 Y??=base(X,Z)
 let s=sin(a),c=cos(a),cf=cos(fall*PI/2),sf=sin(fall*PI/2),lift=fall*.2
 function part(mesh,col,A,B,D,w,h,d,p=0){
  let B2=B*cf+D*sf,D2=D*cf-B*sf
  put(mesh,col,X+k*(A*c+D2*s),Y+lift+k*(B2+(1-fall)*.024*phase*phase),Z+k*(D2*c-A*s),k*w,k*h,k*d,-a,p*(1-fall)+fall*PI/2)
 }
 part(L,shirt,0,1.145,0,.455,.639,.315)
 part(Hd,skin,0,1.587,0,.126,.169,.138)
 part(Hd,hair,0,1.681,-.016,.139,.112,.145)
 for(let i of [-1,1]){
  let f=i*phase*(1-fall)
  part(L,pants,i*.106,.552,.092*f,.184,.659,.206,-f*.33)
  part(L,0x17191c,i*.106,.146,.20*f,.145,.253,.157,-f*.11)
  part(L,0x18191b,i*.106,.06,.20*f+.043,.16,.117,.276)
  part(L,skin,i*.234,1.117,-.123*f,.126,.578,.129,.42*f)
 }
 // posição da cabeça (para respingos, etiquetas e mira)
 return [X+k*(-1.587*sf*s),Y+lift+k*1.587*cf,Z+k*(-1.587*sf*c)]
}
function knock(o,fx,fz,big){
 o.down=(big?3.4:2.4)+Math.random()*1.6;o.fall=0
 let v=hypot(fx,fz)||1;o.fa=atan2(-fx/v,-fz/v)
 o.X+=fx/v*(big?1.2:.4);o.Z+=fz/v*(big?1.2:.4)
 o.want=false
}
function fallen(o,dt){
 o.down-=dt;o.fall=min(1,(o.fall||0)+dt*5)
 if(o.down<=0){o.down=0;o.fall=0;o.scared=6;o.speed=(o.speed<0?-1:1)*(3+Math.random()*.8);return}
 let g=o.down<.5?o.down/.5:o.fall
 o.head=drawPerson(limb,headMesh,o.X,o.Z,o.fa??0,0,g,o.size,o.skin,o.shirt,0x273344,0x36211c)
}
function v6scared(o,dt){o.scared-=dt;if(o.scared<=0)o.speed=(o.speed<0?-1:1)*(1.02+Math.random()*.67)}

// ---------- sons curtos ----------
let sfxBus=null
function sfx(type,v=1){
 if(!ac||muted)return
 try{
 if(!sfxBus)sfxBus=gainTo(mix,.9)
 sfxBus.gain.value=.9*(+$('effects').value/55)
 let now=ac.currentTime
 let env=(g,a,d)=>{g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(a*v,now+.012);g.gain.exponentialRampToValueAtTime(.0001,now+d)}
 if(type==='splat'||type==='throw'||type==='door'){
  let o=ac.createBufferSource(),f=ac.createBiquadFilter(),g=gainTo(sfxBus,0)
  o.buffer=noiseBuffer;f.type=type==='throw'?'bandpass':'lowpass'
  let d=type==='splat'?.32:type==='throw'?.2:.09
  f.frequency.setValueAtTime(type==='splat'?2800:type==='throw'?500:380,now)
  f.frequency.exponentialRampToValueAtTime(type==='splat'?420:type==='throw'?1800:200,now+d)
  o.connect(f);f.connect(g);env(g,type==='splat'?.7:type==='throw'?.35:.6,d);o.start(now,Math.random());o.stop(now+d+.02)
 }else{
  let seq=type==='horn'?[[392,.38,'square'],[494,.38,'square']]:type==='coin'?[[988,.09,'sine'],[1319,.22,'sine']]:type==='ok'?[[523,.12,'triangle'],[659,.12,'triangle'],[784,.3,'triangle']]:[[220,.25,'sawtooth'],[185,.35,'sawtooth']]
  let tt=now
  for(let [f,d,w] of seq){
   let o=ac.createOscillator(),g=gainTo(sfxBus,0);o.type=w;o.frequency.value=f
   g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime((type==='horn'?.07:.12)*v,tt+.015);g.gain.exponentialRampToValueAtTime(.0001,tt+d)
   o.connect(g);o.start(tt);o.stop(tt+d+.02);if(type!=='horn')tt+=d*.8
  }
 }
 }catch(err){}
}

// ---------- lugares, personagens e história ----------
const SPOTS={bica:[175,-950,'Praia da Bica','Praia da Bica'],cocota:[2140,599,'Barcas do Cocotá'],galeaoEstr:[271,317,'Estrada do Galeão'],dende:[887,1315,'Dendê'],cacuia:[1678,-23,'Estrada da Cacuia'],
 ribeira:[3160,-1757,'Praia da Ribeira'],plaza:[-264,858,'Ilha Plaza'],luso:[-925,778,'Estádio Luso-Brasileiro'],ajuda:[3010,1839,'Freguesia'],galeao:[-4793,-459,'Galeão · Terminal 2'],
 aviao:[-2253,-604,'Praça do Avião'],zumbi:[2710,-1200,'Praia do Zumbi'],bandeira:[2310,12,'Praia da Bandeira'],pitang:[2411,-564,'Pitangueiras'],monero:[120,1684,'Moneró'],bancarios:[1620,2465,'Bancários'],jg:[-818,72,'Jardim Guanabara'],paranapua:[1832,931,'Av. Paranapuã']}
function spot(id){
 let s=SPOTS[id];if(s.p)return s.p
 let q=near(s[0],s[1],true,s[3]||'');if(!q.s)q=near(s[0],s[1],true)
 return s.p={X:q.X,Z:q.Z,r:q.s,name:s[2]}
}
const CAST={
 tia:{name:'Tia das Balas',at:'bica',ahead:22,skin:0x8a5236,shirt:0xff6fa8,pants:0x5a3a6a,hair:0x1c1210,prop:'tray',shop:{bala:5,pacoca:5}},
 cla:{name:'Dona Clacluda',at:'ajuda',ahead:-14,skin:0xe0b08a,shirt:0x8a3fb0,pants:0x8a3fb0,hair:0xdedede,prop:'chef',shop:{brigadeiro:6,maria:4}},
 fj:{name:'Fábio Júnior',at:'luso',ahead:10,skin:0xc98d62,shirt:0xf4f4f0,pants:0x1d2433,hair:0x2a1a12,prop:'shades'},
 man:{name:'Seu Manel da Barca',at:'ribeira',ahead:12,skin:0xa86a45,shirt:0x2a6fae,pants:0xe8e0c8,hair:0x8a8a8a,prop:'straw'},
 barao:{name:'Barão do Adoçante',at:'aviao',ahead:8,skin:0xf0c9a0,shirt:0xf2f2f2,pants:0xf2f2f2,hair:0x111111,prop:'tophat',hidden:true}
}
function castPos(c){
 if(c.p)return c.p
 let p=spot(c.at),r=p.r,list=homesNear(p.X,p.Z,6,null)
 let X0=p.X+r.sin*c.ahead,Z0=p.Z+r.cos*c.ahead
 for(let side of [1,-1]){
  let X=X0+r.cos*side*(r.w+1.7),Z=Z0-r.sin*side*(r.w+1.7)
  if(!wet(X,Z)&&!list.some(h=>inHome(h,X,Z,.8))&&base(X,Z)>-.1){c.p={X,Z,a:atan2(-r.cos*side,r.sin*side)};return c.p}
 }
 return c.p={X:X0+r.cos*(r.w+1.7),Z:Z0-r.sin*(r.w+1.7),a:0}
}
const SWEET={bala:'bala',brigadeiro:'brigadeiro',pacoca:'paçoca',cocada:'cocada',pe:'pé-de-moleque',maria:'maria-mole',bolo:'Bolo da Ilha'}
const STORY=[
 {who:'tia',title:'Doce de boas-vindas',
  intro:[['tia','Ô, meu filho, chegou na hora! O tal Barão do Adoçante mandou os Fiscais da Glicose recolher todo doce da Ilha.'],
   ['tia','Mas aqui ninguém troca açúcar por adoçante, não! Leva essas 20 balas pra turma da barca, lá no Cocotá.'],
   ['tia','Toma também essa pistola d’água. É só pra se defender, hein? Segure Espaço (ou Q) pra esguichar; 1, 2 e 3 trocam de arma.'],
   ['tia','E se precisar de outro carro, nada de roubar: chega perto de um carro parado, aperta F e pede com licença.']],
  steps:[{t:'goto',at:'cocota',give:{bala:20},need:{bala:20},time:300,txt:'Leve 20 balas às barcas do Cocotá'}],
  pay:80,outro:[['Passageira da barca','Bala da Tia das Balas! Agora a travessia fica doce.'],['tia','(pelo rádio) Muito bem! A Dona Clacluda quer te conhecer, lá na Freguesia.']]},
 {who:'cla',title:'Com licença, me empresta?',
  intro:[['cla','Então você é o novo doceiro da Ilha? A Tia das Balas falou muito bem de você.'],
   ['cla','Os fiscais recolheram a minha Perua do Doce. Preciso de uma perua emprestada pra buscar as encomendas.'],
   ['cla','Mas é com educação, viu? Acha uma perua na rua, espera ela parar e pede: com licença, me empresta?']],
  steps:[{t:'borrow',kind:7,txt:'Peça uma Perua emprestada (com licença!)'},{t:'goto',at:'ajuda',car:7,txt:'Traga a perua até a Dona Clacluda'}],
  pay:100,outro:[['cla','Que perua linda! E o dono ainda te emprestou sorrindo. Educação abre qualquer porta.']]},
 {who:'cla',title:'Brigadeiro de três bairros',
  intro:[['cla','Agora a encomenda grande: brigadeiro pra três aniversários ao mesmo tempo!'],
   ['cla','As padarias amigas guardaram as caixas. Passa na Cacuia, na Praia da Bandeira e nas Pitangueiras e volta aqui.']],
  steps:[{t:'collect',pts:['cacuia','bandeira','pitang'],give:{brigadeiro:10},time:420,txt:'Recolha as caixas de brigadeiro'},{t:'goto',at:'ajuda',need:{brigadeiro:30},time:260,txt:'Volte para a Dona Clacluda'}],
  pay:130,outro:[['cla','Trinta brigadeiros enroladinhos! Você tem futuro na confeitaria.']]},
 {who:'fj',title:'Camarim adoçado',
  intro:[['fj','E aí, parceiro! Hoje tem festa no Luso-Brasileiro e o camarim tá sem nenhum docinho.'],
   ['fj','A Dona Clacluda separou uma bandeja de brigadeiros. Busca lá na Freguesia e traz rapidinho!'],
   ['fj','Cuidado que os fiscais já estão de olho em quem anda com bandeja.']],
  steps:[{t:'goto',at:'ajuda',get:{brigadeiro:25},txt:'Busque a bandeja com a Dona Clacluda'},{t:'goto',at:'luso',need:{brigadeiro:25},time:420,heat:2.6,txt:'Leve os brigadeiros ao Luso-Brasileiro'}],
  pay:150,outro:[['fj','Chegou na hora! A festa agora vai ser doce do começo ao fim. Valeu demais!']]},
 {who:'tia',title:'Banho na fiscalização',
  intro:[['tia','Os Fiscais da Glicose montaram uma blitz na Estrada do Galeão e estão parando todo mundo.'],
   ['tia','Vai lá e encharca as viaturas. Com bastante água o motor afoga e elas ficam paradas.']],
  steps:[{t:'blitz',at:'galeaoEstr',n:3,txt:'Encharque as 3 viaturas da blitz'},{t:'calm',txt:'Despiste os fiscais (zere a BRONCA)'}],
  pay:160,outro:[['tia','(pelo rádio) Hahaha! A Estrada do Galeão tá liberada. Agora passa na Ribeira: o Seu Manel chegou com coco fresco.']]},
 {who:'man',title:'Cocada da Ribeira',
  intro:[['man','Bons ventos! Os barcos da Ribeira chegaram com coco fresquinho e a cocada já tá pronta.'],
   ['man','O pessoal do Dendê vai fazer festa hoje. Leva essas 30 cocadas pra lá antes que esfriem!']],
  steps:[{t:'goto',at:'dende',give:{cocada:30},need:{cocada:30},time:390,txt:'Leve as cocadas ao Dendê'}],
  pay:150,outro:[['Moradora do Dendê','Cocada da Ribeira! A festa tá garantida. Obrigada, doceiro!'],['fj','(pelo rádio) Parceiro, passa no Luso que eu tenho uma encomenda grande!']]},
 {who:'fj',title:'Pé-de-moleque no Galeão',
  intro:[['fj','Um voo cheio de turistas acabou de pousar no Galeão e todo mundo quer provar doce da Ilha.'],
   ['fj','Pega essa caixa de pé-de-moleque e leva no Terminal 2. É longe: escolhe um carro bom de estrada!']],
  steps:[{t:'goto',at:'galeao',give:{pe:40},need:{pe:40},time:400,heat:2.2,txt:'Leve o pé-de-moleque ao Terminal 2'}],
  pay:220,outro:[['Turista','Que delícia! Vou levar a Ilha do Governador na mala.'],['cla','(pelo rádio) Chegou a hora da grande festa. Vem pra Freguesia!']]},
 {who:'cla',title:'O Bolo da Ilha',
  intro:[['cla','O Barão do Adoçante quer cancelar a festa de aniversário da Ilha. Logo a festa do Bolo da Ilha!'],
   ['cla','Ele está na Praça do Avião com as viaturas dele. Encharca tudo, depois volta aqui, pega o bolo e leva até a Praia da Bica.']],
  steps:[{t:'blitz',at:'aviao',n:3,boss:true,txt:'Enfrente o Barão do Adoçante na Praça do Avião'},{t:'goto',at:'ajuda',get:{bolo:1},txt:'Pegue o Bolo da Ilha com a Dona Clacluda'},{t:'goto',at:'bica',need:{bolo:1},time:420,heat:3,txt:'Leve o Bolo da Ilha à Praia da Bica'}],
  pay:400,outro:[['barao','Encharcado e derrotado... Hum, mas esse bolo tá bom demais. Tá bom: a Ilha pode continuar doce.'],['tia','A Ilha voltou a ser doce! Agora fica à vontade, meu filho: a Ilha é sua.']]}
]
const EVENTS=[
 {id:'barca',spots:['cocota'],title:'A barca chegou no Cocotá',txt:'Passageiros com vontade de bala',sell:12,price:7,time:170},
 {id:'festa',spots:['bancarios','monero','zumbi','ribeira','jg','pitang'],title:'Festa junina em {}',txt:'Barraquinhas querendo paçoca e pé-de-moleque',sell:15,price:8,time:220},
 {id:'jogo',spots:['luso'],title:'Jogo no Luso-Brasileiro',txt:'Torcida com fome no intervalo',sell:10,price:9,time:190},
 {id:'praia',spots:['bica','bandeira','zumbi','pitang'],title:'Sol forte na {}',txt:'Banhistas querendo um docinho',sell:10,price:8,time:200},
 {id:'blitz',spots:['galeaoEstr','paranapua','cacuia','jg','plaza'],title:'Blitz da Glicose em {}',txt:'Encharque as viaturas: R$ 40 por viatura',n:2,time:240},
 {id:'tombo',spots:['paranapua','cacuia','galeaoEstr','monero','plaza'],title:'Caminhão de doces tombou em {}',txt:'Recolha os doces espalhados',n:5,time:200}
]
const DRIVER_YES=['Claro, pode levar! Só devolve com o tanque cheio.','Pedindo assim com educação... toma a chave!','Pode sim! Cuidado com as lombadas da Ilha.','Leva, leva! Eu ia mesmo pegar a barca.','Tá bom! Eu vou ali comprar pão e já volto a pé.','Com esse “com licença”, como é que eu vou dizer não?']
const SPEAK={tia:'Tia das Balas',cla:'Dona Clacluda',fj:'Fábio Júnior',man:'Seu Manel da Barca',barao:'Barão do Adoçante'}

// ---------- interface ----------
function v6ui(){
 let st=document.createElement('style');st.textContent=`
#v6obj,#v6wal{position:fixed;z-index:2;right:3vw;width:min(300px,44vw);background:#071824c9;border-right:3px solid #ff5fa2;border-radius:10px 0 0 10px;padding:9px 13px;backdrop-filter:blur(6px);font-size:12px;color:#fff;pointer-events:none;text-align:right}
#v6obj{top:calc(4vw + 50px)}#v6obj small{display:block;color:#ff9fc8;letter-spacing:2px;font-size:9px;font-weight:700}#v6obj b{display:block;font-size:15px;margin:2px 0 4px}#v6obj p{margin:0;line-height:1.35;color:#e5eef4}#v6obj i{font-style:normal;color:#ffd166;font-weight:700}
#v6obj .ev{margin-top:7px;padding-top:6px;border-top:1px solid #ffffff22;color:#ffc27a}
#v6wal{top:auto;bottom:calc(3vw + 190px);display:flex;flex-direction:column;gap:4px;align-items:flex-end}
#v6wal .row{display:flex;gap:12px;font-weight:700;font-size:14px}#v6wal .row span:first-child{color:#8ff0a4}
#v6wal label{font-size:9px;letter-spacing:2px;color:#ffffffb0;display:flex;align-items:center;gap:6px}
#v6wal .bar{width:90px;height:6px;background:#ffffff22;border-radius:3px;overflow:hidden}#v6wal .bar b{display:block;height:100%;background:linear-gradient(90deg,#ffb22e,#8ff0a4)}#v6wal .bar.water b{background:linear-gradient(90deg,#2f8fd8,#9fe3ff)}
#v6wal .dots{display:flex;gap:3px}#v6wal .dots u{width:10px;height:10px;border-radius:50%;border:1px solid #ff8fbf;background:transparent}#v6wal .dots u.on{background:#ff3d7f;box-shadow:0 0 6px #ff3d7f}
#v6wal .alert{font-size:10px;letter-spacing:2px;color:#ff6b8f;animation:v6b .7s infinite alternate}@keyframes v6b{to{opacity:.35}}
#v6say{position:fixed;z-index:3;left:50%;bottom:21%;transform:translateX(-50%);width:min(560px,90vw);background:#0b1b29ee;border:1px solid #ff5fa255;border-left:4px solid #ff5fa2;border-radius:12px;padding:11px 15px;color:#fff;cursor:pointer}
#v6say b{color:#ff9fc8;font-size:12px;letter-spacing:1px}#v6say p{margin:4px 0 0;font-size:15px;line-height:1.4}#v6say small{float:right;color:#ffffff70;font-size:10px}
#v6prompt{position:fixed;z-index:2;left:50%;bottom:calc(21% + 4px);transform:translateX(-50%);background:#ffffffee;color:#13202b;font-weight:700;border-radius:20px;padding:7px 15px;font-size:13px;pointer-events:none;white-space:nowrap}
#v6prompt kbd{background:#13202b;color:#fff;border-radius:5px;padding:1px 6px;margin-right:7px;font:inherit}
#v6big{position:fixed;z-index:3;left:0;right:0;top:30%;text-align:center;pointer-events:none;opacity:0;transition:opacity .4s,transform .4s;transform:scale(.92)}
#v6big.show{opacity:1;transform:none}#v6big b{display:block;font-size:clamp(28px,5vw,54px);font-style:italic;color:#ff5fa2;text-shadow:0 3px 0 #5a1030,0 6px 18px #000a;letter-spacing:1px}#v6big span{color:#fff;font-size:clamp(14px,2vw,20px);font-weight:700;text-shadow:0 2px 6px #000}
#v6toast{position:fixed;z-index:3;left:50%;top:calc(4vw + 56px);transform:translateX(-50%);background:#071824d9;color:#fff;border-radius:16px;padding:6px 14px;font-size:12px;opacity:0;transition:opacity .3s;pointer-events:none;max-width:80vw;text-align:center}
#v6cream{position:fixed;inset:0;z-index:1;pointer-events:none;opacity:0;background:radial-gradient(circle at 24% 38%,#ffffff70 0 .6%,#bfe6ff33 1% 4.5%,#ffffff55 5% 5.4%,transparent 5.8%),radial-gradient(circle at 63% 58%,#ffffff70 0 .8%,#bfe6ff33 1.2% 6.5%,#ffffff55 7% 7.5%,transparent 8%),radial-gradient(circle at 47% 26%,#bfe6ff33 0 3%,#ffffff55 3.4% 3.8%,transparent 4.2%),radial-gradient(circle at 78% 30%,#bfe6ff33 0 2.6%,#ffffff55 3% 3.3%,transparent 3.6%),radial-gradient(circle at 36% 74%,#bfe6ff33 0 4%,#ffffff55 4.4% 4.9%,transparent 5.3%),linear-gradient(#9fd8ff22,#9fd8ff11)}
#v6btns{position:fixed;z-index:2;right:3vw;top:44%;display:flex;flex-direction:column;gap:10px}
#v6btns button{width:64px;height:64px;border-radius:50%;border:2px solid #ff5fa2;background:#0b1b29cc;color:#fff;font-weight:800;font-size:11px;letter-spacing:1px;touch-action:none}
#v6btns button#v6pie{border-color:#6fd3ff}#v6btns button#v6gun{border-color:#ffd166;font-size:9px}
.v6tag{position:fixed;z-index:1;transform:translate(-50%,-100%);background:#ff5fa2;color:#fff;font-size:11px;font-weight:700;padding:2px 8px;border-radius:9px;pointer-events:none;white-space:nowrap;box-shadow:0 2px 8px #0006}
.v6tag.vil{background:#3a3f4a}
body:has(#panel:not([hidden])) :is(#v6obj,#v6wal,#v6btns,#v6prompt,.v6tag,#v6say),body:has(#atlas:not([hidden])) :is(#v6obj,#v6wal,#v6btns,#v6prompt,.v6tag,#v6say){display:none!important}
@media(orientation:portrait){#v6obj{top:calc(4vw + 46px);width:52vw;font-size:11px;padding:7px 10px}#v6obj b{font-size:13px}#v6wal{bottom:auto;top:calc(17vh + min(23vw,25vh) + 12px);left:3vw;right:auto;width:auto;border-right:none;border-left:3px solid #ff5fa2;border-radius:0 10px 10px 0;align-items:flex-start;text-align:left;padding:6px 10px}#v6wal .row{font-size:12px}#v6toast{top:auto;bottom:38%}#v6say{bottom:27%}#v6prompt{bottom:calc(27% + 2px)}#v6btns{top:auto;bottom:24vh}}
@media(pointer:fine){#v6btns button{width:54px;height:54px;font-size:10px}}
@media(pointer:coarse) and (orientation:portrait){#v6prompt{display:none!important}}`
 document.head.append(st)
 let mk=(id,html)=>{let d=document.createElement('div');d.id=id;d.innerHTML=html||'';document.body.append(d);return d}
 let ui={obj:mk('v6obj'),wal:mk('v6wal'),say:mk('v6say'),prompt:mk('v6prompt'),big:mk('v6big','<b></b><span></span>'),toast:mk('v6toast'),cream:mk('v6cream'),btns:mk('v6btns','<button id=v6act>F</button><button id=v6pie>ÁGUA</button><button id=v6gun>PISTOLA</button>'),tags:[]}
 ui.say.hidden=true;ui.prompt.hidden=true
 ui.say.onclick=()=>skipLine()
 let hold=(el,fn)=>{el.onpointerdown=e=>{e.preventDefault();e.stopPropagation();if(!running&&window.ready&&!inMap)play();fn()}}
 hold($('v6act'),()=>v6action());hold($('v6gun'),()=>selectGun(DI.gun+1))
 let wb=$('v6pie');wb.onpointerdown=e=>{e.preventDefault();e.stopPropagation();wb.setPointerCapture(e.pointerId);if(!running&&window.ready&&!inMap)play();keys.fire=true}
 wb.onpointerup=wb.onpointercancel=wb.onlostpointercapture=()=>{keys.fire=false}
 ui.wal.innerHTML='<div class=row><span id=v6money></span><span id=v6sweets></span></div><label>ENERGIA <span class=bar><b id=v6en></b></span></label><label><span id=v6gunName>PISTOLA</span> · ÁGUA <span class="bar water"><b id=v6tank></b></span></label><label>BRONCA <span class=dots>'+'<u></u>'.repeat(5)+'</span></label><div class=alert id=v6alert hidden>FISCAIS NA COLA</div>'
 return ui
}
function toast(txt,ms=2600){let e=DI.ui.toast;e.textContent=txt;e.style.opacity=1;clearTimeout(e.tm);e.tm=setTimeout(()=>e.style.opacity=0,ms)}
function big(a,b='',ms=2600){let e=DI.ui.big;e.querySelector('b').textContent=a;e.querySelector('span').textContent=b;e.classList.add('show');clearTimeout(e.tm);e.tm=setTimeout(()=>e.classList.remove('show'),ms)}
function say(lines,done){DI.lines.push(...lines.map(l=>({who:l[0],txt:l[1]})));if(done)DI.lines.push({fn:done});if(!DI.line)nextLine()}
function nextLine(){
 let l=DI.lines.shift()
 while(l&&l.fn){l.fn();l=DI.lines.shift()}
 DI.line=l||null
 let e=DI.ui.say
 if(!l){e.hidden=true;return}
 e.hidden=false;e.innerHTML='<small>F / clique</small><b>'+(SPEAK[l.who]||l.who).toUpperCase()+'</b><p></p>';e.querySelector('p').textContent=l.txt
 DI.lineT=2.4+l.txt.length*.05
}
function skipLine(){if(DI.line){DI.lineT=0}}

// ---------- doces, dinheiro e bronca ----------
function bagTotal(){let n=0;for(let k in DI.bag)n+=DI.bag[k];return n}
function give(g){for(let k in g)DI.bag[k]=(DI.bag[k]||0)+g[k]}
function has(need){for(let k in need)if((DI.bag[k]||0)<need[k])return false;return true}
function take(need){for(let k in need)DI.bag[k]=max(0,(DI.bag[k]||0)-need[k])}
function reservedNeed(){let s=curStep();return s&&s.need?s.need:{}}
function sellOne(){
 let res=reservedNeed(),best=null,n=0
 for(let k in DI.bag){if(k==='bolo')continue;let free=DI.bag[k]-(res[k]||0);if(free>n){n=free;best=k}}
 if(!best)return null
 DI.bag[best]--;return best
}
function addHeat(v){DI.heat=min(5,DI.heat+v);DI.calmT=0}
function save(){try{localStorage.setItem('ilhagt-doce',JSON.stringify({m:DI.m,money:DI.money,bag:DI.bag}))}catch(e){}}

// ---------- armas de água ----------
const GUNS=[
 {name:'Pistola d’água',short:'PISTOLA',rate:14,speed:16,lift:1.5,spread:.04,wet:.2,use:.5,range:14},
 {name:'Super Jato',short:'JATO',rate:22,speed:27,lift:.8,spread:.018,wet:.24,use:.85,range:25},
 {name:'Balão d’água',short:'BALÃO',rate:1.5,speed:15,balloon:true,wet:1.5,use:7,range:30}
]
function selectGun(i){DI.gun=(i+GUNS.length)%GUNS.length;DI.fireAcc=1;toast(GUNS[DI.gun].name);sfx('door',.4)}
function muzzle(){
 let s=sin(yaw),c=cos(yaw)
 if(onFoot)return [x+c*.3+s*.85,H(x,t)+1.22,t-s*.3+c*.85,0,0]
 return [x+s*(spec.l*.25)-c*(spec.w+.15),y+spec.h-.55,t+c*(spec.l*.25)+s*(spec.w+.15),vx,vt]
}
// mira assistida: o alvo mais alinhado à frente dentro do alcance
function aimTarget(ox,oz,range){
 let best=null,bs=1e9
 let consider=(X,Z,Y,vX,vZ)=>{
  let dx=X-ox,dz=Z-oz,d=hypot(dx,dz);if(d<1||d>range)return
  let ang=abs(atan2(sin(atan2(dx,dz)-yaw),cos(atan2(dx,dz)-yaw)));if(ang>.45)return
  let sc=d*(1+ang*4);if(sc<bs){bs=sc;best={X,Z,Y,vX,vZ}}
 }
 for(let w of walkers)if(!(w.down>0)&&w.X!==undefined){let a=atan2(w.r.sin,w.r.cos);consider(w.X,w.Z,base(w.X,w.Z)+1.3*w.size,w.speed*sin(a),w.speed*cos(a))}
 for(let o of flow)if(o.x!==undefined){let g=fleet[o.kind];consider(o.x+(o.kx||0),o.z+(o.kz||0),base(o.x,o.z)+g.h*.7,(o.v||0)*sin(o.a),(o.v||0)*cos(o.a))}
 return best
}
function ballistic(ox,oy,oz,T,V){
 let t1=hypot(T.X-ox,T.Z-oz)/V,X=T.X+T.vX*t1,Z=T.Z+T.vZ*t1,tt=max(.05,hypot(X-ox,Z-oz)/V)
 return [(X-ox)/tt,(T.Y-oy+4.9*tt*tt)/tt,(Z-oz)/tt]
}
function shoot(g){
 let [ox,oy,oz,bvx,bvz]=muzzle(),s=sin(yaw),c=cos(yaw)
 if(DI.aimT<=0||!DI.aim){DI.aim=aimTarget(ox,oz,g.range);DI.aimT=.12}
 let v=DI.aim?ballistic(ox,oy,oz,DI.aim,g.speed):[s*g.speed,g.lift,c*g.speed]
 let sp=g.spread*g.speed
 v[0]+=(Math.random()-.5)*sp+bvx;v[1]+=(Math.random()-.5)*sp*.6;v[2]+=(Math.random()-.5)*sp+bvz
 DI.drops.push({x:ox,y:oy,z:oz,vx:v[0],vy:v[1],vz:v[2],life:0,wet:g.wet,balloon:!!g.balloon,col:[0xff5fa2,0x6fd3ff,0xffd166,0x8ff0a4][floor(Math.random()*4)]})
 DI.tank=max(0,DI.tank-g.use);DI.hero.throwT=g.balloon?.3:.08
 if(g.balloon)sfx('throw',.7)
}
function fireTick(dt){
 let g=GUNS[DI.gun]
 DI.aimT-=dt
 let can=keys.fire&&!(DI.hero.down>0)&&!inMap&&!DI.line
 if(can&&DI.tank<g.use){if((DI.dryT||0)<elapsed){DI.dryT=elapsed+5;toast('Sem água! Encoste no mar para encher o tanque (ou espere: ele enche devagar).',3200)}can=false}
 if(can){
  if(g.balloon){if(DI.cool<=0){DI.cool=1/g.rate;shoot(g)}}
  else{DI.fireAcc+=dt*g.rate;while(DI.fireAcc>=1&&DI.tank>=g.use){DI.fireAcc--;shoot(g)}}
 }else DI.fireAcc=1
 DI.spraying=can&&!g.balloon
 // tanque: enche perto do mar, devagar no resto do tempo (mais rápido no carro, que leva galões)
 let sea=false;for(let [a,b] of [[0,0],[9,0],[-9,0],[0,9],[0,-9]])if(wet(x+a,t+b)){sea=true;break}
 let before=DI.tank
 DI.tank=min(100,DI.tank+dt*(sea?28:onFoot?1.2:3))
 if(sea&&before<99&&DI.tank>=100)toast('Tanque de água cheio!')
 // som do esguicho
 if(ac&&!DI.hiss){try{let o=ac.createBufferSource(),f=ac.createBiquadFilter(),g2=gainTo(mix,0);o.buffer=noiseBuffer;o.loop=true;f.type='bandpass';f.frequency.value=2600;f.Q.value=.8;o.connect(f);f.connect(g2);o.start();DI.hiss=g2}catch(e){}}
 if(DI.hiss)target(DI.hiss.gain,DI.spraying&&!muted?.05*(+$('effects').value/55)*(DI.gun===1?1.4:1):0,.03)
}
function enemySpray(o){o.burst=.9}
function fiscalSprayTick(dt){
 for(let o of flow){
  if(!(o.burst>0)||o.melado>0)continue
  o.burst-=dt;o.sprayAcc=(o.sprayAcc||0)+dt*16
  while(o.sprayAcc>=1){
   o.sprayAcc--
   let a=o.a+(o.ks||0),ox=o.x+(o.kx||0)-sin(a)*fleet[o.kind].l*.3,oz=o.z+(o.kz||0)-cos(a)*fleet[o.kind].l*.3,oy=base(ox,oz)+2.25
   let T={X:x,Z:t,Y:onFoot?H(x,t)+1.1:y+.5,vX:onFoot?0:vx,vZ:onFoot?0:vt},d=hypot(x-ox,t-oz),err=.9+DI.heat*.12+d*.05
   T.X+=(Math.random()-.5)*err*2;T.Z+=(Math.random()-.5)*err*2
   let v=ballistic(ox,oy,oz,T,19)
   DI.drops.push({x:ox,y:oy,z:oz,vx:v[0],vy:v[1],vz:v[2],life:0,wet:.3,enemy:true})
  }
 }
}
function splash(X,Y,Z,n=8,big){for(let i=0;i<n;i++)DI.blobs.push({x:X,y:Y,z:Z,vx:(Math.random()-.5)*(big?6:3.5),vy:.8+Math.random()*(big?4:2.5),vz:(Math.random()-.5)*(big?6:3.5),life:.35+Math.random()*.3,s:.04+Math.random()*.05})}
function puddle(X,Z,k=1){
 if(wet(X,Z))return
 for(let p of DI.puddles)if(hypot(p.x-X,p.z-Z)<1.3){p.s=min(2.4,p.s+.05*k);p.life=max(p.life,26);return}
 DI.puddles.push({x:X,z:Z,y:H(X,Z)+.025,a:Math.random()*6,s:.35*k,life:26});if(DI.puddles.length>70)DI.puddles.shift()
}
function soakWalker(w,p,amt){
 w.wet=(w.wet||0)+amt;w.soaked=max(w.soaked||0,6)
 if(!w.shirt0){w.shirt0=w.shirt;w.shirt=new T.Color(w.shirt0).multiplyScalar(.55).getHex()}
 if(w.wet>=1){w.wet=0;knock(w,p.vx,p.vz,false);w.soaked=14;addHeat(.5);DI.score.walker++;stepEvent('walker');sfx('splat',.8)}
}
function soakCar(o,p,amt){
 o.wet=(o.wet||0)+amt;o.splatC=8
 if(o.kind===10){
  if(o.wet>=3&&!(o.melado>0)){o.wet=0;o.melado=10;o.wasMelado=true;addHeat(.45);DI.score.fiscal++;stepEvent('fiscal',o);big('VIATURA ENCHARCADA!','Motor afogado por alguns segundos');sfx('ok')}
 }else if(o.wet>=1){o.wet=0;o.pied=2.5;addHeat(.3);o.refuse=true;if((o.honk||0)<elapsed){o.honk=elapsed+3;sfx('horn',.8)}}
}
function dropsTick(dt){
 fiscalSprayTick(dt)
 let hs=sin(yaw),hc=cos(yaw)
 for(let i=DI.drops.length-1;i>=0;i--){
  let p=DI.drops[i],hit=false
  for(let k=0;k<2&&!hit;k++){
   let h=dt/2;p.vy-=9.8*h;p.x+=p.vx*h;p.y+=p.vy*h;p.z+=p.vz*h;p.life+=h
   if(p.enemy){
    let g=onFoot?H(x,t):y-.8,top=onFoot?1.95:spec.h+.4,dx=p.x-x,dz=p.z-t
    if((onFoot?hypot(dx,dz)<.55:abs(dx*hc-dz*hs)<spec.w+.2&&abs(dx*hs+dz*hc)<spec.l+.2)&&p.y>g&&p.y<g+top){hitPlayer(p);hit=true;break}
   }else{
    let R=p.balloon?.75:.5
    for(let w of walkers){
     if(w.down>0||w.X===undefined)continue
     let g=base(w.X,w.Z)
     if(abs(p.x-w.X)<R&&abs(p.z-w.Z)<R&&p.y>g+.1&&p.y<g+1.95*w.size){if(p.balloon)pop(p);else{soakWalker(w,p,p.wet);splash(p.x,p.y,p.z,3)}hit=true;break}
    }
    if(hit)break
    for(let o of flow){
     if(o.x===undefined)continue
     let g=fleet[o.kind],X=o.x+(o.kx||0),Z=o.z+(o.kz||0),a=o.a+(o.ks||0),dx=p.x-X,dz=p.z-Z
     if(abs(dx)+abs(dz)>g.l+g.w+1)continue
     let f=dx*sin(a)+dz*cos(a),u=dx*cos(a)-dz*sin(a),Y=base(X,Z)
     if(abs(f)<g.l+.1&&abs(u)<g.w+.15&&p.y<Y+g.h+.25&&p.y>Y){if(p.balloon)pop(p);else{soakCar(o,p,p.wet*.55);splash(p.x,p.y,p.z,3)}hit=true;break}
    }
    if(hit)break
    for(let id in CAST){let c=CAST[id];if(id==='barao'&&!DI.showBarao)continue;let q=castPos(c);if(hypot(p.x-q.X,p.z-q.Z)<.7&&p.y<base(q.X,q.Z)+2){splash(p.x,p.y,p.z,5);if((c.dodge||0)<elapsed){c.dodge=elapsed+6;toast(c.name+': “Ei! Comigo não, hein!”')}hit=true;break}}
    if(hit)break
   }
   let g=H(p.x,p.z)
   if(p.y<g+.03){if(p.balloon)pop(p);else{puddle(p.x,p.z,p.enemy?.6:1);if(Math.random()<.3)splash(p.x,g+.05,p.z,2)}hit=true;break}
   let list=homesNear(p.x,p.z,1,DI.pieCache)
   if(list.some(h=>inHome(h,p.x,p.z,0))&&p.y<g+7){if(p.balloon)pop(p);else splash(p.x,p.y,p.z,2);hit=true;break}
   if(p.life>3.5){hit=true;break}
  }
  if(hit)DI.drops.splice(i,1)
 }
}
// o balão estoura e molha tudo num raio de 2,6 m
function pop(p){
 splash(p.x,p.y,p.z,22,true);puddle(p.x,p.z,3);sfx('splat',1)
 for(let w of walkers)if(!(w.down>0)&&w.X!==undefined&&hypot(w.X-p.x,w.Z-p.z)<2.6)soakWalker(w,p,p.wet)
 for(let o of flow)if(o.x!==undefined&&hypot(o.x-p.x,o.z-p.z)<fleet[o.kind].l+2)soakCar(o,p,p.wet*.7)
}
function hitPlayer(p){
 splash(p.x,p.y,p.z,3)
 DI.energy=max(0,DI.energy-(onFoot?2:1));DI.creamT=max(DI.creamT,1.6)
 if(onFoot){DI.hero.wet=(DI.hero.wet||0)+p.wet*.35;if(DI.hero.wet>=1){DI.hero.wet=0;DI.hero.down=1.3;DI.hero.px=p.vx*.12;DI.hero.pz=p.vz*.12;sfx('splat',.8)}}
 if(DI.energy<=0)faint()
}

// ---------- fiscais ----------
function spawnFiscal(){
 let roads=[];region(x,t,220,c=>c.paths.forEach(r=>{if(r.len>20)roads.push(r)}))
 for(let k=0;k<30;k++){
  let r=roads[floor(Math.random()*roads.length)];if(!r)return
  let e=r.drive[floor(Math.random()*r.drive.length)],u=Math.random()*r.len
  let [X,Z]=pointOn(e,u,lane({kind:10},e)),d=hypot(X-x,Z-t)
  if(d<130||d>215||v6seen(X,Z)||flow.some(q=>hypot(q.x-X,q.z-Z)<12))continue
  let o={e,u,kind:10,v:9,len:fleet[10].l,color:0xffffff,stall:0,dwell:0,chase:true,hp:3,curb:0}
  o.next=nextLink(o);aimCar(o,0);flow.push(o);return o
 }
}
function chaseGoal(o,goal,dt,d){
 goal=min(17.5,turnLimit(o,o.e.r))
 if(d<34)goal=min(goal,max(0,(d-6)*.85))
 let pv=onFoot?abs(heroV):hypot(vx,vt)
 if(d<7.5&&pv<(onFoot?7:2.6))DI.capT+=dt*1.6
 o.throwT=(o.throwT??1.4)-dt
 if(d<24&&o.throwT<=0){o.throwT=2.5-min(1,DI.heat*.18);enemySpray(o)}
 return goal
}
function busted(){
 DI.capT=0
 let st=DI.stage==='run'?STORY[DI.m].steps[DI.step]:null
 let fine=min(DI.money,50),lost=0
 for(let k in DI.bag){if(k==='bolo')continue;let q=floor(DI.bag[k]*.4);DI.bag[k]-=q;lost+=q}
 DI.money-=fine;DI.heat=0
 for(let o of DI.chasers){o.chase=false;o.dest=pickDest(o)}
 big('FISCALIZADO!',(lost?lost+' doces recolhidos · ':'')+'multa de R$ '+fine)
 say([['Fiscal da Glicose','Doce sem nota fiscal? Vou ter que recolher. E nada de açúcar nas vias públicas!']])
 sfx('bad')
 if(st&&(st.t==='calm'||st.heat))failMission('Os fiscais pegaram você')
}
function faint(){
 let lost=0;for(let k in DI.bag){if(k==='bolo')continue;let q=floor(DI.bag[k]*.4);DI.bag[k]-=q;lost+=q}
 DI.money=max(0,DI.money-20);DI.heat=0;DI.energy=100
 for(let o of DI.chasers){o.chase=false;o.dest=pickDest(o)}
 big('QUE BANHO!','Você escorregou e desmaiou'+(lost?' · '+lost+' doces perdidos':''))
 let c=CAST.tia,p=castPos(c)
 if(!onFoot){onFoot=true;DI.park=null}
 x=p.X+sin(p.a)*1.6;t=p.Z+cos(p.a)*1.6;yaw=p.a;y=H(x,t)+.9;DI.hero.v=0;DI.hero.down=0;vx=vt=0
 cam.position.set(x-4.4*sin(yaw),y+2,-t+4.4*cos(yaw))
 say([['tia','Ai, meu filho, que susto! Toma uma toalha e uma água com açúcar, e volta pra rua.']])
}

// ---------- a pé ----------
function walkStep(dt){
 elapsed+=dt;wheelSlip=0;back=0
 let h=DI.hero
 if(h.down>0){h.down-=dt;h.v*=.9}
 else{
  let run=keys.shift||DI.autoRun,turn=(keys.d?1:0)-(keys.a?1:0),want=keys.w?(run?6.6:3.9):keys.s?-1.7:0
  if(TJ.on){
   let jx=TJ.jx,jy=TJ.jy,m=hypot(jx,jy)
   turn=abs(jx)<.12?0:Math.sign(jx)*min(1,(abs(jx)-.12)/.7)
   want=jy>.18?(m>.9&&jy>.5?6.6:3.9*min(1,.35+(jy-.18)/.5)):jy<-.35?-1.7:0
   if(want>0)turn*=.85
  }
  yaw+=turn*dt*(abs(h.v)>4.5?2.2:2.8)
  h.v+=cl(want-h.v,-dt*16,dt*(want>h.v?9:16))
 }
 let ox=x,oz=t
 x+=sin(yaw)*h.v*dt+h.px*dt;t+=cos(yaw)*h.v*dt+h.pz*dt
 h.px*=1-dt*3;h.pz*=1-dt*3
 if(wet(x,t)&&base(x,t)<base(ox,oz)){x=ox;t=oz}
 let list=homesNear(x,t,1,DI.footCache)
 if(circlePush(list,x,t,.36,P2)){x+=P2[0];t+=P2[1]}
 for(let o of flow)if(o.x!==undefined)carPush(o.x+(o.kx||0),o.z+(o.kz||0),o.a+(o.ks||0),fleet[o.kind],o)
 if(DI.park)carPush(DI.park.x,DI.park.t,DI.park.yaw,fleet[DI.park.kind],null)
 y=H(x,t)+.9;heroV=h.v
 h.phase+=h.v*dt*2.15
 vx=vt=vy=ry=rp=rr=0
}
function carPush(X,Z,a,g,o){
 let dx=x-X,dz=t-Z;if(abs(dx)+abs(dz)>g.l+g.w+2)return
 let S=sin(a),K=cos(a),f=dx*S+dz*K,u=dx*K-dz*S,ef=g.l+.3-abs(f),eu=g.w+.3-abs(u)
 if(ef<=0||eu<=0)return
 if(o&&!o.static&&o.v>3&&f>0&&DI.hero.down<=0){
  DI.hero.down=1.6;DI.hero.px=S*o.v*.8+K*Math.sign(u)*2;DI.hero.pz=K*o.v*.8-S*Math.sign(u)*2;DI.energy=max(0,DI.energy-12)
  o.v*=.3;o.dwell=max(o.dwell||0,2.5);sfx('horn');sfx('door',.6);if(DI.energy<=0)faint();return
 }
 if(ef<eu){x+=S*Math.sign(f)*ef;t+=K*Math.sign(f)*ef}else{x+=K*Math.sign(u)*eu;t-=S*Math.sign(u)*eu}
}
function freeSpot(X,Z){return !wet(X,Z)&&!homesNear(X,Z,1,null).some(h=>inHome(h,X,Z,.4))}
function exitCar(){
 let c=cos(yaw),s=sin(yaw),side=spec.w+.8
 DI.park={x,t,y,yaw,pitch,roll,kind:carIndex,color:material(11).color.getHex()}
 let fx=x-c*side,fz=t+s*side
 if(!freeSpot(fx,fz)){fx=x+c*side;fz=t-s*side}
 if(!freeSpot(fx,fz)){fx=x-s*(spec.l+1);fz=t-c*(spec.l+1)}
 onFoot=true;x=fx;t=fz;y=H(x,t)+.9;vx=vt=vy=ry=rp=rr=steer=0;DI.hero.v=0
 sfx('door')
}
function enterPark(){
 let p=DI.park;DI.park=null;onFoot=false
 x=p.x;t=p.t;yaw=p.yaw;vx=vt=vy=ry=rp=rr=steer=0;seat();sfx('door')
}
function boardCar(o,kind,color){
 // o carro atual (estacionado) vira um carro parado na rua
 if(DI.park){let p=DI.park;staticCar(p.kind,p.color,p.x,p.t,p.yaw);DI.park=null}
 let i=flow.indexOf(o);if(i>=0)flow.splice(i,1)
 onFoot=false
 x=o.x+(o.kx||0);t=o.z+(o.kz||0);yaw=o.a+(o.ks||0)
 takeCar(kind);material(11).color.setHex(color)
 vx=vt=vy=ry=rp=rr=steer=0;seat()
 sfx('door')
 stepEvent('borrow',kind)
}
function takeCar(kind){
 carIndex=kind;spec=fleet[kind]
 for(let o of gtParts)o.visible=!carIndex
 if(carIndex&&!models[carIndex]){let m=models[carIndex]=vehicle(carIndex);car.add(m)}
 models.forEach((m,i)=>{if(m)m.visible=i===carIndex})
 for(let w of wheels)w.p.scale.set(spec.r/.384*1.16,spec.r/.384,spec.r/.384)
 $('modelName').textContent=spec.name;$('modelDesc').textContent=spec.desc
 let gi=GARAGE.indexOf(carIndex);$('vehicleNo').textContent=gi<0?'EMPRESTADO':String(gi+1).padStart(2,'0')+' / '+GARAGE.length
 repairCar()
}
function v6leaveFoot(){
 if(!DI)return
 if(DI.park){let p=DI.park;staticCar(p.kind,p.color,p.x,p.t,p.yaw);DI.park=null}
 onFoot=false
}
function borrow(o){
 o.asked=true;o.dwell=max(o.dwell||0,4)
 let lines=[['Você','Com licença, me empresta o carro?']]
 let no=null
 if(o.kind===10)no='Viatura da fiscalização não se empresta! E pode ir guardando essa pistola d’água.'
 else if(o.refuse)no='Depois desse banho? Nem pensar!'
 else if(DI.heat>=3&&Math.random()<.45)no='Com os fiscais atrás de você? Melhor não, viu...'
 if(no){lines.push(['Motorista',no]);say(lines);o.dwell=0;o.refuse=true;if(o.kind!==10)sfx('horn',.6);return}
 let ans=o.kind===5?'Ônibus? Tá bom... mas leva os passageiros até o ponto final, hein!':o.kind===6?'Pode levar o táxi! A corrida é por conta da casa.':DRIVER_YES[floor(Math.random()*DRIVER_YES.length)]
 lines.push([o.kind===5?'Motorista do ônibus':o.kind===6?'Taxista':'Motorista',ans])
 say(lines)
 // o motorista desce e segue a pé
 let e=o.e
 if(e){let r=e.r,u=e.dir===1?o.u:r.len-o.u,side=e.dir===1?1:-1
  walkers.push({X:o.x,Z:o.z,u:cl(u,3,r.len-3),L:side*(r.w+1.1),r,speed:(Math.random()<.5?-1:1)*1.3,skin:[0x7b442d,0xb46d46,0xf3bf93,0x502a1c][floor(Math.random()*4)],shirt:[0xfde7bb,0x2a6584,0xc23727,0x1a2a2b,0xf5bf32,0x1c8561][floor(Math.random()*6)],size:.95+.12*Math.random()})}
 boardCar(o,o.kind,o.kind===6?0xf5c518:o.kind===7?0x2f78c0:o.color)
 toast(fleet[o.kind].name+' · '+fleet[o.kind].desc)
}

// ---------- missões ----------
function curStep(){let m=STORY[DI.m];return DI.stage==='run'&&m?m.steps[DI.step]:DI.ev&&DI.ev.need?DI.ev:null}
function startMission(){
 let m=STORY[DI.m];DI.stage='talk'
 big('ENCOMENDA '+(DI.m+1)+'/'+STORY.length,m.title,2400)
 say(m.intro,()=>{DI.stage='run';DI.step=-1;nextStep()})
}
function nextStep(){
 let m=STORY[DI.m];DI.step++
 let s=m.steps[DI.step]
 if(!s){finishMission();return}
 DI.timer=s.time||0;DI.visited=new Set;DI.count=0
 if(s.give&&s.t!=='collect'){give(s.give);toast('Você recebeu: '+Object.entries(s.give).map(([k,v])=>v+' '+SWEET[k]).join(', '))}
 if(s.heat)addHeat(max(0,s.heat-DI.heat))
 if(s.t==='borrow'&&s.kind)DI.want=s.kind
 if(s.t==='blitz')makeBlitz(s.at,s.n,s.boss)
 sfx('coin',.6)
}
function finishMission(){
 let m=STORY[DI.m];DI.money+=m.pay;DI.want=0
 big('ENCOMENDA ENTREGUE!','+ R$ '+m.pay)
 sfx('ok')
 DI.stage='idle';DI.m++
 if(DI.m>=STORY.length){DI.stage='done';say(m.outro,()=>{big('A ILHA É DOCE!','História concluída · eventos continuam pela Ilha',4200)})}
 else say(m.outro)
 save()
}
function failMission(why){
 let m=STORY[DI.m];DI.stage='idle';DI.want=0;clearBlitz()
 big('NÃO DEU!',why)
 say([[m.who,'Não tem problema. Volta aqui comigo que a gente tenta de novo.']])
 sfx('bad')
}
function makeBlitz(at,n,boss){
 clearBlitz()
 let p=spot(at),r=p.r,list=[]
 for(let i=0;i<n;i++){
  let u=(i-(n-1)/2)*11,X=p.X+r.sin*u,Z=p.Z+r.cos*u,side=i%2?1:-1,L=r.w*.55*side
  X+=r.cos*L;Z-=r.sin*L
  list.push(staticCar(10,0xffffff,X,Z,atan2(r.sin,r.cos)+(side<0?PI:0)+.35*side,{blitz:true,keep:true,hp:3}))
 }
 DI.blitz=list;if(boss)DI.showBarao=true
}
function clearBlitz(){for(let o of DI.blitz||[]){o.keep=false;o.blitz=false}DI.blitz=[]}
function stepEvent(kind,arg){
 if(!DI)return
 let s=DI.stage==='run'?STORY[DI.m].steps[DI.step]:null
 if(s&&s.t==='borrow'&&kind==='borrow'&&(!s.kind||s.kind===arg))nextStep()
 if(kind==='fiscal'&&arg&&arg.blitz){
  arg.blitzDone=true
  if(s&&s.t==='blitz'&&DI.blitz.every(o=>o.blitzDone)){
   if(s.boss)say([['barao','Minhas viaturas! Todas encharcadas! Isso não vai ficar assim!']])
   clearBlitz();DI.showBarao=s.boss?DI.showBarao:false;nextStep()
  }
  if(DI.ev&&DI.ev.id==='blitz'&&DI.ev.cars&&DI.ev.cars.includes(arg)){DI.money+=40;toast('+ R$ 40 · viatura encharcada');sfx('coin');if(DI.ev.cars.every(o=>o.blitzDone))endEvent(true)}
 }
}
function missionTick(dt){
 let m=STORY[DI.m],s=DI.stage==='run'&&m?m.steps[DI.step]:null
 if(!s)return
 if(DI.timer>0){DI.timer-=dt;if(DI.timer<=0){failMission('O tempo acabou');return}}
 let near=(id,R=11)=>{let p=spot(id);return hypot(p.X-x,p.Z-t)<R}
 if(s.t==='goto'&&near(s.at,s.at==='ajuda'||s.at==='luso'||s.at==='bica'?14:11)){
  if(s.car!==undefined&&(onFoot||carIndex!==s.car)){if((DI.carHint||0)<elapsed){DI.carHint=elapsed+6;toast('Traga a '+fleet[s.car].name+' até aqui.')}return}
  if(s.need&&!has(s.need)){failMission('Faltaram doces da encomenda');return}
  if(s.need)take(s.need)
  if(s.get){give(s.get);toast('Você recebeu: '+Object.entries(s.get).map(([k,v])=>v+' '+SWEET[k]).join(', '))}
  nextStep()
 }else if(s.t==='collect'){
  for(let id of s.pts)if(!DI.visited.has(id)&&near(id,12)){DI.visited.add(id);give(s.give);toast('+'+Object.entries(s.give).map(([k,v])=>v+' '+SWEET[k]).join(', ')+' · '+SPOTS[id][2]);sfx('coin')}
  if(DI.visited.size===s.pts.length)nextStep()
 }else if(s.t==='calm'&&DI.heat<.3)nextStep()
}
function startEvent(){
 let opts=[]
 for(let ev of EVENTS)for(let id of ev.spots){let p=spot(id),d=hypot(p.X-x,p.Z-t);if(d>350&&d<1900)opts.push([ev,id,d])}
 if(!opts.length)return
 let [ev,id]=opts[floor(Math.random()*opts.length)]
 DI.ev={...ev,at:id,left:ev.time,title:ev.title.replace('{}',SPOTS[id][2])}
 if(ev.id==='tombo'){let p=spot(id),r=p.r;DI.ev.drops=[];for(let i=0;i<ev.n;i++){let u=(Math.random()-.5)*50,L=(Math.random()-.5)*r.w*1.6;DI.ev.drops.push([p.X+r.sin*u+r.cos*L,p.Z+r.cos*u-r.sin*L])}}
 if(ev.id==='blitz'){makeBlitz(id,ev.n,false);DI.ev.cars=DI.blitz;DI.blitz=[]}
 toast('EVENTO NA ILHA · '+DI.ev.title,3800);sfx('coin',.5)
}
function endEvent(ok){
 let ev=DI.ev;if(!ev)return
 if(ev.cars)for(let o of ev.cars){o.keep=false;o.blitz=false}
 if(!ok)toast('O evento “'+ev.title+'” terminou.')
 DI.ev=null;DI.evT=70+Math.random()*60
}
function eventTick(dt){
 if(!DI.ev){DI.evT-=dt;if(DI.evT<=0){DI.evT=20;startEvent()}return}
 let ev=DI.ev;ev.left-=dt
 if(ev.left<=0){endEvent(false);return}
 let p=spot(ev.at)
 if(ev.sell&&hypot(p.X-x,p.Z-t)<14){
  let n=0;while(n<ev.sell&&sellOne())n++
  if(n){DI.money+=n*ev.price;big('VENDEU '+n+' DOCES!','+ R$ '+n*ev.price+' · '+ev.title);sfx('coin');endEvent(true)}
  else if(!ev.warned){ev.warned=true;toast('Você está sem doces! Compre com a Tia das Balas ou com a Dona Clacluda.',3600)}
 }
 if(ev.drops){
  for(let i=ev.drops.length-1;i>=0;i--){let [X,Z]=ev.drops[i];if(hypot(X-x,Z-t)<3.2){ev.drops.splice(i,1);let k=['bala','pacoca','brigadeiro','cocada','pe','maria'][floor(Math.random()*6)];give({[k]:4});toast('+4 '+SWEET[k]);sfx('coin',.7)}}
  if(!ev.drops.length){big('DOCES RECOLHIDOS!','Nada se perde na Ilha');endEvent(true)}
 }
}

// ---------- ação contextual (F) ----------
function context(){
 if(!DI||!running)return null
 if(DI.line)return {k:'F',txt:'Continuar',fn:skipLine}
 let pv=onFoot?abs(heroV):hypot(vx,vt)
 for(let id in CAST){
  let c=CAST[id];if(c.hidden&&!(id==='barao'&&DI.showBarao))continue
  let p=castPos(c),d=hypot(p.X-x,p.Z-t)
  if(d>(onFoot?3.2:8)||pv>4)continue
  if(DI.stage==='idle'&&STORY[DI.m]?.who===id)return {k:'F',txt:'Conversar com '+c.name,fn:startMission}
  if(c.shop&&onFoot)return {k:'F',txt:'Comprar doces com '+c.name+' (10 por R$ 25)',fn:()=>buy(c)}
  if(onFoot&&id!=='barao')return {k:'F',txt:'Cumprimentar '+c.name,fn:()=>say([[id,greet(id)]])}
 }
 if(!onFoot){
  if(pv>4)return null
  return {k:'F',txt:'Sair do carro',fn:exitCar}
 }
 for(let w of walkers)if(w.want&&!(w.down>0)&&w.X!==undefined&&hypot(w.X-x,w.Z-t)<2.4)return {k:'F',txt:'Vender um doce (R$ 7)',fn:()=>sellTo(w)}
 if(DI.park){let p=DI.park,g=fleet[p.kind];if(hypot(p.x-x,p.t-t)<g.l+1.6)return {k:'F',txt:'Entrar no '+g.name,fn:enterPark}}
 let best=null,bd=9
 for(let o of flow){
  if(o.x===undefined)continue
  let g=fleet[o.kind],X=o.x+(o.kx||0),Z=o.z+(o.kz||0),a=o.a+(o.ks||0),dx=x-X,dz=t-Z
  let f=abs(dx*sin(a)+dz*cos(a))-g.l,u=abs(dx*cos(a)-dz*sin(a))-g.w,dd=max(f,u)
  if(dd<1.8&&dd<bd){bd=dd;best=o}
 }
 if(best){
  let g=fleet[best.kind]
  if(best.static)return {k:'F',txt:'Entrar no '+g.name,fn:()=>boardCar(best,best.kind,best.color)}
  if(best.asked&&best.refuse)return null
  if(best.v>2.5)return {k:'',txt:'Espere o '+g.name+' parar',fn:null}
  return {k:'F',txt:'Com licença, me empresta? ('+g.name+')',fn:()=>borrow(best)}
 }
 return null
}
function greet(id){return {tia:'Bala de coco, bala de café, bala de tudo! Volta sempre, meu filho.',cla:'Brigadeiro bom é brigadeiro mexido com paciência.',fj:'A Ilha é a melhor festa do Rio, parceiro!',man:'Maré boa hoje. Coco fresco é na Ribeira!',barao:'Hmpf.'}[id]}
function buy(c){
 if(DI.money>=25){DI.money-=25;give(c.shop);sfx('coin');toast('Comprou 10 doces com '+c.name)}
 else if((DI.fiado||0)<elapsed){DI.fiado=elapsed+180;give({[Object.keys(c.shop)[0]]:5});say([[c===CAST.tia?'tia':'cla','Tá sem dinheiro? Leva 5 fiado, depois você me paga.']])}
 else toast('Sem dinheiro para comprar doces agora.')
 save()
}
function sellTo(w){
 let k=sellOne();if(!k){toast('Você está sem doces para vender.');return}
 w.want=false;DI.money+=7;sfx('coin');toast('Vendeu 1 '+SWEET[k]+' · + R$ 7')
}
function v6action(){
 if(!DI||!running)return
 let c=context();if(c&&c.fn)c.fn()
}

// ---------- quadro a quadro ----------
function v6swap(on){
 if(!DI)return
 let p=DI.park
 car.visible=!!p;for(let w of wheels)w.p.visible=!!p
 if(!p)return
 if(on){DI.save=[x,t,y,yaw,pitch,roll,steer];x=p.x;t=p.t;y=p.y;yaw=p.yaw;pitch=p.pitch;roll=p.roll;steer=0}
 else{[x,t,y,yaw,pitch,roll,steer]=DI.save}
}
function v6showCar(){if(!car.visible){car.visible=true;for(let w of wheels)w.p.visible=true}}
function v6Draw(dt){
 if(!DI)return
 cam.updateMatrixWorld();fr6.setFromProjectionMatrix(m46.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 let L=DI.limb,Hd=DI.head,B=DI.box,cr=DI.cream,glow=DI.glow
 if(!onFoot)v6showCar()
 // jogador a pé
 if(onFoot){
  let h=DI.hero,g=h.down>0?min(1,(1.6-h.down)*5):0
  if(h.down>0&&h.down<.4)g=h.down/.4
  let hd=drawPerson(L,Hd,x,t,yaw,sin(h.phase),g,1,0xb87850,0xff5fa2,0x24406a,0x2a1a12,H(x,t))
  // boné e lançador de tortas
  if(g<.5){
   let s=sin(yaw),c=cos(yaw),Y=H(x,t)
   put(B,0x23345a,hd[0],hd[1]+.1,hd[2],.3,.08,.3,-yaw);put(B,0x23345a,hd[0]+s*.2,hd[1]+.07,hd[2]+c*.2,.26,.025,.16,-yaw)
   let th=h.throwT>0?h.throwT/.3:0,gx=x+c*.3,gz=t-s*.3,gy=Y+1.17
   if(DI.gun===0){put(B,0xff8a3d,gx+s*.42,gy,gz+c*.42,.1,.13,.5,-yaw);put(B,0x2fc0c8,gx+s*.4,gy+.12,gz+c*.4,.13,.13,.2,-yaw);put(B,0xffd166,gx+s*.72,gy+.02,gz+c*.72,.05,.05,.14,-yaw);put(B,0xff8a3d,gx+s*.28,gy-.1,gz+c*.28,.07,.16,.07,-yaw,.3)}
   else if(DI.gun===1){put(B,0x2fc0c8,gx+s*.45,gy,gz+c*.45,.13,.15,.8,-yaw);put(L,0xffd166,gx+s*.28,gy+.2,gz+c*.28,.42,.34,.42,-yaw,PI/2);put(B,0xff5fa2,gx+s*.9,gy+.01,gz+c*.9,.07,.07,.2,-yaw);put(B,0x2fc0c8,gx+s*.3,gy-.12,gz+c*.3,.08,.18,.08,-yaw,.3)}
   else put(Hd,DI.balloonCol||0xff5fa2,gx+s*.45,gy+.05+th*.3,gz+c*.45,.2,.22,.2,0)
  }
  if(h.throwT>0)h.throwT-=dt
 }
 // personagens
 let tags=0
 for(let id in CAST){
  let c=CAST[id];if(id==='barao'&&!DI.showBarao)continue
  let p=castPos(c),d=hypot(p.X-x,p.Z-t);if(d>160)continue
  let a=d<14?atan2(x-p.X,t-p.Z):p.a,Y=base(p.X,p.Z),hd=drawPerson(L,Hd,p.X,p.Z,a,0,0,1.02,c.skin,c.shirt,c.pants,c.hair,Y),s=sin(a),co=cos(a)
  if(c.prop==='tray'){put(B,0xf3e6c6,p.X+s*.42,Y+1.08,p.Z+co*.42,.62,.05,.42,-a);for(let i=0;i<6;i++)put(Hd,[0xff4f7b,0xffd166,0x6fd3ff,0x8ff0a4][i%4],p.X+s*(.3+(i%2)*.2)+co*((i>>1)*.16-.16),Y+1.13,p.Z+co*(.3+(i%2)*.2)-s*((i>>1)*.16-.16),.05,.05,.05,0)}
  if(c.prop==='chef')put(L,0xffffff,hd[0],hd[1]+.28,hd[2],.36,.36,.36,0)
  if(c.prop==='shades')put(B,0x0b0b0d,hd[0]+s*.12,hd[1]+.03,hd[2]+co*.12,.26,.06,.05,-a)
  if(c.prop==='straw'){put(L,0xd8b86a,hd[0],hd[1]+.12,hd[2],.85,.04,.85,0);put(L,0xd8b86a,hd[0],hd[1]+.2,hd[2],.36,.16,.36,0)}
  if(c.prop==='tophat'){put(L,0x111111,hd[0],hd[1]+.13,hd[2],.7,.03,.7,0);put(L,0x111111,hd[0],hd[1]+.34,hd[2],.36,.42,.36,0)}
  if(d<70&&tags<6){
   let v=new T.Vector3(hd[0],hd[1]+.55,-hd[2]).project(cam),el=DI.ui.tags[tags]
   if(!el){el=document.createElement('div');el.className='v6tag';document.body.append(el);DI.ui.tags[tags]=el}
   if(v.z<1&&abs(v.x)<1.1&&abs(v.y)<1.1){el.hidden=false;el.textContent=c.name;el.classList.toggle('vil',id==='barao');el.style.left=(v.x+1)*50+'%';el.style.top=(1-v.y)*50+'%';tags++}
  }
 }
 for(let i=tags;i<DI.ui.tags.length;i++)DI.ui.tags[i].hidden=true
 // fregueses (marcador rosa sobre a cabeça) e gente encharcada pingando
 for(let w of walkers){
  if(w.X===undefined)continue
  if(w.want&&!(w.down>0)&&hypot(w.X-x,w.Z-t)<45)put(Hd,0xff5fa2,w.X,base(w.X,w.Z)+2.15*w.size+.08*sin(elapsed*4+w.u),w.Z,.12,.16,.12,elapsed*2)
  if(w.soaked>0){w.soaked-=dt;if(Math.random()<dt*6){let hd=w.down>0&&w.head?w.head:[w.X,base(w.X,w.Z)+1.55*w.size,w.Z];DI.blobs.push({x:hd[0]+(Math.random()-.5)*.4,y:hd[1]-.2,z:hd[2]+(Math.random()-.5)*.4,vx:0,vy:-.5,vz:0,life:.5,s:.035})}if(w.soaked<=0&&w.shirt0){w.shirt=w.shirt0;w.shirt0=0;w.wet=0}}
 }
 // carros: para-brisa molhado, viatura afogada e giroflex
 for(let o of flow){
  if(o.x===undefined)continue
  let g=fleet[o.kind],X=o.x+(o.kx||0),Z=o.z+(o.kz||0),a=o.a+(o.ks||0),s=sin(a),c=cos(a),Y=base(X,Z)
  if(o.splatC>0){o.splatC-=dt;put(cr,0xd6f0ff,X-s*g.l*.28,Y+g.h-.2,Z-c*g.l*.28,g.w*.95,.05,.55,-a,-.5)}
  if(o.melado>0){put(cr,0x5aa6d6,X,Y+.03,Z,g.w*1.7,.012,g.l*1.3,-a);if(Math.random()<dt*10)DI.blobs.push({x:X+(Math.random()-.5)*g.w*2,y:Y+g.h*.6,z:Z+(Math.random()-.5)*g.l*1.5,vx:0,vy:-.3,vz:0,life:.45,s:.04})}
  if(o.kind===10&&!(o.melado>0)){
   if(o.burst>0){let zr=g.l*.3;for(let i of [-1,1])put(B,0x3a4048,X+s*zr+c*i*.5,Y+g.h+.12,Z+c*zr-s*i*.5,.12,.12,.6,-a)}
   let on=(o.chase||o.blitz)&&(elapsed*6|0)%2,zf=-g.l*.38+.45
   for(let i of [-1,1])put(glow,(on?i>0:i<0)?0x3fa0ff:0xff3b3b,X+s*(-zf)+c*i*.32,Y+g.h+.09,Z+c*(-zf)-s*i*.32,.34,.09,.2,-a)
  }
 }
 // jatos e balões no ar, respingos e poças no chão
 for(let p of DI.drops){
  if(p.balloon)put(Hd,p.col,p.x,p.y,p.z,.2,.23,.2,p.life*5)
  else{let hv=hypot(p.vx,p.vz);put(cr,p.enemy?0xcfe8ff:0xe2f4ff,p.x,p.y,p.z,.065,.065,.2+min(.25,hv*.008),-atan2(p.vx,p.vz),atan2(p.vy,hv))}
 }
 for(let i=DI.blobs.length-1;i>=0;i--){let b=DI.blobs[i];b.life-=dt;if(b.life<=0){DI.blobs.splice(i,1);continue}b.vy-=9.8*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;put(cr,0xe8f6ff,b.x,b.y,b.z,b.s,b.s*1.3,b.s,0)}
 for(let i=DI.puddles.length-1;i>=0;i--){let p=DI.puddles[i];p.life-=dt;if(p.life<=0){DI.puddles.splice(i,1);continue}let k=min(1,p.life/5)*p.s;put(cr,0x5aa6d6,p.x,p.y,p.z,k,.01,k*.8,p.a)}
 // doces espalhados (evento)
 if(DI.ev&&DI.ev.drops)for(let [X,Z] of DI.ev.drops){let Y=H(X,Z);put(B,0xf3c26b,X,Y+.35+.1*sin(elapsed*3+X),Z,.6,.4,.6,elapsed+X);put(B,0xff5fa2,X,Y+.35+.1*sin(elapsed*3+X),Z,.62,.08,.62,elapsed+X)}
 for(let m of [L,Hd,B,cr,glow,limb,headMesh]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 markers()
}
function markers(){
 let list=[]
 let m=STORY[DI.m]
 if(DI.stage==='idle'&&m){let p=castPos(CAST[m.who]);list.push([p.X,p.Z,0xff5fa2])}
 let s=DI.stage==='run'&&m?m.steps[DI.step]:null
 if(s){
  if(s.t==='goto'){let p=spot(s.at);list.push([p.X,p.Z,0xffd166])}
  if(s.t==='collect')for(let id of s.pts)if(!DI.visited.has(id)){let p=spot(id);list.push([p.X,p.Z,0xffd166])}
  if(s.t==='blitz')for(let o of DI.blitz)if(!o.blitzDone)list.push([o.x,o.z,0xff4f4f])
  if(s.t==='borrow'){let best=null,bd=1e9;for(let o of flow)if(o.kind===(s.kind||o.kind)&&!o.static&&o.kind!==10){let d=hypot(o.x-x,o.z-t);if(d<bd){bd=d;best=o}}if(best)list.push([best.x,best.z,0x8ff0a4])}
 }
 if(DI.ev){let p=spot(DI.ev.at);list.push([p.X,p.Z,0xff9a3c])}
 DI.marks=list
 DI.beams.forEach((b,i)=>{
  let q=list[i];b.visible=!!q&&running!==undefined
  if(!q)return
  let d=hypot(q[0]-x,q[1]-t);b.visible=d>6
  b.position.set(q[0],base(q[0],q[1])+40,-q[1]);b.material.color.setHex(q[2]);b.material.opacity=cl(d/60,.25,.85)
  let k=cl(d/180,1,4);b.scale.set(k,1,k)
 })
}
function v6Map(b,sx,sy,full,k=1){
 if(!DI)return
 let w=b.canvas.width,h=b.canvas.height
 let dot=(X,Z,col,r,ring)=>{
  let u=sx(X),v=sy(Z)
  if(!full){let cx=w/2,cy=h/2,dx=u-cx,dy=v-cy,dd=hypot(dx,dy),R=w/2-16;if(dd>R){u=cx+dx/dd*R;v=cy+dy/dd*R}}
  b.beginPath();b.arc(u,v,r*k,0,PI*2);b.fillStyle=col;b.fill();b.lineWidth=2.5*k;b.strokeStyle=ring||'#0b1b29';b.stroke()
 }
 for(let o of flow)if(o.kind===10&&(o.chase||o.blitz)&&o.x!==undefined)dot(o.x,o.z,(elapsed*4|0)%2?'#ff3b3b':'#3fa0ff',6)
 if(DI.park)dot(DI.park.x,DI.park.t,'#6fd3ff',5)
 for(let [X,Z,c] of DI.marks||[])dot(X,Z,'#'+c.toString(16).padStart(6,'0'),9,'#fff')
}
function v6Tick(dt){
 if(!DI)return
 let ui=DI.ui
 if(running){
  DI.cool-=dt;DI.creamT-=dt
  fireTick(dt);dropsTick(dt)
  if(DI.line){DI.lineT-=dt;if(DI.lineT<=0)nextLine()}
  missionTick(dt);eventTick(dt)
  // bronca e fiscais
  DI.chasers=flow.filter(o=>o.chase)
  DI.calmT+=dt
  let seen=DI.chasers.some(o=>hypot(o.x-x,o.z-t)<70)
  if(DI.calmT>8)DI.heat=max(0,DI.heat-dt*(seen?.035:.15))
  let want=DI.heat>=2?min(3,floor(DI.heat)-1+(DI.heat>=4?1:0)):0
  DI.spawnT-=dt
  if(DI.chasers.length<want&&DI.spawnT<=0){DI.spawnT=4;spawnFiscal()}
  if(DI.heat<1.2&&DI.chasers.length){for(let o of DI.chasers){o.chase=false;o.dest=pickDest(o)};if(DI.heat<.3)toast('Os fiscais perderam você de vista.')}
  if(!DI.chasers.some(o=>hypot(o.x-x,o.z-t)<8))DI.capT=max(0,DI.capT-dt)
  if(DI.capT>1.3)busted()
  if(DI.lost){DI.lost=0;if(DI.heat>1.5)DI.heat-=.5}
  // energia
  if(DI.calmT>5)DI.energy=min(100,DI.energy+dt*1.5)
  if(DI.energy<35){let k=sellOne();if(k){DI.energy+=30;toast('Você comeu 1 '+SWEET[k]+' · + energia')}}
  // auto-correr no toque (segurar ANDAR)
  if(onFoot&&keys.w){DI.wHeld+=dt;DI.autoRun=DI.touch&&DI.wHeld>1}else{DI.wHeld=0;DI.autoRun=false}
  DI.saveT-=dt;if(DI.saveT<=0){DI.saveT=12;save()}
 }
 ui.cream.style.opacity=cl(DI.creamT/1.2,0,1);if(!running&&DI.hiss)target(DI.hiss.gain,0,.03)
 // painel de objetivo
 let m=STORY[DI.m],s=DI.stage==='run'&&m?m.steps[DI.step]:null,html=''
 let dist=(X,Z)=>{let d=hypot(X-x,Z-t);return d>950?(d/1000).toFixed(1).replace('.',',')+' km':Math.round(d)+' m'}
 let clock=v=>{v=max(0,Math.ceil(v));return floor(v/60)+':'+String(v%60).padStart(2,'0')}
 if(DI.stage==='idle'&&m){let p=castPos(CAST[m.who]);html='<small>PRÓXIMA ENCOMENDA · '+(DI.m+1)+'/'+STORY.length+'</small><b>'+m.title+'</b><p>Fale com <i>'+CAST[m.who].name+'</i> · '+dist(p.X,p.Z)+'</p>'}
 else if(DI.stage==='talk'&&m)html='<small>ENCOMENDA '+(DI.m+1)+'/'+STORY.length+'</small><b>'+m.title+'</b><p>Conversando…</p>'
 else if(s){
  let where=''
  if(s.t==='goto'){let p=spot(s.at);where=' · '+p.name+' · '+dist(p.X,p.Z)}
  if(s.t==='collect')where=' · '+DI.visited.size+'/'+s.pts.length
  if(s.t==='blitz')where=' · '+DI.blitz.filter(o=>o.blitzDone).length+'/'+DI.blitz.length+(DI.blitz[0]?' · '+dist(DI.blitz[0].x,DI.blitz[0].z):'')
  html='<small>ENCOMENDA '+(DI.m+1)+'/'+STORY.length+(DI.timer>0?' · <i>'+clock(DI.timer)+'</i>':'')+'</small><b>'+m.title+'</b><p>'+s.txt+where+'</p>'
 }else if(DI.stage==='done')html='<small>HISTÓRIA CONCLUÍDA</small><b>A Ilha é doce</b><p>Eventos continuam acontecendo pela Ilha.</p>'
 if(DI.ev){let p=spot(DI.ev.at);html+='<div class=ev><small style="color:#ffc27a">EVENTO · '+clock(DI.ev.left)+'</small><b style="font-size:13px;margin:1px 0">'+DI.ev.title+'</b>'+DI.ev.txt+' · '+dist(p.X,p.Z)+'</div>'}
 if(html!==DI.objHTML){DI.objHTML=html;ui.obj.innerHTML=html}
 let money='R$ '+DI.money,sw=bagTotal()+' DOCES'
 if(money+sw!==DI.walKey){DI.walKey=money+sw;$('v6money').textContent=money;$('v6sweets').textContent=sw}
 $('v6en').style.width=DI.energy+'%';$('v6tank').style.width=DI.tank+'%'
 let gn=GUNS[DI.gun].short;if(gn!==DI.gunShown){DI.gunShown=gn;$('v6gunName').textContent=gn;$('v6gun').textContent=gn}
 let lv=Math.ceil(DI.heat-.05);if(lv!==DI.lv){DI.lv=lv;ui.wal.querySelectorAll('.dots u').forEach((u,i)=>u.classList.toggle('on',i<lv))}
 $('v6alert').hidden=!DI.chasers.length
 // dica de ação
 let c=running?context():null,txt=c?(c.k?'<kbd>'+c.k+'</kbd>':'')+c.txt:''
 if(txt!==DI.promptTxt){DI.promptTxt=txt;ui.prompt.innerHTML=txt;ui.prompt.hidden=!txt||!!DI.line}
 if(!!DI.line!==DI.lineShown){DI.lineShown=!!DI.line;ui.prompt.hidden=!txt||!!DI.line}
 let act=onFoot?(c&&c.fn&&c.txt.startsWith('Com licença')?'PEDIR':c&&c.fn&&c.txt.startsWith('Entrar')?'ENTRAR':c&&c.fn&&c.txt.startsWith('Vender')?'VENDER':c&&c.fn?'FALAR':'AÇÃO'):'SAIR'
 if(act!==DI.actTxt){DI.actTxt=act;$('v6act').textContent=act;$('w').textContent=onFoot?'ANDAR':'GÁS';$('s').textContent=onFoot?'VOLTAR':'FREIO'}
}
function v6reset(){
 if(!DI)return
 onFoot=false;DI.park=null;DI.hero.down=0;DI.drops.length=0;keys.fire=false;v6showCar()
}

// ---------- montagem ----------
{
 let lg=crowd.get('person').geometry,hg=crowd.get('heads').geometry
 let waterMat=new T.MeshPhongMaterial({color:0xffffff,transparent:true,opacity:.72,shininess:110,specular:0xffffff,emissive:0x0a2236,depthWrite:false})
 let beams=[],grad=canvas(4,128,(b,w,h)=>{let g=b.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffffff00');g.addColorStop(.6,'#ffffff55');g.addColorStop(1,'#ffffffcc');b.fillStyle=g;b.fillRect(0,0,w,h)})
 for(let i=0;i<8;i++){
  let m=new T.Mesh(new T.CylinderGeometry(1.5,1.5,80,18,1,true),new T.MeshBasicMaterial({map:grad,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,side:T.DoubleSide}))
  m.visible=false;m.renderOrder=3;scene.add(m);beams.push(m)
 }
 let saved={};try{saved=JSON.parse(localStorage.getItem('ilhagt-doce')||'{}')||{}}catch(e){}
 DI={
  limb:pool('v6limb',lg,solid,140),head:pool('v6head',hg,solid,70),box:pool('v6box',brick,solid,90),cream:pool('v6cream',new T.SphereGeometry(1,8,6),waterMat,520),
  glow:pool('v6glow',brick,new T.MeshBasicMaterial({color:0xffffff}),30),
  beams,ui:v6ui(),hero:{v:0,phase:0,down:0,px:0,pz:0,throwT:0},park:null,drops:[],blobs:[],puddles:[],gun:0,tank:100,fireAcc:1,aim:null,aimT:0,spraying:false,hiss:null,
  bag:saved.bag||{bala:6,pacoca:6},money:saved.money??40,m:min(saved.m||0,STORY.length),stage:'idle',step:0,timer:0,visited:new Set,count:0,
  heat:0,calmT:0,energy:100,chasers:[],spawnT:0,capT:0,lost:0,cool:0,creamT:0,lines:[],line:null,lineT:0,
  ev:null,evT:55,blitz:[],showBarao:false,want:0,score:{walker:0,fiscal:0},footCache:{},pieCache:{},saveT:12,wHeld:0,autoRun:false,touch:matchMedia('(pointer:coarse)').matches
 }
 if(DI.m>=STORY.length)DI.stage='done'
 addEventListener('keydown',e=>{
  let k=e.key.toLowerCase()
  if(k==='shift')keys.shift=true
  if((k===' '||k==='q')&&running&&window.ready&&!inMap){e.preventDefault();keys.fire=true}
  if(e.repeat||inMap||!window.ready)return
  if(k==='f'||k==='e'){if(!running)return;e.preventDefault();v6action()}
  if(running&&'123'.includes(k)&&k.length===1)selectGun(+k-1)
  if(running&&k==='x')selectGun(DI.gun+1)
  if(k==='enter'&&running&&DI.line)skipLine()
 })
 addEventListener('keyup',e=>{if(e.key==='Shift')keys.shift=false;let k=e.key.toLowerCase();if(k===' '||k==='q')keys.fire=false})
}
