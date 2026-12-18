# v5 patches (run after addon insertion)
R("for(let [n,w,quality,one,pts] of city.roads){","smoothRoads()\nfor(let [n,w,quality,one,pts] of city.roads){")
R(""" for(let r of list)line(r,0,'#287000',2*r.w+4.7)
 for(let r of list)line(r,0,'#280000',2*r.w+4.15)
 for(let r of list)line(r,0,'#27de00',2*r.w+.7)
 for(let r of list)line(r,0,r.quality===1?'#9c0000':'#560000',2*r.w)""",""" let corners=filletArms(list),seg=(c,wd)=>list.map(r=>[typeof c==='function'?c(r):c,wd(r),r.x,r.z,r.X,r.Z])
 strokeBatch(b,seg('#287000',r=>2*r.w+4.7));fillets(b,corners,2.35,()=>'#287000')
 strokeBatch(b,seg('#280000',r=>2*r.w+4.15));fillets(b,corners,2.075,()=>'#280000')
 strokeBatch(b,seg('#27de00',r=>2*r.w+.7));fillets(b,corners,.35,()=>'#27de00')
 strokeBatch(b,seg(r=>r.quality===1?'#9c0000':'#560000',r=>2*r.w));fillets(b,corners,0,q=>q===1?'#9c0000':'#560000')""")
R(""" b.lineCap='butt'
 for(let r of list){
 let j=junctions.get(r.x+','+r.z)>2,k=junctions.get(r.X+','+r.Z)>2
 let lo=j?5:0,hi=r.len-(k?5:0)
 if(hi-lo<.4)continue
 let red=r.quality===1?'9c':'56'
 for(let i of [-1,1])line(r,i*r.w*.51,'#'+red+'5100',.36,lo,hi)
 }
 for(let X=gx-288;X<=gx+288;X+=48)for(let Z=gz-288;Z<=gz+288;Z+=48){
 for(let [x,z,w,d,a] of at(X,Z)?.homes||[]){
 b.save();b.translate(x,z);b.rotate(a);b.fillStyle='#001500';b.fillRect(-w/2-1.2,-d/2-1.2,w+2.4,d+2.4);b.fillStyle='#007700';b.fillRect(-w/2-.6,-d/2-.6,w+1.2,d+1.2);b.restore()
 }
 }""",""" b.lineCap='butt';let edges=[]
 for(let r of list){
 let j=junctions.get(r.x+','+r.z)>2,k=junctions.get(r.X+','+r.Z)>2
 let lo=j?5:0,hi=r.len-(k?5:0)
 if(hi-lo<.4)continue
 let red=r.quality===1?'9c':'56'
 for(let i of [-1,1]){let u=i*r.w*.51;edges.push(['#'+red+'5100',.36,r.x+r.sin*lo+r.cos*u,r.z+r.cos*lo-r.sin*u,r.x+r.sin*hi+r.cos*u,r.z+r.cos*hi-r.sin*u])}
 }
 strokeBatch(b,edges)
 let hs=[]
 for(let X=gx-288;X<=gx+288;X+=48)for(let Z=gz-288;Z<=gz+288;Z+=48)for(let h of at(X,Z)?.homes||[])hs.push(h)
 for(let [pad,col] of [[1.2,'#001500'],[.6,'#007700']]){
 b.fillStyle=col;b.beginPath()
 for(let [x,z,w,d,a] of hs){let c=cos(a),s=sin(a),W=w/2+pad,D=d/2+pad;b.moveTo(x-W*c+D*s,z-W*s-D*c);b.lineTo(x+W*c+D*s,z+W*s-D*c);b.lineTo(x+W*c-D*s,z+W*s+D*c);b.lineTo(x-W*c-D*s,z-W*s+D*c);b.closePath()}
 b.fill()
 }""")
R("function aimCar(o,dt){","function aimCarOld(o,dt){")
R("function blocked(){","function blockedOld(){")
R("function stream(){\n","function streamOld(){\n")
R("if(o.next&&o.next.s*o.e.s+o.next.c*o.e.c<.83&&r.len-o.u<10)goal=min(5,goal)","goal=min(goal,turnLimit(o,r))")
R("o.u-=r.len;o.e=o.next;o.next=nextLink(o);o.stopped=false","o.u-=r.len;o.back=o.cvFor===o.next?o.cv:null;o.e=o.next;o.next=o.n2For===o.e?o.next2:nextLink(o);o.stopped=false")
R("function trafficPaint(list){","function trafficPaintOld(list){")
R(" aimCar(o,dt)\n let X=o.x,Z=o.z,"," aimCar(o,dt);kick(o,dt)\n let X=o.x+o.kx,Z=o.z+o.kz,")
R("put(crowd.get(o.kind),o.color,X,(Y*2+F+B)*.25+.013,Z,1,1,1,-o.a,atan2(F-B,2*l))","put(crowd.get(o.kind),o.color,X,(Y*2+F+B)*.25+.013,Z,1,1,1,-(o.a+o.ks),atan2(F-B,2*l),o.roll||0)")
R(""" let nav=near(x,t)
 if(nav.edge>1.06||blocked()){hitPower=cl(V*.08,0,1);
 x=ox;t=oz;vx*=-.24;vt*=-.24;ry*=.33
 }else km+=hypot(x-ox,t-oz)*.001""",""" collide(ox,oz,V)""")
R("keys.w?spec.power/(1+abs(u)*.032):0","keys.w?spec.power*(1-.35*damage)/(1+abs(u)*.032):0")
R("steer+=(spec.turn*((keys.d?1:0)-(keys.a?1:0))/(1+.0065*u*u)-steer)*dt*9","steer+=(spec.turn*((keys.d?1:0)-(keys.a?1:0)+damage*pull*(V>2?1:0))/(1+.0065*u*u)-steer)*dt*9")
R("function pause(){if(running){vista=-1;","function pause(){if(running){repairCar();vista=-1;")
R("if(window.ready){\n vx=vt=vy=rp=rr=ry=steer=spin=0;seat()","if(window.ready){repairCar()\n vx=vt=vy=rp=rr=ry=steer=spin=0;seat()")
R(" islandTick(running?dt:0)\n ren.render(scene,cam)"," v5Tick(dt);islandTick(running?dt:0)\n ren.render(scene,cam)")
R("scene.fog=new T.FogExp2(0xc0d2da,.0092)","scene.fog=new T.FogExp2(0xc0d2da,.0052)")
R("scene.fog.density=vista>=0?.0032:.0092","scene.fog.density=vista>=0?.0032:.0052")
R("ren.setPixelRatio(min(devicePixelRatio,Math.sqrt(1572864/(innerWidth*innerHeight)),1.75))","ren.setPixelRatio(min(devicePixelRatio,Math.sqrt(1572864/(innerWidth*innerHeight)),1.75)*(window.gq||1))")
# sound: metal scraping
R("let roll=cl(V/19,0,1),skid=cl(wheelSlip*.2-.32,0,1)","let roll=cl(V/19,0,1),skid=cl(wheelSlip*.2-.32,0,1),grind=cl((scrape-1.5)*.08,0,1)")
R("skid*.08,off?roll","skid*.08+grind*.06,off?roll")
R("target(noises[3].f.frequency,1230+630*skid+50*sin(now*28))","target(noises[3].f.frequency,grind>skid?2300+500*grind+180*sin(now*53):1230+630*skid+50*sin(now*28))")
# bairros e lojas
R("let commercial=avenue&&[2,6,9,12].includes(zone),modern=[0,7,10].includes(zone)","let commercial=avenue&&[2,3,6,9,12].includes(zone),jg=zone===0&&!fav?jgPlan(x,z,n,w,d,avenue):null,modern=jg?jg.tower:[0,7,10].includes(zone);if(jg)n=jg.n")
R("if([1,12].includes(zone)&&!avenue)n=min(n,3)","let conj=zone===1&&!avenue&&!fav&&w*d>=140&&w*d<900&&w<40&&d<40&&rand()<.75;if(conj)n=4;else if([1,12].includes(zone)&&!avenue)n=min(n,3)")
R(" if(hill){n=min(n,1+floor(rand()*3));high=n*3.07}\n"," if(hill){n=min(n,1+floor(rand()*3));high=n*3.07}\n if(jg&&(!jg.tower||!avenue))shop=false\n if(jg)c=jg.tower?[0xf2f2ee,0xe6e2da,0xd9dde0,0xece4d6,0xe9e1cf][floor(rand()*5)]:[0xf4efe6,0xf1e3c6,0xe9d3b0,0xf3d9c4,0xdfe8ea,0xe8e0d0,0xf6f0d8][floor(rand()*7)]\n let market=shop&&avenue&&w*d>=380&&w<60&&d<60;if(market){n=min(n,2);high=n*3.07}\n if(conj){shop=false;c=[0xeae0c9,0xe2d6bb,0xdcd5c6][floor(abs(x*.07+z*.03))%3]}\n")
R("if(!hill&&!modern&&n<4&&(historical||rand()<.65)){","if(!hill&&!market&&!modern&&n<4&&(historical||rand()<.65)){")
R(" if(zone===12||zone===1){\n box(solid,0xad5037,w*.26,high+.45,d*.1,w*.31,1,d*.39)\n }\n"," if(zone===12||zone===1){\n box(solid,0xad5037,w*.26,high+.45,d*.1,w*.31,1,d*.39)\n }\n if(conj)for(let j of [-1,1]){box(solid,0xf4efe4,0,high/2+.1,j*(d/2+.2),2.3,high+.4,.4);for(let k=0;k<4;k++)box(solid,0x6d6a63,0,k*3.07+1.9,j*(d/2+.42),1.1,.7,.05)}\n")
R(" if(shop)box(solid,choose([0x136c72,0xbc4433,0xc5832e]),0,2.52,0,w+.38,.13,d+1.9)\n let qq=near(x,z),lu=qq.s?(qq.X-x)*f+(qq.Z-z)*s:1,lk=qq.s?-(qq.X-x)*s+(qq.Z-z)*f:0,onK=abs(lk)/(d/2+.1)>abs(lu)/(w/2+.1)\n",
  " let qq=near(x,z),lu=qq.s?(qq.X-x)*f+(qq.Z-z)*s:1,lk=qq.s?-(qq.X-x)*s+(qq.Z-z)*f:0,onK=abs(lk)/(d/2+.1)>abs(lu)/(w/2+.1)\n if(shop)shopFront(obj,box,x,y,z,w,d,a,n,high,qq,lu,lk,onK,market,choose)\n")
R("if(n>=2&&!hill&&w<34&&d<36&&rand()<.75){","if(n>=2&&!hill&&!conj&&!market&&w<34&&d<36&&rand()<.75){")
R("H=1.6+rand()*.7,L=len+1.2","H=(zone===0?2.3:1.6)+rand()*.7,L=len+1.2")
R(" piece2(solid,0xd8d2c6,L/2-l2/2,wall,max(.2,l2),.08,.3,.35+H+.04)\n"," piece2(solid,0xd8d2c6,L/2-l2/2,wall,max(.2,l2),.08,.3,.35+H+.04)\n if(zone===0)richYard(piece2,L,l1,l2,gate,gw,wall,half,H)\n")
R("furniture(obj,e,u,x,y,z,a,side);if(beach||rand()<(favelaAt(x,z)?.07:.51)){",
  "furniture(obj,e,u,x,y,z,a,side);extraStreet(obj,e,u,x,y,z,a,side);let tr=rand(),fv=favelaAt(x,z);if(!beach&&!fv&&tr<.36&&e.quality<3){amendoeira(obj,x,y,z)}else if(beach||tr<(fv?.07:.5)){")
R("let lastBlock=''",open('addon3.js',encoding='utf-8').read()+"\nlet lastBlock=''")
R(" box(hill?brickMat:shop?retail:apartment,hill?wallTint:shop?0xffffff:c,0,1.52,0,w,3.1,d)\n",
 " if(jg&&jg.tower&&!shop){box(solid,0x55595e,0,1.52,0,w*.74,3.1,d*.74);for(let px of [-1,1])for(let pk of [-1,1])box(solid,0xeceae4,px*(w/2-.3),1.52,pk*(d/2-.3),.5,3.1,.5);box(solid,0xdcd8cf,0,3.02,0,w,.16,d)}\n else box(hill?brickMat:shop?retail:apartment,hill?wallTint:shop?0xffffff:c,0,1.52,0,w,3.1,d)\n")
R(" if(historical){\n for(let side of [-1,1]){"," if(jg&&jg.tower){box(solid,c,w*.12,high+1.6,-d*.1,w*.56,3.1,d*.5);box(pane,0x9cc4d3,w*.12,high+1.5,-d*.1+d*.25+.03,w*.5,2.4,.06);for(let k=0;k<5;k++)box(solid,0x7a5a3c,w*.12+(k-2)*w*.11,high+2.75,d*.22,.12,.12,d*.42);for(let e of [-1,1])box(solid,0xeceae4,w*.12+e*w*.24,high+1.4,d*.41,.16,2.7,.16)}\n if(historical){\n for(let side of [-1,1]){")
R("if(!shop&&n<=3&&qq.s){","if(!shop&&(n<=3||jg)&&qq.s){")
