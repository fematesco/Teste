// ================= CASA POR DENTRO (v10): monte e viva a sua casa =================
var CASA={open:false}
function roomSize(){
 let H=VIDA.home,a=max(12,H.area)
 if(H.kind==='barraco')return {W:3.6,D:4.4,h:2.35,wall:'brick',floor:0x8d8a84}
 let ar=min(a,170),W=Math.round(sqrt(ar*1.25)*2)/2,D=Math.round(ar/W*2)/2
 return {W,D,h:2.7,wall:H.kind==='casa na comunidade'?'paint2':'paint',floor:H.kind==='apartamento'?0xc9b08c:H.kind==='casa'?0xb98f63:0xb8b2a6}
}
function casaBrickTex(){
 let c=document.createElement('canvas');c.width=c.height=256;let g=c.getContext('2d')
 g.fillStyle='#9a5a3c';g.fillRect(0,0,256,256)
 for(let r=0;r<16;r++)for(let k=0;k<5;k++){let o=r%2?25:0;g.fillStyle=['#b4643f','#a65a37','#bf7048','#9c5333'][(r*7+k*3)%4];g.fillRect(k*51+o-25,r*16+1,49,14)}
 let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
function casaFloorTex(col,kind){
 let c=document.createElement('canvas');c.width=c.height=256;let g=c.getContext('2d'),C=new T.Color(col)
 g.fillStyle='#'+C.getHexString();g.fillRect(0,0,256,256)
 if(kind==='wood'){for(let k=0;k<8;k++){g.fillStyle='rgba(0,0,0,'+(.04+(k%3)*.03)+')';g.fillRect(0,k*32,256,31);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(((k*97)%256),k*32,2,32)}}
 else{g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=2;for(let k=0;k<=4;k++){g.beginPath();g.moveTo(k*64,0);g.lineTo(k*64,256);g.stroke();g.beginPath();g.moveTo(0,k*64);g.lineTo(256,k*64);g.stroke()}}
 let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
// ---------- modelos dos móveis (caixas e cilindros) ----------
function mbox(g,w,h,d,x,y,z,col,o={}){let m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:col,...o}));m.position.set(x,y,z);g.add(m);return m}
function mcyl(g,r1,r2,h,x,y,z,col,o={},seg=16){let m=new T.Mesh(new T.CylinderGeometry(r1,r2,h,seg),new T.MeshLambertMaterial({color:col,...o}));m.position.set(x,y,z);g.add(m);return m}
function itemModel(id){
 let I=ITEM[id],g=new T.Group(),w=I.w,d=I.d,h=I.h,W=0xf4f4f2,DK=0x2a2c30,WD=0x8a5a36,WL=0xb98b5e
 const legs=(lw,ld,lh,col)=>{for(let a of [-1,1])for(let b of [-1,1])mbox(g,.05,lh,.05,a*(lw/2-.04),lh/2,b*(ld/2-.04),col)}
 switch(id){
  case 'colchao':mbox(g,w,.18,d,0,.09,0,0x6e8fb8);mbox(g,.5,.1,.3,0,.23,-d/2+.22,0xf2f2f2);break
  case 'cama1':case 'cama2':case 'camaq':{let col=id==='camaq'?0x3d3f48:WD;mbox(g,w,.3,d,0,.15,0,col);mbox(g,w-.06,.22,d-.08,0,.41,.02,0xf3efe6);mbox(g,w-.04,.06,d*.62,0,.54,d*.18,id==='cama1'?0x4f87c9:id==='cama2'?0xc95b5b:0x8a9bb0);mbox(g,w,id==='camaq'?1.1:.9,.08,0,id==='camaq'?.55:.45,-d/2+.04,col);for(let k of id==='cama1'?[0]:[-1,1])mbox(g,.5,.12,.3,k*w/4,.58,-d/2+.26,0xffffff);break}
  case 'berco':legs(w,d,.9,0xf6e7d0);mbox(g,w,.1,d,0,.35,0,0xf6e7d0);mbox(g,w-.08,.1,d-.08,0,.44,0,0xffffff);for(let k=-5;k<=5;k++){mbox(g,.025,.5,.025,k*w/11,.65,d/2-.02,0xf6e7d0);mbox(g,.025,.5,.025,k*w/11,.65,-d/2+.02,0xf6e7d0)}mbox(g,w,.04,.04,0,.9,d/2-.02,0xf6e7d0);mbox(g,w,.04,.04,0,.9,-d/2+.02,0xf6e7d0);break
  case 'fogareiro':mbox(g,w,.1,d,0,.05,0,0xcfd2d6);for(let k of [-1,1])mcyl(g,.09,.09,.03,k*.14,.115,0,0x222222);break
  case 'fogao':mbox(g,w,.85,d,0,.425,0,W);mbox(g,w-.08,.4,.02,0,.38,d/2+.005,0x222222);for(let a of [-1,1])for(let b of [-1,1])mcyl(g,.07,.07,.025,a*.13,.86,b*.13,0x222222);mbox(g,w,.06,.04,0,.82,d/2-.02,0xdddddd);break
  case 'geladeira':case 'geladeira2':{let col=id==='geladeira2'?0xb8bcc2:W;mbox(g,w,h,d,0,h/2,0,col);mbox(g,w+.005,.01,d+.005,0,h*.62,0,0x777777);mbox(g,.03,.35,.04,w/2-.07,h*.75,d/2+.02,0x888888);mbox(g,.03,.45,.04,w/2-.07,h*.35,d/2+.02,0x888888);if(id==='geladeira2')mbox(g,.01,h*.6,.01,0,h*.68,d/2+.003,0x777777);break}
  case 'micro':legs(.6,.45,.75,0x6b4a2e);mbox(g,.62,.04,.47,0,.77,0,0x6b4a2e);mbox(g,w,h,d,0,.79+h/2,0,W);mbox(g,w*.62,h*.7,.01,-.05,.79+h/2,d/2+.005,0x1d2a33);break
  case 'pia':mbox(g,w,.84,d,0,.42,0,0xe9e3d6);mbox(g,w+.02,.04,d+.02,0,.86,0,0x9aa0a6);mbox(g,.45,.02,.35,-.15,.88,0,0x6f777e);mcyl(g,.015,.015,.25,-.15,1,-d/2+.08,0xbbbbbb);for(let k of [-1,1])mbox(g,.01,.6,.01,k*w/4,.42,d/2+.005,0xb0a898);break
  case 'mesa2':case 'mesa6':{let col=id==='mesa6'?0x5a3a22:WL;legs(w,d,.74,col);mbox(g,w,.04,d,0,.76,0,col);let ch=id==='mesa6'?[[-.55,-1],[0,-1],[.55,-1],[-.55,1],[0,1],[.55,1]]:[[0,-1],[0,1]];for(let [cx,cz] of ch){let z=cz*(d/2+.25);mbox(g,.42,.04,.42,cx,.45,z,col);for(let a of [-1,1])for(let b of [-1,1])mbox(g,.035,.45,.035,cx+a*.18,.225,z+b*.18,col);mbox(g,.42,.45,.04,cx,.7,z+cz*.19,col)}break}
  case 'sofa2':case 'sofa3':case 'poltrona':{let col=id==='sofa2'?0x6f7f5a:id==='sofa3'?0x5a6475:0xa0523a;mbox(g,w,.42,d,0,.21,0,col);mbox(g,w,.5,.2,0,.62,-d/2+.1,col);for(let k of [-1,1])mbox(g,.16,.6,d,k*(w/2-.08),.3,0,col);let n=id==='sofa3'?3:id==='sofa2'?2:1;for(let k=0;k<n;k++)mbox(g,(w-.32)/n-.03,.12,d-.28,-w/2+.16+(k+.5)*(w-.32)/n,.47,.08,new T.Color(col).multiplyScalar(1.15).getHex());break}
  case 'tv32':case 'tv55':mbox(g,w,h,.05,0,.12+h/2,0,0x111111);mbox(g,w-.04,h-.04,.01,0,.12+h/2,.03,0x1d3550,{emissive:0x0a1a2a});mbox(g,.3,.02,.18,0,.01,0,0x222222);mbox(g,.05,.12,.04,0,.07,0,0x222222);break
  case 'rack':mbox(g,w,h,d,0,h/2,0,0x3b2a1e);mbox(g,w-.06,.02,d-.04,0,h*.5,.01,0x2b1e14);for(let k of [-1,0,1])mbox(g,.4,h*.35,.01,k*.5,h*.26,d/2+.005,0x4a3626);break
  case 'tapete':{let m=mbox(g,w,.015,d,0,.008,0,0xb0413e);mbox(g,w-.3,.017,d-.3,0,.009,0,0xe2c48e);mbox(g,w-.6,.019,d-.6,0,.01,0,0x7a2f2d);break}
  case 'ventilador':mcyl(g,.18,.2,.04,0,.02,0,0x333333);mcyl(g,.02,.02,1,0,.52,0,0x999999);{let m=mcyl(g,.22,.22,.12,0,1.1,0,0xe8e8e8,{transparent:true,opacity:.7});m.rotation.x=PI/2}break
  case 'ar':mbox(g,w,h,d,0,2.05,0,W);mbox(g,w-.1,.03,.02,0,1.93,d/2,0xbbbbbb);break
  case 'guarda2':case 'guarda6':{let col=id==='guarda6'?0xe8ddca:0x9a6b45;mbox(g,w,h,d,0,h/2,0,col);let n=id==='guarda6'?4:2;for(let k=1;k<n;k++)mbox(g,.01,h-.1,.01,-w/2+k*w/n,h/2,d/2+.005,0x555555);for(let k=0;k<n;k++)mbox(g,.02,.18,.03,-w/2+(k+.5)*w/n+(k%2?-.08:.08),h*.5,d/2+.02,0x777777);break}
  case 'comoda':mbox(g,w,h,d,0,h/2,0,0xa87850);for(let k=0;k<3;k++){mbox(g,w-.06,.01,.01,0,.12+k*.27,d/2+.005,0x5a3a22);mbox(g,.12,.03,.03,0,.25+k*.27,d/2+.02,0xc0a060)}break
  case 'escriv':case 'pc':legs(w,d,.74,0x9b7a58);mbox(g,w,.04,d,0,.76,0,0xd8c3a0);if(id==='pc'){mbox(g,.5,.32,.03,0,1.02,-.08,0x111111);mbox(g,.46,.28,.01,0,1.02,-.06,0x2a5f8f,{emissive:0x0b2238});mbox(g,.06,.12,.06,0,.84,-.1,0x222222);mbox(g,.4,.02,.13,0,.79,.1,0x333333);mbox(g,.18,.42,.42,.26,.21,0,0x1a1a1a)}else{mbox(g,.25,.2,.18,-.25,.88,-.1,0x4a6fa5)}break
  case 'estante':mbox(g,w,h,.03,0,h/2,-d/2+.015,0x7a5233);for(let k of [-1,1])mbox(g,.03,h,d,k*(w/2-.015),h/2,0,0x7a5233);for(let k=0;k<5;k++){mbox(g,w,.03,d,0,.02+k*h/4.6,0,0x7a5233);if(k<4)for(let b=0;b<6;b++)mbox(g,.1,.24+((b*7+k)%3)*.03,d*.7,-w/2+.12+b*.13,.17+k*h/4.6,0,[0xb03a2e,0x2e6db0,0x3e8e41,0xd4a017,0x6c3483,0xe67e22][(b+k)%6])}break
  case 'espelho':mbox(g,w,h,.05,0,h/2+.05,0,0x6b4a2e);mbox(g,w-.06,h-.06,.01,0,h/2+.05,.03,0xcde6f0,{emissive:0x2a3a44});break
  case 'lavar':mbox(g,w,h,d,0,h/2,0,W);{let m=mcyl(g,.2,.2,.02,0,h*.47,d/2+.005,0x334455,{},24);m.rotation.x=PI/2}mbox(g,w,.12,.02,0,h-.07,d/2+.005,0xdddddd);break
  case 'planta':mcyl(g,.17,.13,.3,0,.15,0,0xb5653a);for(let k=0;k<5;k++){let m=new T.Mesh(new T.SphereGeometry(.16,10,8),new T.MeshLambertMaterial({color:[0x2f7d32,0x3d8b40,0x1e6b2a][k%3]}));m.position.set(sin(k*1.3)*.1,.45+k*.12,cos(k*1.3)*.1);g.add(m)}break
  case 'quadro':mbox(g,w,h,.04,0,1.5,0,0x3a2a1a);{let c=document.createElement('canvas');c.width=128;c.height=96;let q=c.getContext('2d');q.fillStyle='#7ec8e3';q.fillRect(0,0,128,60);q.fillStyle='#e9c46a';q.fillRect(0,60,128,36);q.fillStyle='#f4a261';q.beginPath();q.arc(90,30,14,0,7);q.fill();q.fillStyle='#2a9d8f';q.beginPath();q.moveTo(0,62);q.lineTo(40,25);q.lineTo(80,62);q.fill();let m=new T.Mesh(new T.PlaneGeometry(w-.08,h-.08),new T.MeshBasicMaterial({map:new T.CanvasTexture(c)}));m.position.set(0,1.5,.025);g.add(m)}break
  case 'luminaria':mcyl(g,.14,.16,.03,0,.015,0,0x333333);mcyl(g,.015,.015,1.4,0,.72,0,0x888888);mcyl(g,.1,.2,.25,0,1.48,0,0xfff1c4,{emissive:0x8a7a40});break
  case 'videogame':mbox(g,.3,.08,.25,0,.04,0,0x111111);mbox(g,.15,.03,.08,.3,.015,.15,0x222222);break
  case 'aquario':legs(w,d,.55,0x333333);mbox(g,w,.03,d,0,.56,0,0x333333);mbox(g,w,.45,d,0,.8,0,0x5fb3e0,{transparent:true,opacity:.45});mbox(g,w-.04,.05,d-.04,0,.6,0,0xd9c08c);break
  case 'churras':mbox(g,w,.8,d,0,.4,0,0xa0522d);mbox(g,w-.1,.02,d-.1,0,.81,0,0x333333);mbox(g,w,.35,.1,0,1.0,-d/2+.05,0xa0522d);break
  default:mbox(g,w,h,d,0,h/2,0,0x999999)
 }
 g.userData.id=id;return g
}
function personMesh(seed,size,fem){
 let g=new T.Group(),sk=[0xf0c8a0,0xc68a5a,0x8d5524,0xe0ac69][floor(hh(seed,1)*4)],sh=vehicleColours[floor(hh(seed,2)*vehicleColours.length)]
 mbox(g,.32*size,.5*size,.2*size,0,.5*size,0,0x2d3a4a);mbox(g,.38*size,.5*size,.24*size,0,1.02*size,0,sh)
 let hd=new T.Mesh(new T.SphereGeometry(.13*size,12,10),new T.MeshLambertMaterial({color:sk}));hd.position.y=1.42*size;g.add(hd)
 let hr=new T.Mesh(new T.SphereGeometry(.14*size,12,10,0,PI*2,0,PI*(fem?.75:.45)),new T.MeshLambertMaterial({color:[0x1a1209,0x4a2d16,0x8a6a3a,0x222222][floor(hh(seed,3)*4)]}));hr.position.y=1.45*size;g.add(hr)
 return g
}
// ---------- montar a cena ----------
function casaBuild(){
 let S=new T.Scene,R=roomSize(),{W,D,h}=R
 S.background=new T.Color(0x0d1720)
 S.add(new T.HemisphereLight(0xffffff,0x6a5a4a,.85));let L=new T.DirectionalLight(0xfff2dd,.75);L.position.set(3,8,5);S.add(L)
 let ft=casaFloorTex(R.floor,VIDA.home.kind==='casa'||VIDA.home.kind==='apartamento'?'wood':'tile');ft.repeat.set(W/2,D/2)
 let fl=new T.Mesh(new T.PlaneGeometry(W,D),new T.MeshLambertMaterial({map:ft}));fl.rotation.x=-PI/2;S.add(fl)
 let walls=[],wm=R.wall==='brick'?new T.MeshLambertMaterial({map:(()=>{let t=casaBrickTex();t.repeat.set(2,1);return t})()}):new T.MeshLambertMaterial({color:R.wall==='paint2'?0xe8d9a8:0xeeeae2})
 const wall=(w,x,z,ry,nx,nz)=>{let m=new T.Mesh(new T.BoxGeometry(w,h,.12),wm);m.position.set(x,h/2,z);m.rotation.y=ry;m.userData.n=[nx,nz];S.add(m);walls.push(m);return m}
 wall(W+.12,0,-D/2,0,0,-1);wall(W+.12,0,D/2,0,0,1);wall(D,-W/2,0,PI/2,-1,0);wall(D,W/2,0,PI/2,1,0)
 // janela e porta
 let win=new T.Mesh(new T.PlaneGeometry(1.1,.9),new T.MeshBasicMaterial({color:CLK.min>6*60&&CLK.min<18.5*60?0xbfe3f5:0x1b2a4a}));win.position.set(W*.15,1.5,-D/2+.07);S.add(win);CASA.win=win
 let door=mbox(S,.9,2.05,.05,-W/2+.75,1.03,D/2-.07,R.wall==='brick'?0x6c7a84:0x7a5233);door.userData.door=true
 // paredes internas (quartos)
 let rooms=homeInfo(VIDA.home.i).rooms
 if(VIDA.home.kind!=='barraco')for(let k=0;k<min(rooms,3);k++){let x=-W/2+W*(k+1)/(min(rooms,3)+1.6);let m=new T.Mesh(new T.BoxGeometry(.1,h*.96,D*.45),wm);m.position.set(x,h*.48,-D/2+D*.225);S.add(m);walls.push(m);m.userData.n=[0,0];m.userData.inner=true}
 CASA.scene=S;CASA.walls=walls;CASA.R=R;CASA.objs=[];CASA.fam=[]
 for(let it of VIDA.items)casaAdd(it)
 // família
 let fam=[];if(VIDA.spouse>=0)fam.push({seed:VIDA.spouse,size:1,fem:popName(VIDA.spouse).fem})
 for(let k of VIDA.kids){let age=floor((CLK.day-k.born)/12);fam.push({seed:k.born*7+3,size:min(1,.45+age*.05),fem:k.fem})}
 for(let f of fam){let m=personMesh(f.seed,f.size,f.fem);m.position.set((hh(f.seed,5)-.5)*W*.6,0,(hh(f.seed,6)-.5)*D*.6);S.add(m);CASA.fam.push({m,tx:m.position.x,tz:m.position.z,t:0})}
 let me=personMesh(4242,1,false);me.position.set(-W/2+.75,0,D/2-.6);S.add(me);CASA.me=me
 CASA.cam=new T.PerspectiveCamera(50,innerWidth/innerHeight,.1,100)
 CASA.yaw=CASA.yaw??.7;CASA.pitch=.85;CASA.dist=max(W,D)*1.15+2.5
}
function casaAdd(it){
 let m=itemModel(it.id);m.position.set(it.x,0,it.z);m.rotation.y=-(it.r||0)*PI/2;m.userData.it=it
 CASA.scene.add(m);CASA.objs.push(m);return m
}
function casaFoot(it){let I=ITEM[it.id],q=(it.r||0)%2;return [q?I.d:I.w,q?I.w:I.d]}
function casaClamp(it){let [fw,fd]=casaFoot(it),R=CASA.R;it.x=cl(Math.round(it.x*10)/10,-R.W/2+fw/2+.07,R.W/2-fw/2-.07);it.z=cl(Math.round(it.z*10)/10,-R.D/2+fd/2+.07,R.D/2-fd/2-.07)}
// ---------- abrir e fechar ----------
function casaOpen(){
 running=false;cancelAnimationFrame(runId)
 CASA.open=true;document.body.classList.add('inside');CASA.mode='viver';CASA.sel=null;VIDA.today.home=true
 casaBuild()
 if(!$('casa')){document.body.insertAdjacentHTML('beforeend',`<div id=casa><div class=top><b id=casaT></b><span id=casaS></span></div><div id=casaBtns></div><div id=casaInv></div><div id=casaTip></div></div>`);casaInput()}
 $('casa').hidden=false
 casaUI();CASA.last=performance.now();CASA.raf=requestAnimationFrame(casaLoop)
 toast('Em casa. Toque nos móveis para usar · MODO OBRA para arrumar')
}
function casaClose(){
 CASA.open=false;document.body.classList.remove('inside');cancelAnimationFrame(CASA.raf);$('casa').hidden=true
 CASA.scene.traverse(o=>{if(o.geometry)o.geometry.dispose()})
 let [X,Z]=homeDoor();vidaFoot(X,Z);let q=near(X,Z);if(q.s)yaw=atan2(X-q.X,Z-q.Z)+PI
 if(POP){POP.done.clear();POP.active.clear();POP.firstPass=true}
 clearTraffic();vidaRestoreCar();play()
}
function casaLoop(now){
 if(!CASA.open)return
 let dt=cl((now-CASA.last)/1000,0,.1);CASA.last=now
 if($('vFade').hidden&&$('vAsk').hidden&&$('vPhone').hidden){popClock(dt);vidaNeeds(dt*CLK.scale/60,false);CASA.chk=(CASA.chk||0)-dt;if(CASA.chk<=0){CASA.chk=.5;vidaCheck()}}
 // a família anda pela casa
 let R=CASA.R
 for(let f of CASA.fam){f.t-=dt;if(f.t<=0){f.t=3+Math.random()*5;f.tx=(Math.random()-.5)*R.W*.7;f.tz=(Math.random()-.5)*R.D*.7}
  let p=f.m.position,dx=f.tx-p.x,dz=f.tz-p.z,d=hypot(dx,dz);if(d>.05){p.x+=dx/d*min(d,dt*.8);p.z+=dz/d*min(d,dt*.8);f.m.rotation.y=atan2(dx,dz)}}
 // câmera em volta; as paredes do lado da câmera somem
 let c=CASA.cam,cy=sin(CASA.pitch)*CASA.dist,ch=cos(CASA.pitch)*CASA.dist
 c.position.set(sin(CASA.yaw)*ch,cy,cos(CASA.yaw)*ch);c.lookAt(0,.6,0)
 c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix()
 for(let w of CASA.walls){let [nx,nz]=w.userData.n;w.visible=w.userData.inner||nx*sin(CASA.yaw)+nz*cos(CASA.yaw)<.35}
 if(CASA.hl!==CASA.sel){
  const glow=(o,on)=>o&&o.traverse(m=>{if(!m.material||!m.material.emissive)return;if(m.userData.e0===undefined)m.userData.e0=m.material.emissive.getHex();m.material.emissive.setHex(on?0x4a3a00:m.userData.e0)})
  glow(CASA.hl,false);glow(CASA.sel,true);CASA.hl=CASA.sel}
 ren.render(CASA.scene,c)
 let s=clockTxt(CLK.min)+' · '+money(DI.money)+' · 🍽 '+Math.round(VIDA.fome)+' · 💤 '+Math.round(VIDA.sono)+' · conforto '+casaComfort()
 if($('casaS').textContent!==s)$('casaS').textContent=s
 CASA.raf=requestAnimationFrame(casaLoop)
}
function casaComfort(){let v=0;for(let it of VIDA.items)v+=ITEM[it.id].price;return Math.round(min(100,sqrt(v/VIDA.home.area)*2.2))}
// ---------- interface da casa ----------
function casaUI(){
 let H=VIDA.home
 $('casaT').textContent=(H.kind==='apartamento'?'Seu apartamento':H.kind==='barraco'?'Seu barraco':'Sua casa')+' · '+H.area+' m²'
 let b=[['sair','SAIR DE CASA'],['modo',CASA.mode==='obra'?'TERMINAR OBRA':'MODO OBRA'],['tel','CELULAR']]
 if(CASA.mode==='obra'&&CASA.sel)b.push(['gir','GIRAR'],['guard','GUARDAR'],['vend','VENDER'])
 $('casaBtns').innerHTML=b.map(([k,n])=>'<button data-k='+k+'>'+n+'</button>').join('')
 $('casaBtns').querySelectorAll('button').forEach(e=>e.onclick=ev=>{ev.stopPropagation();casaBtn(e.dataset.k)})
 let inv=$('casaInv')
 if(CASA.mode==='obra'){
  inv.hidden=false
  inv.innerHTML='<small>CAIXAS PARA MONTAR ('+VIDA.box.length+')</small>'+(VIDA.box.length?VIDA.box.map((id,k)=>'<button data-i='+k+'>'+ITEM[id].name+'</button>').join(''):'<i>Nada guardado. Compre móveis nas lojas ou pelo celular.</i>')
  inv.querySelectorAll('button').forEach(e=>e.onclick=ev=>{ev.stopPropagation();let k=+e.dataset.i,id=VIDA.box.splice(k,1)[0],it={id,x:0,z:0,r:0};casaFree(it);VIDA.items.push(it);CASA.sel=casaAdd(it);casaUI()})
  $('casaTip').textContent=CASA.sel?'Arraste '+ITEM[CASA.sel.userData.it.id].name+' pelo chão':'Toque num móvel para mover · arraste o fundo para girar a câmera'
 }else{inv.hidden=true;$('casaTip').textContent='Toque num móvel para usar · arraste para girar a câmera'}
}
function casaFree(it){
 let R=CASA.R
 for(let k=0;k<60;k++){it.x=(hh(k,1)-.5)*(R.W-1);it.z=(hh(k,2)-.5)*(R.D-1);casaClamp(it);if(!casaHit(it))return}
}
function casaHit(it){let [w,d]=casaFoot(it);for(let o of VIDA.items){if(o===it||ITEM[o.id].id==='tapete'||it.id==='tapete'||o.id==='quadro'||o.id==='ar')continue;let [w2,d2]=casaFoot(o);if(abs(o.x-it.x)<(w+w2)/2-.02&&abs(o.z-it.z)<(d+d2)/2-.02)return true}return false}
function casaBtn(k){
 if(k==='sair')return casaClose()
 if(k==='tel')return vidaPhone(true)
 if(k==='modo'){CASA.mode=CASA.mode==='obra'?'viver':'obra';CASA.sel=null;return casaUI()}
 let m=CASA.sel;if(!m)return
 let it=m.userData.it
 if(k==='gir'){it.r=((it.r||0)+1)%4;casaClamp(it);m.rotation.y=-it.r*PI/2;m.position.set(it.x,0,it.z)}
 const off=()=>{CASA.scene.remove(m);CASA.objs.splice(CASA.objs.indexOf(m),1);VIDA.items.splice(VIDA.items.indexOf(it),1);CASA.sel=null;casaUI()}
 if(k==='vend'){let I=ITEM[it.id],v=Math.round(I.price*.35);vidaAsk('Vender: '+I.name,'Vender agora para o brechó do bairro, ou anunciar na internet por um preço melhor (vende em 1 a 3 dias).',[
   {t:'Vender agora · '+money(v),fn:()=>{off();DI.money+=v;toast('Vendeu '+I.name+' por '+money(v))}},
   {t:'Anunciar na internet · cerca de '+money(I.price*.65),fn:()=>{off();vidaAnunciaItem(it.id)}}]);return}
 if(k==='guard'){
  CASA.scene.remove(m);CASA.objs.splice(CASA.objs.indexOf(m),1);VIDA.items.splice(VIDA.items.indexOf(it),1);CASA.sel=null
  if(k==='guard')VIDA.box.push(it.id);else{let v=Math.round(ITEM[it.id].price*.45);DI.money+=v;toast('Vendeu '+ITEM[it.id].name+' por '+money(v))}
  casaUI()}
}
function casaUse(it){
 let I=ITEM[it.id],o=[],has=a=>VIDA.items.some(q=>ITEM[q.id].act===a)
 if(I.act==='sleep'){
  for(let h of [5,6,7])o.push({t:'Dormir até as '+h+'h',fn:()=>vidaSleep(sleepUntil(h),'Dormindo até as '+h+'h…')})
  o.push({t:'Cochilar 2 horas',fn:()=>vidaSleep(120,'Cochilando…')})
 }
 let fam=temFamilia()&&!VIDA.pensao,fn=1+(VIDA.spouse>=0?1:0)+(VIDA.pensao?0:VIDA.kids.length)
 if(['cook','fridge','eat'].includes(I.act)){
  if(!has('cook')&&!has('fridge'))o.push({t:'Precisa de fogão, fogareiro ou geladeira',dis:true})
  else if(!pantryN())o.push({t:'Despensa vazia: faça compras no mercado',dis:true})
  else{
   if(VIDA.pantry.r)o.push({t:'Comer comida rápida ('+VIDA.pantry.r+' na despensa · '+MEAL.r.kc+' kcal)',fn:()=>vidaComerCasa('r',false)})
   if(VIDA.pantry.s)o.push({t:'Comer comida caseira saudável ('+VIDA.pantry.s+' · '+MEAL.s.kc+' kcal)',fn:()=>vidaComerCasa('s',false)})
   if(fam&&has('cook')){if(VIDA.pantry.s>=fn)o.push({t:'Fazer janta saudável para a família ('+fn+' porções)',fn:()=>vidaComerCasa('s',true)});else if(VIDA.pantry.r>=fn)o.push({t:'Janta rápida em família ('+fn+' porções)',fn:()=>vidaComerCasa('r',true)})}
  }
 }
 if(I.act==='tv'||I.act==='game'){o.push({t:(I.act==='tv'?'Ver TV':'Jogar videogame')+' por 1 hora',fn:()=>vidaSkip(60,I.act==='tv'?'Vendo TV…':'Jogando…',()=>{VIDA.humor=min(100,VIDA.humor+12);toast('Humor +12')})})
  if(fam)o.push({t:I.act==='tv'?'Ver um filme com a família (2h)':'Jogar com a família (1h)',fn:()=>vidaSkip(I.act==='tv'?120:60,'Em família…',()=>{VIDA.humor=min(100,VIDA.humor+12);vidaFam(9);toast('Família +9')})})}
 if(I.act==='rest'){o.push({t:'Descansar 1 hora',fn:()=>vidaSkip(60,'Descansando no sofá…',()=>{VIDA.sono=min(100,VIDA.sono+12);VIDA.humor=min(100,VIDA.humor+5)},true)})
  if(fam)o.push({t:'Conversar com a família (30 min)',fn:()=>vidaSkip(30,'Conversando em família…',()=>{vidaFam(6);if(VIDA.spouse>=0)vidaAff(VIDA.spouse,3,true);VIDA.humor=min(100,VIDA.humor+4);toast('Família +6')})})}
 if(I.act==='pc'){
  for(let c of VIDA.curso){let C=CURSO[c.id];if(C.ead)o.push({t:'Aula online: '+C.n+' ('+(c.done+1)+'/'+C.aulas+')',fn:()=>vidaAula(c,true)})}
  let fb=BICOS.find(b=>b.id==='free');if(temQual('info'))o.push({t:'Freela no computador (3h, '+money(fb.pay)+')',fn:()=>vidaBico(fb)})
  o.push({t:'Procurar vagas',fn:()=>{vTab='trab';vidaPhone(true)}})
  o.push({t:'Ver cursos',fn:()=>{vTab='estudo';vidaPhone(true)}})
 }
 if(I.act==='read')o.push({t:'Ler um livro 1 hora (+1 dia de experiência)',fn:()=>vidaSkip(60,'Lendo…',()=>{VIDA.xp+=1;VIDA.humor=min(100,VIDA.humor+6)})})
 if(I.act==='baby')o.push({t:VIDA.kids.length&&!VIDA.pensao?'Brincar com '+VIDA.kids[VIDA.kids.length-1].name:'O berço está vazio por enquanto',dis:!VIDA.kids.length||VIDA.pensao,fn:()=>vidaSkip(30,'Brincando com o bebê…',()=>{VIDA.humor=min(100,VIDA.humor+15);vidaFam(8)})})
 if(it.id==='churras')o.push({t:'Churrasco com amigos e família (4h · R$ 180)',fn:()=>{if(DI.money<180)return toast('Sem dinheiro para a carne.');DI.money-=180;vidaSkip(240,'Churrasco na laje…',()=>{let fr=Object.keys(VIDA.rel).map(Number).filter(r=>VIDA.rel[r].st>=1).sort((a,b)=>VIDA.rel[b].a-VIDA.rel[a].a).slice(0,4);for(let r of fr)vidaAff(r,8,true);vidaFam(16);VIDA.humor=min(100,VIDA.humor+20);vidaEatK(1100);VIDA.fome=min(100,VIDA.fome+60);toast('Churrasco! '+(fr.length?fr.length+' amigos vieram · ':'')+'humor +20')})}})
 if(!o.length)o.push({t:'Só enfeite: deixa a casa mais confortável',dis:true})
 vidaAsk(I.name,'O que fazer?',o)
}
// ---------- toque e mouse ----------
function casaInput(){
 let el=$('casa'),ray=new T.Raycaster,ptr=new T.Vector2,drag=null,moved=0,last=null,pts=new Map
 const hit=(e)=>{ptr.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);ray.setFromCamera(ptr,CASA.cam)}
 const floorAt=()=>{let o=ray.ray.origin,d=ray.ray.direction;if(abs(d.y)<1e-4)return null;let k=-o.y/d.y;return k>0?[o.x+d.x*k,o.z+d.z*k]:null}
 const pick=()=>{let l=ray.intersectObjects(CASA.objs,true);if(!l.length)return null;let o=l[0].object;while(o&&!o.userData.it)o=o.parent;return o}
 el.addEventListener('pointerdown',e=>{if(e.target!==el)return;pts.set(e.pointerId,[e.clientX,e.clientY]);el.setPointerCapture(e.pointerId);moved=0;last=[e.clientX,e.clientY]
  hit(e);let o=pick();drag=null
  if(CASA.mode==='obra'&&o){CASA.sel=o;drag=o;casaUI()}})
 el.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return
  let p=pts.get(e.pointerId),dx=e.clientX-p[0],dy=e.clientY-p[1];pts.set(e.pointerId,[e.clientX,e.clientY]);moved+=abs(dx)+abs(dy)
  if(pts.size===2){let [a,b]=[...pts.values()],dd=hypot(a[0]-b[0],a[1]-b[1]);if(CASA.pinch)CASA.dist=cl(CASA.dist*CASA.pinch/dd,3,30);CASA.pinch=dd;return}
  if(drag){hit(e);let f=floorAt();if(f){let it=drag.userData.it,ox=it.x,oz=it.z;it.x=f[0];it.z=f[1];casaClamp(it);if(casaHit(it)){it.x=ox;it.z=oz}drag.position.set(it.x,0,it.z)}return}
  CASA.yaw-=dx*.008;CASA.pitch=cl(CASA.pitch+dy*.005,.35,1.35)})
 const up=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);CASA.pinch=0
  if(moved<8&&!drag){hit(e);let o=pick();if(CASA.mode==='obra'){CASA.sel=o;casaUI()}else if(o)casaUse(o.userData.it)}
  drag=null}
 el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)
 el.addEventListener('wheel',e=>{e.preventDefault();CASA.dist=cl(CASA.dist*(1+Math.sign(e.deltaY)*.1),3,30)},{passive:false})
 let st=document.createElement('style');st.textContent=`
#casa{position:fixed;inset:0;z-index:15;touch-action:none;user-select:none;-webkit-user-select:none}
#casa .top{position:absolute;top:10px;left:12px;right:12px;display:flex;flex-direction:column;gap:2px;color:#fff;font:700 15px Arial;pointer-events:none;text-shadow:0 1px 3px #000}
#casa .top span{font-weight:600;font-size:12px;color:#cfe}
#casaBtns{position:absolute;right:12px;top:54px;display:flex;flex-direction:column;gap:8px}
#casaBtns button{padding:10px 14px;border-radius:11px;border:1px solid #ffffff50;background:#0b1b29d8;color:#fff;font:700 12px Arial;letter-spacing:1px}
#casaInv{position:absolute;left:10px;right:10px;bottom:12px;display:flex;gap:6px;overflow-x:auto;background:#071824d0;padding:8px;border-radius:12px;color:#fff;font:12px Arial;align-items:center}
#casaInv[hidden]{display:none}#casaInv small{flex:none;color:#ffbf44;font-weight:700;margin-right:6px}#casaInv button{flex:none;padding:8px 10px;border-radius:9px;border:1px solid #8ff0a4;background:#0e2a22;color:#8ff0a4;font-size:12px}
#casaTip{position:absolute;left:12px;bottom:76px;color:#fff;font:12px Arial;opacity:.8;pointer-events:none;text-shadow:0 1px 3px #000}
#casa[hidden]{display:none}`;document.head.appendChild(st)
}
