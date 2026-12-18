// ===== v5: ruas arredondadas, curvas naturais, batidas com dano, bairros, lojas e alcance =====
function smoothRoads(){
 let cnt=new Map
 for(let r of city.roads){let p=r[4];for(let j=0;j<p.length;j+=2){let k=p[j]+','+p[j+1];cnt.set(k,(cnt.get(k)||0)+(j===0||j===p.length-2?1:2))}}
 for(let r of city.roads){
  let p=r[4],n=p.length/2;if(n<3)continue
  let out=[p[0],p[1]]
  for(let i=1;i<n-1;i++){
   let ax=p[2*i-2],az=p[2*i-1],bx=p[2*i],bz=p[2*i+1],cx=p[2*i+2],cz=p[2*i+3]
   let l1=hypot(bx-ax,bz-az),l2=hypot(cx-bx,cz-bz)
   let turn=abs(atan2((bx-ax)*(cz-bz)-(bz-az)*(cx-bx),(bx-ax)*(cx-bx)+(bz-az)*(cz-bz)))
   if(cnt.get(bx+','+bz)>2||turn<.1||l1<1.5||l2<1.5){out.push(bx,bz);continue}
   let cut=min(.45*l1,.45*l2,3+turn*16),k=max(2,Math.ceil(turn/.13))
   let px=bx-(bx-ax)/l1*cut,pz=bz-(bz-az)/l1*cut,qx=bx+(cx-bx)/l2*cut,qz=bz+(cz-bz)/l2*cut
   for(let m=0;m<=k;m++){let f=m/k,g=1-f;out.push(Math.round((g*g*px+2*f*g*bx+f*f*qx)*100)/100,Math.round((g*g*pz+2*f*g*bz+f*f*qz)*100)/100)}
  }
  out.push(p[2*n-2],p[2*n-1]);r[4]=out
 }
}
// cantos de calçada arredondados nos cruzamentos (pintados na máscara do chão)
function filletArms(list){
 let nodes=new Map
 for(let r of list)for(let e of [0,1]){
  let key=e?r.X+','+r.Z:r.x+','+r.z;if(!(junctions.get(key)>2))continue
  if(!nodes.has(key))nodes.set(key,{x:e?r.X:r.x,z:e?r.Z:r.z,arms:[]})
  let dx=e?-r.sin:r.sin,dz=e?-r.cos:r.cos
  nodes.get(key).arms.push({r,st:!e,dx,dz,w:r.w,q:r.quality,len:r.len,ang:atan2(dz,dx)})
 }
 let out=[]
 for(let n of nodes.values()){
  let A=n.arms,m=A.length;A.sort((a,b)=>a.ang-b.ang)
  for(let i=0;i<m;i++){
   let a=A[i],c=A[(i+1)%m],th=c.ang-a.ang;if(i===m-1)th+=2*PI
   a.left=c;a.thL=th;c.right=a;c.thR=th
   a.partner=A.find(o=>o!==a&&o.dx*a.dx+o.dz*a.dz<-.85)
  }
  for(let a of A)a.through=!!a.partner&&A.every(o=>o===a||o===a.partner||o.q<a.q||o.q===a.q&&!o.partner)
  if(m>1)out.push(n)
 }
 return out
}
// geometria de uma esquina entre o braço a e o braço seguinte c (sentido anti-horário)
function cornerGeom(n,a,c,th,off){
 if(th<.35||th>2.8)return null
 let ha=a.w+off,hc=c.w+off,sn=sin(th)
 let kx=(hc*a.dx+ha*c.dx)/sn,kz=(hc*a.dz+ha*c.dz)/sn
 let R=max(.7,(max(a.q,c.q)>=2?9:7)-off),L=min(R/Math.tan(th/2),a.len*.42,c.len*.42,15)
 if(L<.3)return null
 return {kx:n.x+kx,kz:n.z+kz,L,ta:kx*a.dx+kz*a.dz+L,tc:kx*c.dx+kz*c.dz+L}
}
function fillets(b,nodes,off,paint){
 for(let pass of [1,2,3]){
  let any=false;b.beginPath()
  for(let n of nodes)for(let a of n.arms){
   let c=a.left;if(max(a.q,c.q)!==pass&&off===0||off>0&&pass>1)continue
   let g=cornerGeom(n,a,c,a.thL,off);if(!g)continue
   b.moveTo(g.kx,g.kz);b.lineTo(g.kx+a.dx*g.L,g.kz+a.dz*g.L);b.quadraticCurveTo(g.kx,g.kz,g.kx+c.dx*g.L,g.kz+c.dz*g.L);b.closePath();any=true
  }
  if(any){b.fillStyle=paint(pass);b.fill()}
 }
}
// faixas pintadas: linhas de bordo contornam a esquina, a via principal segue contínua no T
function trafficPaint(list){
 if(markings){scene.remove(markings);markings.geometry.dispose();markings.material.dispose()}
 const pos=[],colors=[],idx=[],yellow=new T.Color(0xffb832),white=new T.Color(0xfaf5e4)
 function strip(pts,width,c){
  for(let k=0;k<pts.length;k++){
   let p=pts[max(0,k-1)],q=pts[min(pts.length-1,k+1)],tx=q[0]-p[0],tz=q[1]-p[1],l=hypot(tx,tz)||1,nx=tz/l*width/2,nz=-tx/l*width/2
   let j=pos.length/3
   for(let sg of [-1,1]){let X=pts[k][0]+nx*sg,Z=pts[k][1]+nz*sg;pos.push(X,base(X,Z)+.022,-Z);colors.push(c.r,c.g,c.b)}
   if(k)idx.push(j-2,j-1,j+1,j-2,j+1,j)
  }
 }
 function mark(r,offset,start,end,width,c){
  if(end-start<.05)return
  let steps=Math.ceil((end-start)/2),pts=[]
  for(let k=0;k<=steps;k++){let a=start+(end-start)*k/steps;pts.push([r.x+a*r.sin+offset*r.cos,r.z+a*r.cos-offset*r.sin])}
  strip(pts,width,c)
 }
 let nodes=filletArms(list)
 for(let r of list){r.cut={s:{'-1':0,'1':0},e:{'-1':0,'1':0}};r.dash={s:{'-1':0,'1':0},e:{'-1':0,'1':0}};r.thru={s:true,e:true};r.stem={s:false,e:false}}
 for(let n of nodes){
  let main=n.arms.some(a=>a.through)
  for(let a of n.arms){
   let r=a.r,end=a.st?'s':'e',L=a.st?-1:1,Rt=-L
   let gl=cornerGeom(n,a,a.left,a.thL,-.44),gr=cornerGeom(n,a.right,a,a.thR,-.44)
   r.cut[end][L]=gl?gl.ta:a.thL<.35?6:-.5
   r.cut[end][Rt]=gr?gr.tc:a.thR<.35?6:-.5
   if(a.through){for(let sd of [L,Rt])if(r.cut[end][sd]>0){r.dash[end][sd]=r.cut[end][sd];r.cut[end][sd]=-.5}}
   r.thru[end]=a.through;r.stem[end]=main&&!a.through
   if(a.q>=2&&a.left.q>=2&&gl&&!a.through&&!a.left.through){let pts=[];for(let k=0;k<=10;k++){let f=k/10,g=1-f,P=[gl.kx+a.dx*gl.L,gl.kz+a.dz*gl.L],Q=[gl.kx+a.left.dx*gl.L,gl.kz+a.left.dz*gl.L];pts.push([g*g*P[0]+2*f*g*gl.kx+f*f*Q[0],g*g*P[1]+2*f*g*gl.kz+f*f*Q[1]])}strip(pts,.135,white)}
  }
 }
 for(let r of list){
  if(r.quality<2)continue
  let j=junctions.get(r.x+','+r.z)>2,k=junctions.get(r.X+','+r.Z)>2
  for(let i of [-1,1]){
   let lo=j?max(r.cut.s[i],r.dash.s[i]):0,hi=r.len-(k?max(r.cut.e[i],r.dash.e[i]):0)
   mark(r,i*(r.w-.44),lo,hi,.135,white)
   if(j&&r.dash.s[i])for(let u=-.5;u<r.dash.s[i];u+=2.4)mark(r,i*(r.w-.44),u,min(u+1.2,r.dash.s[i]),.135,white)
   if(k&&r.dash.e[i])for(let u=-.5;u<r.dash.e[i];u+=2.4)mark(r,i*(r.w-.44),r.len-min(u+1.2,r.dash.e[i]),r.len-u,.135,white)
  }
  let lo=j&&!r.thru.s?5:0,hi=r.len-(k&&!r.thru.e?5:0)
  if(hi-lo<.5)continue
  if(r.one){for(let u=lo;u<hi;u+=7)mark(r,0,u,min(u+3,hi),.16,white)}
  else for(let i of [-1,1])mark(r,.151*i,lo,hi,.113,yellow)
  if(r.len>21)for(let [end,at,sg] of [['s',0,1],['e',r.len,-1]]){
   if(end==='s'?!j:!k)continue
   if(r.thru[end]||end==='e'&&!r.stem.e)continue
   for(let i=-r.w+.8;i<r.w-.4;i+=.97)mark(r,i,min(at+5.2*sg,at+7.95*sg),max(at+5.2*sg,at+7.95*sg),.49,white)
   if(r.stem[end]){let side=r.one?0:(end==='s'?-1:1),wd=r.one?2*(r.w-.6):r.w-.7,u=at+8.7*sg;mark(r,side*(r.w-.44)/2,u-.22,u+.22,wd,white)}
  }
 }
 let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx)
 g.computeVertexNormals();markings=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.78,depthWrite:false}))
 markings.receiveShadow=true;scene.add(markings)
}
function strokeBatch(b,items){
 let groups=new Map
 for(let it of items){let k=it[0]+'|'+it[1];if(!groups.has(k))groups.set(k,[]);groups.get(k).push(it)}
 for(let g of groups.values()){b.strokeStyle=g[0][0];b.lineWidth=g[0][1];b.beginPath();for(let it of g){b.moveTo(it[2],it[3]);b.lineTo(it[4],it[5])}b.stroke()}
}
// ---------- trânsito: curvas em Bézier nas esquinas ----------
function curveOf(o,a,b){
 let d=a.s*b.s+a.c*b.c,R=min(7.5,a.r.len*.45,b.r.len*.45),La=lane(o,a),Lb=lane(o,b)
 let [x0,z0]=pointOn(a,a.r.len-R,La),[x2,z2]=pointOn(b,R,Lb),cx,cz
 let den=a.s*b.c-a.c*b.s
 if(abs(den)<.08){cx=(x0+x2)/2;cz=(z0+z2)/2}
 else{let k=((x2-x0)*b.c-(z2-z0)*b.s)/den;k=cl(k,0,R*2.2);cx=x0+a.s*k;cz=z0+a.c*k}
 return [x0,z0,cx,cz,x2,z2,R,d]
}
function refPoint(o,e,u,front,back){
 let [X,Z]=pointOn(e,u,lane(o,e)),cv=null,f=0
 if(front&&front[7]<.999&&u>e.r.len-front[6]){cv=front;f=(u-(e.r.len-front[6]))/(2*front[6])}
 else if(back&&back[7]<.999&&u<back[6]){cv=back;f=.5+u/(2*back[6])}
 if(cv){f=cl(f,0,1);let g=1-f;X=g*g*cv[0]+2*f*g*cv[2]+f*f*cv[4];Z=g*g*cv[1]+2*f*g*cv[3]+f*f*cv[5]}
 return [X,Z]
}
// o carro tem direção própria e persegue um ponto da faixa à frente (raio mínimo e esterço gradual)
function aimCar(o,dt){
 let e=o.e
 if(o.next&&o.cvFor!==o.next){o.cv=curveOf(o,e,o.next);o.cvFor=o.next}
 if(o.next&&o.n2For!==o.next){o.n2For=o.next;o.next2=nextLink({e:o.next,kind:o.kind});o.cv2=o.next2?curveOf(o,o.next,o.next2):null}
 let front=o.next?o.cv:null,bus=o.kind===5,Ld=(bus?6:4.2)+o.v*.42,S=o.u+Ld,T
 if(S<=e.r.len||!o.next)T=refPoint(o,e,min(S,e.r.len),front,o.back)
 else T=refPoint(o,o.next,min(S-e.r.len,o.next.r.len),o.cv2,front)
 let snap=()=>{let [X,Z]=refPoint(o,e,o.u,front,o.back);o.x=X;o.z=Z;o.a=atan2(T[0]-X,T[1]-Z);o.k=0;o.roll=0}
 if(o.x===undefined){snap();return}
 if(dt<=0)return
 let dx=T[0]-o.x,dz=T[1]-o.z,d=hypot(dx,dz)
 if(d>Ld*2.5+8){snap();return}
 let alpha=atan2(sin(atan2(dx,dz)-o.a),cos(atan2(dx,dz)-o.a)),kmax=bus?1/7.5:1/4.6
 let want=cl(2*sin(alpha)/max(d,1.5),-kmax,kmax),rate=(bus?.3:.5)*(1+o.v*.04)
 o.k+=cl(want-o.k,-dt*rate,dt*rate)
 let vc=o.v*cl(.55+.45*d/Ld,0,1.5)*(cos(alpha)<0?.3:1)
 o.a+=vc*o.k*dt;o.x+=sin(o.a)*vc*dt;o.z+=cos(o.a)*vc*dt
 o.roll+=(cl(vc*vc*o.k*.012,-.045,.045)-o.roll)*min(1,dt*4)
}
function turnLimit(o,r){
 let g=99
 if(o.next){let d=o.next.s*o.e.s+o.next.c*o.e.c;if(d<.985)g=3.8+10*max(0,d)**2+max(0,r.len-o.u-7)*.5}
 if(o.back&&o.u<o.back[6]){let d=o.back[7];if(d<.985)g=min(g,3.8+10*max(0,d)**2+o.u*.5)}
 return g
}
function kick(o,dt){
 if(o.kx===undefined){o.kx=o.kz=o.ks=o.kvx=o.kvz=o.kw=0}
 if(!(o.kvx||o.kvz||o.kx||o.kz||o.kw||o.ks))return
 o.kx+=o.kvx*dt;o.kz+=o.kvz*dt;o.ks+=o.kw*dt
 let fr=Math.exp(-dt*2.6);o.kvx*=fr;o.kvz*=fr;o.kw*=Math.exp(-dt*3)
 if(o.dwell<=0){let k=Math.exp(-dt*.7);o.kx*=k;o.kz*=k;o.ks*=k}
 if(abs(o.kx)+abs(o.kz)+abs(o.ks)+abs(o.kvx)+abs(o.kvz)+abs(o.kw)<.01)o.kx=o.kz=o.ks=o.kvx=o.kvz=o.kw=0
}
function blocked(){
 for(let o of flow){
  let X=o.x+(o.kx||0),Z=o.z+(o.kz||0),oa=o.a+(o.ks||0),A=x-X,B=t-Z
  if(abs(A)+abs(B)>12)continue
  let overlap=true,g=fleet[o.kind]
  for(let k of [0,1]){
   let a=k?oa:yaw,f=abs(A*sin(a)+B*cos(a)),u=abs(A*cos(a)-B*sin(a))
   let p=k?g:spec,q=k?spec:g,S=abs(sin(oa-yaw)),K=abs(cos(oa-yaw))
   if(f>p.l+q.l*K+q.w*S||u>p.w+q.w*K+q.l*S){overlap=false;break}
  }
  if(!overlap)continue
  let ovx=o.v*sin(o.a)+(o.kvx||0),ovz=o.v*cos(o.a)+(o.kvz||0)
  if(A*(vx-ovx)+B*(vt-ovz)<0)return o
 }
 return null
}
// ---------- batidas, arrasto e dano ----------
var damage=0,pull=0,scrape=0,scrapeAt=null,dented=new Set,v5fx=null
function reach(nx,nz){let s=sin(yaw),c=cos(yaw),hn=abs(s*nx+c*nz),ln=abs(c*nx-s*nz);return min(spec.l/max(hn,.01),spec.w/max(ln,.01))}
function collide(ox,oz,V){
 let nav=near(x,t),o=blocked(),touch=false
 if(o){
  let X=o.x+(o.kx||0),Z=o.z+(o.kz||0),A=x-X,B=t-Z,n=hypot(A,B)||1,nx=A/n,nz=B/n
  let ovx=o.v*sin(o.a)+(o.kvx||0),ovz=o.v*cos(o.a)+(o.kvz||0),rel=(vx-ovx)*nx+(vt-ovz)*nz
  x=ox;t=oz;touch=true
  if(rel<0){
   let mo=o.kind===5?4.5:o.kind===4?1.6:1.1,j=-1.3*rel/(1+1/mo),s=sin(yaw),c=cos(yaw),oa=o.a+(o.ks||0)
   vx+=j*nx;vt+=j*nz
   o.kvx=(o.kvx||0)-j/mo*nx;o.kvz=(o.kvz||0)-j/mo*nz
   let lon=-A*sin(oa)-B*cos(oa),lat=-(j/mo)*(nx*cos(oa)-nz*sin(oa))
   o.kw=(o.kw||0)+cl(-lon*lat*.22/Math.sqrt(mo),-2.6,2.6)
   let lonP=-(nx*s+nz*c)*spec.l,latP=j*(nx*c-nz*s)
   ry+=cl(lonP*latP*.12,-2,2)
   o.v*=.25;o.dwell=max(o.dwell||0,1.6+min(3,-rel*.3))
   let R=reach(-nx,-nz)
   impact(-rel,x-nx*R,t-nz*R,nx,nz)
  }
 }
 if(nav.s&&nav.edge>1.3){
  let nx=(x-nav.X)/nav.dist,nz=(t-nav.Z)/nav.dist,lim=nav.s.w+1.3
  x=nav.X+nx*lim;t=nav.Z+nz*lim
  let vn=vx*nx+vt*nz,tx=-nz,tz=nx,vtan=vx*tx+vt*tz
  if(vn>0){
   let s=sin(yaw),c=cos(yaw),hn=s*nx+c*nz
   vtan*=max(.45,1-.05*vn)
   ry=ry*.7-(c*nx-s*nz)*Math.sign(hn||1)*vn*.11
   let R=reach(nx,nz)
   if(vn>1.2)impact(vn,x+nx*R,t+nz*R,-nx,-nz)
   vn=-vn*.22
  }
  vtan*=1-.55/120
  vx=tx*vtan+nx*vn;vt=tz*vtan+nz*vn
  if(abs(vtan)>2){scrape=max(scrape,abs(vtan));let R=reach(nx,nz);scrapeAt=[x+nx*R,t+nz*R,-vtan*tx,-vtan*tz];damage=min(1,damage+abs(vtan)*.00004)}
  touch=true
 }
 km+=hypot(x-ox,t-oz)*.001
}
function impact(imp,px,pz,dx,dz){
 hitPower=cl(max(hitPower,imp*.09),0,1);roadShock=max(roadShock,min(.9,imp*.05))
 if(imp<2)return
 damage=min(1,damage+imp*imp*.0008);if(!pull)pull=Math.random()<.5?-.09:.09
 burst(px,pz,y-.25,imp)
 if(imp>3)dent(px,pz,y-.3,min(.3,imp*.014),.55+min(.8,imp*.035),dx,dz)
}
function dent(px,pz,py,depth,radius,dx,dz){
 car.position.set(x,y-.116,-t);car.rotation.set(pitch,-yaw,roll,'YXZ');car.updateMatrixWorld(true)
 let P=new T.Vector3(px,py,-pz),D=new T.Vector3(dx,0,-dz).normalize(),v=new T.Vector3,inv=new T.Matrix4,cen=new T.Vector3
 car.traverseVisible(m=>{
  if(!m.isMesh||m.isInstancedMesh||!m.geometry.attributes.position)return
  let g=m.geometry
  if(!g.boundingSphere)g.computeBoundingSphere()
  cen.copy(g.boundingSphere.center).applyMatrix4(m.matrixWorld)
  if(cen.distanceTo(P)>radius+g.boundingSphere.radius*m.matrixWorld.getMaxScaleOnAxis())return
  if(!g.userData.v5){g=m.geometry=g.clone();g.userData.v5=true;g.userData.p=Float32Array.from(g.attributes.position.array);if(g.attributes.normal)g.userData.n=Float32Array.from(g.attributes.normal.array);dented.add(m)}
  let pos=g.attributes.position,moved=false
  inv.copy(m.matrixWorld).invert()
  for(let i=0;i<pos.count;i++){
   v.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld)
   let d=v.distanceTo(P);if(d>=radius)continue
   let k=1-d/radius;k=k*k*depth*(.7+.6*((i*7919)%13)/13)
   v.addScaledVector(D,k);v.y-=k*.3
   v.applyMatrix4(inv);pos.setXYZ(i,v.x,v.y,v.z);moved=true
  }
  if(moved){pos.needsUpdate=true;if(g.attributes.normal)g.computeVertexNormals();g.boundingSphere=null}
 })
}
function repairCar(){
 for(let m of dented){let g=m.geometry;if(!g.userData.p)continue;g.attributes.position.array.set(g.userData.p);g.attributes.position.needsUpdate=true;if(g.userData.n){g.attributes.normal.array.set(g.userData.n);g.attributes.normal.needsUpdate=true}g.boundingSphere=null}
 damage=0;pull=0;scrape=0
}
function fxInit(){
 if(v5fx)return v5fx
 let sparkMat=new T.SpriteMaterial({map:fade,color:0xffb347,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
 let sparks=Array.from({length:48},()=>{let o=new T.Sprite(sparkMat);o.visible=false;scene.add(o);return {o,life:0,vx:0,vy:0,vz:0}})
 let smoke=Array.from({length:18},()=>{let o=new T.Sprite(new T.SpriteMaterial({map:fade,color:0x55565a,transparent:true,depthWrite:false}));o.visible=false;scene.add(o);return {o,life:0}})
 let geo=new T.PlaneGeometry(1,1);geo.rotateX(-PI/2)
 let marks=new T.InstancedMesh(geo,new T.MeshBasicMaterial({color:0x0b0b0b,transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),900)
 marks.count=0;marks.frustumCulled=false;marks.instanceMatrix.setUsage(T.DynamicDrawUsage);marks.renderOrder=1;scene.add(marks)
 let bar=document.createElement('div');bar.id='dmg';bar.innerHTML='<span>LATARIA</span><i><b></b></i>';$('hud').append(bar)
 let st=document.createElement('style');st.textContent='#dmg{display:flex;align-items:center;gap:7px;justify-content:inherit;font-size:9px;letter-spacing:2px;margin-top:6px;opacity:0;transition:opacity .4s}#dmg i{display:block;width:78px;height:5px;background:#ffffff3a}#dmg b{display:block;height:100%;width:0;background:#7bd389}@media(min-width:760px) and (pointer:fine){#dmg{justify-content:flex-end}}'
 document.head.append(st)
 let odo=document.createElement('div');odo.id='odo';odo.title='Toque para zerar o trecho'
 odo.innerHTML='<span>HODÔMETRO</span><i></i><em>TRECHO <b>0,00</b> km</em>';$('hud').append(odo)
 let os=document.createElement('style');os.textContent='#odo{display:flex;align-items:center;flex-wrap:wrap;gap:4px 7px;justify-content:center;font-size:9px;letter-spacing:2px;margin-top:7px;cursor:pointer;pointer-events:auto;user-select:none}#odo i{display:flex;gap:1px;font:bold 13px/1 monospace;letter-spacing:0}#odo i u{text-decoration:none;background:#0c1116;color:#f4f4f0;border:1px solid #ffffff30;padding:2px 2px;min-width:9px;text-align:center}#odo i u.d{background:#f4f4f0;color:#b3261e}#odo em{flex-basis:100%;text-align:inherit;color:#ffffffc0;font-style:normal;letter-spacing:1px}#odo em b{font:inherit;color:#fff;letter-spacing:0}@media(min-width:760px) and (pointer:fine){#odo{justify-content:flex-end}#odo em{text-align:right}}'
 document.head.append(os)
 let stored=0;try{stored=+localStorage.getItem('ilhagt-km')||0}catch(e){}
 odo.onclick=e=>{e.stopPropagation();v5fx.tripStart=km;v5fx.odoShown=''}
 return v5fx={sparks,smoke,marks,next:0,last:[null,null],smokeT:0,bar,shown:-1,odo,stored,tripStart:0,odoShown:'',saveT:0}
}
function burst(px,pz,py,imp){
 let f=fxInit(),n=min(22,4+imp*1.2|0)
 for(let q of f.sparks){if(n<=0)break;if(q.life>0)continue;n--
  q.life=.35+Math.random()*.35;q.o.position.set(px,py+Math.random()*.4,-pz)
  let a=Math.random()*2*PI,sp=2+Math.random()*imp*.45;q.vx=cos(a)*sp+vx*.4;q.vz=sin(a)*sp-vt*.4;q.vy=1+Math.random()*3.5}
}
function addMark(x0,z0,x1,z1){
 let f=v5fx,m=f.marks,mx=(x0+x1)/2,mz=(z0+z1)/2,L=hypot(x1-x0,z1-z0)
 dummy.position.set(mx,H(mx,mz)+.035,-mz);dummy.rotation.set(0,atan2(x1-x0,-(z1-z0)),0);dummy.scale.set(.24,1,L+.06);dummy.updateMatrix()
 m.setMatrixAt(f.next,dummy.matrix);f.next=(f.next+1)%900;m.count=max(m.count,f.next===0?900:f.next);m.instanceMatrix.needsUpdate=true
}
var gq=1,fpsAcc=0,fpsN=0
function v5Tick(dt){
 let f=fxInit(),s=sin(yaw),c=cos(yaw),V=hypot(vx,vt)
 // marcas de pneu
 if(running&&dt>0&&contacts>=3&&!off&&V>3&&wheelSlip>1.7){
  [-1,1].forEach((i,k)=>{
   let a=i*spec.track,b=-spec.ax,X=x+c*a+s*b,Z=t-s*a+c*b,L=f.last[k]
   if(!L){f.last[k]=[X,Z];return}
   let d=hypot(X-L[0],Z-L[1]);if(d>.45){if(d<2)addMark(L[0],L[1],X,Z);f.last[k]=[X,Z]}
  })
 }else f.last=[null,null]
 // faíscas do arrasto
 if(running&&scrape>3.5&&scrapeAt){
  let n=min(3,scrape*.12+Math.random()|0)
  for(let q of f.sparks){if(n<=0)break;if(q.life>0)continue;n--
   q.life=.25+Math.random()*.3;q.o.position.set(scrapeAt[0],y-.45+Math.random()*.3,-scrapeAt[1])
   q.vx=scrapeAt[2]*.25+(Math.random()-.5)*2;q.vz=-(scrapeAt[3]*.25)+(Math.random()-.5)*2;q.vy=.5+Math.random()*2}
 }
 scrape*=Math.exp(-dt*9);if(scrape<.5)scrapeAt=null
 for(let q of f.sparks){
  if(q.life<=0){q.o.visible=false;continue}
  q.life-=dt;q.vy-=9.8*dt;q.o.position.x+=q.vx*dt;q.o.position.y+=q.vy*dt;q.o.position.z+=q.vz*dt
  q.o.visible=true;q.o.scale.setScalar(.09+.12*q.life);q.o.material.opacity=1
 }
 // fumaça do motor com o carro avariado
 f.smokeT-=dt
 if(running&&damage>.45&&f.smokeT<=0){
  f.smokeT=.16-damage*.08
  let q=f.smoke.find(q=>q.life<=0)
  if(q){q.life=1;q.o.position.set(x+s*spec.l*.6+(Math.random()-.5)*.4,y+.1,-t-c*spec.l*.6);q.o.material.color.set(damage>.8?0x2a2a2c:0x77787c)}
 }
 for(let q of f.smoke){
  if(q.life<=0){q.o.visible=false;continue}
  q.life-=dt*.55;q.o.visible=true;q.o.position.y+=dt*1.2;q.o.position.x-=vx*dt*.3;q.o.position.z+=vt*dt*.3
  q.o.scale.setScalar(.5+2.6*(1-q.life));q.o.material.opacity=q.life*.45
 }
 // HUD da lataria
 let pct=Math.round(damage*100)
 if(pct!==f.shown){f.shown=pct;f.bar.style.opacity=pct>0?1:0;let b=f.bar.querySelector('b');b.style.width=pct+'%';b.style.background=damage<.35?'#7bd389':damage<.7?'#ffc457':'#ff5a4a'}
 if(running&&damage>.6&&vista<0&&!$('tip').textContent)$('tip').textContent='Carro avariado  •  G para consertar na garagem'
 // hodômetro: total guardado no navegador e trecho zerável
 let total=f.stored+km,trip=max(0,km-f.tripStart),txt=(min(99999.9,total).toFixed(1)).padStart(7,'0')
 let key=txt+'|'+trip.toFixed(2);if(key!==f.odoShown){f.odoShown=key;let [a,b]=txt.split('.');f.odo.querySelector('i').innerHTML=[...a].map(c=>'<u>'+c+'</u>').join('')+'<u class=d>'+b+'</u>';f.odo.querySelector('em b').textContent=trip.toFixed(2).replace('.',',')}
 $('time').textContent=trip.toFixed(2).replace('.',',')+' km'
 f.saveT-=dt;if(f.saveT<=0||!running&&f.saveT<4.5){f.saveT=5;try{localStorage.setItem('ilhagt-km',total.toFixed(3))}catch(e){}}
 // qualidade adaptativa (resolução)
 if(running&&dt>0){fpsAcc+=dt;fpsN++
  if(fpsAcc>2.5){let avg=fpsAcc/fpsN,old=gq;fpsAcc=fpsN=0
   if(avg>1/38&&gq>.6)gq=max(.6,gq-.1);else if(avg<1/56&&gq<1)gq=min(1,gq+.05)
   if(old!==gq){window.gq=gq;resize()}}}
}
// ---------- lojas, mercados e bairros ----------
const awnMat=new T.MeshLambertMaterial({map:canvas(256,64,(b,w,h)=>{for(let i=0;i<8;i++){b.fillStyle=i%2?'#ffffff':'#d8d4cc';b.fillRect(i*32,0,32,h)}b.fillStyle='#00000022';b.fillRect(0,h-6,w,6)})})
awnMat.side=T.DoubleSide
const bladeMats=[['FARMÁCIA','#1c8c4e'],['PADARIA','#9a5b20'],['BAR','#b8282a'],['LANCHES','#d48a12']].map(([name,bg],i)=>new T.MeshLambertMaterial({map:canvas(256,192,(b,w,h)=>{b.fillStyle=bg;b.fillRect(0,0,w,h);b.strokeStyle='#ffffffcc';b.lineWidth=8;b.strokeRect(8,8,w-16,h-16);b.fillStyle='#fff';if(i===0){b.fillRect(110,28,36,84);b.fillRect(86,52,84,36)}else{b.beginPath();b.arc(128,70,38,0,2*PI);b.fill();b.fillStyle=bg;b.font='bold 44px Arial';b.textAlign='center';b.fillText(name[0],128,86)}b.fillStyle='#fff';b.textAlign='center';b.font='bold 38px Arial';b.fillText(name,128,160,220)})}))
const marketNames=[['SUPERMERCADO DA ILHA','#c62828','#ffd54f'],['MERCADO PARANAPUÃ','#1b5e20','#ffffff'],['SUPERMERCADO JEQUIÁ','#0d47a1','#ffeb3b'],['HORTIFRUTI DA ILHA','#2e7d32','#fff3c4']]
const marketMats=marketNames.map(([name,bg,fg])=>new T.MeshLambertMaterial({map:canvas(1024,128,(b,w,h)=>{b.fillStyle=bg;b.fillRect(0,0,w,h);b.fillStyle=fg;b.fillRect(0,h-14,w,8);b.textAlign='center';b.font='bold italic 76px Arial';b.fillText(name,512,88,980)})}))
const newsMat=new T.MeshLambertMaterial({map:canvas(256,128,(b,w,h)=>{b.fillStyle='#1d5e3b';b.fillRect(0,0,w,h);let cols=['#e53935','#fdd835','#1e88e5','#f5f5f5','#43a047','#fb8c00','#8e24aa','#00acc1'];for(let r=0;r<2;r++)for(let i=0;i<7;i++){b.fillStyle=cols[(i*3+r*5)%8];b.fillRect(10+i*34,14+r*54,28,44);b.fillStyle='#00000055';b.fillRect(13+i*34,20+r*54,22,5)}})})
const canopyGeo=new T.IcosahedronGeometry(.5,1)
function shopFront(obj,box,x,y,z,w,d,a,n,high,qq,lu,lk,onK,market,choose){
 if(!qq.s)return
 let f=cos(a),s=sin(a),ax=onK?lk:lu,sg=ax<0?-1:1,len=onK?w:d,half=onK?d/2:w/2,yaw=onK?a:a+PI/2
 let P=(along,out)=>onK?[x+f*along-s*sg*out,z+s*along+f*sg*out]:[x+f*sg*out-s*along,z+s*sg*out+f*along]
 let col=choose([0x136c72,0xbc4433,0xc5832e,0x2f6db5,0x2e8b57,0xc9a227,0x8e3b5c])
 if(market){
  let k=floor(abs(x*.13+z*.07))%4,[X,Z]=P(0,half+.16)
  obj(marketMats[k],0xffffff,X,y+high+1,Z,min(len*.82,24),1.7,.22,onK?a:a+PI/2)
  ;[X,Z]=P(0,half+.06);obj(pane,0xa9cfdc,X,y+1.55,Z,min(len*.55,16),2.5,.1,onK?a:a+PI/2)
  ;[X,Z]=P(0,half+1.6);obj(solid,[0xc62828,0x1b5e20,0x0d47a1,0x2e7d32][k],X,y+3.25,Z,min(len*.6,18),.25,3.2,onK?a:a+PI/2)
  for(let e of [-1,1]){let [X2,Z2]=P(e*min(len*.3,9)*.95,half+3);obj(solid,0xdcdcdc,X2,y+1.85,Z2,.16,3.3,.16)}
  for(let i=0;i<3;i++){let [X3,Z3]=P(min(len*.4,12)+i*.62-.6,half+1.1);obj(solid,0x9aa3ab,X3,y+.85,Z3,.55,.55,.9,onK?a:a+PI/2)}
  return
 }
 let L=len*.9,[X,Z]=P(0,half+.95)
 obj(awnMat,col,X,y+2.85,Z,L,.05,1.9,yaw,brick,onK?-sg*.28:sg*.28)
 ;[X,Z]=P(0,half+1.86);obj(awnMat,col,X,y+2.45,Z,L,.32,.04,yaw)
 if(rand()<.55){let e2=(rand()<.5?-1:1)*(len/2-.35),[X3,Z3]=P(e2,half+.62);obj(bladeMats[floor(rand()*4)],0xffffff,X3,y+4.1,Z3,1.05,.8,.08,onK?a+PI/2:a)
  let [X4,Z4]=P(e2,half+.08);obj(solid,0x2b2b2b,X4,y+4.1,Z4,.12,.12,.12)}
 if(rand()<.4)for(let i=0;i<2;i++){let [X5,Z5]=P((i-.5)*min(2.2,len*.3),half+.55);obj(solid,choose([0xd9534f,0x5cb85c,0xf0ad4e,0xeeeeee]),X5,y+.75,Z5,.9,.55,.6,yaw)}
}
function richYard(piece2,L,l1,l2,gate,gw,wall,half,H){
 for(let [c0,len] of [[-L/2+l1/2,l1],[L/2-l2/2,l2]]){
  if(len<.6)continue
  for(let h of [.15,.36,.57])piece2(solid,0x303233,c0,wall,len,.022,.022,.35+H+h)
  for(let p=-len/2+.1;p<=len/2;p+=2.4)piece2(solid,0x3b3e40,c0+p,wall,.04,.66,.04,.35+H+.33)
 }
 if(wall-half>4.4){
  let depth=min(wall-half-1.8,4),along=min(L*.42,7.5),pos=gate>0?-L/4:L/4,out=half+.9+depth/2
  piece2(solid,0xf1ede4,pos,out,along+.7,.12,depth+.7,.4)
  piece2(pane,0x3cb4dc,pos,out,along,.12,depth,.43)
 }
}
function amendoeira(obj,x,y,z){
 let h=2.6+rand()*1.3,red=rand()<.2,tones=[0x35612a,0x44742f,0x527d33]
 obj(solid,0x5a4a3c,x,y+h*.5,z,.32,h,.32,0,tube)
 for(let k=0;k<3;k++){let r=(3-k*.8)*(.85+rand()*.3),m=k===2?1:3
  for(let i=0;i<m;i++){let ang=rand()*6.3+i*2.1,o=m>1?r*.42:0,rr=m>1?r*.72:r
   obj(solid,red&&k===2?0xa4512a:tones[(k+i)%3],x+cos(ang)*o,y+h+k*1.05+rand()*.2,z+sin(ang)*o,rr*2,1.05+rand()*.3,rr*1.8,rand()*3,canopyGeo)}}
}
function extraStreet(obj,e,u,x,y,z,a,side){
 if(e.quality<2||e.len<50||e.name.startsWith('Praia ')||(u-6)%162!==96)return
 if(![2,3,6,9].includes(areaID(x,z)))return
 let X=x-e.cos*side*.45,Z=z+e.sin*side*.45
 if(near(X,Z).edge<.8)return
 let Y=base(X,Z),face=a+(side<0?PI:0)
 obj(solid,0x1d5e3b,X,Y+1.2,Z,2.6,2.4,1.5,a)
 obj(solid,0x174a2f,X,Y+2.48,Z,3.2,.12,2.2,a)
 obj(newsMat,0xffffff,X+e.cos*side*.77,Y+1.35,Z-e.sin*side*.77,2.4,1.25,1,face,flat)
 obj(signMat('BANCA DE JORNAL',1),0xffffff,X+e.cos*side*.78,Y+2.22,Z-e.sin*side*.78,2.5,.42,1,face,flat)
}
// Jardim Guanabara: ruas de casas alternando com trechos e esquinas de prédios
function jgPlan(x,z,n,w,d,avenue){
 let h=abs(Math.sin(x*12.9898+z*78.233)*43758.5453)%1
 let cx=floor(x/72),cz=floor(z/72),hc=abs(Math.sin(cx*127.1+cz*311.7)*43758.5453)%1
 let p=avenue?.55:hc<.3?.5:.07
 if(w*d<45)p*=.3
 if(h<p){let f=h/p;return {tower:true,n:avenue?6+floor(f*6):4+floor(f*5)}}
 return {tower:false,n:h<p+.45?2:1}
}
// ---------- alcance de visão: LOD distante, chão distante e carga gradual ----------
var lodCache=new Map,lodWalls=null,lodRoofs=null,farGround=null,fgX=1e9,fgZ=1e9,blockQueue=[]
const LODR=480,favLod=[0xa8644a,0x9c5a40,0xb3765a,0xd9cbb0,0x8fb2c4,0xe0c48a]
function lodBlock(u,v){
 let key=u+','+v;if(lodCache.has(key))return lodCache.get(key)
 let W=[],R=[],X=u*96,Z=v*96,m=new T.Matrix4,q=new T.Quaternion,p=new T.Vector3,sc=new T.Vector3,up=new T.Vector3(0,1,0)
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){
  let cq=at(X+48*i,Z+48*j);if(!cq)continue
  for(let [x,z,w,d,a,n,zone=0,fav=0] of cq.homes){
   if(reserved(x,z))continue
   if(zone===0&&!fav)n=jgPlan(x,z,n,w,d,near(x,z).s?.quality>=2).n
   let h=fav?n*2.8+.4:n*3.07,y=base(x,z)-.35,hash=abs(Math.sin(x*12.9898+z*78.233)*43758.55)%1
   let st=styles[zone]||styles[0],col=fav?favLod[(hash*60|0)%favLod.length]:st[(hash*97|0)%st.length]
   q.setFromAxisAngle(up,a);p.set(x,y+h/2,-z);sc.set(w*.94,h-.1,d*.94);m.compose(p,q,sc)
   C.set(col);W.push(...m.elements,C.r,C.g,C.b)
   let roof=fav?0x8f8a82:(n<4&&hash<.55&&![0,7,10].includes(zone))?0xa9583a:0xd6d0c2
   p.set(x,y+h+.02,-z);sc.set(w*.96,.12,d*.96);m.compose(p,q,sc)
   C.set(roof);R.push(...m.elements,C.r,C.g,C.b)
  }}
 let r={W:Float32Array.from(W),R:Float32Array.from(R)};lodCache.set(key,r);return r
}
function lodMesh(old,mat,need){
 if(old&&old.instanceMatrix.count>=need)return old
 if(old){scene.remove(old);old.dispose()}
 let m=new T.InstancedMesh(brick,mat,Math.ceil(need*1.4)+64);m.frustumCulled=false;m.castShadow=m.receiveShadow=false
 m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.setColorAt(0,C.set(0xffffff));m.count=0;scene.add(m);return m
}
function rebuildLOD(wanted){
 let ci=floor(x/96),cj=floor(t/96),K=Math.ceil(LODR/96),list=[],nW=0,nR=0
 for(let u=ci-K;u<=ci+K;u++)for(let v=cj-K;v<=cj+K;v++){
  if(wanted.has(u+','+v)||hypot(x-u*96-48,t-v*96-48)>LODR)continue
  let b=lodBlock(u,v);if(!b.W.length)continue;list.push(b);nW+=b.W.length/19;nR+=b.R.length/19
 }
 lodWalls=lodMesh(lodWalls,apartment,nW);lodRoofs=lodMesh(lodRoofs,solid,nR)
 for(let [mesh,key] of [[lodWalls,'W'],[lodRoofs,'R']]){
  let mA=mesh.instanceMatrix.array,cA=mesh.instanceColor.array,k=0
  for(let b of list){let A=b[key];for(let o=0;o<A.length;o+=19,k++){for(let e=0;e<16;e++)mA[k*16+e]=A[o+e];cA[k*3]=A[o+16];cA[k*3+1]=A[o+17];cA[k*3+2]=A[o+18]}}
  mesh.count=k;mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true
 }
}
function farTerrain(){
 if(abs(x-fgX)<150&&abs(t-fgZ)<150)return
 fgX=Math.round(x/10)*10;fgZ=Math.round(t/10)*10
 const N=130,S=1300
 if(!farGround){
  let g=new T.PlaneGeometry(S,S,N,N);g.rotateX(-PI/2);g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array((N+1)*(N+1)*3),3))
  farGround=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));farGround.frustumCulled=false;scene.add(farGround)
 }
 let g=farGround.geometry,v=g.attributes.position,col=g.attributes.color,grass=new T.Color(0x6f7d4c),town=new T.Color(0x8e8a80),fav=new T.Color(0x9a6a52),sand=new T.Color(0xcdb58c),k2=new T.Color
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
  let X=fgX-S/2+i*S/N,Z=fgZ+S/2-j*S/N,k=j*(N+1)+i,h=base(X,Z)
  v.setXYZ(k,X,h-.7,-Z)
  let c=at(X,Z),dens=min(1,((c?.homes.length||0)+(c?.paths.length||0)*2)/16)
  k2.copy(grass).lerp(town,dens)
  if(favelaAt(X,Z))k2.copy(fav)
  if(h<1.6)k2.lerp(sand,cl(1.6-h,0,1))
  col.setXYZ(k,k2.r,k2.g,k2.b)
 }
 v.needsUpdate=true;col.needsUpdate=true;g.computeVertexNormals()
}
function stream(){
 terrain(x,t);farTerrain()
 let i=floor(x/96),j=floor(t/96),key=i+','+j,sync=!running||vista>=0||!cached.size
 if(lastBlock!==key){
  lastBlock=key
  let wanted=new Set
  for(let u=i-2;u<=i+2;u++)for(let v=j-2;v<=j+2;v++)if(hypot(x-u*96-48,t-v*96-48)<=235)wanted.add(u+','+v)
  for(let [k,g] of cached)if(!wanted.has(k)){scene.remove(g);g.children.forEach(o=>o.dispose());cached.delete(k)}
  blockQueue=[...wanted].filter(k=>!cached.has(k)).map(k=>{let [u,v]=k.split(',').map(Number);return [u,v,k]})
  blockQueue.sort((A,B)=>hypot(x-A[0]*96-48,t-A[1]*96-48)-hypot(x-B[0]*96-48,t-B[1]*96-48))
  rebuildLOD(wanted)
 }
 let until=performance.now()+4
 while(blockQueue.length){
  let [u,v,k]=blockQueue[0]
  if(!sync&&performance.now()>until&&hypot(x-u*96-48,t-v*96-48)>120)break
  blockQueue.shift();if(!cached.has(k))cached.set(k,createBlock(u,v))
 }
}
