// ===================== v15: rede de ônibus, planejador de viagem, correr, estresse, diversão e lata-velha =====================
const BUS_MS=11,BUS_DWELL=12,BUS_FARE15=4.7,BU_MIN=150
const fareTxt=()=>'R$ 4,70'
const gmin=s=>s*CLK.scale/SCHED/60   // segundos de rua → minutos do relógio da Ilha (modo vida)
const BUS_LINES=[
 ['901','Bica ⇄ Cocotá',['bica','galeaoEstr','cacuia','cocota'],15],
 ['902','Galeão ⇄ Cocotá',['galeao','aviao','jg','galeaoEstr','cacuia','cocota'],20],
 ['903','Ribeira ⇄ Jardim Guanabara',['ribeira','zumbi','pitang','bandeira','cacuia','galeaoEstr','jg'],15],
 ['904','Freguesia ⇄ Ilha Plaza',['ajuda','bancarios','paranapua','dende','plaza'],15],
 ['905','Bancários ⇄ Praia da Bica',['bancarios','paranapua','cocota','cacuia','bica'],20],
 ['906','Moneró ⇄ Ribeira',['monero','dende','paranapua','cocota','bandeira','pitang','ribeira'],20],
 ['907','Circular Jardim Guanabara',['jg','luso','plaza','galeaoEstr','bica','jg'],12],
 ['908','Dendê ⇄ Galeão',['dende','plaza','luso','aviao','galeao'],20],
 ['909','Cocotá ⇄ Praia do Zumbi',['cocota','bandeira','pitang','zumbi'],15],
 ['910','Freguesia ⇄ Galeão',['ajuda','paranapua','galeaoEstr','aviao','galeao'],25],
 ['911','Praia da Bica ⇄ Moneró',['bica','galeaoEstr','plaza','monero'],15],
 ['912','Cacuia ⇄ Freguesia',['cacuia','cocota','paranapua','bancarios','ajuda'],20],
 ['913','Luso ⇄ Ribeira',['luso','jg','galeaoEstr','cacuia','pitang','ribeira'],20],
 ['914','Moneró ⇄ Freguesia',['monero','dende','bancarios','ajuda'],20]
]
var NET=null
function netBuild(){
 if(NET)return NET.ok?NET:null
 NET={ok:false,lines:[],nodes:[]}
 let N=NET,T0=performance.now()
 const nodeAt=(X,Z)=>{for(let n of N.nodes)if(hypot(n.cx-X,n.cz-Z)<110)return n
  let q=near(X,Z,true),nm=q&&q.s&&q.s.name?q.s.name:'',n={id:N.nodes.length,cx:X,cz:Z,X,Z,a:0,name:nm||'Ponto',lines:[]};N.nodes.push(n);return n}
 BUS_LINES.forEach(([num,name,wps,freq],li)=>{
  let pts=[],segEnd=[]
  for(let i=0;i+1<wps.length;i++){
   let a,b;try{a=spot(wps[i]);b=spot(wps[i+1])}catch(e){continue}
   let rt=carRoute([a.X,a.Z],[b.X,b.Z]);if(!rt){pts.push([a.X,a.Z],[b.X,b.Z])}
   else rt.edges.forEach((e,k)=>{let ua=k===0?rt.u0:0,ub=k===rt.edges.length-1?rt.du:e.r.len;pts.push(pointOn(e,ua,0),pointOn(e,ub,0))})
   segEnd.push(pts.length-1)
  }
  // distâncias acumuladas
  let P=[],cum=[],segD=[0]
  for(let p of pts){if(P.length&&hypot(p[0]-P[P.length-1][0],p[1]-P[P.length-1][1])<.5)continue;P.push(p)}
  for(let i=0;i<P.length;i++)cum.push(i?cum[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]):0)
  let len=cum[cum.length-1]||1
  // pontos de parada a cada ~380 m (e nas pontas)
  let L={li,num,name,wps,pts:P,cum,len,freq,off:floor(hh(li,3,77)*freq),stops:[]},n=max(1,Math.round(len/380))
  for(let k=0;k<=n;k++){
   let d=len*k/n,[X,Z,dx,dz]=lineAt(L,d),nd=nodeAt(X,Z)
   if(L.stops.length&&L.stops[L.stops.length-1].n===nd.id)continue
   if(!nd.lines.includes(li))nd.lines.push(li)
   if(nd.lines.length===1){
    // a placa fica na calçada, à direita do sentido da linha
    let q=near(X,Z),w=q&&q.s?q.s.w:4,px=dz,pz=-dx,sx=X+px*(w+.9),sz=Z+pz*(w+.9)
    if(base(sx,sz)<.2){sx=X-px*(w+.9);sz=Z-pz*(w+.9);px=-px;pz=-pz}
    nd.X=sx;nd.Z=sz;nd.a=atan2(-px,-pz)
   }
   L.stops.push({n:nd.id,d})
  }
  // distância de cada ponto da rota (waypoint) ao longo da linha, para os ônibus do trânsito
  let wpD=[],ix=0
  for(let id of wps){let sp;try{sp=spot(id)}catch(e){wpD.push(wpD.length?wpD[wpD.length-1]:0);continue}
   let bi=ix,bd=1e9;for(let i=ix;i<P.length;i++){let dd=hypot(P[i][0]-sp.X,P[i][1]-sp.Z);if(dd<bd){bd=dd;bi=i}}
   ix=bi;wpD.push(cum[bi])}
  wpD[0]=0;wpD[wpD.length-1]=len;L.wpD=wpD
  N.lines.push(L)
 })
 // baldeação: pontos a até 160 m um do outro
 for(let n of N.nodes)n.xf=N.nodes.filter(m=>hypot(m.X-n.X,m.Z-n.Z)<160).map(m=>m.id)
 N.ok=N.lines.length>0;N.ms=Math.round(performance.now()-T0)
 return N.ok?N:null
}
function lineAt(L,d){
 let c=L.cum,P=L.pts,lo=0,hi=c.length-1
 while(hi-lo>1){let m=(lo+hi)>>1;if(c[m]<=d)lo=m;else hi=m}
 let a=P[lo],b=P[hi],sl=(c[hi]-c[lo])||1,f=cl((d-c[lo])/sl,0,1),dx=(b[0]-a[0])/sl,dz=(b[1]-a[1])/sl
 return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,dx,dz]
}
// quando o ônibus da linha L, no sentido dir, passa no ponto de índice i depois do minuto t (relógio absoluto)
function busAt(L,dir,i,t){
 let S=L.stops,d=dir?L.len-S[i].d:S[i].d,ns=dir?S.length-1-i:i
 let ts=gmin(d/BUS_MS+ns*BUS_DWELL),base=L.off+(dir?L.freq/2:0)+ts
 let k=Math.ceil((t-base)/L.freq);return base+k*L.freq
}
function rideMin(L,i,j){return gmin(abs(L.stops[j].d-L.stops[i].d)/BUS_MS+abs(j-i)*BUS_DWELL)}
function absNow(){return CLK.day*1440+CLK.min}
function clockAbs(m){return clockTxt(((m%1440)+1440)%1440)}
function nodeTxt(n){return 'ponto da '+n.name.replace(/^(Rua|Estrada|Avenida|Praia|Travessa|Praça|Ladeira)\b/,m=>m)}
// ---------- planejador: andar, ônibus (até uma baldeação), andar ----------
function planBus(O,D,maxOpts){
 let N=netBuild();if(!N)return []
 let now=absNow(),WK=WALK_MS,nO=new Map,nD=new Map
 for(let n of N.nodes){let a=hypot(n.X-O[0],n.Z-O[1]),b=hypot(n.X-D[0],n.Z-D[1]);if(a<950)nO.set(n.id,a);if(b<950)nD.set(n.id,b)}
 let out=[]
 let dd=hypot(D[0]-O[0],D[1]-O[1])
 const push=o=>{if(o.walk>dd*.8)return;o.total=o.arr-now;out.push(o)}
 for(let L of N.lines){
  let S=L.stops
  for(let i=0;i<S.length;i++){
   if(!nO.has(S[i].n))continue
   let w1=nO.get(S[i].n),tA=now+gmin(w1/WK)
   for(let dir=0;dir<2;dir++){
    let dep=busAt(L,dir,i,tA)
    for(let j=dir?i-1:i+1;dir?j>=0:j<S.length;j+=dir?-1:1){
     let tOff=dep+rideMin(L,i,j),nj=S[j].n
     if(nD.has(nj)){let w2=nD.get(nj);push({legs:[{k:'walk',to:S[i].n,m:w1},{k:'bus',L:L.li,dir,i,j,dep,arr:tOff},{k:'walk',to:-1,m:w2}],arr:tOff+gmin(w2/WK),walk:w1+w2,fare:1})}
     // baldeação
     for(let x2 of N.nodes[nj].xf){let xn=N.nodes[x2],tw=hypot(xn.X-N.nodes[nj].X,xn.Z-N.nodes[nj].Z)
      for(let l2 of xn.lines){if(l2===L.li)continue;let L2=N.lines[l2],S2=L2.stops
       for(let m=0;m<S2.length;m++){if(S2[m].n!==x2)continue
        for(let dir2=0;dir2<2;dir2++){let dep2=null
         for(let q=dir2?m-1:m+1;dir2?q>=0:q<S2.length;q+=dir2?-1:1){
          if(!nD.has(S2[q].n))continue
          dep2=dep2??busAt(L2,dir2,m,tOff+gmin(tw/WK)+1)
          let a2=dep2+rideMin(L2,m,q),w2=nD.get(S2[q].n)
          push({legs:[{k:'walk',to:S[i].n,m:w1},{k:'bus',L:L.li,dir,i,j,dep,arr:tOff},{k:'walk',to:x2,m:tw},{k:'bus',L:l2,dir:dir2,i:m,j:q,dep:dep2,arr:a2},{k:'walk',to:-1,m:w2}],arr:a2+gmin(w2/WK),walk:w1+tw+w2,fare:1})
         }}}}}
    }
   }
  }
 }
 // melhores, sem repetir a mesma combinação de linhas
 out.sort((a,b)=>a.total+a.walk*.004-(b.total+b.walk*.004))
 let seen=new Set,res=[]
 for(let o of out){let key=o.legs.filter(l=>l.k==='bus').map(l=>l.L+'/'+l.dir).join('+');if(seen.has(key))continue;seen.add(key);res.push(o);if(res.length>=(maxOpts||3))break}
 return res
}
function optTxt(o,short){
 let N=NET,s=[],bus=o.legs.filter(l=>l.k==='bus')
 for(let l of o.legs){
  if(l.k==='walk'){if(l.m>25)s.push('🚶 '+kmTxt(l.m)+(l.to>=0?' até o '+nodeTxt(N.nodes[l.to]):' até o destino'))}
  else{let L=N.lines[l.L],a=N.nodes[L.stops[l.i].n],b=N.nodes[L.stops[l.j].n]
   s.push('🚌 '+L.num+' ('+L.name+(l.dir?' · volta':'')+') às '+clockAbs(l.dep)+(short?'':' · '+abs(l.j-l.i)+(abs(l.j-l.i)>1?' pontos':' ponto')+', desce no '+nodeTxt(b)))}
 }
 return s.join(' → ')+' · chega '+clockAbs(o.arr)+' ('+Math.round(o.total)+' min) · '+fareTxt()+(bus.length>1?' (bilhete único)':'')
}
// ---------- como ir: a pé, de bicicleta ou de ônibus ----------
function modoMenu(X,Z,label){
 let d=hypot(X-x,Z-t),V=VIDA,o=[]
 let pe=gmin(d*1.25/(bikeOn()?6.2:WALK_MS))
 o.push({t:(bikeOn()?'🚲 De bicicleta':'🚶 A pé')+' · '+kmTxt(d*1.25)+' · ~'+Math.round(pe)+' min (rota no GPS)',fn:()=>{}})
 if(V.car&&vidaPodeDirigir()){let m=vidaMineStatic(),c=m?{x:m.x,t:m.z}:V.carAt;if(c)o.push({t:'🚗 De carro · seu carro está a '+kmTxt(hypot(c.x-x,c.t-t)),fn:()=>{gpsSet11(c.x,c.t,'Seu carro');toast('Primeiro, vá até o seu carro')}})}
 let opts=planBus([x,t],[X,Z],3)
 for(let op of opts)o.push({t:optTxt(op),fn:()=>tripStart(op,X,Z,label)})
 if(!opts.length)o.push({t:'🚌 Nenhum ônibus útil para esse trajeto agora',dis:true})
 vidaAsk('Como ir: '+label,'A rota a pé já está no GPS. De ônibus, o GPS te leva ao ponto, mostra qual linha pegar e onde descer.',o)
}
function gpsSet(X,Z,label,extra){
 gpsSet11(X,Z,label,extra)
 if(extra&&(extra.trip||extra.follow!==undefined||extra.noAsk))return
 if(VIDA.on&&onFoot&&hypot(X-x,Z-t)>450&&netBuild())setTimeout(()=>modoMenu(X,Z,label),60)
}
// ---------- a viagem de ônibus, passo a passo ----------
function tripStart(op,X,Z,label){VIDA.trip={op,li:0,X,Z,label};tripGuide()}
function tripGuide(){
 let V=VIDA,T=V.trip;if(!T)return
 let N=NET,l=T.op.legs[T.li]
 if(!l){V.trip=null;gpsSet11(T.X,T.Z,T.label,{noAsk:true});return}
 if(l.k==='walk'){
  if(l.to<0){gpsSet11(T.X,T.Z,T.label,{trip:true,noAsk:true});return}
  let n=N.nodes[l.to],nx=T.op.legs[T.li+1],L=nx&&nx.k==='bus'?N.lines[nx.L]:null
  gpsSet11(n.X,n.Z,'Ponto: pegue a '+(L?L.num:'linha')+' às '+(nx?clockAbs(nx.dep):''),{trip:true,noAsk:true})
 }else{
  let L=N.lines[l.L],n=N.nodes[L.stops[l.i].n]
  gpsSet11(n.X,n.Z,'Espere a '+L.num+' aqui ('+clockAbs(l.dep)+')',{trip:true,noAsk:true})
 }
}
function tripBoard(){
 let V=VIDA,T=V.trip,l=T.op.legs[T.li],N=NET,L=N.lines[l.L],now=absNow()
 // se perdeu o horário, pega o próximo
 let dep=l.dep<now-1?busAt(L,l.dir,l.i,now):l.dep,arr=dep+rideMin(L,l.i,l.j)
 let free=V.bu&&now-V.bu<BU_MIN
 if(!free&&DI.money<BUS_FARE15)return toast('Sem dinheiro para a passagem ('+fareTxt()+').')
 if(!free){DI.money-=BUS_FARE15;V.bu=now}
 if(V.onBike){bikePark(x,t,yaw,true);toast('A bicicleta ficou presa no bicicletário do ponto.')}
 let b=N.nodes[L.stops[l.j].n]
 V.onBus=true;vidaBurn(30)
 vidaSkip(arr-now,'🚌 '+L.num+' · '+L.name+' → '+nodeTxt(b)+(free?' (bilhete único)':''),()=>{
  V.onBus=false;vidaFoot(b.X,b.Z);yaw=b.a+PI/2;T.li++
  let nx=T.op.legs[T.li];if(nx&&nx.k==='walk'&&nx.m<25)T.li++
  toast('Desceu no '+nodeTxt(b));tripGuide()})
}
// ponto de ônibus sem viagem planejada: escolher linha e onde descer
function stopMenu(n){
 let N=NET,o=[],now=absNow()
 for(let li of n.lines){let L=N.lines[li],i=L.stops.findIndex(s=>s.n===n.id);if(i<0)continue
  for(let dir=0;dir<2;dir++){let end=dir?0:L.stops.length-1;if(end===i)continue
   let dep=busAt(L,dir,i,now),to=N.nodes[L.stops[end].n]
   o.push({t:'🚌 '+L.num+' sentido '+spot(dir?L.wps[0]:L.wps[L.wps.length-1]).name+' · passa às '+clockAbs(dep),fn:()=>stopDest(n,L,dir,i)})}}
 o.push({t:'Planejar viagem para outro lugar (CELULAR → GPS)',fn:()=>{vTab='ir';vidaPhone(true)}})
 vidaAsk('Ponto de ônibus · '+n.name,'Linhas: '+n.lines.map(li=>N.lines[li].num).join(', ')+'. Passagem '+fareTxt()+'; com o bilhete único, a segunda em até 2h30 é grátis.',o)
}
function stopDest(n,L,dir,i){
 let o=[],now=absNow(),S=L.stops
 for(let j=dir?i-1:i+1;dir?j>=0:j<S.length;j+=dir?-1:1){let b=NET.nodes[S[j].n],dep=busAt(L,dir,i,now),arr=dep+rideMin(L,i,j)
  o.push({t:'Descer no '+nodeTxt(b)+' · chega '+clockAbs(arr),fn:()=>{VIDA.trip={op:{legs:[{k:'bus',L:L.li,dir,i,j,dep,arr}],arr},li:0,X:b.X,Z:b.Z,label:nodeTxt(b)};tripBoard()}})}
 vidaAsk('Linha '+L.num+' · '+L.name,'Escolha onde descer.',o)
}
// no ponto de um ônibus antigo (abrigo): escolher o destino e ver as opções
function vidaBusMenu(){
 let o=[],add=(label,X,Z)=>{let d=hypot(X-x,Z-t);if(d<300)return;o.push({t:label+' · '+kmTxt(d),fn:()=>gpsSet(X,Z,label)})}
 let [hx,hz]=homeDoor();add('Casa',hx,hz)
 if(VIDA.job){let [jx,jz]=jobDoor();add('Trabalho',jx,jz)}
 if(VIDA.target&&!VIDA.target.trip)add(VIDA.target.label,VIDA.target.X,VIDA.target.Z)
 for(let id of ['cocota','plaza','bica','jg','cacuia','galeaoEstr','dende','ribeira','paranapua','monero','bancarios','pitang','ajuda','galeao']){let s=spot(id);add(s.name,s.X,s.Z)}
 vidaAsk('Para onde você vai?','Mostro as linhas, onde pegar e quanto andar.',o.slice(0,16))
}
// ---------- placas dos pontos e dos lugares de diversão ----------
const PL15={stops:[],fun:new Map,t:0}
function stopSign(){
 if(PL15.tex)return PL15.tex
 return PL15.tex=canvas(256,128,b=>{b.fillStyle='#0b5fb0';b.fillRect(0,0,256,128);b.fillStyle='#fff';b.font='bold 54px Arial';b.textAlign='center';b.fillText('🚌',60,84);b.font='bold 34px Arial';b.fillText('PONTO',168,62);b.font='bold 24px Arial';b.fillText('ÔNIBUS',168,98)})
}
function stopMesh(){
 let g=new T.Group(),gm=new T.MeshLambertMaterial({color:0x5d6770}),rm=new T.MeshLambertMaterial({color:0x2f4a62})
 let pole=new T.Mesh(new T.CylinderGeometry(.05,.05,2.9,6),gm);pole.position.set(-1.2,1.45,0);g.add(pole)
 let sg=new T.Mesh(new T.PlaneGeometry(.9,.45),new T.MeshBasicMaterial({map:stopSign(),side:T.DoubleSide}));sg.position.set(-1.2,2.55,0);sg.rotation.y=PI/2;g.add(sg)
 let roof=new T.Mesh(new T.BoxGeometry(2.3,.07,1.2),rm);roof.position.set(.3,2.4,.1);g.add(roof)
 for(let k of [-.7,1.3]){let p=new T.Mesh(new T.BoxGeometry(.07,2.4,.07),gm);p.position.set(k,1.2,.55);g.add(p)}
 let back=new T.Mesh(new T.BoxGeometry(2.1,1.5,.04),new T.MeshLambertMaterial({color:0xbfd9e3,transparent:true,opacity:.45}));back.position.set(.3,1.4,.62);g.add(back)
 let bench=new T.Mesh(new T.BoxGeometry(1.6,.08,.4),new T.MeshLambertMaterial({color:0x8a5a3a}));bench.position.set(.3,.48,.35);g.add(bench)
 g.visible=false;scene.add(g);return g
}
function funMesh(F){
 let g=new T.Group(),col=F.k==='esporte'?'#1f8f5a':F.k==='social'?'#c2410c':F.k==='calma'?'#0e7490':'#7c3aed'
 let tex=canvas(512,128,b=>{b.fillStyle=col;b.fillRect(0,0,512,128);b.fillStyle='#fff';b.font='bold 56px Arial';b.textAlign='center';b.fillText(F.ic,56,86);b.font='bold 30px Arial';let n=F.n.length>26?F.n.slice(0,25)+'…':F.n;b.fillText(n,290,58);b.font='20px Arial';b.fillText('DIVERSÃO · aperte F',290,98)})
 let pm=new T.MeshLambertMaterial({color:0x3d4a55})
 for(let k of [-1.3,1.3]){let p=new T.Mesh(new T.CylinderGeometry(.06,.06,3.2,6),pm);p.position.set(k,1.6,0);g.add(p)}
 let s=new T.Mesh(new T.PlaneGeometry(3,.75),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));s.position.set(0,2.85,0);g.add(s)
 let q=near(F.X,F.Z);g.position.set(F.X,H(F.X,F.Z),-F.Z);g.rotation.y=q&&q.s?atan2(q.X-F.X,-(q.Z-F.Z))+PI/2:0
 scene.add(g);return g
}
function places15(){
 if(!VIDA.on){for(let g of PL15.stops)g.visible=false;for(let g of PL15.fun.values())g.visible=false;return}
 let N=netBuild()
 if(N){
  let near=N.nodes.map(n=>[hypot(n.X-x,n.Z-t),n]).filter(v=>v[0]<230).sort((a,b)=>a[0]-b[0]).slice(0,16)
  while(PL15.stops.length<near.length)PL15.stops.push(stopMesh())
  PL15.stops.forEach((g,k)=>{let v=near[k];g.visible=!!v;if(!v)return;let n=v[1];g.position.set(n.X,H(n.X,n.Z),-n.Z);g.rotation.y=n.a})
 }
 for(let F of funList()){let d=hypot(F.X-x,F.Z-t),g=PL15.fun.get(F.id)
  if(d<260&&!g){g=funMesh(F);PL15.fun.set(F.id,g)}
  if(g)g.visible=d<300}
}
// mapa: pontos, linhas da viagem e lugares de diversão
function netDraw(b,sx,sy,full,k){
 let N=NET&&NET.ok?NET:null,V=VIDA,w=b.canvas.width,h=b.canvas.height
 if(N&&V.trip){
  for(let l of V.trip.op.legs.slice(V.trip.li))if(l.k==='bus'){let L=N.lines[l.L],a=L.stops[l.i].d,c=L.stops[l.j].d,lo=min(a,c),hi=max(a,c)
   b.beginPath();let first=true;for(let i=0;i<L.pts.length;i++){if(L.cum[i]<lo||L.cum[i]>hi)continue;let u=sx(L.pts[i][0]),v=sy(L.pts[i][1]);first?b.moveTo(u,v):b.lineTo(u,v);first=false}
   b.lineJoin='round';b.lineCap='round';b.strokeStyle='#0b1b29';b.lineWidth=8*k;b.stroke();b.strokeStyle='#ff9f1c';b.lineWidth=5*k;b.stroke()}
 }
 if(N)for(let n of N.nodes){let u=sx(n.X),v=sy(n.Z);if(u<-5||v<-5||u>w+5||v>h+5)continue
  if(!full&&hypot(n.X-x,n.Z-t)>500)continue
  b.fillStyle='#0b5fb0';b.strokeStyle='#fff';b.lineWidth=1.5*k;b.beginPath();b.rect(u-3*k,v-3*k,6*k,6*k);b.fill();b.stroke()}
 let ppm=abs(sx(1000)-sx(0))/1000/(k||1)
 for(let F of funList()){let u=sx(F.X),v=sy(F.Z);if(u<-5||v<-5||u>w+5||v>h+5)continue
  b.font=Math.round((full?16:12)*k)+'px Arial';b.textAlign='center';b.textBaseline='middle';b.fillText(F.ic,u,v)
  if(full&&ppm>.17){b.font='bold '+Math.round(11*k)+'px Arial';b.lineWidth=3*k;b.strokeStyle='#0b1b29';b.strokeText(F.n,u,v+12*k);b.fillStyle='#fff';b.fillText(F.n,u,v+12*k)}}
 b.textBaseline='alphabetic'
}
// ---------- estresse ----------
function vidaStress(m,sleeping){
 let V=VIDA,J=V.job,td=V.today,s=0
 if(sleeping)s-=.004
 else{
  s+=.004
  if(J&&td&&td.in&&!td.out&&CLK.min>=J.sh[0]&&CLK.min<=J.sh[1])s+=.022*(J.sal>6000?1.25:1)
  if(V.onBus)s+=.012
  if(!onFoot&&V.inOwn)s+=.008
  if(V.fome<20)s+=.01
  if(V.sono<20)s+=.01
  if(casaIsOpen())s-=.002
  if(onFoot&&running&&abs(heroV)>5)s-=.05
 }
 V.stress=cl(V.stress+s*m,0,100)
 if(V.stress>70&&!sleeping)V.humor=max(0,V.humor-.01*m)
}
function vidaRelax(v,why){
 let V=VIDA,b=V.stress;V.stress=cl(V.stress-v,0,100)
 if(v>0&&b-V.stress>=3)toast('😌 Estresse −'+Math.round(b-V.stress)+(why?' · '+why:''))
 if(v<0&&V.stress-b>=3)toast('😣 Estresse +'+Math.round(V.stress-b)+(why?' · '+why:''))
}
function stressCheck(){
 let V=VIDA
 if(V.stress>=75&&V.stW!==CLK.day){V.stW=CLK.day;toast('😣 Estresse alto ('+Math.round(V.stress)+'). Faça algo que você goste: praia, esporte, amigos, diversão (CELULAR → GPS → Diversão).',6000)}
 if(V.stress>=100&&!V.estafa){
  V.estafa=true;V.today.atestado=true
  say([['Você','Não tô bem… a cabeça vai explodir. Preciso parar.']],()=>{
   big('ESTAFA','Crise de estresse: um dia inteiro de descanso, com atestado');vidaNote('Teve uma crise de estresse e ficou um dia de atestado.')
   vidaSkip(14*60,'Descansando (atestado médico)…',()=>{V.stress=55;V.humor=max(0,V.humor-15);V.estafa=false;V.today.atestado=true},true)})
 }
}
// o que cada coisa faz com o estresse (descanso, família, bicos, problemas)
const SKIP_ST=[[/Churrasco/,25],[/bebê|família|Em família/,8],[/sofá/,10],[/Lendo/,8],[/açaí/,10],[/Bico:/,-1],[/Hora extra/,-5],[/guincho|oficina/,-6]]
function vidaSkip(mins,txt,done,sleeping){
 let r=0;if(VIDA.on&&!vidaSkip.noSt)for(let [re,v] of SKIP_ST)if(re.test(txt||'')){r=v===-1?-mins*.03:v;break}
 vidaSkip.noSt=false
 vidaSkip10(mins,txt,()=>{if(r)vidaRelax(r,r>0?'descanso':'');done&&done()},sleeping)
}
// ---------- lugares de diversão ----------
const FUN=[
 {id:'quadraJG',n:'Quadra do Jardim Guanabara',ic:'⚽',sp:'jg',dx:120,dz:60,k:'esporte',h:[7,22],a:[['Pelada de futebol com a galera (1h30)',90,0,{st:28,hu:12,kc:700,soc:1}],['Vôlei na quadra (1h)',60,0,{st:20,hu:8,kc:420,soc:1}]]},
 {id:'skate',n:'Pista de skate da Bica',ic:'🛹',sp:'bica',dx:-90,dz:40,k:'esporte',h:[6,22],a:[['Andar de skate (1h)',60,0,{st:18,hu:10,kc:300}],['Aula de skate (1h)',60,40,{st:22,hu:12,kc:350}]]},
 {id:'pier',n:'Píer de pesca da Ribeira',ic:'🎣',sp:'ribeira',dx:60,dz:-40,k:'calma',h:[5,20],a:[['Pescar (3h)',180,15,{st:30,hu:12,kc:200,fish:1}]]},
 {id:'caiaque',n:'Caiaque na Praia da Bandeira',ic:'🛶',sp:'bandeira',dx:30,dz:-50,k:'esporte',h:[7,17],a:[['Alugar caiaque (1h)',60,45,{st:26,hu:14,kc:450}],['Stand up paddle (1h)',60,55,{st:26,hu:15,kc:400}]]},
 {id:'karaoke',n:'Karaokê do Cocotá',ic:'🎤',sp:'cocota',dx:-150,dz:80,k:'social',h:[19,26],a:[['Cantar no karaokê (2h)',120,35,{st:24,hu:16,kc:300,soc:1,fam:1}]]},
 {id:'samba',n:'Roda de samba da Freguesia',ic:'🥁',sp:'ajuda',dx:80,dz:-60,k:'social',d:[5,6],h:[16,24],a:[['Curtir a roda de samba (3h)',180,20,{st:32,hu:20,kc:500,soc:1,fam:1}]]},
 {id:'forro',n:'Forró do Tauá',ic:'💃',sp:'dende',dx:300,dz:-120,k:'social',d:[4,5],h:[20,27],a:[['Dançar forró (3h)',180,25,{st:30,hu:18,kc:800,soc:1}]]},
 {id:'domino',n:'Dominó da Praça do Avião',ic:'🁫',sp:'aviao',dx:40,dz:30,k:'social',h:[8,20],a:[['Jogar dominó com a turma da praça (1h30)',90,0,{st:14,hu:8,kc:90,soc:1}]]},
 {id:'mirante',n:'Mirante do Moneró',ic:'🌅',sp:'monero',dx:-60,dz:90,k:'calma',h:[5,20],a:[['Ver o pôr do sol (1h)',60,0,{st:16,hu:12,kc:150,fam:1}],['Caminhada no morro (1h30)',90,0,{st:20,hu:8,kc:500}]]},
 {id:'clube',n:'Clube da Ilha (piscina)',ic:'🏊',sp:'cacuia',dx:-120,dz:120,k:'esporte',h:[8,19],a:[['Day-use na piscina (3h)',180,60,{st:30,hu:16,kc:450,fam:1}],['Nadar (1h)',60,30,{st:20,hu:8,kc:500}]]},
 {id:'danca',n:'Escola de dança do Cocotá',ic:'🕺',sp:'cocota',dx:120,dz:-90,k:'social',h:[9,22],a:[['Aula de dança de salão (1h30)',90,35,{st:22,hu:14,kc:450,soc:1}]]},
 {id:'biblio',n:'Biblioteca Popular da Ilha',ic:'📚',sp:'paranapua',dx:-90,dz:-60,k:'calma',h:[9,18],a:[['Ler com calma (2h)',120,0,{st:14,hu:6,kc:80}]]},
 {id:'feira',n:'Feira de artesanato do Jardim Guanabara',ic:'🧺',sp:'jg',dx:-140,dz:-60,k:'social',d:[5,6],h:[8,15],a:[['Passear na feira (1h30)',90,0,{st:14,hu:10,kc:250,soc:1,fam:1}],['Pastel e caldo de cana',30,16,{st:6,hu:6,kc:-700}]]},
 {id:'boliche',n:'Boliche e fliperama do Ilha Plaza',ic:'🎳',sp:'plaza',dx:60,dz:-70,k:'diversao',h:[10,22],a:[['Jogar boliche (1h30)',90,45,{st:22,hu:16,kc:250,soc:1,fam:1}],['Fliperama (1h)',60,25,{st:16,hu:12,kc:80}]]},
 {id:'igreja',n:'Igreja Matriz da Freguesia',ic:'⛪',sp:'ajuda',dx:-60,dz:80,k:'calma',h:[7,20],a:[['Missa ou culto e conversa na saída (1h30)',90,0,{st:18,hu:10,kc:80,soc:1,fam:1}]]},
 {id:'acadLivre',n:'Academia ao ar livre da orla',ic:'💪',sp:'bica',dx:150,dz:-30,k:'esporte',h:[5,22],a:[['Treinar na academia ao ar livre (1h)',60,0,{st:18,hu:8,kc:380}]]},
 {id:'futevolei',n:'Futevôlei da Praia da Guanabara',ic:'🏐',sp:'bica',dx:-200,dz:-20,k:'esporte',h:[6,19],a:[['Futevôlei (1h30)',90,0,{st:24,hu:12,kc:650,soc:1}]]},
 {id:'palco',n:'Palco do Cocotá (shows)',ic:'🎸',sp:'cocota',dx:40,dz:150,k:'diversao',d:[4,5,6],h:[18,24],a:[['Show de música ao vivo (2h)',120,30,{st:28,hu:20,kc:300,soc:1,fam:1}]]},
 {id:'pipa',n:'Campo de pipa do Bancários',ic:'🪁',sp:'bancarios',dx:-80,dz:60,k:'diversao',h:[8,18],a:[['Soltar pipa (1h30)',90,8,{st:20,hu:14,kc:200,fam:1}]]},
 {id:'cinepraca',n:'Cinema na praça do Moneró',ic:'🎬',sp:'monero',dx:90,dz:-50,k:'diversao',d:[4,5],h:[19,23],a:[['Filme ao ar livre (2h)',120,0,{st:20,hu:14,kc:-300,fam:1}]]}
]
function funList(){
 if(FUN.ok)return FUN
 for(let F of FUN){try{let s=spot(F.sp),q=near(s.X+F.dx,s.Z+F.dz,true),X=q.X,Z=q.Z
  if(q.s){let dx=s.X+F.dx-q.X,dz=s.Z+F.dz-q.Z,dl=hypot(dx,dz)||1,w=q.s.w+2.2;if(base(q.X+dx/dl*w,q.Z+dz/dl*w)>.2){X=q.X+dx/dl*w;Z=q.Z+dz/dl*w}}
  F.X=X;F.Z=Z}catch(e){F.X=0;F.Z=0}}
 FUN.ok=true;return FUN
}
function funAberto(F){
 let h=CLK.min/60,dw=CLK.day%7,okd=!F.d||F.d.includes(dw)||(F.h[1]>24&&h<F.h[1]-24&&F.d.includes((dw+6)%7))
 let okh=(h>=F.h[0]&&h<min(24,F.h[1]))||(F.h[1]>24&&h<F.h[1]-24)
 return okd&&okh
}
function funHoras(F){return (F.d?F.d.map(d=>DOW_TXT[d].slice(0,3).toLowerCase()).join(', ')+' · ':'')+F.h[0]+'h às '+(F.h[1]%24)+'h'}
function funMenu(F){
 let V=VIDA,o=[],fam=temFamilia(),n=1+(V.spouse>=0?1:0)+V.kids.length
 if(!funAberto(F)){vidaAsk(F.ic+' '+F.n,'Fechado agora. Funciona: '+funHoras(F)+'.',[]);return}
 const go=(t,mins,cost,e,withFam)=>o.push({t:t+(withFam?' com a família':'')+(cost?' · '+money(cost*(withFam?n:1)):' · grátis')+' · estresse −'+Math.round(e.st*(withFam?1.1:1)),fn:()=>{
  let c=cost*(withFam?n:1);if(DI.money<c)return toast('Sem dinheiro.');DI.money-=c
  vidaSkip.noSt=true
  vidaSkip(mins,t+'…',()=>{
   vidaRelax(e.st*(withFam?1.1:1),F.n);V.humor=min(100,V.humor+e.hu)
   if(e.kc>0)vidaBurn(e.kc);else if(e.kc<0)vidaEatK(-e.kc)
   if(e.kc<0)V.fome=min(100,V.fome+25)
   if(withFam){vidaFam(12);if(V.spouse>=0)vidaAff(V.spouse,4,true)}
   if(e.soc){let fr=Object.keys(V.rel).filter(r=>vidaFriend(+r)).slice(0,2);for(let r of fr)vidaAff(+r,3,true)}
   if(e.fish){let p=hh(CLK.day,CLK.min|0,91);if(p<.6&&pantryN()<pantryCap()){V.pantry.s+=2;toast('🎣 Pegou dois peixes! +2 refeições saudáveis')}else toast('🎣 Hoje o peixe não quis nada… mas a cabeça descansou.')}
   V.stats.lazer=(V.stats.lazer||0)+1
  })}})
 for(let [t,mins,cost,e] of F.a){go(t,mins,cost,e,false);if(fam&&e.fam)go(t,mins,cost,e,true)}
 vidaAsk(F.ic+' '+F.n,'Estresse '+Math.round(V.stress)+'/100 · humor '+Math.round(V.humor)+'/100 · aberto: '+funHoras(F)+'.',o)
}
// ---------- carro bem velho por R$ 1.000 ----------
DEALERS.push({id:'aviao',name:'Ferro-velho do Seu Lourival',sub:'Lata-velha no estado: anda, mas é fraca e quebra fácil',kinds:[9,1,2],age:[28,40],mk:1,dx:60,junk:true})
const JUNK=[[9,1979,412000,1000,0xb8732e],[1,1998,388000,1400,0x8c8f6a],[2,1995,455000,1900,0x6b7d8c],[9,1983,360000,1200,0x8a3a2a]]
function dealerStock(di){
 let D=DEALERS[di];if(!D.junk)return dealerStock10(di)
 let w=floor(CLK.day/7),out=[]
 JUNK.forEach(([kind,year,km,price,color],k)=>{let id='J'+w+'_'+k;if(VIDA.soldStock.includes(id))return
  out.push({kind,year,km,price,color,id,di,velho:true})})
 return out
}
function velhoTick(dt){
 let V=VIDA,c=V.car;if(!c||!c.velho||onFoot||!V.inOwn)return
 let sp=hypot(vx,vt),mx=17.5
 if(sp>mx){vx*=mx/sp;vt*=mx/sp}
 let d=hypot(x-(V.vlx??x),t-(V.vlt??t));if(d<40)damage=min(1,damage+d/1000*.004)
 V.vlx=x;V.vlt=t
 if(sp>15&&(V.velhoT||0)<elapsed){V.velhoT=elapsed+40;toast('🚙 A lata-velha não passa de 63 km/h e esquenta: leve ao mecânico de vez em quando.')}
}
// ---------- botão correr ----------
function runUI(){
 let b=$('vRun')
 if(!b){document.body.insertAdjacentHTML('beforeend','<button id=vRun aria-label="Correr">🏃<small>CORRER</small></button>');b=$('vRun')
  b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true})
  b.onclick=e=>{e.stopPropagation();e.preventDefault();DI.runLock=!DI.runLock;b.classList.toggle('on',DI.runLock);toast(DI.runLock?'Correndo: '+(bikeOn()?'pedalando forte':'mais rápido, gasta mais calorias'):'Andando')}}
 let show=running&&onFoot&&!casaIsOpen()&&!inMap
 b.hidden=!show;if(!show)return
 // abaixo do celular/bicicleta, ou abaixo do minimapa
 let ref=[$('vBike'),$('vTel')].find(e=>e&&!e.hidden&&e.getClientRects().length),r=ref?ref.getBoundingClientRect():null
 if(!r){let m=$('mini').getBoundingClientRect();r={left:m.left+m.width/2-23,bottom:m.bottom,width:46}
  if(m.bottom+8+50>innerHeight-6){b.style.left=(m.right+8)+'px';b.style.top=(m.top+4)+'px';return}}
 let top=r.bottom+8,jy=$('tjoy'),jr=jy&&jy.getClientRects().length?jy.getBoundingClientRect():null
 if(top+50>innerHeight-6||(jr&&top+50>jr.top&&r.left<jr.right)){b.style.left=(r.left+r.width+8)+'px';b.style.top=(r.bottom-46)+'px'}
 else{b.style.left=r.left+'px';b.style.top=top+'px'}
}
// ---------- contexto (F) ----------
function vidaContext(pv){
 if(VIDA.on&&onFoot){
  let T=VIDA.trip,N=NET&&NET.ok?NET:null
  if(T&&N){let l=T.op.legs[T.li];if(l&&l.k==='bus'){let L=N.lines[l.L],n=N.nodes[L.stops[l.i].n];if(hypot(n.X-x,n.Z-t)<16){let now=absNow(),dep=l.dep<now-1?busAt(L,l.dir,l.i,now):l.dep;return {k:'F',txt:'Pegar a '+L.num+' ('+clockAbs(dep)+(dep>now?', em '+Math.round(dep-now)+' min':'')+')',fn:tripBoard}}}}
  for(let F of funList())if(hypot(F.X-x,F.Z-t)<16)return {k:'F',txt:F.ic+' '+F.n,fn:()=>funMenu(F)}
  if(N)for(let n of N.nodes)if(hypot(n.X-x,n.Z-t)<7)return {k:'F',txt:'🚏 Ponto · linhas '+n.lines.map(li=>N.lines[li].num).join(', '),fn:()=>stopMenu(n)}
 }
 return vidaContext11(pv)
}
// ---------- por quadro ----------
function vida15Tick(dt){
 let V=VIDA
 velhoTick(dt)
 // viagem: chegou ao ponto de embarque (a pé) → próximo passo
 let T=V.trip
 if(T){
  if(!V.target||!V.target.trip&&T.li<T.op.legs.length)V.trip=null
  else{let l=T.op.legs[T.li]
   if(l&&l.k==='walk'&&l.to>=0){let n=NET.nodes[l.to];if(hypot(n.X-x,n.Z-t)<14){T.li++;tripGuide()}}
   else if(l&&l.k==='walk'&&l.to<0&&hypot(T.X-x,T.Z-t)<22){V.trip=null;gpsSet11(T.X,T.Z,T.label,{noAsk:true})}}
 }
 V.c15=(V.c15||0)-dt
 if(V.c15<=0){V.c15=.5;places15();stressCheck()}
}
setInterval(()=>{try{if(typeof VIDA!=='undefined'&&DI)runUI()}catch(e){}},250)
function vida15Fix(){let V=VIDA;if(!V||!V.on)return;V.stress=V.stress??20;delete V.onBus;V.estafa=false}
{
 let st=document.createElement('style');st.textContent=`
#vRun{position:fixed;z-index:6;width:46px;height:46px;border-radius:50%;border:2px solid #ffbf44;background:#071824e6;color:#fff;font-size:19px;line-height:1;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 10px #0008;padding:0;touch-action:manipulation}
#vRun small{font:700 7px Arial;letter-spacing:.5px;margin-top:1px}#vRun.on{background:#b45309;border-color:#ffd166}
#vRun[hidden]{display:none!important}
body:has(#panel:not([hidden])) #vRun,body:has(#atlas:not([hidden])) #vRun,body:has(#vPhone:not([hidden])) #vRun{display:none!important}
.sbar{display:inline-block;width:90px;height:7px;border-radius:4px;background:#ffffff22;overflow:hidden;vertical-align:middle}.sbar u{display:block;height:100%;background:linear-gradient(90deg,#8ff0a4,#ffbf44,#ff4f4f)}`
 document.head.appendChild(st)
}
function sbar(v){return '<span class=sbar><u style="width:'+Math.round(cl(v,0,100))+'%"></u></span> '+Math.round(v)}

// ---------- os ônibus do trânsito rodam as mesmas linhas e horários ----------
function busCands(P,now,cand){
 let N=netBuild();if(!N)return busCands10(P,now,cand)
 let nb=0;for(let q of flow)if(q.kind===5&&!q.arrived)nb++
 if(nb>=7)return
 N.lines.forEach((L,li)=>{
  let W=L.wpD,S=L.stops
  for(let dir=0;dir<2;dir++)for(let s=0;s+1<W.length;s++){
   let a=W[s],b=W[s+1],sl=b-a;if(sl<30)continue
   let d0=dir?L.len-b:a,before=S.filter(q=>dir?q.d>b:q.d<a).length,inside=S.filter(q=>q.d>=a&&q.d<=b).length
   let ts=gmin(d0/BUS_MS+before*BUS_DWELL),dur=gmin(sl/BUS_MS+inside*BUS_DWELL),base=L.off+(dir?L.freq/2:0)+ts
   let rel=((now-base)%L.freq+L.freq)%L.freq
   for(let el=rel;el<=dur;el+=L.freq){
    let f=el/dur,kid=Math.round((now-el-base)/L.freq),[X,Z]=lineAt(L,dir?b-f*sl:a+f*sl)
    if(hypot(X-x,Z-t)>R_CAR+260)continue
    let key=400000000+li*200000+dir*100000+s*5000+((kid%5000)+5000)%5000;if(P.active.has(key)||P.done.has(key))continue
    let A=lineAt(L,a),B=lineAt(L,b),pA=[A[0],A[1]],pB=[B[0],B[1]]
    cand.push({key,rk:'N'+li+'_'+s+'_'+dir,o:-1,leg:0,f,el,dur,A:dir?pB:pA,Bp:dir?pA:pB,m:2,d:hypot(X-x,Z-t),car:{kind:5,color:0xffffff,id:-1-li},line:L.num+' · '+L.name})
   }
  }
 })
}
