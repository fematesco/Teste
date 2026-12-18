// ===== Ilha GT • detalhes da Ilha do Governador =====
// Fichas dos bairros e pontos de interesse
const areaFacts={
 'Ilha do Governador':'Maior ilha da Baía de Guanabara, com cerca de 40 km². Os tupis a chamavam de Paranapuã.',
 'Jardim Guanabara':'Bairro residencial à beira da baía. Abriga a Praia da Bica, a praia mais conhecida da ilha.',
 'Bancários':'Nasceu de um conjunto habitacional construído para funcionários de bancos, daí o nome.',
 'Cacuia':'Centro comercial tradicional da ilha, ao longo da Estrada da Cacuia.',
 'Cocotá':'Terminal das barcas que fazem a travessia até a Praça XV, no Centro do Rio.',
 'Freguesia':'Um dos núcleos mais antigos da ilha, com a igreja de Nossa Senhora da Ajuda.',
 'Galeão':'Ocupado em grande parte pelo Aeroporto Internacional Tom Jobim e pela Base Aérea do Galeão.',
 'Jardim Carioca':'Bairro residencial no centro da ilha, entre o Jardim Guanabara e o Cocotá.',
 'Moneró':'Bairro residencial do lado norte da ilha, vizinho da Portuguesa e do Tauá.',
 'Pitangueiras':'Bairro da orla leste, junto à Praia das Pitangueiras.',
 'Portuguesa':'Leva o nome da Associação Atlética Portuguesa, dona do Estádio Luso-Brasileiro.',
 'Praia da Bandeira':'Pequeno bairro da orla leste, com vista aberta para a Baía de Guanabara.',
 'Ribeira':'Ponta sudeste da ilha, com a Praia da Ribeira e a Praça Iaiá Garcia.',
 'Tauá':'Bairro residencial com a orla voltada para o fundo da baía.',
 'Zumbi':'Um dos menores bairros da ilha, junto à Praia do Zumbi.'
}
const placeFacts=[
 'Estação das barcas: travessia diária até a Praça XV.',
 'Principal shopping center da ilha.',
 'Estádio da Associação Atlética Portuguesa.',
 'Igreja histórica da Freguesia, ligada às origens coloniais da ilha.',
 'Aeroporto Internacional Tom Jobim, a principal porta de entrada aérea do Rio.',
 'Praça com um avião exposto como monumento.',
 'Praça arborizada da Ribeira, com coreto.'
]
let card=document.createElement('div');card.id='areaCard';card.innerHTML='<small></small><b></b><p></p>';document.body.append(card)
let cardStyle=document.createElement('style');cardStyle.textContent=`
#areaCard{position:fixed;z-index:2;left:3vw;top:calc(4vw + 52px);max-width:min(360px,80vw);padding:12px 16px;background:#071824c4;border-left:3px solid #ffb22e;border-radius:0 10px 10px 0;backdrop-filter:blur(6px);opacity:0;transform:translateX(-14px);transition:opacity .6s,transform .6s;pointer-events:none}
#areaCard.show{opacity:1;transform:none}#areaCard b{display:block;font-size:20px;margin:2px 0 4px}#areaCard p{margin:0;font-weight:400;font-size:13px;line-height:1.4;color:#dce7ef}
body:has(#panel:not([hidden])) #areaCard,body:has(#atlas:not([hidden])) #areaCard{display:none}
@media(max-width:760px),(pointer:coarse){#areaCard{top:auto;bottom:24vh;left:3vw;padding:8px 12px}#areaCard b{font-size:15px}#areaCard p{font-size:11px}}`
document.head.append(cardStyle)
let cardTimer=0,cardArea='',cardPlace=-1,cardSeen=new Set,cardFav=0
function showCard(kind,name,text){
 card.children[0].textContent=kind;card.children[1].textContent=name;card.children[2].textContent=text
 card.classList.add('show');cardTimer=7
}
function infoTick(dt){
 if(!running)return
 if(cardTimer>0){cardTimer-=dt;if(cardTimer<=0)card.classList.remove('show')}
 if(locationLabel&&locationLabel!==cardArea){
 let first=!cardArea;cardArea=locationLabel
 showCard(first?'VOCÊ ESTÁ EM':'BEM-VINDO A',locationLabel,areaFacts[locationLabel]||areaFacts['Ilha do Governador'])
 }
 let fk=favelaAt(x,t)
 if(fk!==cardFav){cardFav=fk;if(fk)showCard('COMUNIDADE',favelas[fk-1].name,favelas[fk-1].fact)}
 if(fk)$('loc').firstElementChild.textContent=(favelas[fk-1].name+'  •  '+locationLabel).toUpperCase()
 for(let i=0;i<placesOfInterest.length;i++){
 let [name,X,Z]=placesOfInterest[i]
 if(hypot(X-x,Z-t)<110){if(cardPlace!==i&&!cardSeen.has(i)){cardPlace=i;cardSeen.add(i);showCard('PONTO DE INTERESSE',name.replace(/\s+/g,' '),placeFacts[i])}}
 else if(cardPlace===i)cardPlace=-1
 }
 if(hypot(x-airport.lookX,t-airport.lookZ)<1600&&!cardSeen.has('air')){cardSeen.add('air');showCard('AEROPORTO DO GALEÃO','Pistas 10/28 e 15/33','A pista principal tem 4 km, uma das mais longas do país. Fique de olho nos pousos e decolagens.')}
}

// ===== Aeroporto: pistas pintadas no terreno e no mapa =====
const airport={lookX:-4700,lookZ:200,runways:[
 {x:-4500,z:1050,h:80,len:3400,w:45,ends:['10','28']},
 {x:-5400,z:-900,h:126,len:2300,w:45,ends:['15','33']}
]}
for(let r of airport.runways){let a=r.h*PI/180;r.dx=sin(a);r.dz=cos(a)}
function runwayHit(X,Z,pad=25){
 for(let r of airport.runways){
 let ox=X-r.x,oz=Z-r.z,s=ox*r.dx+oz*r.dz,o=ox*r.dz-oz*r.dx
 if(abs(s)<r.len/2+pad&&abs(o)<r.w/2+pad)return true
 }
 return false
}
function runwayQuad(ctx,r,s0,s1,o0,o1){
 let P=(s,o)=>[r.x+r.dx*s+r.dz*o,r.z+r.dz*s-r.dx*o]
 ctx.beginPath();ctx.moveTo(...P(s0,o0));ctx.lineTo(...P(s1,o0));ctx.lineTo(...P(s1,o1));ctx.lineTo(...P(s0,o1));ctx.closePath();ctx.fill()
}
function airfield(ctx){
 for(let r of airport.runways){
 if(abs(r.x-gx)>r.len/2+400||abs(r.z-gz)>r.len/2+400)continue
 let L=r.len/2,W=r.w/2
 ctx.fillStyle='#2c3000';runwayQuad(ctx,r,-L-60,L+60,-W-12,W+12)
 ctx.fillStyle='#5c0000';runwayQuad(ctx,r,-L-60,L+60,-W,W)
 ctx.fillStyle='#5c00ff'
 for(let o of [-W+1.5,W-1.5])runwayQuad(ctx,r,-L,L,o-.5,o+.5)
 for(let s=-L+120;s<L-120;s+=50)runwayQuad(ctx,r,s,s+30,-.6,.6)
 for(let e of [-1,1]){
 for(let i=0;i<8;i++)for(let g of [-1,1]){let o=g*(3+i*2.6);runwayQuad(ctx,r,e*L-(e>0?36:-6),e*L-(e>0?6:-36),o-.9,o+.9)}
 for(let k of [300,450,600])for(let g of [-1,1])runwayQuad(ctx,r,e*(L-k)-11,e*(L-k)+11,g*7-1.6,g*7+1.6)
 for(let g of [-1,1])runwayQuad(ctx,r,e*(L-400)-30,e*(L-400)+30,g*9-4,g*9+4)
 let tx=r.x+r.dx*e*(L-70),tz=r.z+r.dz*e*(L-70),D=e<0?1:-1
 ctx.save();ctx.transform(r.dz*D,-r.dx*D,-r.dx*D,-r.dz*D,tx,tz);ctx.font='bold 22px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(r.ends[e<0?0:1],0,0);ctx.restore()
 }
 ctx.fillStyle='#5c0000';runwayQuad(ctx,r,-L*.2,-L*.2+25,W,W+260);runwayQuad(ctx,r,L*.5,L*.5+25,W,W+260)
 }
}
function airfieldMap(ctx,f,k){
 for(let r of airport.runways){
 let L=r.len/2,W=r.w/2+8,pts=[[-L,-W],[L,-W],[L,W],[-L,W]].map(([s,o])=>f(r.x+r.dx*s+r.dz*o,r.z+r.dz*s-r.dx*o))
 ctx.beginPath();pts.forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.fillStyle='#5d6b6a';ctx.fill()
 let a=f(r.x-r.dx*L,r.z-r.dz*L),b=f(r.x+r.dx*L,r.z+r.dz*L)
 ctx.save();ctx.setLineDash([12*k,10*k]);ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle='#e9efe9';ctx.lineWidth=max(.6,2*k);ctx.stroke();ctx.restore()
 }
}
// ===== Aviões pousando e decolando no Galeão =====
const haze=new T.Color(0xc0d2da)
function airliner(tail,stripe){
 let g=new T.Group,mats=[]
 function m(c,emissive=false){let q=emissive?new T.MeshBasicMaterial({color:c,fog:false}):new T.MeshLambertMaterial({color:c,fog:false});q.userData.base=new T.Color(c);mats.push(q);return q}
 let white=m(0xf3f5f7),grey=m(0xaeb4ba),dark=m(0x1d2630),fin=m(tail),band=m(stripe),eng=m(0xd9dde1)
 function add(geo,mat,px,py,pz,rx=0,ry=0,rz=0,s=[1,1,1]){let o=new T.Mesh(geo,mat);o.position.set(px,py,pz);o.rotation.set(rx,ry,rz);o.scale.set(...s);g.add(o);return o}
 let body=new T.CylinderGeometry(2,2,30,18);body.rotateX(PI/2)
 add(body,white,0,0,0)
 add(new T.SphereGeometry(2,18,12),white,0,0,15,0,0,0,[1,1,2.1])
 let cone=new T.ConeGeometry(2,9,18);cone.rotateX(-PI/2);add(cone,white,0,.55,-19.4,0,0,0,[1,.82,1])
 add(new T.BoxGeometry(4.08,.55,29),band,0,-.9,0)
 add(new T.BoxGeometry(4.06,.38,27),dark,0,.62,.5)
 add(new T.BoxGeometry(2.6,.5,1.6),dark,0,.95,17.3,-.35)
 for(let s of [-1,1]){
 add(new T.BoxGeometry(16,.55,5.2),grey,s*9,-1.05,-1.6,0,s*.5,s*-.06)
 add(new T.BoxGeometry(.4,2.2,1.6),fin,s*16.2,.1,-5.6,0,0,0)
 let nac=new T.CylinderGeometry(1.15,1,4.6,14);nac.rotateX(PI/2)
 add(nac,eng,s*6.3,-2.35,1.6)
 add(new T.CircleGeometry(1,14),dark,s*6.3,-2.35,3.92)
 add(new T.BoxGeometry(6.4,.32,2.8),white,s*3.6,.7,-17.2,0,s*.45,0)
 }
 add(new T.BoxGeometry(.45,7.4,5.6),fin,0,4.6,-16.5,-.42)
 let gear=[],glows=[]
 for(let [gx2,gz2] of [[0,12],[-2.8,-1.5],[2.8,-1.5]]){gear.push(add(new T.BoxGeometry(.5,2.4,.9),dark,gx2,-2.8,gz2))}
 let glow=(c,px,py,pz,s)=>{let o=new T.Sprite(new T.SpriteMaterial({map:fade,color:c,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending}));o.position.set(px,py,pz);o.scale.setScalar(s);o.userData.s=s;glows.push(o);g.add(o);return o}
 let lights={red:glow(0xff2a1a,-16.5,.1,-5.6,3),green:glow(0x40ff6a,16.5,.1,-5.6,3),beacon:glow(0xff3020,0,2.2,0,3.2),strobe:[glow(0xffffff,-16.7,.2,-5.8,5),glow(0xffffff,16.7,.2,-5.8,5)],land:glow(0xfff4d6,0,-1.6,13,6)}
 g.traverse(o=>{o.castShadow=false;o.frustumCulled=false})
 scene.add(g);g.visible=false
 return {g,mats,gear,lights,glows}
}
const liveries=[[0x1d5aa6,0xf2b134],[0xd8412f,0x2c2f36],[0x168072,0xe9e4d4],[0x262f6b,0xd6403a]]
const flights=[
 {rw:0,type:'land',period:96,offset:4},
 {rw:0,type:'depart',period:96,offset:52},
 {rw:1,type:'land',period:150,offset:110}
].map((f,i)=>({...f,plane:airliner(...liveries[i%4]),n:-1}))
function flightState(f,T0){
 let r=airport.runways[f.rw],p=(T0+f.offset)%f.period,cycle=floor((T0+f.offset)/f.period),s,alt,vis=true,nose=0,gearDown=true,lit=true
 if(f.type==='land'){
 let td=-r.len/2+400
 if(p<60){s=td-72*(60-p);alt=(td-s)*.0524;nose=-.06}
 else{let q=p-60,v=max(14,72-2.6*q);s=td+ (v>14?(72*q-1.3*q*q):(72*22.3-1.3*22.3*22.3+14*(q-22.3)));alt=0;nose=0}
 if(p>84)vis=false
 }else{
 let q=p-6
 if(q<0){s=-r.len/2+60;alt=0}
 else if(q<31){s=-r.len/2+60+1.2*q*q;alt=0}
 else{let u=q-31;s=-r.len/2+60+1153+75*u+.6*u*u;alt=(75*u+.6*u*u)*.12;nose=-.12;gearDown=u<9}
 if(p>88)vis=false
 }
 return {X:r.x+r.dx*s,Z:r.z+r.dz*s,alt,vis,nose,gearDown,r,cycle,lit}
}
let airClock=0,jet,jetLevel=0
const tmpV=new T.Vector3,tmpW=new T.Vector3
function aviation(dt){
 airClock+=dt
 let rumble=0
 for(let f of flights){
 let st=flightState(f,airClock),{g,mats,gear,lights,glows}=f.plane
 if(!st.vis){g.visible=false;continue}
 let ground=max(0,base(st.X,st.Z)),Y=ground+3.9+st.alt
 tmpV.set(st.X,Y,-st.Z)
 let d=tmpV.distanceTo(cam.position)
 if(d>9000){g.visible=false;continue}
 g.visible=true
 let k=d>480?480/d:1
 g.position.copy(cam.position).addScaledVector(tmpV.sub(cam.position),k)
 g.scale.setScalar(k*1.5)
 let ahead=flightState(f,airClock+.5)
 tmpW.set(ahead.X-st.X,(ahead.alt-st.alt),-(ahead.Z-st.Z))
 if(tmpW.lengthSq()<.01)tmpW.set(st.r.dx,0,-st.r.dz)
 g.lookAt(g.position.x+tmpW.x,g.position.y+tmpW.y,g.position.z+tmpW.z);g.rotateX(st.nose)
 let hz=(1-Math.exp(-d/5200))*.85
 for(let q of mats)q.color.copy(q.userData.base).lerp(haze,hz)
 for(let o of gear)o.visible=st.gearDown
 for(let o of glows)o.scale.setScalar(o.userData.s*max(1,d/900))
 let blink=(airClock*1.1+f.offset)%1
 lights.beacon.material.opacity=blink<.12?1:.08
 for(let o of lights.strobe)o.material.opacity=(blink>.5&&blink<.56)?1:0
 lights.land.material.opacity=st.gearDown?.9:0
 let loud=max(0,1-d/2600)**2*(f.type==='depart'?1.5:1)
 rumble=max(rumble,loud)
 }
 if(ac&&noiseBuffer&&!jet){
 let src=ac.createBufferSource(),lp=ac.createBiquadFilter(),g=gainTo(motor,0)
 lp.type='lowpass';lp.frequency.value=220;src.buffer=noiseBuffer;src.loop=true;src.connect(lp);lp.connect(g);src.start();jet={g,lp}
 }
 jetLevel+=(rumble-jetLevel)*min(1,dt*2)
 if(jet){target(jet.g.gain,jetLevel*.22,.2);target(jet.lp.frequency,160+jetLevel*420,.3)}
}

// ===== Barca Cocotá ⇄ Praça XV =====
const ferryRoute=[[2275,623],[2420,600],[2700,470],[3050,220],[3450,-150],[3900,-650]]
const ferry=new T.Group
{
 let hullMat=new T.MeshLambertMaterial({color:0xf2f3ef}),blue=new T.MeshLambertMaterial({color:0x1f5f9e}),glass=new T.MeshLambertMaterial({color:0x22313b}),deck=new T.MeshLambertMaterial({color:0x8c8f8c})
 function add(geo,m,px,py,pz,s){let o=new T.Mesh(geo,m);o.position.set(px,py,pz);if(s)o.scale.set(...s);o.castShadow=true;o.receiveShadow=true;ferry.add(o)}
 add(brick,blue,0,.4,0,[10,2,40])
 add(brick,hullMat,0,1.9,0,[10.2,1.2,40.4])
 add(brick,hullMat,0,4,0,[9.2,3,34])
 add(brick,glass,0,4.3,0,[9.3,1.3,32])
 add(brick,hullMat,0,6.9,-1,[8.4,2.8,26])
 add(brick,glass,0,7.1,-1,[8.5,1.1,24.5])
 add(brick,blue,0,8.45,-1,[8.8,.3,26.4])
 add(brick,hullMat,0,9.6,6,[5,2,5])
 add(brick,glass,0,9.8,8.55,[4.6,.9,.1])
 add(brick,deck,0,2.55,0,[10.4,.12,40.6])
 add(new T.CylinderGeometry(.6,.7,3,10),blue,0,11,2)
 let wake=new T.Mesh(new T.PlaneGeometry(14,60),new T.MeshBasicMaterial({map:fade,color:0xffffff,transparent:true,opacity:.55,depthWrite:false}));wake.rotation.x=-PI/2;wake.position.set(0,.08,-44);ferry.add(wake);ferry.userData.wake=wake
 let sign=new T.Mesh(flat,signMat('BARCAS • COCOTÁ',3));sign.scale.set(7,1.4,1);sign.position.set(5.2,4.4,0);sign.rotation.y=PI/2;ferry.add(sign)
 let sign2=sign.clone();sign2.position.x=-5.2;sign2.rotation.y=-PI/2;ferry.add(sign2)
 scene.add(ferry)
 // píer flutuante
 let pier=new T.Mesh(brick,new T.MeshLambertMaterial({color:0x8a7a66}));pier.scale.set(62,.5,5);pier.position.set(2240,.75,-623);pier.receiveShadow=true;scene.add(pier)
 for(let i=0;i<7;i++){let p=new T.Mesh(tube,solid);p.scale.set(.5,3,.5);p.position.set(2212+i*9.5,0,-620.3);scene.add(p);let q=p.clone();q.position.z=-625.7;scene.add(q)}
}
const ferryLegs=[];let ferryLen=0
for(let i=1;i<ferryRoute.length;i++){let [a,b]=ferryRoute[i-1],[c,d]=ferryRoute[i],l=hypot(c-a,d-b);ferryLegs.push({a,b,c,d,l,s:ferryLen});ferryLen+=l}
function ferryAt(s){
 s=cl(s,0,ferryLen-.01)
 let leg=ferryLegs.find(q=>s<q.s+q.l)||ferryLegs[ferryLegs.length-1],u=(s-leg.s)/leg.l
 return [leg.a+(leg.c-leg.a)*u,leg.b+(leg.d-leg.b)*u,atan2(leg.c-leg.a,leg.d-leg.b)]
}
let ferryClock=150
function ferryTick(dt){
 ferryClock+=dt
 let travel=ferryLen/9,period=2*(travel+55),p=ferryClock%period,s,out
 if(p<55){s=0;out=true}else if(p<55+travel){s=(p-55)*9;out=true}else if(p<110+travel){s=ferryLen;out=false}else{s=ferryLen-(p-110-travel)*9;out=false}
 let ramp=min(s,ferryLen-s)
 let [X,Z,a]=ferryAt(s)
 ferry.visible=hypot(X-x,Z-t)<900&&s<ferryLen-5
 ferry.position.set(X,.05+.08*sin(ferryClock*1.3),-Z)
 let goal=PI-(out?a:a+PI),dock=PI,w=cl(s/70,0,1)
 ferry.rotation.set(.012*sin(ferryClock*.9),dock+atan2(sin(goal-dock),cos(goal-dock))*w,0,'YXZ')
 ferry.userData.wake.material.opacity=s>1&&s<ferryLen-1?.5:0
 ferry.userData.wake.position.z=-44
}

// ===== Barcos de pesca ao longo das praias da ilha =====
{
 let hull=new T.InstancedMesh(new T.SphereGeometry(1,14,7,0,PI*2,PI/2,PI/2),new T.MeshLambertMaterial(),220)
 let rim=new T.InstancedMesh(brick,new T.MeshLambertMaterial(),220)
 let cabin=new T.InstancedMesh(brick,new T.MeshLambertMaterial({color:0xf4f1e6}),220)
 let n=0,c=0,state=seed;seed=8231
 const hullCols=[0xf0efe8,0x2a6fae,0xd94b2b,0x2f9e6a,0xf2c230,0xe8e4d6]
 const seen=[]
 for(let r of streets){
 if(!r.name.startsWith('Praia ')||r.len<15)continue
 for(let l=8;l<r.len&&n<220;l+=34){
 let X0=r.x+r.sin*l,Z0=r.z+r.cos*l,sg=base(X0+r.cos*40,Z0-r.sin*40)<base(X0-r.cos*40,Z0+r.sin*40)?1:-1
 let off=0
 for(let o=15;o<140;o+=5){if(base(X0+r.cos*o*sg,Z0-r.sin*o*sg)<-.5){off=o;break}}
 if(!off)continue
 off+=10+rand()*35
 let X=X0+r.cos*off*sg+(rand()-.5)*14,Z=Z0-r.sin*off*sg+(rand()-.5)*14
 if(base(X,Z)>-.4||seen.some(([a,b])=>hypot(a-X,b-Z)<9))continue
 seen.push([X,Z])
 let a=rand()*PI*2,L=2.6+rand()*2.4,col=hullCols[floor(rand()*hullCols.length)]
 dummy.position.set(X,.42,-Z);dummy.rotation.set(0,a,0,'YXZ');dummy.scale.set(L*.36,.7,L);dummy.updateMatrix();hull.setMatrixAt(n,dummy.matrix);hull.setColorAt(n,C.set(col))
 dummy.position.set(X,.44,-Z);dummy.rotation.set(0,a,0,'YXZ');dummy.scale.set(L*.74,.12,L*1.9);dummy.updateMatrix();rim.setMatrixAt(n,dummy.matrix);rim.setColorAt(n,C.set(col===0xf0efe8?0x2a6fae:0xf4f1e6))
 n++
 if(L>4.2){dummy.position.set(X,1.05,-Z);dummy.rotation.set(0,a,0,'YXZ');dummy.scale.set(L*.45,1.1,L*.55);dummy.updateMatrix();cabin.setMatrixAt(c++,dummy.matrix)}
 }
 }
 seed=state
 hull.count=rim.count=n;cabin.count=c
 for(let o of [hull,rim,cabin]){o.castShadow=true;o.receiveShadow=true;scene.add(o)}
}

{let b=chart.getContext('2d');airfieldMap(b,(X,Z)=>[X,Z],3)
 for(let f of favelas){b.beginPath();for(let [X,Z] of f.poly)b.lineTo(X,Z);b.closePath();b.fillStyle='#a8603e66';b.fill()}
 b.beginPath();for(let [X,Z] of ferryRoute)b.lineTo(X,Z);b.setLineDash([40,30]);b.strokeStyle='#8fd3ec';b.lineWidth=12;b.stroke();b.setLineDash([])}

function atlasExtras(b,sx,sy,k){
 for(let f of favelas){
 b.beginPath();for(let [X,Z] of f.poly)b.lineTo(sx(X),sy(Z));b.closePath();b.fillStyle='#b8653a55';b.fill();b.strokeStyle='#e9925f';b.lineWidth=1.2*k;b.stroke()
 }
 airfieldMap(b,(X,Z)=>[sx(X),sy(Z)],k)
 b.beginPath();for(let [X,Z] of ferryRoute)b.lineTo(sx(X),sy(Z));b.setLineDash([6*k,5*k]);b.strokeStyle='#8fd3ec';b.lineWidth=1.6*k;b.stroke();b.setLineDash([])
}
$('mute').onclick=()=>{muted=!muted;$('mute').classList.toggle('on',muted);$('mute').textContent=muted?'MUDO':'SOM';volume()}
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='n'&&!e.repeat)$('mute').click()})
// ===== Laço principal das novidades =====
function islandTick(dt){
 aviation(dt);ferryTick(dt);infoTick(dt)
}
