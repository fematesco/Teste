# Doce Ilha: ganchos no motor
import re
# --- frota ampliada (antes dos pools de veículos) ---
R("fleet[6]={...fleet[2],name:'Táxi'}\n","fleet[6]={...fleet[2],name:'Táxi'}\n"+open('fleet4.js',encoding='utf-8').read()+"\n")
R("let {w,l,r,ax,h}=fleet[index],bus=index===5,van=index===4||bus,sed=index===2||index===6,rs=index===3,taxi=index===6",
  "let {w,l,r,ax,h}=fleet[index],bus=index===5,kombi=index===7,pick=index===8||index===12,truck=index===12,bug=index===9,fisc=index===10,v8=index===11,van=index===4||bus||kombi||fisc||truck,sed=index===2||index===6||v8,rs=index===3,taxi=index===6")
R("C.set(c==='paint'?(taxi&&npc?0xf5c518:0xffffff):","C.set(c==='paint'?(taxi&&npc?0xf5c518:kombi&&npc?0x2f78c0:0xffffff):")
R("let waist=bus?1.31:van?1.08:rs?1.094:.918,","let waist=bug?.8:truck?1.12:bus?1.31:van?1.08:rs?1.094:.918,")
R("let topF=bus?front+.02:van?front+.57:front+.67,topR=rear-(van?.055:sed?.57:rs?.416:.215),roofW=w*(van?.925:.835)",
  "let topF=bus?front+.02:van?front+.57:bug?front+.8:front+.67,topR=pick?front+(truck?1.55:1.95):bug?rear-.75:rear-(van?.055:sed?(v8?.75:.57):rs?.416:.215),roofW=w*(van?.925:bug?.78:.835)")
R("panels('glass',[[waist-.025,w-.046,front,rear,.13]","panels('glass',[[waist-.025,w-.046,front,pick?topR+.12:rear,.13]")
R("[rear-.1,topR-.082]","[(pick?topR+.12:rear)-.1,topR-.082]")
R("if(!sed){box(rs?dark:'paint',0,h-.075,topR+.053","if(!sed&&!pick&&!bug){box(rs?dark:'paint',0,h-.075,topR+.053")
R(" box(0xf2f2ee,0,.36,-l-.03,.5,.13,.02);box(0x1d3c7a,-.22,.36,-l-.042,.06,.13,.01)\n let root=new T.Group",
""" box(0xf2f2ee,0,.36,-l-.03,.5,.13,.02);box(0x1d3c7a,-.22,.36,-l-.042,.06,.13,.01)
 if(pick&&!truck){let z0=topR+.16,L=(l-z0)/2,zc=z0+L
  for(let s of [-1,1])box('paint',s*(w-.035),waist+.13,zc,.07,.3,2*L)
  box('paint',0,waist+.13,l-.04,2*w-.06,.3,.07);box('paint',0,waist+.13,z0,2*w-.06,.3,.06)
  box(0x1b1c1e,0,waist+.004,zc,2*w-.14,.02,2*L-.1)}
 if(truck){let z0=topR+.22,L=(l-z0)/2,zc=z0+L,y0=waist-.42,y1=h+.75
  box(0xf1eee6,0,(y0+y1)/2,zc,2*w+.12,y1-y0,2*L)
  for(let s of [-1,1])box('paint',s*(w+.07),(y0+y1)/2-.2,zc,.02,.5,2*L*.94)
  box(0xc9c5bb,0,(y0+y1)/2,l+.005,2*w,y1-y0-.08,.02)}
 if(bug)for(let s of [-1,1])for(let f of [-1,1])box('paint',s*(w+.01),r*1.12,f*ax,.12,r,r*2.16)
 if(kombi){box(0xf3efe2,0,h-.045,(topF+topR)/2,roofW*2.06,.11,topR-topF+.1);box(0xf3efe2,0,waist+.16,front-.02,w*1.9,.18,.04);box(0xe9e6dc,0,waist-.2,-l-.03,.26,.26,.04)}
 if(fisc){for(let s of [-1,1]){box(0x1f8a4c,s*(w+.008),waist-.18,0,.03,.2,l*1.84);box(0xf0b428,s*(w+.009),waist-.04,0,.03,.06,l*1.84)}
  box(0x222326,0,h+.05,topF+.45,roofW*1.6,.1,.28)}
 if(v8){for(let i of [-1,1]){box(0xf4f4f2,i*.17,h+.003,(topF+topR)/2,.15,.012,topR-topF-.1);box(0xf4f4f2,i*.17,waist-.004,(-l+front)/2,.15,.012,l+front)}box(dark,0,waist+.04,(-l+front)/2,.44,.1,.6)}
 let root=new T.Group""")
R("for(let i of [1,2,3,4,5,6])pool(i,vehicle(i,true),new T.MeshPhongMaterial({vertexColors:true,shininess:19}),28)",
  "for(let i of [1,2,3,4,5,6,7,8,9,10,11,12,0])pool(i,vehicle(i,true),new T.MeshPhongMaterial({vertexColors:true,shininess:19}),i>0&&i<7?28:i===0?5:i===10?8:14)")
R(" let i=m.count++;dummy.position.set(X,Y,-Z)"," if(m.count>=m.instanceMatrix.count)return\n let i=m.count++;dummy.position.set(X,Y,-Z)")
# --- garagem com todos os modelos ---
R("carIndex=(id+5)%5;spec=fleet[carIndex]","if(onFoot)v6leaveFoot();carIndex=garageKind(id);spec=fleet[carIndex]")
R("$('vehicleNo').textContent='0'+(carIndex+1)+' / 05'","$('vehicleNo').textContent=String(GARAGE.indexOf(carIndex)+1).padStart(2,'0')+' / '+GARAGE.length")
R("$('prevCar').onclick=()=>selectCar(carIndex-1)","$('prevCar').onclick=()=>selectCar(garageStep(-1))")
R("$('nextCar').onclick=()=>selectCar(carIndex+1)","$('nextCar').onclick=()=>selectCar(garageStep(1))")
# --- som ---
R("function sound(dt,V){\n if(!ac)return","function sound(dt,V){\n if(!ac)return\n if(onFoot){engines.forEach(({g})=>target(g.gain,0,.08));noises.forEach(({g})=>target(g.gain,0,.08));return}")
R("diesel=carIndex===4,","diesel=carIndex===4||!!spec.diesel,")
R("range=[16,10,12,15,8.9][carIndex],","range=spec.range||[16,10,12,15,8.9][carIndex]||11,")
# --- trânsito com destino ---
R("""function nextLink(o){
 let best=null,score=-20
 for(let e of junctionGraph.get(o.e.key)||[]){
 let dot=e.s*o.e.s+e.c*o.e.c
 if(dot<-.64||o.kind===5&&e.r.quality===1)continue
 let val=1.3*dot+(e.r.name===o.e.r.name?.55:0)+Math.random()*2.05
 if(val>score){score=val;best=e}
 }
 return best
}""","""function nextLink(o){
 let best=null,score=-20,back=null
 for(let e of junctionGraph.get(o.e.key)||[]){
 let dot=e.s*o.e.s+e.c*o.e.c
 if(dot<-.64||o.kind===5&&e.r.quality===1){if(dot<-.64&&e.r===o.e.r)back=e;continue}
 let val=1.3*dot+(e.r.name===o.e.r.name?.55:0)+Math.random()*2.05+v6route(o,e)
 if(val>score){score=val;best=e}
 }
 return best||back
}""")
R("function lane(o,e){return e.r.one?(o.kind===5?.37:.32)*e.r.w:e.r.w*.465}","function lane(o,e){return (e.r.one?(o.kind===5?.37:.32)*e.r.w:e.r.w*.465)+(o.curb||0)}")
R("o.next2=nextLink({e:o.next,kind:o.kind})","o.next2=nextLink({e:o.next,kind:o.kind,dest:o.dest,chase:o.chase})")
R("let nearby=new Set;region(x,t,135,","let nearby=new Set;region(x,t,240,")
R("for(let j=0;j<150&&flow.length<21;j++){","for(let j=0;j<150&&flow.length<30;j++){")
R(" if(kind<5&&Math.random()<.16)kind=6\n"," if(kind<5&&Math.random()<.16)kind=6\n else if(kind<5&&Math.random()<.34)kind=[7,8,9,11,12,8,9][floor(Math.random()*7)]\n if(kind===12&&r.quality<2)kind=8\n if(DI&&DI.want&&Math.random()<.3)kind=DI.want\n")
R("color:kind>=5?0xffffff:vehicleColours[floor(Math.random()*vehicleColours.length)]",
  "color:[5,6,7,10].includes(kind)?0xffffff:kind===12?[0xf2f2f0,0xd9d4c4,0xbfc4c8,0xe8d9a0][floor(Math.random()*4)]:kind===9||kind===11?[0xd23a1f,0x2a6fae,0xe6c229,0x2f8f5a,0x1a1a1a,0xf2f2f0][floor(Math.random()*6)]:vehicleColours[floor(Math.random()*vehicleColours.length)]")
R("if(distance>142||distance<(elapsed<.4?15:57)||","if(distance>235||distance<(elapsed<.4?15:57)||elapsed>=.4&&distance<195&&v6seen(o.x,o.z)||")
R(" flow.push(o)\n"," flow.push(o);v6spawned(o)\n")
R("for(let j=0;j<200&&walkers.length<34;j++){","for(let j=0;j<200&&walkers.length<38;j++){")
R("if(d>104||d<(elapsed<.5?7:40)||","if(d>130||d<(elapsed<.5?7:40)||elapsed>=.5&&d<92&&v6seen(X,Z,2)||")
R("walkers.push({X,Z,u,L,r,speed:","walkers.push({want:Math.random()<.2,X,Z,u,L,r,speed:")
R("if(hypot(x-o.X,t-o.Z)>126)walkers.splice(j,1);else pedestrian(o,dt)","let dw=hypot(x-o.X,t-o.Z);if(dw>170||dw>138&&!v6seen(o.X,o.Z,2))walkers.splice(j,1);else pedestrian(o,dt)")
R("function clearTraffic(){flow.length=walkers.length=0;nextSpawn=0}","function clearTraffic(){let keep=flow.filter(o=>o.keep);flow.length=walkers.length=0;flow.push(...keep);nextSpawn=0}")
R(" let o=flow[j],r=o.e.r,bus=o.kind===5,"," let o=flow[j];if(o.static){if(v6static(o,dt))flow.splice(j,1);continue}\n let r=o.e.r,bus=o.kind===5,")
R("if(d>161||o.stall>14&&d>28){flow.splice(j,1);continue}","if(v6gone(o,d)){flow.splice(j,1);continue}")
R(" let goal=bus?9.5:r.quality===1?7.5:13.6\n goal=min(goal,turnLimit(o,r))\n"," let goal=(bus?9.5:r.quality===1?7.5:13.6)*(fleet[o.kind].cruise||1)\n goal=min(goal,turnLimit(o,r))\n goal=v6car(o,goal,dt,d)\n")
R(" follow(x,t,spec.l,yaw,hypot(vx,vt))\n for(let q of flow)if(q!==o)follow(q.x,q.z,q.len,q.a,q.v)",
  " follow(x,t,onFoot?.35:spec.l,yaw,onFoot?0:hypot(vx,vt))\n for(let q of flow)if(q!==o&&!v6skip(o,q))follow(q.x,q.z,q.len,q.a,q.v)\n v6obs(follow,o)")
R("o.v+=cl(goal-o.v,-dt*8.1,dt*(bus?1.6:2.65))","o.v+=cl(goal-o.v,-dt*8.1,dt*(bus?1.6:2.65)*(fleet[o.kind].acc||1))")
# --- pedestres que caem ---
R("function pedestrian(o,dt){\n let r=o.r","function pedestrian(o,dt){\n if(o.down>0)return fallen(o,dt)\n if(o.scared>0)v6scared(o,dt)\n let r=o.r")
R("if(near(X,Z).edge<.31||hypot(X-x,Z-t)<1.65)return","if(near(X,Z).edge<.31)return\n if(!onFoot&&hypot(X-x,Z-t)<2.1){if(hypot(vx,vt)>2.2&&DI){knock(o,vx,vt,true);addHeat(.8);sfx('door',.8);return fallen(o,0)}return}")
# --- mundo aberto: colisão com prédios e mar no lugar do muro da beira da rua ---
R(" if(nav.s&&nav.edge>1.3){\n"," if(v6world(ox,oz))touch=true\n if(false){\n")
# --- quadro principal ---
R("while(acc>=1/120&&running){step(1/120);acc-=1/120}","while(acc>=1/120&&running){(onFoot?walkStep:step)(1/120);acc-=1/120}")
R(" car.position.set(x,y-.116,-t);car.rotation.set(pitch,-yaw,roll,'YXZ')\n"," if(onFoot){v6swap(1);c=cos(yaw);s=sin(yaw)}\n car.position.set(x,y-.116,-t);car.rotation.set(pitch,-yaw,roll,'YXZ')\n")
R(" led.emissive.set(keys.s?0xff2512:0xf40d04);led.emissiveIntensity=keys.s?4:1.22\n for(let b of tailGlow)b.material.opacity=keys.s?.94:.38",
  " if(onFoot){v6swap(0);c=cos(yaw);s=sin(yaw)}\n let brk=keys.s&&!onFoot\n led.emissive.set(brk?0xff2512:0xf40d04);led.emissiveIntensity=brk?4:1.22\n for(let b of tailGlow)b.material.opacity=brk?.94:.38")
R(" gap+=max(0,spec.l-2.2)*1.75;lift+=max(0,spec.h-1.3)*.86"," if(onFoot){gap=portrait?5.6:4.5;lift=portrait?2.5:1.95}else{gap+=max(0,spec.l-2.2)*1.75;lift+=max(0,spec.h-1.3)*.86}")
R("let q=near(cam.position.x,-cam.position.z);if(q.edge>1.95){let a=(q.s?.w||3)+1.8;cam.position.x=q.X+(cam.position.x-q.X)*a/q.dist;cam.position.z=-q.Z+(cam.position.z+q.Z)*a/q.dist}","v6cam();")
R("cam.lookAt(x+4*s,y-(portrait?.81:[.56,1.16,.37][cameraMode]),-t-4*c)","cam.lookAt(x+4*s,y-(onFoot?-.3:portrait?.81:[.56,1.16,.37][cameraMode]),-t-4*c)")
R(" traffic(running?dt:0)\n"," traffic(running?dt:0);v6Draw(running?dt:0)\n")
R("$('gear').textContent=back>.33?'R':'D'+gear","$('gear').textContent=onFoot?'A PÉ ':back>.33?'R':'D'+gear")
R("effects(running?dt:0,s,c)","if(onFoot){v6swap(1);effects(0,sin(yaw),cos(yaw));v6swap(0)}else effects(running?dt:0,s,c)")
R("$('street').textContent=nav.s?.name||'Via local'","$('street').textContent=nav.edge>14?'Fora da estrada':nav.s?.name||'Via local'")
R("$('speed').textContent=Math.round(hypot(vx,vt)*3.6)","$('speed').textContent=Math.round((onFoot?abs(heroV):hypot(vx,vt))*3.6)")
R("$('surface').textContent=contacts===0?'NO AR':off?'CALÇADA':","$('surface').textContent=onFoot?(nav.edge>4?'GRAMA':nav.edge>0?'CALÇADA':'RUA'):contacts===0?'NO AR':off?(nav.edge>4?'GRAMA':'CALÇADA'):")
R(":off?'Retorne à pista  •  R para reposicionar':''",":''")
R("v5Tick(dt);islandTick(running?dt:0)","v5Tick(dt);v6Tick(running?dt:0);islandTick(running?dt:0)")
R("function reset(){vista=-1;clearTraffic();","function reset(){v6reset();vista=-1;clearTraffic();")
# --- mapas ---
R("b.save();b.translate(dx+(1500+(x-mx)*ms)*k,dy+(900-(t-mz)*ms)*k);b.rotate(yaw)","v6Map(b,u=>dx+(1500+(u-mx)*ms)*k,v=>dy+(900-(v-mz)*ms)*k,full,full?1:2.2);b.save();b.translate(dx+(1500+(x-mx)*ms)*k,dy+(900-(t-mz)*ms)*k);b.rotate(yaw)")
R("b.save();b.translate(sx(x),sy(t));b.rotate(yaw);b.scale(scale*.82,scale*.82)","v6Map(b,sx,sy,true,scale);b.save();b.translate(sx(x),sy(t));b.rotate(yaw);b.scale(scale*.82,scale*.82)")
# --- textos do menu ---
s=re.sub(r"<div id=desc>A maior ilha.*?</div>","<div id=desc>Doce Ilha: o Barão do Adoçante quer acabar com os doces da Ilha. Ande a pé, peça carros com licença, use armas de água e ajude a Tia das Balas, a Dona Clacluda e o Fábio Júnior a manter a Ilha adoçada.</div>",s,count=1)
s=re.sub(r"<div id=help>.*?</div>","<div id=help>WASD anda ou dirige　 •　 F sai, entra ou pede carro　 •　 Espaço esguicha　 •　 1-3 armas　 •　 Shift corre　 •　 C câmera　 •　 M mapa　 •　 G garagem</div>",s,count=1)
R("<button id=start>DIRIGIR</button>","<button id=start>JOGAR</button>")
R("Motor Three.js.</div></details>","Motor Three.js. Personagens inspirados em figuras populares da Ilha são homenagens fictícias e carinhosas: falas, papéis e situações do jogo são inventados.</div></details>")
add4=open('addon4.js',encoding='utf-8').read()
add4+="\n"+open('touch5.js',encoding='utf-8').read()
R("T.DefaultLoadingManager.onLoad=",add4+"\nT.DefaultLoadingManager.onLoad=")
