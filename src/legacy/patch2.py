# Segunda rodada: construções com cara da Ilha, carros melhores, som refeito.
# Executado dentro de build.py (usa s e R).

# ---------- Fachadas residenciais: janelas com grade, venezianas, basculantes ----------
a=s.index("rect('#faf9ee',0,0,256,256)")
b=s.index("for(let m=0;m<20;m++)rect('#5c463310',x+rand()*W,184,1+rand()*3,rand()*33)")
b=b+len("for(let m=0;m<20;m++)rect('#5c463310',x+rand()*W,184,1+rand()*3,rand()*33)")
s=s[:a]+r"""rect('#f6f3ec',0,0,256,256)
 for(let m=0;m<16;m++)rect('#7d6c5c0b',rand()*256,rand()*256,20+rand()*70,4+rand()*40)
 let v=(i*7+j*5+floor(rand()*2))%7
 rect('#e2ddd3',0,246,256,10);rect('#00000012',0,252,256,4)
 if(v===5){
 rect('#cfc9be',206,0,8,256);rect('#bdb7ac',206,0,8,4)
 rect('#b7b1a6',52,96,30,22);for(let k=0;k<4;k++)rect('#77726b',55,99+k*5,24,2)
 }else if(v===4){
 rect('#cbc5b9',84,42,92,64);rect('#4f6470',90,48,80,52);for(let k=0;k<4;k++)rect('#e6e4dc',90,48+k*13,80,4)
 rect('#262a2c',90,48,80,3);for(let k=96;k<170;k+=12)rect('#262a2c',k,48,3,52)
 rect('#e9ebe7',148,150,72,46);rect('#c8ccc8',148,190,72,6);for(let k=0;k<8;k++)rect('#9da29f',154,156+k*4,46,2)
 rect('#8b8f8c',212,196,4,50)
 }else{
 let X=v===6?40:58,W=v===6?176:140,Y=54,Hh=110
 rect('#d2cbbd',X-10,Y-10,W+20,Hh+14)
 let g=b.createLinearGradient(0,Y,0,Y+Hh);g.addColorStop(0,'#2a3c48');g.addColorStop(.5,'#5d7684');g.addColorStop(.52,'#2f3f48');g.addColorStop(1,'#1c262b');rect(g,X,Y,W,Hh)
 if(v===0){rect('#ecebe6',X,Y,W*.52,Hh);for(let k=0;k<Hh;k+=7)rect('#c9c8c1',X,Y+k,W*.52,2)}
 else if(v===1){for(let sd of [0,1]){let px=sd?X+W*.62:X-W*.36;rect('#7a4c2c',px,Y-2,W*.38,Hh+4);for(let k=0;k<Hh;k+=8)rect('#5c3820',px+4,Y+k,W*.38-8,3)}}
 else if(v===2){rect('#dad8d0',X,Y,W,Hh*.46);for(let k=0;k<Hh*.46;k+=6)rect('#b7b5ad',X,Y+k,W,2)}
 else if(v===3){rect(['#c96e5a','#e3c46e','#7aa3b5','#e7e1d2'][(i+j)%4],X+6,Y+6,W*.28,Hh-12);rect('#e7e1d2',X+W*.7,Y+6,W*.26,Hh-12)}
 else{rect('#c4c4b8',X+4,Y+4,W*.3,Hh-8)}
 rect('#e8e4da',X+W/2-2,Y,4,Hh)
 if(v!==1){rect('#24282a',X,Y,W,4);rect('#24282a',X,Y+Hh-4,W,4);rect('#24282a',X,Y+Hh*.5,W,3);for(let k=X+5;k<X+W;k+=13)rect('#24282a',k,Y,3,Hh)}
 rect('#a9a59e',X-14,Y+Hh+4,W+28,9);rect('#7f7c77',X-14,Y+Hh+13,W+28,3)
 }
 rect('#00000014',0,0,3,256);rect('#ffffff40',3,0,2,256)
 for(let m=0;m<10;m++)rect('#5c463310',rand()*256,168+rand()*50,1+rand()*3,rand()*30)"""+s[b:]

# ---------- Lojas: mais nomes e portas de aço ----------
R("const shopNames=['PADARIA','DROGARIA','CAFÉ DA ILHA','MERCADO','LANCHES','OFICINA','SORVETES','HORTIFRÚTI']",
  "const shopNames=['PADARIA','DROGARIA','AÇOUGUE','MERCADINHO','LANCHONETE','OFICINA','SORVETERIA','HORTIFRÚTI','BOTEQUIM','SALÃO','PET SHOP','MAT. CONSTRUÇÃO']")
R("b.fillText(shopNames[(j*4+i)%8],128,43,236)","b.fillText(shopNames[(j*4+i)%12],128,43,236)\n if((i+j)%3===0){let down=50+((i*3+j*5)%4)*35;for(let k=63;k<63+down;k+=6){rect('#a9aba6',0,k,256,4);rect('#7f827e',0,k+4,256,2)}}")

# ---------- Materiais novos: tijolo aparente e grade ----------
R("const colors=[0xffeed6,", r"""const brickTex=canvas(256,256,b=>{
 b.fillStyle='#9c8a76';b.fillRect(0,0,256,256)
 for(let r=0;r<16;r++)for(let c=-1;c<5;c++){
 let x=c*64+(r%2)*32,h=12+(r*7+c*3)%3*3
 b.fillStyle=['#b5603a','#a85432','#c2724a','#9b4a2c','#b86a44'][(r*3+c*7+64)%5];b.fillRect(x+2,r*16+2,60,13)
 b.fillStyle='#00000014';b.fillRect(x+2,r*16+11,60,4)
 }
 for(let k=0;k<26;k++){b.fillStyle='#d8cdbd30';b.fillRect(rand()*256,rand()*256,10+rand()*40,3+rand()*12)}
});brickTex.wrapS=brickTex.wrapT=T.RepeatWrapping
const brickMat=new T.MeshLambertMaterial({map:brickTex})
brickMat.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
 vec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 bool top=abs(normal.y)>.5;
 vMapUv=vec2(uv.x*(top?sc.x:abs(normal.z)>.5?sc.x:sc.z),uv.y*(top?sc.z:sc.y))*.42;`)}
const railTex=canvas(256,128,b=>{
 b.fillStyle='#fff';b.fillRect(0,0,256,10);b.fillRect(0,118,256,10);b.fillRect(0,0,8,128);b.fillRect(248,0,8,128)
 for(let x=20;x<248;x+=21)b.fillRect(x,0,6,128)
 b.fillRect(0,58,256,5)
})
const railMat=new T.MeshLambertMaterial({map:railTex,alphaTest:.5,side:T.DoubleSide})
const colors=[0xffeed6,""")

# ---------- Casas: tijolo nos morros, laje com caixa d'água, muros com portão, varandas com grade ----------
R("let y=base(x,z)-.35,f=cos(a),s=sin(a),high=n*3.07,c=choose(styles[zone]),shop=rand()<(commercial?.85:avenue?.52:modern?.08:.19)",
  "let y=base(x,z)-.35,f=cos(a),s=sin(a),high=n*3.07,c=choose(styles[zone]),shop=rand()<(commercial?.85:avenue?.52:modern?.08:.19)\n let hill=!shop&&!avenue&&w*d<170&&base(x,z)>9&&[1,2,3,4,6,7,8,12,13].includes(zone)&&rand()<.6\n if(hill){n=min(n,1+floor(rand()*3));high=n*3.07}")
R(" box(shop?retail:apartment,shop?0xffffff:c,0,1.52,0,w,3.1,d)\n if(n>1)box(apartment,c,0,3.07+(high-3.07)/2,0,w,high-3.07,d)",
  " let wallTint=hill?choose([0xffffff,0xf0e6dc,0xffe9d8]):c\n box(hill?brickMat:shop?retail:apartment,hill?wallTint:shop?0xffffff:c,0,1.52,0,w,3.1,d)\n if(n>1)box(hill?brickMat:apartment,wallTint,0,3.07+(high-3.07)/2,0,w,high-3.07,d)")
R("if(!modern&&n<4&&(historical||rand()<.65)){","if(!hill&&!modern&&n<4&&(historical||rand()<.65)){")
R(" box(solid,c,-w*.16,high+.84,d*.12,w*.43,1.6,d*.53)\n obj(solid,0x245985,x+w*.21,y+high+.71,z,1.32,1.16,1.32,0,tube)",
  """ if(!hill||rand()<.4)box(hill?brickMat:solid,hill?wallTint:c,-w*.16,high+.84,d*.12,w*.43,1.6,d*.53)
 for(let side of [-1,1]){box(hill?brickMat:solid,hill?wallTint:0xe5ddd0,0,high+.45,side*(d/2-.08),w,.7,.16);box(hill?brickMat:solid,hill?wallTint:0xe5ddd0,side*(w/2-.08),high+.45,0,.16,.7,d)}
 let tx=w*.21,tk=-d*.2
 box(solid,0x8c8a86,tx,high+.4,tk,1.5,.5,1.5)
 obj(solid,0x1d5ea8,x+f*tx-s*tk,y+high+1.25,z+s*tx+f*tk,1.25,1.15,1.25,0,tube)
 obj(solid,0x3277c4,x+f*tx-s*tk,y+high+1.88,z+s*tx+f*tk,1.42,.14,1.42,0,tube)
 if(hill)for(let cx of [-1,1])for(let ck of [-1,1])for(let r=0;r<3;r++)box(solid,0x5a4638,cx*(w/2-.25)+r*.12,high+.95,ck*(d/2-.25),.045,1.1,.045)
 if(rand()<.35){box(solid,0x8d9093,-w*.3,high+2.2,d*.3,.05,3,.05);box(solid,0x8d9093,-w*.3,high+3.3,d*.3,1.2,.04,.04);box(solid,0x8d9093,-w*.3,high+3.0,d*.3,.04,.04,.9)}""")
a=s.index(" if(n>=3&&w<33&&d<35){\n let trim=choose([0xf6f5ee,0xb9b2a1,0xc6cbd2])")
b=s.index("for(let side of [-1,1])box(solid,trim,side*w*.41,high*.5,0,.36,high,d+1.6)\n }",a)+len("for(let side of [-1,1])box(solid,trim,side*w*.41,high*.5,0,.36,high,d+1.6)\n }")
s=s[:a]+r""" let qq=near(x,z),lu=qq.s?(qq.X-x)*f+(qq.Z-z)*s:1,lk=qq.s?-(qq.X-x)*s+(qq.Z-z)*f:0,onK=abs(lk)/(d/2+.1)>abs(lu)/(w/2+.1)
 if(n>=2&&!hill&&w<34&&d<36&&rand()<.75){
 let trim=choose([0xf6f5ee,0xd9d4c8,0xc6cbd2]),rail=choose([0x2a2e31,0x2a2e31,0xeeeeea,0x5a3b28]),cnt=max(1,floor(w/3.8)),sides=d>16?[-1,1]:[lk<0?-1:1],glassRail=modern&&rand()<.6
 for(let k=1;k<n;k++)for(let side of sides)for(let i=0;i<cnt;i++){
 if(n<4&&k>1&&rand()<.3)continue
 let u=(i-(cnt-1)/2)*w/cnt,span=min(3,w/cnt-.5)
 box(solid,trim,u,k*3.07+.02,side*(d/2+.55),span+.2,.16,1.1)
 box(glassRail?pane:railMat,glassRail?0xbfd9e3:rail,u,k*3.07+.6,side*(d/2+1.07),span+.2,1.02,.05)
 for(let e of [-1,1])box(railMat,rail,u+e*(span/2+.08),k*3.07+.6,side*(d/2+.58),.05,1.02,1)
 box(solid,0x6b5a48,u,k*3.07+1.15,side*(d/2+.03),span*.55,2.1,.06)
 }}
 if(!shop&&n<=3&&qq.s){
 let ax=onK?lk:lu,half=onK?d/2:w/2,len=onK?w:d,wall=abs(ax)-qq.s.w-2.45,sg=ax<0?-1:1
 if(wall-half>.8&&wall-half<10){
 let mc=hill?0xffffff:choose([0xf3efe6,0xe6d8bf,c,0xd9e2df,0xf0e2c8,0xe9c9a8]),H=1.6+rand()*.7,L=len+1.2,mm=hill?brickMat:solid
 function piece2(m,col,along,out,W,Hh,D,v=.35+H-Hh/2){onK?box(m,col,along,v,sg*out,W,Hh,D):box(m,col,sg*out,v,along,D,Hh,W)}
 let gate=(rand()-.5)*(L-4),gw=min(3,L*.4)
 let l1=(gate-gw/2)-(-L/2),l2=L/2-(gate+gw/2)
 if(l1>.2)piece2(mm,mc,-L/2+l1/2,wall,l1,H+1.2,.2)
 if(l2>.2)piece2(mm,mc,L/2-l2/2,wall,l2,H+1.2,.2)
 piece2(rand()<.5?railMat:solid,choose([0x2f3437,0x3c4146,0x5b3d2a,0xe9e9e4]),gate,wall+.02,gw,H+.25,.07,.35+H-(H+.25)/2-.35)
 for(let e of [-1,1]){piece2(solid,0xe4ded2,gate+e*(gw/2+.15),wall,.3,H+1.35,.3);piece2(mm,mc,e*(L/2-.1),(half+wall)/2,.2,H+1.2,wall-half)}
 piece2(solid,0xd8d2c6,-L/2+l1/2,wall,max(.2,l1),.08,.3,.35+H+.04)
 piece2(solid,0xd8d2c6,L/2-l2/2,wall,max(.2,l2),.08,.3,.35+H+.04)
 }}"""+s[b:]

# ---------- Carros: carroceria arredondada, rodas melhores, táxi amarelo ----------
R("let {w,l,r,ax,h}=fleet[index],bus=index===5,van=index===4||bus,sed=index===2,rs=index===3",
  "let {w,l,r,ax,h}=fleet[index],bus=index===5,van=index===4||bus,sed=index===2||index===6,rs=index===3,taxi=index===6")
R("C.set(c==='paint'?0xffffff:","C.set(c==='paint'?(taxi&&npc?0xf5c518:0xffffff):")
R("panels('paint',[[.17,w-.105,-l+.126,l-.115,.168],[.28,w-.025,-l,l,.156],[waist-.234,w,-l+.016,l-.02,.167],[waist-.09,w-.015,-l+.071,l-.041,.164],[waist,w-.058,front-.025,rear+.018,.121]])",
  "panels('paint',[[.13,w-.13,-l+.2,l-.17,.26],[.2,w-.05,-l+.06,l-.05,.27],[.3,w-.012,-l+.008,l-.008,.27],[.42,w,-l,l,.27],[waist-.2,w,-l+.012,l-.012,.27],[waist-.11,w-.012,-l+.045,l-.03,.26],[waist-.05,w-.03,-l+.11,l-.07,.24],[waist-.016,w-.048,max(-l+.14,min(-l+.22,front-.06)),min(l-.1,rear+.07),.21],[waist,w-.062,front-.03,rear+.018,.18]])")
R("panels('glass',[[waist-.025,w-.046,front,rear,.12],[h-.084,roofW,topF,topR,.113]])",
  "panels('glass',[[waist-.025,w-.046,front,rear,.13],[h-.084,roofW,topF,topR,.12]])")
R("panels(rs?dark:'paint',[[h-.105,roofW+.027,topF-.045,topR+.047,.13],[h-.026,roofW,topF,topR,.17],[h,roofW*.89,topF+.127,topR-.088,.143]])",
  "panels(rs?dark:'paint',[[h-.105,roofW+.027,topF-.045,topR+.047,.14],[h-.035,roofW,topF+.005,topR-.005,.18],[h,roofW*.88,topF+.13,topR-.09,.16]])")
R("let g=new T.CylinderGeometry(r,r,.248,12);g.rotateZ(PI/2)",
  "let g=new T.CylinderGeometry(r,r,.248,22);g.rotateZ(PI/2);let hub=new T.CylinderGeometry(r*.62,r*.62,.03,18);hub.rotateZ(PI/2)")
R("piece(g,0x141517,i*(w-.084),r,j*ax,1,1,1);piece(g,0xbbbdbe,i*(w-.064),r,j*ax,1,.59,.59)",
  "piece(g,0x141517,i*(w-.084),r,j*ax,1,1,1);piece(g,0x2a2b2d,i*(w-.07),r,j*ax,1,.8,.8);piece(hub,0xc4c7c9,i*(w+.05),r,j*ax,1,1,1);piece(hub,0x6c7073,i*(w+.056),r,j*ax,1,.3,.3)")
R(" let root=new T.Group\n for(let [c,d] of data){",
  " if(taxi){for(let s of [-1,1])box(0x1d4fa0,s*(w+.007),waist-.17,0,.02,.11,1.75*l);box(0xf4f4ef,0,h+.08,(topF+topR)/2,.56,.15,.24);box(0x1d4fa0,0,h+.08,(topF+topR)/2,.58,.05,.26)}\n for(let s of [-1,1])for(let f of [-.25,.35])box(0x9ea3a7,s*(w+.012),waist-.2,f*l,.02,.03,.16)\n box(0xf2f2ee,0,.36,-l-.03,.5,.13,.02);box(0x1d3c7a,-.22,.36,-l-.042,.06,.13,.01)\n let root=new T.Group\n for(let [c,d] of data){")
R("{name:'Linha 321',w:1.245,l:5.15,r:.49,ax:3,h:3.13}\n]","{name:'Linha 321',w:1.245,l:5.15,r:.49,ax:3,h:3.13}\n]\nfleet[6]={...fleet[2],name:'Táxi'}")
R("for(let i=1;i<=5;i++)pool(i,vehicle(i,true),","for(let i of [1,2,3,4,5,6])pool(i,vehicle(i,true),")
R("let kind=(j===0||Math.random()<.14)&&r.quality>1?5:1+floor(Math.random()*4)",
  "let kind=(j===0||Math.random()<.14)&&r.quality>1?5:1+floor(Math.random()*4)\n if(kind<5&&Math.random()<.16)kind=6")
R("color:kind===5?0xffffff:","color:kind>=5?0xffffff:")
R("let vehicleColours=[0xebebeb,0xd4cebe,0xc0c7d0,0xa32417,0x155785,0x6d7980,0x414857,0xedbd3d]",
  "let vehicleColours=[0xf2f2f0,0xf2f2f0,0xbfc4c8,0xa9aeb2,0x6d7378,0x2b2e33,0x18191b,0x8e1c14,0x1c3f6e,0x6e4a2e]")

# ---------- Som: menos camadas de ruído, filtro no motor, volume menor ----------
R("id=effects value=74","id=effects value=55")
R("id=music value=42","id=music value=28")
R("<button id=pause aria-label=\"Pausar\">","<button id=mute aria-label=\"Som\" title=\"Som (N)\">SOM</button> <button id=pause aria-label=\"Pausar\">")
R("let ac,motor,mix,bgm,noiseBuffer,","let engineBus,muted=false,ac,motor,mix,bgm,noiseBuffer,")
R("mix=gainTo(engineMeter,0);motor=gainTo(mix,.7);bgm=gainTo(mix,.18)",
  "mix=gainTo(engineMeter,0);motor=gainTo(mix,.7);bgm=gainTo(mix,.18);engineBus=ac.createBiquadFilter();engineBus.type='lowpass';engineBus.Q.value=.7;engineBus.frequency.value=600;engineBus.connect(motor)")
R("let o=ac.createOscillator(),g=gainTo(motor,0)\n o.connect(g);o.start();engines.push({o,g})",
  "let o=ac.createOscillator(),g=gainTo(engineBus,0)\n o.connect(g);o.start();engines.push({o,g})")
R("[[330,1.6],[1200,1],[84,1.3],[2210,8],[380,1],[175,1.4],[120,1.76]]","[[300,1.1],[900,.8],[84,1.1],[1500,3],[380,1],[160,1.2],[120,1.4]]")
R("let mag=(k%2?.88:.58)*Math.exp(-k/(diesel?8:carIndex===0?6:4))/sqrt(k)",
  "let mag=(k%2?.9:.62)*Math.exp(-k/(diesel?5:carIndex===0?4.5:3))/k")
R("gas=.42+.5*load+.22*rpm/spec.red","gas=.3+.45*load+.25*rpm/spec.red")
R("amp=[.166,.058,.047,.086]","amp=[.13,.05,.022,.1]")
R("target(g.gain,amp[i]*gas*(diesel&&i===1?1.5:1))})",
  "target(g.gain,amp[i]*gas*(diesel&&i===1?1.5:1))})\n target(engineBus.frequency,220+1900*(rpm/spec.red)*(.4+.6*load),.08)")
R("skid=cl(wheelSlip*.23-.18,0,1)","skid=cl(wheelSlip*.2-.32,0,1)")
R("let gains=[.066+gas*.13,roll*.115,roll*(local?.38:.18),skid*.21,off?roll*.25:roll*.032,min(.94,roadShock+hitPower),proximity*.24]",
  "let gains=[.016+gas*.04,roll*.04,roll*(local?.16:.065),skid*.08,off?roll*.11:roll*.012,min(.4,(roadShock+hitPower)*.5),proximity*.12]")
R("if(gains[5]>.12)","if(gains[5]>.06)")
R("target(mix.gain,running?.84:0,.045)","target(mix.gain,running&&!muted?.8:0,.045)")
R("target(bgm.gain,+$('music').value*.0038)","target(bgm.gain,+$('music').value*.0024)")
R("target(motor.gain,+$('effects').value*.009)","target(motor.gain,+$('effects').value*.0065)")
R("amp.gain.setValueAtTime(beat%2?.031:.015,now)","amp.gain.setValueAtTime(beat%2?.011:.005,now)")
R("let slope=b-a;box('paint',s*(roofW+w-.035)/2,waist+height/2,(a+b)*.5,.098,hypot(height,slope)+.063,.125,",
  "let slope=b-a;box('paint',s*(roofW+w-.05)/2,waist+height/2,(a+b)*.5,.06,hypot(height,slope)+.02,.075,")

# ---------- Favelas ----------
R("for(let home of city.homes)bucket(cell(...home)).homes.push(home)",
  open('/tmp/claude-0/s/286643540832/favelas.js',encoding='utf-8').read()+"\nfor(let home of city.homes)bucket(cell(...home)).homes.push(home)")
R("for(let [x,z,w,d,a,n,zone=0] of q.homes){\n if(reserved(x,z))continue",
  "for(let [x,z,w,d,a,n,zone=0,fav=0] of q.homes){\n if(reserved(x,z))continue\n if(fav){favHouse(obj,x,z,w,d,a,n,fav);continue}")
R("[1,2,3,4,6,7,8,12,13].includes(zone)&&rand()<.6","[1,2,3,4,6,7,8,12,13].includes(zone)&&rand()<.22")
R(" for(let i=0;i<stops.length;i++){\n let [,X,Z]=stops[i];if(mapView.zoom<2&&i>7)continue",
  " for(let f of favelas){let cx=0,cz=0;f.poly.forEach(p=>{cx+=p[0];cz+=p[1]});label(f.name,sx(cx/f.poly.length),sy(cz/f.poly.length),'#ffc49a',10)}\n for(let i=0;i<stops.length;i++){\n let [,X,Z]=stops[i];if(mapView.zoom<2&&i>7)continue")
R("b.fillStyle='black';b.fillRect(gx-257,gz-257,514,514);airfield(b)","b.fillStyle='black';b.fillRect(gx-257,gz-257,514,514);airfield(b);favGround(b)")
R("furniture(obj,e,u,x,y,z,a,side);if(beach||rand()<.51){","furniture(obj,e,u,x,y,z,a,side);if(beach||rand()<(favelaAt(x,z)?.07:.51)){")
