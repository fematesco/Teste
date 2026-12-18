// ===================== v12: bicicleta, casa sem bugs, comida automática, conversas, celular sempre à mão, financiamento =====================
function bikeOn(){return typeof VIDA!=='undefined'&&VIDA.on&&VIDA.onBike&&onFoot}
function spdWalk(){return bikeOn()?6.2:3.9}
function spdRun(){return bikeOn()?9:6.6}
function vida12Fix(){
 let V=VIDA;if(!V||!V.on)return
 if(V.onBike===undefined){V.onBike=true;V.bike=null}
 delete V.bkx;delete V.bkz;delete V.bky
 V.eatAt=V.eatAt??-999
 vida15Fix()
}
// ---------- bicicleta ----------
const BIKE={g:null,w:[],spin:0}
function bikeMesh(){
 if(BIKE.g)return BIKE.g
 let g=new T.Group(),fr=new T.MeshLambertMaterial({color:0x1fb5a8}),dk=new T.MeshLambertMaterial({color:0x1b1d22}),mt=new T.MeshLambertMaterial({color:0xc9ccd2})
 const tube=(a,b,r,m)=>{let dy=b[1]-a[1],dz=b[2]-a[2],L=hypot(dy,dz),c=new T.Mesh(new T.CylinderGeometry(r,r,L,6),m);c.position.set(0,(a[1]+b[1])/2,(a[2]+b[2])/2);c.rotation.x=atan2(dz,dy);g.add(c);return c}
 for(let z of [-.56,.56]){
  let wg=new T.Group();wg.position.set(0,.34,z)
  let tire=new T.Mesh(new T.TorusGeometry(.31,.035,6,18),dk);tire.rotation.y=PI/2;wg.add(tire)
  let rim=new T.Mesh(new T.TorusGeometry(.27,.012,4,16),mt);rim.rotation.y=PI/2;wg.add(rim)
  for(let k=0;k<3;k++){let s=new T.Mesh(new T.BoxGeometry(.012,.54,.012),mt);s.rotation.x=k*PI/3;wg.add(s)}
  g.add(wg);BIKE.w.push(wg)
 }
 let BB=[0,.36,-.02],ST=[0,.92,-.2],HT=[0,.95,.4],HB=[0,.6,.47]
 tube(BB,ST,.03,fr);tube(ST,HT,.028,fr);tube(BB,HB,.032,fr);tube(HB,HT,.028,fr)
 tube(BB,[0,.34,-.56],.02,fr);tube(ST,[0,.34,-.56],.018,fr);tube(HB,[0,.34,.56],.022,mt)
 tube(HT,[0,1.06,.36],.02,mt)
 let bar=new T.Mesh(new T.BoxGeometry(.56,.035,.035),dk);bar.position.set(0,1.07,.34);g.add(bar)
 let seat=new T.Mesh(new T.BoxGeometry(.13,.05,.26),dk);seat.position.set(0,.97,-.22);g.add(seat)
 let crank=new T.Mesh(new T.BoxGeometry(.22,.04,.04),mt);crank.position.set(0,.36,-.02);g.add(crank);BIKE.crank=crank
 let basket=new T.Mesh(new T.BoxGeometry(.3,.18,.22),new T.MeshLambertMaterial({color:0x8a6a3a}));basket.position.set(0,.98,.62);g.add(basket)
 g.traverse(o=>{if(o.isMesh)o.castShadow=true})
 scene.add(g);BIKE.g=g;return g
}
function vida12Draw(dt){
 if(typeof VIDA==='undefined'||!VIDA.on){if(BIKE.g)BIKE.g.visible=false;return}
 let V=VIDA,g=bikeMesh(),riding=bikeOn(),X,Z,a
 if(riding){X=x;Z=t;a=yaw}else if(V.bike){X=V.bike.x;Z=V.bike.t;a=V.bike.yaw}else{g.visible=false;return}
 g.visible=hypot(X-x,Z-t)<170
 if(!g.visible)return
 g.position.set(X,H(X,Z),-Z)
 let lean=riding?cl(-((keys.d?1:0)-(keys.a?1:0)+(TJ.on?TJ.jx:0))*.12*min(1,abs(DI.hero.v)/4),-.18,.18):.13
 g.rotation.set(0,PI-a,lean,'YXZ')
 if(riding)BIKE.spin+=DI.hero.v*dt/.34
 for(let w of BIKE.w)w.rotation.x=BIKE.spin
 if(BIKE.crank)BIKE.crank.rotation.x=BIKE.spin*.5
}
function bikePark(X,Z,a,silent){
 let V=VIDA;V.onBike=false
 V.bike={x:X+cos(a)*.75,t:Z-sin(a)*.75,yaw:a}
 if(!silent)toast('Bicicleta estacionada aqui. Ela fica onde você deixou.')
}
function bikeMount(){
 let V=VIDA,b=V.bike;if(!b)return
 V.onBike=true;V.bike=null;yaw=b.yaw;DI.hero.v=0;V.bkx=x;V.bkz=t;sfx('door',.3)
 toast('De bicicleta: mais rápido que a pé (B para descer)')
}
function bikeToggle(){
 let V=VIDA;if(!V.on||!onFoot||casaIsOpen())return
 if(V.onBike){bikePark(x,t,yaw);return}
 if(!V.bike)return toast('Você não tem bicicleta.')
 let d=hypot(V.bike.x-x,V.bike.t-t)
 if(d<3.2)bikeMount()
 else toast('Sua bicicleta está a '+kmTxt(d)+' daqui (CELULAR → GPS → Minha bicicleta)')
}
// ---------- entrar e sair de casa ----------
function casaOpen(){
 let V=VIDA
 if(V.on&&V.onBike&&onFoot){bikePark(x,t,yaw,true);V.bikeHome=true}
 keys={};if(typeof TJ!=='undefined'){TJ.jx=TJ.jy=0}
 casaOpen10()
}
function heroOutside(){
 let [X,Z]=homeDoor(),q=near(X,Z),dx=0,dz=1
 if(q&&q.s){dx=q.X-X;dz=q.Z-Z}
 let dl=hypot(dx,dz)||1;dx/=dl;dz/=dl
 let k=cl(dl-1.4,1.3,3.4),hx=X+dx*k,hz=Z+dz*k
 vidaFoot(hx,hz)
 // de frente para a calçada, com a câmera fora das casas
 const free=(cx,cz)=>!homesNear(cx,cz,2,{}).some(h=>inHome(h,cx,cz,.5))
 let cands=[atan2(-dz,dx),atan2(dz,-dx),atan2(dx,dz)],a=cands[2],portrait=cam.aspect<1,gap=portrait?5.6:4.5,lift=portrait?2.5:1.95
 for(let c of cands){let ok=true;for(let f of [.5,1])if(!free(hx-gap*f*sin(c),hz-gap*f*cos(c)))ok=false;if(ok){a=c;break}}
 yaw=a;if(typeof CAMO!=='undefined'){CAMO.a=0;CAMO.t=0}
 cam.position.set(x-gap*sin(yaw),y+lift,-t+gap*cos(yaw));cam.lookAt(x+4*sin(yaw),y+.3,-t-4*cos(yaw))
}
function casaClose(){
 CASA.open=false;document.body.classList.remove('inside');cancelAnimationFrame(CASA.raf);$('casa').hidden=true
 CASA.scene.traverse(o=>{if(o.geometry)o.geometry.dispose()})
 keys={};if(typeof TJ!=='undefined'){TJ.jx=TJ.jy=0}
 heroOutside()
 let V=VIDA
 if(V.bikeHome&&V.bike&&hypot(V.bike.x-x,V.bike.t-t)<16){V.onBike=true;V.bike=null}
 V.bikeHome=false;V.bkx=x;V.bkz=t
 V.exitT=performance.now()
 if(POP){POP.done.clear();POP.active.clear();POP.firstPass=true}
 clearTraffic();vidaRestoreCar();play()
}
// ---------- comida automática ----------
function padraoVida(){
 let J=VIDA.job,s=J?J.sal:0,m=DI.money
 if(s>=6000||m>40000)return {n:'alto',t:'restaurante',p:42,kc:650,f:50}
 if(s>=2400||m>8000)return {n:'médio',t:'prato feito',p:28,kc:900,f:48}
 return {n:'econômico',t:'salgado e refrigerante',p:16,kc:1100,f:45}
}
function famN(){return 1+(VIDA.spouse>=0?1:0)+VIDA.kids.length}
function vidaAutoCome(){
 let V=VIDA,abs=CLK.day*1440+CLK.min
 // jantar em família, em casa, quando dá
 if(casaIsOpen()&&temFamilia()&&CLK.min>=18*60&&CLK.min<21*60&&V.famDin!==CLK.day){
  let n=famN(),k=V.pantry.s>=n?'s':V.pantry.r>=n?'r':null
  if(k){V.famDin=CLK.day;V.pantry[k]-=n;V.eatAt=abs;V.fome=min(100,V.fome+MEAL[k].f+10);vidaEatK(MEAL[k].kc);V.humor=min(100,V.humor+6);vidaFam(10);if(V.spouse>=0)vidaAff(V.spouse,3,true);toast('🍽 Jantar em família ('+MEAL[k].n+') · família +10');return}
 }
 if(V.fome>=55||abs-(V.eatAt??-999)<90)return
 V.eatAt=abs
 let n=pantryN()
 if(n>0){
  // come o que tem na despensa, na proporção do que comprou
  let k=hh(CLK.day,CLK.min|0,77)*n<V.pantry.s?'s':'r'
  V.pantry[k]--;V.fome=min(100,V.fome+MEAL[k].f);vidaEatK(MEAL[k].kc);V.humor=min(100,V.humor+2)
  toast('🍽 Comeu '+MEAL[k].n+(casaIsOpen()?' em casa':' (marmita de casa)')+' · sobram '+(n-1)+' refeições'+(n-1<=3?' · passe no mercado!':''))
  return
 }
 let pv=padraoVida()
 if(DI.money>=pv.p){DI.money-=pv.p;V.fome=min(100,V.fome+pv.f);vidaEatK(pv.kc);V.humor=min(100,V.humor+1);toast('🍽 Despensa vazia: comeu '+pv.t+' na rua (padrão '+pv.n+') · − '+money(pv.p))}
 else if((V.hungerT||0)<elapsed){V.hungerT=elapsed+40;toast('Sem comida em casa e sem dinheiro: a fome aperta. Faça um bico ou peça ajuda.')}
}
function vidaNeeds(m,sleeping){
 vidaNeeds10(m,sleeping)
 if(VIDA.on)vidaStress(m,sleeping)
 if(!sleeping&&VIDA.on)vidaAutoCome()
}
// ---------- onde a pessoa está agora ----------
function ondeEsta(r){
 let P=POP,V=VIDA,now=CLK.min,hd=doorOf(homeOf(r))
 if(r===V.spouse&&casaIsOpen())return {X:hd[0],Z:hd[1],txt:'em casa, com você'}
 for(let w of walkers)if(w.res===r&&w.X!==undefined&&!(w.down>0))return {X:w.X,Z:w.Z,txt:w.bus?'no ponto de ônibus':w.trip>=0&&P.oPlace[w.trip]>=0?(w.leg===1?'a pé, voltando pra casa':w.leg===2?'por aqui, n'+placeName(P.oPlace[w.trip]):'a pé, indo pr'+placeName(P.oPlace[w.trip])):'andando pela rua',live:true}
 for(let o of flow)if(o.res===r&&o.x!==undefined&&!o.mine)return {X:o.x,Z:o.z,txt:o.static||o.v<.5?'perto do carro estacionado':'dirigindo pela Ilha',live:true}
 const mode=o=>P.oMode[o]===2?'de carro':P.oMode[o]===3?'de ônibus':'a pé'
 for(let j=0;j<P.OUT;j++){let o=r*P.OUT+j,p=P.oPlace[o];if(p<0||!today(o))continue
  let go=P.oGo[o],ar=arrOf(o),bk=P.oBack[o],dur=max(1,ar-go),[px,pz]=placeDoor(p)
  if(inSpan(now,go,ar)){let f=cl(((now-go)%1440+1440)%1440/dur,0,1);return {X:hd[0]+(px-hd[0])*f,Z:hd[1]+(pz-hd[1])*f,txt:'a caminho d'+placeName(p)+' ('+mode(o)+')'}}
  if(inSpan(now,ar,bk))return {X:px,Z:pz,txt:'n'+placeName(p)+' até umas '+clockTxt(bk)}
  if(inSpan(now,bk,bk+dur)){let f=cl(((now-bk)%1440+1440)%1440/dur,0,1);return {X:px+(hd[0]-px)*f,Z:pz+(hd[1]-pz)*f,txt:'voltando pra casa ('+mode(o)+')'}}
 }
 return {X:hd[0],Z:hd[1],txt:CLK.min<6*60||CLK.min>23*60?'em casa, dormindo':'em casa'}
}
function vidaSeguir(r,mapa){
 let w=ondeEsta(r),R=VIDA.rel[r]
 gpsSet(w.X,w.Z,R.n+' · '+w.txt,{follow:r})
 if(mapa&&typeof showMap==='function'){showMap();mapView.x=w.X;mapView.z=w.Z;mapView.zoom=max(mapView.zoom,2.5);redraw()}
}
// ---------- vida12Tick ----------
function vida12Tick(dt){
 let V=VIDA
 // bicicleta: se você entrou num carro ou foi pra longe de ônibus, ela fica onde estava
 if(V.onBike){
  if(!onFoot||(V.bkx!==undefined&&hypot(x-V.bkx,t-V.bkz)>25))bikePark(V.bkx??x,V.bkz??t,V.bky??yaw,true)
  else{V.bkx=x;V.bkz=t;V.bky=yaw}
 }
 V.c12=(V.c12||0)-dt
 if(V.c12<=0){V.c12=.5
  // o seu carro fica exatamente onde você parou: guardamos a posição e, se sumir, ele volta
  let m=vidaMineStatic()
  if(m&&m.x!==undefined)V.carAt={x:m.x,t:m.z,yaw:m.a}
  else if(V.car&&V.carAt&&!V.inOwn&&onFoot&&!(DI.park&&DI.park.mine))vidaRestoreCar()
  // multas e batidas estressam
  let nf=V.fines.length,nb=V.stats.batidas||0
  if(V.fN!==undefined&&nf>V.fN)vidaRelax(-6,'multa');if(V.bN!==undefined&&nb>V.bN)vidaRelax(-8,'batida')
  V.fN=nf;V.bN=nb
  // GPS seguindo uma pessoa
  let T=V.target;if(T&&T.follow!==undefined&&V.rel[T.follow]){let w=ondeEsta(T.follow);T.X=w.X;T.Z=w.Z;T.label=V.rel[T.follow].n+' · '+w.txt
   if(hypot(w.X-x,w.Z-t)<10&&w.live){if(!T.found){T.found=true;toast('Você encontrou '+V.rel[T.follow].n+'! Chegue perto e aperte F para conversar.')}}else if(hypot(w.X-x,w.Z-t)>40)T.found=false}
 }
  vida15Tick(dt)
}
// ---------- celular sempre à mão ----------
setInterval(()=>{try{if(typeof VIDA!=='undefined'&&DI)telUI()}catch(e){}},300)
function telUI(){
 let b=$('vTel');if(!b){
  document.body.insertAdjacentHTML('beforeend','<button id=vTel title="Celular (V)" aria-label="Celular">📱</button><button id=vBike hidden title="Bicicleta (B)" aria-label="Bicicleta">🚲</button>')
  b=$('vTel')
  for(let id of ['vTel','vBike']){let e=$(id);e.addEventListener('pointerdown',ev=>ev.stopPropagation());e.addEventListener('touchstart',ev=>ev.stopPropagation(),{passive:true})}
  b.onclick=e=>{e.stopPropagation();e.preventDefault();if(!$('vAsk').hidden)return;vidaPhone($('vPhone').hidden)}
  $('vBike').onclick=e=>{e.stopPropagation();e.preventDefault();bikeToggle()}
  addEventListener('keydown',e=>{if(!VIDA.on||e.repeat)return;let k=e.key.toLowerCase()
   if(k==='b'&&running&&$('vAsk').hidden){bikeToggle();return}
   // V também funciona dentro de casa e com o jogo pausado
   if((k==='v'||k==='tab')&&$('vAsk').hidden&&(casaIsOpen()||(!running&&$('vPhone').hidden&&!$('panel').hidden&&CLK.started))){e.preventDefault();vidaPhone($('vPhone').hidden)}})
  let sb=$('saveBtn');if(sb&&!$('vTelP')){sb.insertAdjacentHTML('afterend','<button id=vTelP hidden>📱 CELULAR</button>');$('vTelP').onclick=e=>{e.stopPropagation();vidaPhone(true)}}
 }
 let V=VIDA,inside=casaIsOpen(),show=V.on&&CLK.started
 b.hidden=!show||inside
 let tp=$('vTelP');if(tp)tp.hidden=!show
 if(!show){$('vBike').hidden=true;return}
 // posição: logo abaixo do minimapa; dentro de casa, no canto
 let m=$('mini'),r=m&&!inside?m.getBoundingClientRect():null
 let bx,by,down=true
 if(r&&r.width>10){
  if(r.bottom+8+46+54<innerHeight-6){bx=r.left+r.width/2-23;by=r.bottom+8}
  else{bx=r.right+8;by=r.top+4;down=false}
 }else{bx=10;by=innerHeight/2-23}
 b.style.left=bx+'px';b.style.top=by+'px'
 let bk=$('vBike'),nearB=V.bike&&hypot(V.bike.x-x,V.bike.t-t)<3.2
 bk.hidden=inside||!onFoot||!(V.onBike||nearB)
 if(!bk.hidden){bk.style.left=(down?bx:bx)+'px';bk.style.top=(by+54)+'px';bk.classList.toggle('on',!!V.onBike)}
}
// ---------- financiamento de carros e imóveis ----------
function rendaSemana(){let J=VIDA.job;return (J?J.sal*7/30:0)+vidaRendas()}
function parcelasAtuais(){return VIDA.loans.reduce((a,L)=>a+(L.left>0?L.inst:0),0)}
function finTipo(what,price){return /^Comprar: /.test(what)?'home':price>=8000?'car':'cred'}
function finTxt(price,tipo){
 let ent=tipo==='home'?.2:0,rate=tipo==='home'?.0021:.0055,n=tipo==='home'?1040:104
 return 'financia: entrada '+money(Math.round(price*ent/100)*100)+' + '+n+'x de '+money(pmt(price*(1-ent),rate,n))+'/semana'
}
function vidaPay(what,price,cb){
 let V=VIDA,J=V.job,tipo=finTipo(what,price),o=[]
 let renda=rendaSemana(),lim=max(0,renda*.35-parcelasAtuais())
 o.push(DI.money>=price?{t:'À vista · '+money(price),fn:()=>{DI.money-=price;cb()}}:{t:'À vista · '+money(price)+' — falta '+money(price-DI.money),dis:true})
 let why=VIDA.sujo?'nome sujo (pague as contas atrasadas)':!J&&!V.props.length?'precisa ter emprego ou renda de aluguel':price<800?'valor baixo demais para financiar':''
 o.push(why?{t:'Financiar — indisponível: '+why,dis:true}:{t:tipo==='home'?'Financiar o imóvel (até 35 anos)':tipo==='car'?'Financiar o veículo (até 5 anos)':'Crediário da loja (até 1 ano)',fn:()=>finEntrada(what,price,cb,tipo,lim)})
 vidaAsk(what,'Preço '+money(price)+' · você tem '+money(DI.money)+'. Sua renda: '+money(renda)+'/semana; parcelas (somadas) podem ir até 35% dela: sobra '+money(lim)+'/semana. Parcelas entram nas contas de domingo.',o)
}
function finEntrada(what,price,cb,tipo,lim){
 let o=[],ents=tipo==='home'?[.1,.2,.3,.5]:tipo==='car'?[0,.1,.2,.3,.5]:[0]
 for(let e of ents){let v=Math.round(price*e/100)*100
  o.push(DI.money>=v?{t:(e?'Entrada de '+Math.round(e*100)+'% · '+money(v):'Sem entrada'),fn:()=>finPrazo(what,price,cb,tipo,lim,v)}:{t:'Entrada de '+Math.round(e*100)+'% · '+money(v)+' — falta '+money(v-DI.money),dis:true})}
 vidaAsk('Financiar: '+what,'Quanto mais entrada, menor a parcela e os juros.',o)
}
function finPrazo(what,price,cb,tipo,lim,ent){
 let P=price-ent,o=[],e=ent/price
 let rate=tipo==='home'?.0021-(e>=.3?.0002:0):tipo==='car'?.0045+(e<.1?.001:0):.006
 let ns=tipo==='home'?[260,520,1040,1560,1820]:tipo==='car'?[26,52,104,156,208,260]:[8,16,26,52]
 for(let n of ns){let inst=pmt(P,rate,n),tot=inst*n+ent,yrs=n/52
  let txt=n+'x de '+money(inst)+'/semana ('+(yrs<1?Math.round(n/4.33)+' meses':yrs===1?'1 ano':String(Math.round(yrs*10)/10).replace('.',',')+' anos')+') · total '+money(tot)
  if(inst>lim)o.push({t:txt+' — parcela acima do seu limite',dis:true})
  else o.push({t:txt,fn:()=>{DI.money-=ent;V12loan(what,P,rate,inst,n,tipo);cb()}})}
 vidaAsk('Prazo · '+what,'Financiado: '+money(P)+(ent?' (entrada '+money(ent)+')':'')+' · juros '+String(Math.round(rate*52*1000)/10).replace('.',',')+'% ao ano. Limite de parcela: '+money(lim)+'/semana.',o)
}
function V12loan(what,P,rate,inst,n,tipo){
 VIDA.loans.push({what:'Financiamento: '+what.replace(/^Comprar: /,''),type:'fin',P,rate,inst,n,left:n,kind:tipo})
 vidaNote('Financiou '+what.replace(/^Comprar: /,'')+': '+n+'x de '+money(inst)+' por semana.')
}
// ---------- conversas: cada pessoa vai se abrindo aos poucos ----------
const PERS=new Map()
const TIMES=['Flamengo','Vasco','Fluminense','Botafogo']
const UFS=[['da Paraíba','Paraíba'],['do Ceará','Ceará'],['de Pernambuco','Pernambuco'],['da Bahia','Bahia'],['de Minas','Minas'],['do Espírito Santo','Espírito Santo'],['do Maranhão','Maranhão'],['do Piauí','Piauí'],['de Alagoas','Alagoas'],['do Rio Grande do Norte','Rio Grande do Norte']]
const DE_RJ=[['de Bonsucesso','em Bonsucesso'],['da Penha','na Penha'],['de Ramos','em Ramos'],['de Olaria','em Olaria'],['do Méier','no Méier'],['de Duque de Caxias','em Duque de Caxias'],['de São Gonçalo','em São Gonçalo'],['de Niterói','em Niterói'],['de Madureira','em Madureira'],['de Irajá','em Irajá'],['de Campo Grande','em Campo Grande'],['da Tijuca','na Tijuca']]
const COMIDAS=[['pastel de feira com caldo de cana','Fui na feira hoje cedo e comi dois pastéis. Não resisto.'],['feijoada de sábado','Sábado agora tem feijoada lá em casa, cheiro já sobe na rua toda.'],['açaí com granola e banana','Descobri um açaí novo no Cocotá, depois te passo o nome.'],['peixe frito na beira da praia','Domingo fui na Bica e comi um peixinho frito, coisa de cinema.'],['angu à baiana','Achei um angu à baiana que lembra o da minha avó.'],['churrasco de domingo','O churrasco de domingo foi até de noite, tô até agora cheio.'],['biscoito de polvilho com mate na praia','Comprei um saco de biscoito de polvilho e um mate, praia raiz.'],['pizza de domingo à noite','Domingo é sagrado: pizza e filme.'],['cuscuz com ovo','Hoje de manhã fiz um cuscuz com ovo que ficou perfeito.'],['tapioca de coco','A tapioqueira da praça voltou, sabia?'],['strogonoff com batata palha','Fiz strogonoff ontem e não sobrou nada.'],['lasanha da minha avó','Minha avó prometeu lasanha no fim de semana, já tô contando as horas.'],['sushi do shopping','Fui no japonês do shopping, saiu caro mas valeu.'],['bolinho de bacalhau','Tem um bar na Freguesia com bolinho de bacalhau que é covardia.'],['caldo de mocotó','Tomei um caldo de mocotó ontem que levantou até defunto.']]
const LUGARES=['a Praia da Bica no fim da tarde','o pôr do sol no Cocotá','a pracinha do Jardim Guanabara','a Ribeira, com aqueles barquinhos','a orla da Praia da Guanabara','o Ilha Plaza, pelo ar-condicionado','a Praia da Engenhoca, bem tranquila','a vista dos aviões pousando no Galeão','o Bananal, pela calmaria','a Estrada do Galeão de madrugada, vazia','o campo da Portuguesa em dia de jogo','a Praia da Bandeira, com o pessoal pescando']
const HOBBIES=[['pescar na Ribeira','Peguei uma corvina ontem, desse tamanho!'],['jogar futevôlei na praia','Ganhei duas partidas seguidas no futevôlei, tô voando.'],['pedalar pela orla','Pedalei da Bica até o Cocotá hoje, perninha doendo.'],['jogar videogame','Zerei um jogo novo esse fim de semana, fiquei acordad{o} até tarde.'],['fazer crochê','Tô fazendo uma manta de crochê pra minha mãe.'],['cozinhar coisas diferentes','Testei uma receita de moqueca, ficou boa demais.'],['jogar dominó na praça','Ontem a gente jogou dominó até escurecer na praça.'],['correr de manhã cedo','Corri cinco quilômetros hoje, tô me sentindo atleta.'],['fotografar os aviões do Galeão','Fotografei um avião gigante pousando, depois te mostro.'],['cuidar das minhas plantas','Minha pimenteira deu pimenta pela primeira vez!'],['ler livro de mistério','Tô num livro de mistério que não consigo largar.'],['tocar violão','Aprendi uma música nova no violão, tô tirando de ouvido.'],['dançar forró','Sábado teve forró e eu dancei a noite inteira.'],['jogar bola com a turma','Fiz um gol de bicicleta na pelada. Ninguém acredita, mas fiz.'],['ver novela','A novela tá numa reviravolta, não dá pra perder.'],['ir em feira de antiguidade','Achei um rádio antigo na feira, funcionando ainda.']]
const MUSICAS=['pagode','samba de raiz','funk','MPB','sertanejo','rock','gospel','forró','rap','pop','reggae','charme']
const PETS=[['cachorro','Thor','Bob','Mel','Pipoca','Bidu','Paçoca','Luna','Fred'],['gato','Mingau','Frajola','Nina','Tom','Biscoito','Amora'],['papagaio','Louro','Zé','Juca'],['peixinho','Nemo','Dourado'],['jabuti','Tartaruga Ninja','Seu Jorge']]
const LEMBRA=['Quando eu era criança, a gente ia de bicicleta pra Praia da Bica todo domingo, a turma toda.','Lembro de ver o primeiro avião enorme pousando no Galeão e ficar de boca aberta no muro.','A festa junina da escola era o maior evento do ano no bairro.','Meu pai me levava pra pescar siri na Ribeira de madrugada.','Tinha um cinema de rua aqui perto, a gente ia de matinê.','Jogo da Portuguesa lotado, meu avô gritando no alambrado… saudade.','O bloco de carnaval passava na minha rua e a gente corria atrás.','Uma vez faltou luz na Ilha inteira e todo mundo foi pra rua conversar. Foi bonito.','Eu aprendi a andar de bicicleta caindo na ladeira de casa.','Na minha infância, o mate gelado na praia custava uma moedinha.','Uma enchente uma vez alagou a rua toda e a gente brincou de barquinho.','Meu primeiro emprego foi entregando pão de bicicleta aqui no bairro.']
const PREOCUPA=['o aluguel, que só sobe','a saúde da minha mãe','as contas no fim do mês','meu filho, que não quer saber de estudar','que tão falando em corte lá no trabalho','o trânsito da Estrada do Galeão, que piora todo ano','a enchente quando chove forte','juntar dinheiro pra aposentadoria','a violência, mesmo a Ilha sendo mais tranquila','a prova da faculdade, que vem aí']
const SONHOS=['abrir minha própria lanchonete','comprar uma casa com quintal aqui na Ilha','conhecer a Europa','ter um barco pra pescar no fim de semana','fazer faculdade de medicina','ver meus filhos formados','viajar pro Nordeste com a família','montar uma banda e tocar no Cocotá','ter uma oficina só minha','aprender a nadar direito','escrever um livro sobre a Ilha','fazer um mochilão pela América do Sul']
const SEGREDOS=['nunca aprendi a nadar, morando numa ilha!','tenho medo de avião, mesmo morando do lado do Galeão','escrevo poesia escondido, ninguém sabe','já fui campeão de dominó do bairro','choro em desenho animado, todos','canto no chuveiro achando que sou cantor de pagode','já pensei em me mudar, mas não consigo largar a Ilha','tenho um caderno com todas as placas de ônibus que já peguei','sei fazer bolo, mas digo que é da padaria','fui coroinha na igreja da Freguesia']
function persona(r){
 let C=PERS.get(r);if(C)return C
 const pk=(a,s)=>a[floor(hh(r,s,977)*a.length)]
 let nm=popName(r),age=POP.rAge[r],ad=popAddress(r)
 let org=hh(r,1,977),pt=PETS[floor(hh(r,7,977)*PETS.length)]
 C={team:pk(TIMES,2),port:hh(r,3,977)<.3,comida:pk(COMIDAS,4),lugar:pk(LUGARES,5),hobby:pk(HOBBIES,6),musica:pk(MUSICAS,8),
  pet:hh(r,9,977)<.6?{k:pt[0],n:pt[1+floor(hh(r,10,977)*(pt.length-1))]}:null,
  origem:org<.45?{t:'ilha'}:org<.7?{t:'uf',uf:pk(UFS,11),anos:min(age-1,3+floor(hh(r,12,977)*25))}:org<.9?{t:'rj',de:pk(DE_RJ,13),anos:min(age-1,2+floor(hh(r,14,977)*20))}:{t:'port'},
  irmaos:floor(hh(r,15,977)*5),lembra:pk(LEMBRA,16),preocupa:pk(PREOCUPA,17),sonho:pk(SONHOS,18),segredo:pk(SEGREDOS,19),bairro:ad.bairro,fem:nm.fem,age}
 PERS.set(r,C);return C
}
const g12=(C,t)=>t.replace(/\{o\}/g,C.fem?'a':'o')
const TOPICOS=[
 {id:'origem',a:0,n:C=>C.origem.t==='ilha'?'nasceu na Ilha':C.origem.t==='uf'?'veio '+C.origem.uf[0]:C.origem.t==='rj'?'veio '+C.origem.de[0]:'família portuguesa',
  f:C=>C.origem.t==='ilha'?['Nasci e cresci aqui na Ilha, '+C.bairro+'. Nunca morei em outro lugar.','Quem é da Ilha não sai da Ilha, né? Aqui todo mundo se conhece.']
   :C.origem.t==='uf'?['Sou '+C.origem.uf[0]+'. Vim pra Ilha há '+C.origem.anos+' anos atrás de trabalho e acabei ficando.','No começo estranhei o calor do Rio, mas hoje não troco por nada.']
   :C.origem.t==='rj'?['Eu vim '+C.origem.de[0]+' há '+C.origem.anos+' anos. A Ilha parece cidade do interior dentro do Rio, gosto disso.','Lá era muito corrido. Aqui dá até pra conversar com o vizinho.']
   :['Meus avós vieram de Portugal e abriram um comércio aqui. A família toda é da Ilha desde então.','Tem até receita de bacalhau da bisavó que passa de geração em geração.'],
  cb:C=>C.origem.t==='uf'?'Tô com saudade '+C.origem.uf[0]+'… mês que vem minha mãe vem me visitar.':C.origem.t==='rj'?'Fui '+C.origem.de[1]+' visitar uns parentes. Voltei correndo pra Ilha.':'Cada dia gosto mais desse nosso canto aqui.'},
 {id:'time',a:4,n:C=>'torce pro '+C.team,f:C=>['Sou '+C.team+' de coração'+(C.port?', e no fim de semana ainda vou ver a Portuguesa aqui na Ilha.':'.'),'E você, torce pra quem?'],ask:'time',cb:C=>['Viu o jogo do '+C.team+'? Quase infartei.','O '+C.team+' tem que reforçar esse time, não dá.','Se o '+C.team+' ganhar domingo, pago um mate pra você!'][floor(Math.random()*3)]},
 {id:'comida',a:8,n:C=>'adora '+C.comida[0],f:C=>['Coisa que eu mais gosto de comer? '+C.comida[0].charAt(0).toUpperCase()+C.comida[0].slice(1)+'. Sem pensar duas vezes.'],cb:C=>C.comida[1]},
 {id:'lugar',a:11,n:C=>'lugar preferido: '+C.lugar,f:C=>['Meu lugar preferido da Ilha é '+C.lugar+'. Quando tô cansad'+(C.fem?'a':'o')+', é pra lá que eu vou.'],cb:C=>'Ontem passei n'+(C.lugar.startsWith('a ')?'a ':'o ')+C.lugar.replace(/^(a|o) /,'')+'. Lembrei de você, que vive andando pela Ilha.'},
 {id:'hobby',a:14,n:C=>'gosta de '+C.hobby[0],f:C=>['No tempo livre eu gosto de '+C.hobby[0]+'. Me distrai.'],cb:C=>g12(C,C.hobby[1])},
 {id:'musica',a:17,n:C=>'curte '+C.musica,f:C=>['Em casa é '+C.musica+' o dia inteiro. Meus vizinhos que aguentem!'],cb:C=>'Tem um show de '+C.musica+' no Cocotá esse mês, tô pensando em ir.'},
 {id:'pet',a:20,n:C=>C.pet?'tem um '+C.pet.k+', '+C.pet.n:'não tem bicho',f:C=>C.pet?['Lá em casa tem um '+C.pet.k+', '+(C.pet.k==='gato'||C.pet.k==='cachorro'?'o ':'')+C.pet.n+'. É o xodó da casa.']:['Não tenho bicho, mas queria muito um cachorro. Falta espaço.'],
  cb:C=>C.pet?['O '+C.pet.n+' aprontou de novo, comeu meu chinelo.','Levei o '+C.pet.n+' no veterinário, tá tudo certo com ele.','O '+C.pet.n+' agora deu pra dormir na minha cama.'][floor(Math.random()*3)]:'Vi uma feira de adoção no fim de semana… quase trouxe um.'},
 {id:'familia',a:24,n:C=>C.irmaos?C.irmaos+' irm'+(C.irmaos>1?'ãos':'ão'):'filh'+(C.fem?'a':'o')+' únic'+(C.fem?'a':'o'),f:C=>[C.irmaos?'Tenho '+C.irmaos+' irm'+(C.irmaos>1?'ãos':'ão')+'. '+(C.irmaos>2?'Natal lá em casa é uma bagunça boa.':'A gente briga, mas se ama.'):'Sou filh'+(C.fem?'a':'o')+' únic'+(C.fem?'a':'o')+'. Minha mãe me liga três vezes por dia.'],cb:C=>C.irmaos?'Meu irmão vai casar, vai ter festa na Ilha!':'Minha mãe mandou um beijo pra você, falei de você pra ela.'},
 {id:'lembra',a:28,n:C=>'uma lembrança da Ilha',f:C=>[C.lembra,'Tempo bom… a Ilha mudou muito, mas continua sendo a Ilha.']},
 {id:'trab',a:32,n:C=>'opinião sobre o trabalho',f:(C,r)=>{let J=jobInfo(r),a=C.age;if(J.kid)return ['A escola até que é legal. O ruim é acordar cedo.'];if(a>=65)return ['Aposentad'+(C.fem?'a':'o')+'. Agora meu trabalho é cuidar dos netos e da pracinha.'];return [['Gosto do que eu faço, mas o salário podia ser melhor.','Meu chefe é gente boa, isso ajuda muito.','Tô pensando em fazer um curso pra subir de cargo.','Trabalho em pé o dia inteiro, chego em casa moíd'+(C.fem?'a':'o')+'.','Trabalhar perto de casa é a melhor coisa da Ilha.'][floor(hh(r,20,977)*5)]]}},
 {id:'preocupa',a:38,n:C=>'se preocupa com '+C.preocupa,f:C=>['Posso te falar uma coisa? Ando preocupad'+(C.fem?'a':'o')+' com '+C.preocupa+'.','Mas falar com você já ajuda.'],cb:C=>'Sabe aquilo que eu te falei, sobre '+C.preocupa+'? Tá melhorando aos poucos.'},
 {id:'sonho',a:44,n:C=>'sonha em '+C.sonho,f:C=>['Meu sonho mesmo é '+C.sonho+'. Um dia eu chego lá.'],ask:'sonho',cb:C=>'Tô juntando um dinheirinho pro meu sonho de '+C.sonho+'.'},
 {id:'segredo',a:55,n:C=>'segredo: '+C.segredo,f:C=>['Vou te contar um segredo, mas não espalha: '+C.segredo,'Só os amigos de verdade sabem disso.'],cb:C=>'Não contou meu segredo pra ninguém, né? Confio em você.'}
]
function vidaSobreVoce(r,C){
 let V=VIDA,o=[],J=V.job
 if(V.onBike||V.bike)o.push('Te vejo pedalando pela Ilha direto, hein! Bicicleta é a melhor coisa daqui.')
 if(J)o.push('E você, como tá lá n'+placeName(J.p)+'? Ser '+J.title.toLowerCase()+' cansa?')
 else o.push('Tá procurando emprego? Fica de olho no celular, sempre aparece vaga na Ilha.')
 if(V.car)o.push('Bonito o seu '+fleet[V.car.kind].name+'! Mas cuidado com os radares da Estrada do Galeão.')
 if(V.home.own)o.push('Soube que você comprou seu cantinho. Parabéns, coisa difícil hoje em dia!')
 else if(V.home.kind==='barraco')o.push('Começar de baixo é assim mesmo. Logo você sai do barraco, tenho certeza.')
 if(V.spouse>=0)o.push('E a família, tudo bem? Manda um abraço pr'+(popName(V.spouse).fem?'a ':'o ')+popName(V.spouse).first+'.')
 if(V.kids.length)o.push('E as crianças? Criança cresce rápido demais.')
 if(V.peso&&imc()>30)o.push('Bora caminhar na orla qualquer dia desses? Faz bem pra cabeça.')
 if(DI.money<100)o.push('Fim de semana apertado? Tem bico de pintura e frete rolando, pergunta no celular.')
 if(V.curso.length)o.push('Tá estudando? Que orgulho! Estudo ninguém tira da gente.')
 return o[floor(hh(r,CLK.day,981)*o.length)]
}
function papoDia(r){
 let h=CLK.min/60,fds=dow()===0||dow()===6,o=[]
 if(h<10)o.push('Bom dia! Já tomou seu café? A padaria da esquina tá com pão quentinho.','Acordei cedo hoje, a Ilha de manhã é outra coisa.')
 else if(h<14)o.push('Que calor, hein! Tô doid'+(popName(r).fem?'a':'o')+' por um mate gelado.','Hora do almoço e eu aqui pensando no prato feito.')
 else if(h<18)o.push('Essa hora da tarde a Estrada do Galeão já começa a encher.','O sol tá forte, mas logo vem aquela brisa do mar.')
 else o.push('Que noite bonita! Dá pra ver as luzes da ponte daqui.','Fim de dia é bom pra sentar na calçada e jogar conversa fora.')
 if(fds)o.push('Fim de semana! A praia vai lotar.','Domingo tem churrasco lá em casa, aparece!')
 else o.push('Semana puxada, mas a gente segue.','Viu o preço do pão? Tá um absurdo!')
 o.push('Essa obra na Estrada do Galeão não acaba nunca.','O Cocotá de noite tá bonito demais.','Tão contratando muito lá no aeroporto, sabia?','Abriu uma lanchonete nova perto do Jardim Guanabara, dizem que é boa.','Vi uma família de garças na Ribeira hoje cedo.','O ônibus hoje demorou uma eternidade.','Vai ter feira de artesanato na praça no sábado.','Meu vizinho pintou a casa de laranja. Laranja!')
 return o[floor(hh(r,CLK.day*24+floor(h),982)*o.length)]
}
function vidaPapo(w,back){
 let r=w.res,R=vidaRel(r),C=persona(r),nm=popName(r),V=VIDA
 R.know=R.know||[]
 if(R.kd!==CLK.day){R.kd=CLK.day;R.kn=0}
 V.humor=min(100,V.humor+2);vidaRelax(1.5)
 const gain=d=>{let today=R.last===CLK.day;R.last=CLK.day;vidaAff(r,today?min(d,2):d)}
 // próximo assunto que a pessoa ainda não contou e que a amizade permite
 let nx=TOPICOS.find(T=>!R.know.includes(T.id)&&R.a>=T.a)
 let lines=[]
 if(nx&&R.kn<2&&R.st!==-1){
  R.know.push(nx.id);R.kn++
  for(let s of nx.f(C,r))lines.push([nm.first,g12(C,s)])
  gain(5)
  if(nx.ask==='time'){say(lines,()=>vidaAsk('E você, torce pra quem?','',TIMES.concat(['Portuguesa da Ilha','Não ligo pra futebol']).map(tm=>({t:tm,fn:()=>{V.time=tm;let same=tm===C.team||(tm==='Portuguesa da Ilha'&&C.port);vidaAff(r,same?6:1);say([[nm.first,same?'Aí sim! Sabia que você era gente boa.':tm==='Não ligo pra futebol'?'Sério? Na Ilha? Vou te converter ainda.':'Ih… '+tm+'? Tudo bem, a gente ainda pode ser amig'+(nm.fem?'a':'o')+'.']],back)}}))));return}
  if(nx.ask==='sonho'){say(lines,()=>vidaAsk('E o seu sonho?','',[{t:'Ter minha casa própria',fn:()=>{vidaAff(r,3);say([[nm.first,'Vai conseguir! Com trabalho e juízo, chega lá.']],back)}},{t:'Ter uma família grande',fn:()=>{vidaAff(r,3);say([[nm.first,'Que bonito. Família é tudo.']],back)}},{t:'Ficar rico',fn:()=>{vidaAff(r,1);say([[nm.first,'Hahaha, quem não quer? Se ficar, lembra de mim!']],back)}},{t:'Viver em paz na Ilha',fn:()=>{vidaAff(r,4);say([[nm.first,'Esse é o melhor sonho de todos.']],back)}}]));return}
  say(lines,back);return
 }
 // já contou tudo o que podia hoje: puxa assunto do que vocês já conversaram, da sua vida ou do dia
 let pool=[]
 for(let id of R.know){let T=TOPICOS.find(q=>q.id===id);if(T&&T.cb)pool.push(()=>T.cb(C))}
 if(R.a>=20)pool.push(()=>vidaSobreVoce(r,C))
 pool.push(()=>papoDia(r),()=>papoDia(r))
 let s=pool[floor(Math.random()*pool.length)]()
 let tail=nx&&R.a<nx.a?' (com mais amizade, '+(nm.fem?'ela':'ele')+' vai se abrir mais)':''
 gain(3)
 say([[nm.first,g12(C,s)]],back)
 if(tail&&Math.random()<.35)toast(nm.first+' ainda é reservad'+(nm.fem?'a':'o')+tail)
}
function sabeTxt(r){
 let R=VIDA.rel[r];if(!R||!R.know||!R.know.length)return ''
 let C=persona(r)
 return R.know.map(id=>{let T=TOPICOS.find(q=>q.id===id);return T?T.n(C):''}).filter(Boolean).join(' · ')
}
{
 let st=document.createElement('style');st.textContent=`
#vTel,#vBike{position:fixed;z-index:6;width:46px;height:46px;border-radius:50%;border:2px solid #4fd1ff;background:#071824e6;color:#fff;font-size:22px;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 10px #0008;padding:0;touch-action:manipulation}
#vBike{border-color:#8ff0a4}#vBike.on{background:#155a3ae6}
#vTel[hidden],#vBike[hidden],#vTelP[hidden]{display:none!important}
body:has(#panel:not([hidden])) #vTel,body:has(#atlas:not([hidden])) #vTel,body:has(#panel:not([hidden])) #vBike,body:has(#atlas:not([hidden])) #vBike{display:none!important}
body:has(#vPhone:not([hidden])) #vBike{display:none!important}
#vTelP{border-color:#4fd1ff;color:#4fd1ff}
#vBody .know{display:block;color:#9fe3c8;font-size:12px;margin-top:3px}
#vBody .where{display:block;color:#ffd166;font-size:12px;margin-top:2px}`
 document.head.appendChild(st)
}
