// ================= VIDA NA ILHA (v10): o seu personagem vive a Ilha =================
var VIDA={on:false}
const DOW_TXT=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo']
const BUS_FARE=4.7
// preço do carro zero (ou de referência) de cada modelo
const CARP={0:690000,1:74000,2:105000,3:178000,4:199000,6:95000,7:92000,8:139000,9:38000,11:420000,12:260000}
function carValue(c){
 let age=max(0,2026+floor(CLK.day/365)-c.year),km=c.km||0,b=CARP[c.kind]||80000
 if(c.kind===9)return Math.round(b*(.55+.45*max(0,1-km/400000))/100)*100
 return Math.round(max(b*.1,b*Math.pow(.87,age)*(1-min(.45,km/500000)))/100)*100
}
function carTxt(c){return fleet[c.kind].name+' '+c.year+(c.km?' · '+Math.round(c.km/1000)+' mil km':' · 0 km')}
function money(v){return (v<0?'− ':'')+'R$ '+Math.round(abs(v)).toLocaleString('pt-BR')}
// ---------- lugares do jogador: lojas de carro, móveis ----------
const DEALERS=[
 {id:'dende',name:'Feirão do Dendê',sub:'Carros populares, aceita troca',kinds:[1,2,9,8,4,1,2,9],age:[9,24],mk:1.08,dx:70},
 {id:'galeaoEstr',name:'Ilha Veículos Seminovos',sub:'Seminovos com garantia de 3 meses',kinds:[1,2,3,8,4,2,3,1],age:[2,8],mk:1.12,dx:-80},
 {id:'jg',name:'Guanabara Prime Motors',sub:'Zero km e esportivos',kinds:[1,2,3,8,4,11,0,3],age:[0,1],mk:1,dx:90}
]
const STORES=[
 {id:'cacuia',name:'Móveis Popular da Cacuia',sub:'Preço baixo, entrega em 1 dia',tier:1,dx:-60},
 {id:'paranapua',name:'Casa & Conforto Paranapuã',sub:'Móveis e eletros',tier:2,dx:70},
 {id:'plaza',name:'Magazine do Ilha Plaza',sub:'Linha completa e premium',tier:3,dx:60}
]
// catálogo de itens para casa: id, nome, preço, tamanho (l, p, a), loja mínima, ação
const ITEMS=[
 ['colchao','Colchão de solteiro',290,.9,1.9,.2,1,'sleep'],['cama1','Cama de solteiro',690,1,2,.5,1,'sleep'],['cama2','Cama de casal',1490,1.45,2,.55,2,'sleep'],['camaq','Cama box queen',3200,1.6,2.05,.6,3,'sleep'],
 ['berco','Berço',890,.7,1.3,.95,2,'baby'],['fogareiro','Fogareiro 2 bocas',160,.55,.35,.15,1,'cook'],['fogao','Fogão 4 bocas',990,.55,.6,.85,1,'cook'],['geladeira','Geladeira simples',1890,.6,.65,1.5,1,'fridge'],
 ['geladeira2','Geladeira inox duplex',4300,.8,.75,1.85,3,'fridge'],['micro','Micro-ondas',590,.5,.38,.3,2,'cook'],['pia','Pia com armário',480,1.2,.55,.88,1,''],['mesa2','Mesa com 2 cadeiras',420,.8,.8,.75,1,'eat'],
 ['mesa6','Mesa de jantar 6 lugares',2300,1.8,.95,.76,3,'eat'],['sofa2','Sofá 2 lugares',1100,1.5,.85,.85,1,'rest'],['sofa3','Sofá retrátil 3 lugares',2900,2.2,1,.9,2,'rest'],['poltrona','Poltrona',750,.85,.85,.95,2,'rest'],
 ['tv32','TV 32 polegadas',1150,.75,.2,.48,1,'tv'],['tv55','Smart TV 55 polegadas',3300,1.25,.25,.75,2,'tv'],['rack','Rack',450,1.6,.42,.5,1,''],['tapete','Tapete',220,2,1.4,.02,1,''],
 ['ventilador','Ventilador',160,.45,.45,1.3,1,''],['ar','Ar-condicionado',2100,.9,.25,.3,2,''],['guarda2','Guarda-roupa 2 portas',680,.9,.5,1.9,1,''],['guarda6','Guarda-roupa casal',1900,1.9,.55,2.1,2,''],
 ['comoda','Cômoda',560,.9,.45,.9,1,''],['escriv','Escrivaninha',390,1.1,.55,.76,1,''],['pc','Computador',2800,.6,.4,.45,2,'pc'],['estante','Estante de livros',520,.9,.35,1.8,2,'read'],
 ['espelho','Espelho de chão',180,.5,.05,1.6,1,''],['lavar','Máquina de lavar',2200,.6,.6,.95,2,''],['planta','Vaso de planta',90,.45,.45,1.1,1,''],['quadro','Quadro',140,.8,.04,.6,1,''],
 ['luminaria','Luminária de chão',130,.35,.35,1.6,1,''],['videogame','Videogame',3600,.35,.3,.1,3,'game'],['aquario','Aquário',450,.8,.35,.5,2,''],['churras','Churrasqueira',780,.7,.5,1,2,'']
].map(a=>({id:a[0],name:a[1],price:a[2],w:a[3],d:a[4],h:a[5],tier:a[6],act:a[7]}))
const ITEM=Object.fromEntries(ITEMS.map(i=>[i.id,i]))
// preço do m² por bairro
const PM2={'Jardim Guanabara':8600,'Moneró':6900,'Portuguesa':5600,'Jardim Carioca':5100,'Cacuia':4500,'Ribeira':4900,'Zumbi':4800,'Pitangueiras':5200,'Praia da Bandeira':5400,'Cocotá':5300,'Bancários':4300,'Freguesia':4400,'Tauá':4100,'Galeão':3800}
// ---------- endereços dos negócios ----------
function bizPos(b){
 if(b.pos)return b.pos
 let s=spot(b.id),q=near(s.X+b.dx,s.Z+b.dx*.6,true),rd=q.s
 let e=rd.drive[0],u=cl((q.X-e.x)*e.s+(q.Z-e.z)*e.c,8,max(8,rd.len-8)),side=hh(b.dx,9)<.5?-1:1
 let [X,Z]=pointOn(e,u,side*(rd.w+2.2)),[cx,cz]=pointOn(e,u,side*(rd.w-1))
 b.pos={X,Z,cx,cz,a:atan2(e.s,e.c),side,e,u,rd};return b.pos
}
// placa do negócio (para achar de longe)
function bizSign(b,col){
 if(b.sign)return
 let p=bizPos(b),c=document.createElement('canvas');c.width=512;c.height=160
 let g=c.getContext('2d');g.fillStyle=col;g.fillRect(0,0,512,160);g.fillStyle='#fff';g.font='bold 46px Arial';g.textAlign='center';g.fillText(b.name.toUpperCase(),256,70,490);g.font='26px Arial';g.fillText(b.sub,256,118,490)
 let tex=new T.CanvasTexture(c),m=new T.Mesh(new T.PlaneGeometry(6.4,2),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}))
 let Y=base(p.X,p.Z);m.position.set(p.X,Y+4.6,-p.Z);m.rotation.y=PI/2-p.a;scene.add(m)
 for(let k of [-1,1]){let pl=new T.Mesh(new T.BoxGeometry(.14,4.2,.14),new T.MeshLambertMaterial({color:0x444c55}));pl.position.set(p.X+sin(p.a)*k*2.8,Y+2.1,-(p.Z+cos(p.a)*k*2.8));scene.add(pl)}
 b.sign=m
}
// ---------- começo de uma vida nova ----------
function vidaNew(){
 let P=popInit(),D=spot('dende'),best=-1,bd=1e9,H=city.homes
 for(let i=0;i<H.length;i++){let h=H[i];if(!h[7]||h[5]>2)continue;let d=hypot(h[0]-D.X,h[1]-D.Z);if(d<bd&&near(h[0],h[1]).dist<14){bd=d;best=i}}
 let job=vidaFirstJob(best)
 VIDA={on:true,v:1,name:'Você',money:250,fome:85,sono:90,humor:70,xp:0,day0:0,
  home:{i:best,kind:'barraco',own:false,rent:380,price:0,area:16,loan:0},
  job,car:null,inOwn:false,carAt:null,items:[{id:'colchao',x:-1,z:-1.2,r:0},{id:'fogareiro',x:1.1,z:-1.6,r:0},{id:'mesa2',x:.9,z:.6,r:0}],box:[],food:3,
  rel:{},spouse:-1,kids:[],preg:null,loans:[],deliv:[],log:[],today:{},sold:new Set,soldStock:[],applied:null,target:null,lastPay:0,stats:{worked:0,late:0,falta:0},moved:[]}
 vida11Fix()
 vidaNote('Começou a vida na Ilha: solteiro, morando num barraco no Dendê, com '+money(250)+' no bolso.')
 if(job)vidaNote('Primeiro emprego: '+job.title+' n'+placeName(job.p)+'.')
 return VIDA
}
function vidaFirstJob(hi){
 let P=POP,h=city.homes[hi],best=null,bd=1e9
 for(let e=0;e<P.En;e++){let et=ETK[P.empET[e]];if(!['supermercado','mercadinho','padaria','lanchonete','hortifruti'].includes(et))continue
  let p=P.empP[e],d=hypot(P.PX[p]-h[0],P.PZ[p]-h[1]);if(d<bd&&d>150){bd=d;best=e}}
 if(best===null)return null
 let et=ETK[P.empET[best]],l=ET[et].t.slice().sort((a,b)=>a[1]-b[1]),T=l[0]
 let J=vidaMakeJob(best,T.id,1);J.off=0;return J
}
function vidaMakeJob10(e,ti,shift){
 let P=POP,T=TT[ti],sh=SHIFT[shift!==undefined&&T.sh.includes(shift)?shift:T.sh.find(s=>SHIFT[s][1]>SHIFT[s][0])??T.sh[0]]
 if(sh[1]<sh[0])sh=SHIFT[1]
 return {e,p:P.empP[e],ti,title:T.n,sal:T.sal,sh:[sh[0],sh[1]],days:31,since:CLK.day,worked:0,late:0,falta:0,warn:0,streak:0}
}
function vidaNote(txt){VIDA.log.unshift({day:CLK.day,min:floor(CLK.min),txt});VIDA.log.length=min(VIDA.log.length,80)}
function homeDoor(){return VIDA.home?doorOf(VIDA.home.i):[0,0]}
function jobDoor(){let P=POP,p=VIDA.job.p,i=P.PH[p];return i>=0?doorOf(i):[P.PX[p],P.PZ[p]]}
function workday10(d){return VIDA.job&&(VIDA.job.days>>((d??CLK.day)%7)&1)}
// ---------- início do jogo no modo vida ----------
function vidaStart(load){
 document.body.classList.add('vida')
 if(!load){
  vidaNew();CLK.day=0;CLK.min=VIDA.job?max(5*60,VIDA.job.sh[0]-55):6*60
  let [X,Z]=homeDoor(),q=near(X,Z,true)
  lastSpot={X:q.X,Z:q.Z,a:atan2(q.s.sin,q.s.cos)}
  reset();vidaFoot(X,Z)
  DI.money=VIDA.money
  if(POP){POP.done.clear();POP.active.clear();POP.firstPass=true}
  clearTraffic();CLK.started=true;saveUI();play()
  say([['Você','Mais um dia na Ilha. Barraco pequeno, mas é meu canto. O aluguel é '+money(VIDA.home.rent)+' por mês, e as contas vêm todo domingo.'],
   ['Você','Entro às '+clockTxt(VIDA.job.sh[0])+' como '+VIDA.job.title.toLowerCase()+' n'+placeName(VIDA.job.p)+'. Escala 5x1, salário pago por dia. Dá pra ir a pé ou de ônibus (R$ 4,70).'],
   ['Dica','No CELULAR (tecla V): GPS, vagas, bicos, estudo, banco, saúde e contatos. Guarde dinheiro durante a semana para pagar tudo no domingo. Equilibre trabalho, descanso, comida e as pessoas.']])
 }
 vidaUI()
}
function vidaFoot(X,Z){
 if(DI.park&&DI.park.mine)vidaParkMine()
 onFoot=true;DI.park=null;x=X;t=Z;y=H(x,t)+.9;vx=vt=vy=0;DI.hero.v=0;VIDA.inOwn=false
 car.visible=false;for(let w of wheels)w.p.visible=false
}
// o carro do jogador estacionado vira um carro parado de verdade, que fica onde foi deixado
function vidaParkMine(){
 let p=DI.park;if(!p)return
 VIDA.carAt={x:p.x,t:p.t,yaw:p.yaw}
 for(let j=flow.length-1;j>=0;j--)if(flow[j].mine)flow.splice(j,1)
 staticCar(p.kind,p.color,p.x,p.t,p.yaw,{keep:true,mine:true});DI.park=null
}
function vidaMineStatic(){for(let o of flow)if(o.mine)return o;return null}
function vidaRestoreCar(){
 if(!VIDA.car||!VIDA.carAt||VIDA.inOwn)return
 if(vidaMineStatic())return
 let a=VIDA.carAt;staticCar(VIDA.car.kind,VIDA.car.color,a.x,a.t,a.yaw,{keep:true,mine:true})
}
// ---------- salvar ----------
function vidaSave(){
 if(!VIDA.on)return null
 let m=vidaMineStatic();if(m)VIDA.carAt={x:m.x,t:m.z,yaw:m.a}
 if(!onFoot&&VIDA.inOwn)VIDA.carAt={x,t,yaw}
 if(DI.park&&DI.park.mine)VIDA.carAt={x:DI.park.x,t:DI.park.t,yaw:DI.park.yaw}
 VIDA.money=DI.money
 return JSON.parse(JSON.stringify({...VIDA,sold:[...VIDA.sold],deliv:VIDA.deliv.map(d=>({...d,truck:undefined,st:d.st==='a caminho'?'agendada':d.st}))}))
}
function vidaLoad(v,st){
 if(!v){VIDA={on:false};document.body.classList.remove('vida');return}
 VIDA={...v,sold:new Set(v.sold||[])};DI.money=v.money;vida11Fix()
 let P=POP
 // quem casou com você e os vizinhos que se mudaram continuam onde estavam
 for(let [r,i] of VIDA.moved||[]){P.homeOv.set(r,i);replan(r)}
 if(VIDA.spouse>=0){P.homeOv.set(VIDA.spouse,VIDA.home.i);replan(VIDA.spouse)}
 if(VIDA.job&&VIDA.job.e>=0)P.empUsed[VIDA.job.e]++
 document.body.classList.add('vida')
 if(st&&!st.park&&!VIDA.inOwn){vidaFoot(st.x,st.t);yaw=st.yaw}
 if(DI.park&&VIDA.car&&DI.park.kind===VIDA.car.kind&&VIDA.carAt&&hypot(DI.park.x-VIDA.carAt.x,DI.park.t-VIDA.carAt.t)<3)DI.park.mine=true
 else if(!DI.park)vidaRestoreCar()
 vidaUI()
}
// ---------- o tempo passa ----------
function vidaNeeds(m,sleeping){
 VIDA.fome=cl(VIDA.fome-m/13,0,100)
 VIDA.sono=sleeping?cl(VIDA.sono+m/4.2,0,100):cl(VIDA.sono-m/11.5*(VIDA.peso&&imc()>30?1.12:1),0,100)
 vidaMeta(m,sleeping)
}
function vidaTick(dt){
 if(!VIDA.on||!running)return
 let gm=dt*clkRate()/60;vidaNeeds(gm,false)
 // quilometragem do seu carro
 if(!onFoot&&VIDA.inOwn&&VIDA.car){let d=hypot(x-(VIDA.lx??x),t-(VIDA.lt??t));if(d<40)VIDA.car.km+=d/1000}
 VIDA.lx=x;VIDA.lt=t
 if(VIDA.money!==DI.money)VIDA.money=DI.money
 vida11Tick(dt)
 VIDA.chk=(VIDA.chk||0)-dt
 if(VIDA.chk<=0){VIDA.chk=.5;vidaCheck();vidaLots();vidaTrucks()}
 if(VIDA.sono<=0&&!VIDA.faint){VIDA.faint=true;say([['Você','Não aguento mais… preciso dormir.']],()=>{vidaSleep(6*60,'Você desmaiou de sono no meio da rua. Acordou dolorido, 6 horas depois.',true);VIDA.faint=false})}
 if(VIDA.fome<=0&&(VIDA.hungerT||0)<elapsed){VIDA.hungerT=elapsed+40;toast('Você está com muita fome: coma numa padaria, lanchonete ou em casa.')}
}
// confere ponto, faltas e entregas
function vidaCheck(){
 let J=VIDA.job,now=CLK.min,td=VIDA.today
 if(J&&workday()&&CLK.day>=J.since&&!td.in&&!td.falta&&now>J.sh[0]+120&&now<J.sh[1]){
  td.falta=true;J.falta++;J.streak=0;VIDA.stats.falta++
  vidaNote('Faltou ao trabalho n'+placeName(J.p)+'.')
  if(J.falta>=3)vidaFired('faltou 3 vezes')
  else big('VOCÊ FALTOU AO TRABALHO','Falta '+J.falta+' de 3: na terceira, demissão')
 }
 // saiu do trabalho sem bater o ponto de saída
 if(J&&td.in&&!td.out){let [X,Z]=jobDoor();if(hypot(X-x,Z-t)>220&&now<J.sh[1]-5){vidaClockOut(true)}}
 for(let d of VIDA.deliv)if(d.st!=='entregue'&&vidaDue(d)>=0&&!d.truck)vidaDeliver(d,casaIsOpen())
}
function vidaDue(d){return (CLK.day-d.day)*1440+CLK.min-d.min}
// ---------- trabalho ----------
function vidaClockIn(){
 let J=VIDA.job,now=CLK.min,late=now-J.sh[0]
 VIDA.today.in=now;VIDA.today.late=late>10
 if(late>10){J.late++;VIDA.stats.late++;J.streak=0;toast('Ponto batido às '+clockTxt(now)+' · atrasado '+Math.round(late)+' min');if(J.late%4===0){J.warn++;say([['Gerente','Mais um atraso, hein? Quatro atrasos contam como uma falta.']]);J.falta++;if(J.falta>=3)return vidaFired('chegou atrasado demais')}}
 else toast('Ponto batido às '+clockTxt(now)+' · bom trabalho!')
 sfx('coin')
}
function vidaClockOut10(early){
 let J=VIDA.job,td=VIDA.today,now=CLK.min
 let len=J.sh[1]-J.sh[0],done=cl((now-max(td.in,J.sh[0]))/len,0,1)
 let pay=J.sal/22*(early?done:1)*(td.late?.93:1)
 td.out=now;DI.money+=Math.round(pay);J.worked++;VIDA.xp++;VIDA.stats.worked++
 if(early){J.warn++;J.streak=0;big('SAIU MAIS CEDO','Pagou só '+Math.round(done*100)+'% do dia · '+money(pay))}
 else{J.streak++;toast('Fim do turno: '+money(pay)+' na conta · dias trabalhados: '+J.worked);sfx('coin')}
 vidaNote((early?'Saiu mais cedo do':'Trabalhou o dia n')+placeName(J.p).replace(/^(o|a) /,' ')+': '+money(pay)+'.')
 // promoção: quem não falta nem atrasa sobe
 if(J.streak>=8){J.streak=0;vidaPromote()}
}
function vidaPromote10(){
 let J=VIDA.job,T=TT[J.ti],l=ET[T.et].t.filter(a=>a[1]>J.sal).sort((a,b)=>a[1]-b[1])[0]
 if(l&&l[1]<J.sal*1.9){J.ti=l.id;J.title=l[0];J.sal=l[1];let s=SHIFT[l[2][0]];if(s[1]>s[0])J.sh=[s[0],s[1]];big('PROMOÇÃO!','Agora você é '+l[0]+' · '+money(l[1])+' por mês');vidaNote('Promovido a '+l[0]+' ('+money(l[1])+'/mês).')}
 else{J.sal=Math.round(J.sal*1.08);big('AUMENTO!','Seu salário foi para '+money(J.sal)+' por mês');vidaNote('Ganhou aumento: '+money(J.sal)+'/mês.')}
 sfx('ok')
}
function vidaFired(why){
 let J=VIDA.job;if(!J)return
 POP.empUsed[J.e]--;vidaNote('Foi demitido d'+placeName(J.p)+' porque '+why+'.')
 big('VOCÊ FOI DEMITIDO','Procure vagas no celular · aba TRABALHO');VIDA.job=null
}
function vidaQuit(){let J=VIDA.job;if(!J)return;POP.empUsed[J.e]--;vidaNote('Pediu demissão d'+placeName(J.p)+'.');VIDA.job=null;toast('Você pediu demissão.')}
function vidaWorkSkip(){
 let J=VIDA.job,m=J.sh[1]-CLK.min
 vidaSkip(m,'Trabalhando até as '+clockTxt(J.sh[1])+'…',()=>vidaClockOut(false))
}
// vagas do dia: empregadores com vaga sobrando
function vidaVagas10(){
 let P=POP,day=CLK.day;if(VIDA.vg&&VIDA.vg.day===day)return VIDA.vg.list
 let list=[],seen=new Set,free=[]
 // vagas abertas (sobra de vaga) e de reposição (alguém saiu)
 for(let e=0;e<P.En;e++)if(P.empUsed[e]<P.empCap[e])free.push(e)
 free.sort((a,b)=>hh(a,day,499)-hh(b,day,499))
 for(let k=0;k<400&&list.length<10;k++){
  let e=k<free.length?free[k]:floor(hh(day,k,500)*P.En),et=ETK[P.empET[e]];if(seen.has(e)||et==='fora'||et==='auto'||et==='taxi')continue
  seen.add(e)
  let l=ET[et].t.filter(a=>a[2].some(s=>SHIFT[s][1]>SHIFT[s][0])),tw=l.reduce((a,b)=>a+b[3],0),u=hh(day,k,501)*tw,T=l[0];for(let a of l){u-=a[3];if(u<=0){T=a;break}}
  if(!T)continue
  let sal=Math.round(T[1]*(.95+hh(day,k,502)*.15)/10)*10,req=sal<2000?0:sal<3000?5:sal<5000?14:sal<9000?30:55
  list.push({e,ti:T.id,title:T[0],sal,req,shift:T[2].find(s=>SHIFT[s][1]>SHIFT[s][0]),id:day+'_'+k})
 }
 list.sort((a,b)=>a.sal-b.sal);VIDA.vg={day,list};return list
}
function vidaApply10(v){
 if(VIDA.xp<v.req){toast('Essa vaga pede '+v.req+' dias de experiência. Você tem '+VIDA.xp+'.');return}
 VIDA.applied={...v,day:CLK.day};let p=POP.empP[v.e]
 VIDA.target={X:POP.PX[p],Z:POP.PZ[p],label:'Entrevista: '+v.title}
 toast('Entrevista marcada: vá até '+placeName(p)+' hoje ou amanhã, das 8h às 18h');vidaPhone(false)
}
function vidaInterview10(){
 let v=VIDA.applied,ok=hh(v.e,CLK.day,503)<.5+VIDA.xp*.012+(VIDA.humor-50)/300+vidaFriendsAt(v.e)*.08
 VIDA.applied=null;VIDA.target=null
 if(!ok){say([['Recrutadora','Obrigada por vir! Infelizmente escolhemos outro candidato. Continue tentando.']]);vidaNote('Fez entrevista para '+v.title+', mas não passou.');return}
 if(VIDA.job)POP.empUsed[VIDA.job.e]--
 POP.empUsed[v.e]++
 let J=vidaMakeJob(v.e,v.ti,v.shift);J.sal=v.sal;J.since=CLK.day+1;VIDA.job=J
 say([['Recrutadora','Parabéns, a vaga é sua! Você começa amanhã: '+J.title+', das '+clockTxt(J.sh[0])+' às '+clockTxt(J.sh[1])+', de segunda a sexta, '+money(J.sal)+' por mês.']])
 vidaNote('Contratado como '+J.title+' n'+placeName(J.p)+' ('+money(J.sal)+'/mês).');VIDA.today.newJob=true;sfx('ok')
}
function vidaFriendsAt(e){let n=0;for(let r in VIDA.rel)if(VIDA.rel[r].a>=40&&POP.rJob[r]===e)n++;return n}
// ---------- pular o tempo: dormir, trabalhar, ônibus ----------
function vidaSkip(mins,txt,done,sleeping){
 mins=max(0,Math.round(mins))
 let f=$('vFade');f.querySelector('b').textContent=txt;f.querySelector('i').textContent='';f.hidden=false;f.style.opacity=1
 running=false;cancelAnimationFrame(runId)
 let left=mins,t0=performance.now()
 const stepT=()=>{
  let k=min(left,90);left-=k
  CLK.min+=k;vidaNeeds(k,sleeping)
  if(CLK.min>=1440){CLK.min-=1440;CLK.day++;if(POP){POP.done.clear();POP.lent.clear();popDay()}vidaDay()}
  vidaCheck()
  f.querySelector('i').textContent=DOW_TXT[CLK.day%7]+' · '+clockTxt(CLK.min)
  if(left>0)setTimeout(stepT,14)
  else setTimeout(()=>{
   if(POP){POP.done.clear();POP.active.clear();POP.firstPass=true;POP.groups&&POP.groups.clear()}
   clearTraffic();vidaRestoreCar();popClock(0)
   f.style.opacity=0;setTimeout(()=>f.hidden=true,400)
   if(casaIsOpen()){if(CASA.win)CASA.win.material.color.setHex(CLK.min>6*60&&CLK.min<18.5*60?0xbfe3f5:0x1b2a4a)}else play()
   done&&done()
  },max(0,500-(performance.now()-t0)))
 }
 stepT()
}
function vidaSleep(mins,txt,faint){
 VIDA.today.slept=true
 vidaSkip(mins,txt||'Dormindo…',()=>{if(!faint)VIDA.sono=max(VIDA.sono,100*min(1,mins/420));toast('Bom dia! '+DOW_TXT[CLK.day%7]+', '+clockTxt(CLK.min))},true)
}
function sleepUntil(h){let m=h*60-CLK.min;if(m<60)m+=1440;return m}
// ---------- a cada virada de dia: contas, gravidez, crianças ----------
function vidaDay10(){
 if(!VIDA.on)return
 let bills=[],H=VIDA.home
 if(!H.own)bills.push(['Aluguel ('+(H.kind)+')',H.rent/30])
 bills.push(['Luz, água e gás',3+H.area*.12])
 bills.push(['Mercado de casa',0])
 if(VIDA.car)bills.push(['Seguro, IPVA e manutenção do carro',carValue(VIDA.car)*.00016+6])
 for(let L of VIDA.loans){if(L.left<=0)continue;bills.push([L.what+' ('+L.n+'x)',L.inst/30]);L.left-=L.inst/30;if(L.left<=1){L.left=0;vidaNote('Terminou de pagar: '+L.what+'.')}}
 if(VIDA.kids.length)bills.push(['Despesas com '+VIDA.kids.length+' filho'+(VIDA.kids.length>1?'s':''),VIDA.kids.length*18])
 let tot=0;for(let b of bills)tot+=b[1]
 DI.money-=Math.round(tot);VIDA.bills={day:CLK.day,list:bills.filter(b=>b[1]>0),tot}
 VIDA.loans=VIDA.loans.filter(L=>L.left>0)
 // família
 if(VIDA.preg&&CLK.day>=VIDA.preg.due){let fem=hh(CLK.day,7,77)<.5,nm=(fem?P8.f:P8.m)[floor(hh(CLK.day,8,77)*(fem?P8.f:P8.m).length)]
  VIDA.kids.push({name:nm,fem,born:CLK.day});VIDA.preg=null;big('NASCEU '+(fem?'A ':'O ')+nm.toUpperCase()+'!','Parabéns! A família cresceu');vidaNote('Nasceu '+(fem?'a':'o')+' '+nm+'.')}
 if(VIDA.spouse>=0)vidaAff(VIDA.spouse,VIDA.today.home?1:-1,true)
 if(DI.money<-3000&&!VIDA.debtWarn){VIDA.debtWarn=true;big('NOME NO VERMELHO','Dívida alta: sem financiamento até pagar')}
 if(DI.money>=0)VIDA.debtWarn=false
 VIDA.today={}
}
// ---------- comer ----------
function vidaEat(where,price,amt){
 if(price&&DI.money<price){toast('Sem dinheiro para comer aqui.');return}
 DI.money-=price;VIDA.fome=min(100,VIDA.fome+amt);VIDA.humor=min(100,VIDA.humor+3);sfx('coin')
 toast((where||'Comeu')+(price?' · − '+money(price):''))
}
// ---------- ônibus ----------
function vidaBusMenu(){
 let opts=[],add=(label,X,Z)=>{let d=hypot(X-x,Z-t);if(d<250)return;opts.push({t:label+' · '+(d/1000).toFixed(1).replace('.',',')+' km',fn:()=>vidaBus(label,X,Z)})}
 let [hx,hz]=homeDoor();add('Casa',hx,hz)
 if(VIDA.job){let [jx,jz]=jobDoor();add('Trabalho ('+placeName(VIDA.job.p).replace(/^(o|a) /,'')+')',jx,jz)}
 if(VIDA.target)add(VIDA.target.label,VIDA.target.X,VIDA.target.Z)
 for(let id of ['cocota','plaza','bica','jg','cacuia','galeaoEstr','dende','ribeira','paranapua','monero','bancarios','pitang']){let s=spot(id);add(s.name,s.X,s.Z)}
 vidaAsk('Ônibus · passagem R$ 4,70','Para onde você vai? O tempo de viagem passa na hora.',opts.slice(0,14))
}
function vidaBus(label,X,Z){
 if(DI.money<BUS_FARE){toast('Sem dinheiro para a passagem.');return}
 // ponto de ônibus mais perto do destino
 let best=null,bd=1e9;for(let a of LIFE.anch.values())if(a.kind==='bus'){let d=hypot(a.X-X,a.Z-Z);if(d<bd){bd=d;best=a}}
 let to=best&&bd<700?[best.X+best.ox*.6,best.Z+best.oz*.6]:[X,Z]
 let d=hypot(X-x,Z-t),m=5+hh(CLK.day,floor(CLK.min),9)*10+durOf(2,d)*1.6
 DI.money-=BUS_FARE;vidaBurn(70)
 vidaSkip(m,'De ônibus até '+label+'…',()=>{vidaFoot(to[0],to[1]);toast('Chegou: '+label+(bd>350?' · desça e ande mais um pouco':''))})
}
// ---------- casa: entrar ----------
function vidaEnter(){if(typeof casaOpen==='function')casaOpen()}
// ---------- carros: lojas e classificados ----------
function dealerStock(di){
 let D=DEALERS[di],w=floor(CLK.day/7),out=[]
 for(let k=0;k<8;k++){
  let id='D'+di+'_'+w+'_'+k;if(VIDA.soldStock.includes(id))continue
  let kind=D.kinds[floor(hh(di,w,k*3+1)*D.kinds.length)],age=D.age[0]+floor(hh(di,w,k*3+2)*(D.age[1]-D.age[0]+1))
  if(kind===9)age=max(age,30+floor(hh(di,k,7)*12))
  if((kind===0||kind===11)&&di<2)kind=2
  let c={kind,year:2026-age,km:age?floor(age*(8000+hh(di,w,k*3+3)*9000)):0,color:kind===9||kind===11?[0xd23a1f,0x2a6fae,0xe6c229,0x2f8f5a,0x1a1a1a,0xf2f2f0][floor(hh(di,w,k)*6)]:vehicleColours[floor(hh(di,w,k*3+4)*vehicleColours.length)]}
  c.price=Math.round(carValue(c)*D.mk*(.96+hh(di,w,k*3+5)*.08)/100)*100;c.id=id;c.di=di;out.push(c)
 }
 return out
}
function classifieds(){
 let P=POP,day=CLK.day;if(VIDA.cl&&VIDA.cl.day===day)return VIDA.cl.list
 let list=[]
 for(let k=0;k<300&&list.length<10;k++){
  let r=floor(hh(day,k,700)*P.N),c=carOf(r);if(!c||c.kind===6||c.kind===5||P.rAge[r]<18||VIDA.sold.has(c.id)||r===VIDA.spouse)continue
  let year=c.year||2026-floor(hh(r,701)*20),km=floor((2026-year)*(7000+hh(r,702)*10000))
  let car={kind:c.kind,color:c.color,year,km},v=carValue(car)
  list.push({r,car,price:Math.round(v*(.9+hh(r,day,703)*.14)/100)*100,id:c.id})
 }
 VIDA.cl={day,list};return list
}
function vidaPay10(what,price,cb){
 // à vista ou financiado (entrada de 20%)
 let opts=[]
 if(DI.money>=price)opts.push({t:'À vista · '+money(price),fn:()=>{DI.money-=price;cb()}})
 let ent=Math.round(price*.2/100)*100
 if(price>1500&&DI.money>=ent&&DI.money>-3000){
  for(let n of price>200000?[60,120,360]:[12,24,48]){let tot=(price-ent)*(1+.017*n*(price>200000?.45:1)),inst=tot/n
   if(!VIDA.job||inst>VIDA.job.sal*.45)continue
   opts.push({t:'Entrada '+money(ent)+' + '+n+'x de '+money(inst),fn:()=>{DI.money-=ent;VIDA.loans.push({what,n,inst,left:tot});cb()}})}
 }
 if(!opts.length){toast('Dinheiro insuficiente: '+money(price)+(price>1500?' (ou entrada de '+money(ent)+')':''));return}
 vidaAsk(what,'Como você quer pagar?',opts)
}
function vidaGiveCar(c,X,Z,a){
 // o carro novo fica estacionado ali, pronto para você
 for(let j=flow.length-1;j>=0;j--)if(flow[j].mine)flow.splice(j,1)
 if(DI.park&&DI.park.mine)DI.park=null
 VIDA.car={kind:c.kind,color:c.color,year:c.year,km:c.km||0,dmg:0}
 VIDA.carAt={x:X,t:Z,yaw:a};VIDA.inOwn=false
 staticCar(c.kind,c.color,X,Z,a,{keep:true,mine:true})
 vidaNote('Comprou um '+carTxt(c)+'.');big('CARRO NOVO!',carTxt(c)+' · está estacionado aqui perto');sfx('ok')
}
function vidaTradeVal(){return VIDA.car?Math.round(carValue(VIDA.car)*.85/100)*100:0}
function vidaDropMine(){
 for(let j=flow.length-1;j>=0;j--)if(flow[j].mine)flow.splice(j,1)
 if(DI.park&&DI.park.mine)DI.park=null
 if(VIDA.inOwn&&!onFoot){let X=x,Z=t;exitCar();DI.park=null;vidaFoot(x,t)}
}
function vidaBuyStock(c){
 let D=DEALERS[c.di],tv=vidaTradeVal(),price=c.price-tv
 let what=carTxt(c)
 const go=()=>{
  if(VIDA.car){vidaNote('Deu o '+carTxt(VIDA.car)+' na troca ('+money(tv)+').');vidaDropMine()}
  VIDA.soldStock.push(c.id);let p=bizPos(D),[X,Z]=pointOn(p.e,p.u+26,p.side*(p.rd.w-1))
  vidaGiveCar(c,X,Z,p.a);vidaLots(true)}
 if(price<=0){vidaAsk(what,'Seu carro vale mais na troca: você ainda recebe '+money(-price)+'.',[{t:'Fechar negócio',fn:()=>{DI.money-=price;go()}}]);return}
 vidaPay(what+(tv?' (com troca: '+money(tv)+')':''),price,go)
}
function vidaDealer(di){
 let D=DEALERS[di],tv=vidaTradeVal()
 vidaAsk(D.name,D.sub+(VIDA.car?' · seu '+fleet[VIDA.car.kind].name+' vale '+money(tv)+' na troca.':''),
  dealerStock(di).map(c=>({t:carTxt(c)+' · '+money(c.price),fn:()=>vidaBuyStock(c)})).concat(VIDA.car?[{t:'Vender o meu carro para a loja · '+money(Math.round(tv*.92/100)*100),fn:()=>{let v=Math.round(tv*.92/100)*100;vidaNote('Vendeu o '+carTxt(VIDA.car)+' por '+money(v)+'.');vidaDropMine();VIDA.car=null;VIDA.carAt=null;DI.money+=v;toast('Carro vendido: + '+money(v))}}]:[]))
}
function vidaSeller(L){
 let r=L.r,nm=popName(r),tv=vidaTradeVal(),rel=VIDA.rel[r]
 let opts=[{t:'Comprar por '+money(L.price),fn:()=>vidaPay(carTxt(L.car)+' de '+nm.first,L.price,()=>vidaGetResidentCar(L,false))}]
 if(!L.haggled)opts.push({t:'Pechinchar',fn:()=>{L.haggled=true;let ok=hh(r,CLK.day,704)<.45+(rel?rel.a/200:0);if(ok){L.price=Math.round(L.price*.92/100)*100;say([[nm.first,'Tá bom, faço por '+money(L.price)+', mas é o último preço.']],()=>vidaSeller(L))}else{vidaAff(r,-3);say([[nm.first,'Não, o preço é esse aí. O carro tá inteiro, pode olhar.']],()=>vidaSeller(L))}}})
 if(VIDA.car)opts.push({t:'Trocar pelo meu '+fleet[VIDA.car.kind].name+' (vale '+money(tv)+')',fn:()=>{let dif=L.price-tv;if(hh(r,CLK.day,705)<.35&&dif<0){say([[nm.first,'Teu carro é bom, mas não quero voltar dinheiro. Só vendo.']]);return}
  vidaPay('Troca com '+nm.first+(dif>0?' (diferença)':''),max(0,dif),()=>{if(dif<0)DI.money-=dif;vidaGetResidentCar(L,true)})}})
 vidaAsk(nm.full+' vende '+carTxt(L.car),'Anúncio: '+money(L.price)+'. Mora '+popAddress(r).prep+popAddress(r).where+'.',opts)
}
function vidaGetResidentCar(L,trade){
 let P=POP,r=L.r,nm=popName(r)
 let hc=P.active.get('hc'+r),X=x+2,Z=t,a=yaw
 if(hc){X=hc.x;Z=hc.z;a=hc.a;let i=flow.indexOf(hc);if(i>=0)flow.splice(i,1);P.active.delete('hc'+r)}
 else{let sp=homeSpot(r);if(sp){X=sp.X;Z=sp.Z;a=sp.a}}
 if(trade&&VIDA.car){P.carOv.set(r,{kind:VIDA.car.kind,color:VIDA.car.color,year:VIDA.car.year});vidaNote('Trocou de carro com '+nm.full+'.');vidaDropMine()}
 else{P.carGone.add(r);replan(r);if(VIDA.car){vidaDropMine();vidaNote('O '+carTxt(VIDA.car)+' antigo foi vendido a um ferro-velho por '+money(carValue(VIDA.car)*.6)+'.');DI.money+=Math.round(carValue(VIDA.car)*.6)}}
 VIDA.sold.add(L.id);vidaAff(r,5)
 vidaGiveCar(L.car,X,Z,a)
 VIDA.cl=null
}
// pátio das lojas de carro: os carros à venda aparecem estacionados na frente
function vidaLots(force){
 for(let di=0;di<DEALERS.length;di++){
  let D=DEALERS[di],p=bizPos(D),d=hypot(p.X-x,p.Z-t)
  bizSign(D,'#b0172f')
  if(d>220){D.lot=null;continue}
  if(D.lot&&!force&&D.lot.every(o=>flow.includes(o)))continue
  if(D.lot)for(let o of D.lot){let i=flow.indexOf(o);if(i>=0)flow.splice(i,1)}
  D.lot=[];let st=dealerStock(di)
  st.forEach((c,k)=>{let [X,Z]=pointOn(p.e,p.u+(k-3.5)*5.4,p.side*(p.rd.w+(k%2?.6:.4)));if(hypot(X-x,Z-t)<3)return
   let o=staticCar(c.kind,c.color,X,Z,p.a+(k%2?0:PI),{lot:c,curb:1});D.lot.push(o)})
 }
 for(let S of STORES)bizSign(S,'#1b6fae')
}
// ---------- imóveis ----------
function homeInfo(i){
 let P=POP,h=city.homes[i],bairro=districts[h[6]]?.[0]||'Ilha',fav=!!h[7],bld=h[5]>=4
 let kind=fav?(h[2]*h[3]<40?'barraco':'casa na comunidade'):bld?'apartamento':'casa'
 let area=bld?Math.round(45+hh(i,601)*85):Math.round(min(260,h[2]*h[3]*min(2,h[5]||1)*.8))
 let pm=fav?1500+hh(i,602)*500:(PM2[bairro]||4500)*(.85+hh(i,603)*.3)
 let price=Math.round(area*pm/1000)*1000,rent=Math.round(price*.0045/10)*10
 let rooms=area<30?0:area<60?1:area<90?2:area<140?3:4
 return {i,kind,area,price,rent,bairro,bld,fav,rooms,addr:homeStreet(i)||'rua sem nome',floor:bld?1+floor(hh(i,604)*(h[5]-1)):0}
}
function listings(){
 let w=floor(CLK.day/7);if(VIDA.ls&&VIDA.ls.w===w)return VIDA.ls.list
 let H=city.homes,list=[],seen=new Set
 for(let k=0;k<200&&list.length<18;k++){
  let i=floor(hh(w,k,600)*H.length);if(seen.has(i)||i===VIDA.home.i||near(H[i][0],H[i][1]).dist>16)continue;seen.add(i)
  let L=homeInfo(i);L.sale=k%3!==1;list.push(L)
 }
 list.sort((a,b)=>a.price-b.price);VIDA.ls={w,list};return list
}
function vidaHomeDeal10(L){
 let cur=VIDA.home,what=(L.kind==='apartamento'?'Apartamento':L.kind.charAt(0).toUpperCase()+L.kind.slice(1))+' '+L.area+' m² · '+L.bairro
 const move=()=>{
  // vende o imóvel atual, se for seu
  if(cur.own){let v=Math.round(homeInfo(cur.i).price*.95),debt=0;for(let Ln of VIDA.loans)if(Ln.home){debt+=Ln.left;Ln.left=0}DI.money+=v-debt;vidaNote('Vendeu o imóvel antigo por '+money(v)+(debt?' (quitou '+money(debt)+' do financiamento)':'')+'.')}
  VIDA.home={i:L.i,kind:L.kind,own:L.sale,rent:L.sale?0:L.rent,price:L.price,area:L.area,loan:0}
  // a família que morava lá se muda (para outra casa do mesmo bairro)
  let P=POP;if(!L.bld)for(let r=P.hFirst[L.i];r<P.hFirst[L.i+1];r++){if(r===VIDA.spouse)continue;let j=floor(hh(r,606)*city.homes.length);P.homeOv.set(r,j);VIDA.moved.push([r,j]);replan(r)}
  if(VIDA.spouse>=0){P.homeOv.set(VIDA.spouse,L.i);replan(VIDA.spouse)}
  vidaNote((L.sale?'Comprou ':'Alugou ')+what+' '+(L.kind==='apartamento'?'no ':'na ')+L.addr+'.');big(L.sale?'CASA PRÓPRIA!':'MUDANÇA!',what+(L.sale?'':' · aluguel '+money(L.rent)+'/mês'));sfx('ok')
  VIDA.ls=null;VIDA.target=null
 }
 if(!L.sale){vidaAsk('Alugar: '+what,'Aluguel de '+money(L.rent)+' por mês (cobrado por dia), mais 1 mês de caução.',[{t:'Assinar contrato · caução '+money(L.rent),fn:()=>{if(DI.money<L.rent){toast('Precisa de '+money(L.rent)+' para a caução.');return}DI.money-=L.rent;move()}}]);return}
 let price=Math.round(L.price*1.03)
 vidaPay('Comprar: '+what+' (com ITBI e cartório)',price,()=>{let Ln=VIDA.loans[VIDA.loans.length-1];if(Ln&&Ln.what.startsWith('Comprar'))Ln.home=true;move()})
}
// ---------- lojas de móveis e entrega ----------
function vidaStore(si,online){
 let S=STORES[si],items=ITEMS.filter(i=>i.tier<=S.tier)
 vidaAsk(S.name+(online?' · site':''),S.sub+'. Escolha o item: a entrega é marcada em seguida.',items.map(it=>({t:it.name+' · '+money(it.price*(S.tier===1?.94:S.tier===3?1.08:1)),fn:()=>vidaBuyItem(S,it,online)})))
}
function vidaBuyItem(S,it,online){
 let price=Math.round(it.price*(S.tier===1?.94:S.tier===3?1.08:1))+(online?39:0)
 let slots=[],d0=CLK.day
 for(let k=1;k<=4;k++){let day=d0+(S.tier===1?k:k+(k>2?1:0));for(let m of [9*60,14*60,19*60])if(slots.length<9)slots.push([day,m])}
 const pick=()=>vidaAsk('Entrega: '+it.name,'Escolha dia e hora. O caminhão da transportadora chega na sua porta nesse horário.',slots.map(([day,m])=>({t:(day===d0+1?'Amanhã':DOW_TXT[day%7])+' às '+clockTxt(m),fn:()=>{
  VIDA.deliv.push({id:'E'+d0+'_'+floor(CLK.min)+'_'+it.id,item:it.id,store:S.id,day,min:m,st:'agendada'})
  vidaNote('Comprou '+it.name+' n'+S.name.replace(/^Móveis/,'a Móveis')+'; entrega '+(day===d0+1?'amanhã':DOW_TXT[day%7].toLowerCase())+' às '+clockTxt(m)+'.')
  toast('Entrega marcada: '+(day===d0+1?'amanhã':DOW_TXT[day%7])+' às '+clockTxt(m))}})))
 vidaPay(it.name+(online?' (frete R$ 39)':''),price,pick)
}
function vidaDeliver(d,byTruck){
 d.st='entregue';VIDA.box.push(d.item)
 vidaNote('Entrega feita: '+ITEM[d.item].name+(byTruck?' (você recebeu na porta).':' (o vizinho recebeu e deixou na sua casa).'))
 toast('Chegou: '+ITEM[d.item].name+' · monte em casa (CASA → MODO OBRA)',4000)
}
// o caminhão sai da loja na hora certa e chega na sua porta no horário marcado
function vidaTrucks(){
 let P=POP;if(!P)return
 for(let d of VIDA.deliv){
  if(d.st==='entregue')continue
  let S=STORES.find(s=>s.id===d.store),A=bizPos(S),[hx,hz]=homeDoor()
  let len=hypot(hx-A.X,hz-A.Z),dur=durOf(2,len),due=vidaDue(d)
  if(d.truck){let o=d.truck
   if(!flow.includes(o)){if(due>=0)vidaDeliver(d,false);continue}
   // chegou na porta: para, entrega e depois vai embora
   if(!o.static&&hypot(o.x-hx,o.z-hz)<30){o.static=true;o.v=0;o.dwell=1e9;o.curb=1;if(o.kx===undefined)kick(o,0)}
   if(o.static&&due>=-1)o.onArrive(o)
   continue}
  if(due>=0)continue
  if(hypot(hx-x,hz-t)>R_CAR+100)continue
  rtInit();let rt=routeFor('tr'+d.id,2,[A.cx,A.cz],[hx,hz]);if(!rt)continue
  // onde o caminhão está agora para chegar na hora marcada (anda uns 7 m/s)
  let rem=-due*60/clkRate()*7;if(rem>rt.len)continue
  let at=carAt(rt,rt.len-rem),e=rt.edges[at.i],[X,Z]=pointOn(e,at.u,0)
  if(hypot(X-x,Z-t)>R_CAR+60)continue
  let o={e,u:at.u,kind:12,v:6,len:fleet[12].l,color:0xf2f2f0,stall:0,dwell:0,route:rt.edges,ri:at.i,destU:rt.du,keep:true,truck:d.id}
  o.next=nextLink(o);aimCar(o,0);flow.push(o);v6spawned(o);o.dest=null
  o.onArrive=q=>{if(q.done)return;q.done=true;q.keep=false;let dd=VIDA.deliv.find(z=>z.id===q.truck);if(dd&&dd.st!=='entregue'){vidaDeliver(dd,hypot(q.x-x,q.z-t)<60);say([['Entregador','Entrega da loja '+S.name+'! '+ITEM[dd.item].name+'. Assina aqui, por favor.']])}
   setTimeout(()=>{let w=setInterval(()=>{let i=flow.indexOf(q);if(i<0){clearInterval(w);return}if(!v6seen(q.x,q.z)||hypot(q.x-x,q.z-t)>120){flow.splice(i,1);clearInterval(w)}},1000)},25000)}
  d.truck=o;d.st='a caminho'
 }
}
// ---------- relacionamentos ----------
const REL_TXT={'-1':'inimigo','0':'conhecido','1':'contato','2':'amigo','3':'namoro','4':'casados'}
function vidaRel(r){let R=VIDA.rel[r];if(!R){R=VIDA.rel[r]={a:0,st:0,met:CLK.day,last:-1,n:popName(r).full}}return R}
function vidaAff(r,d,quiet){
 let R=vidaRel(r),old=R.st;R.a=cl(R.a+d,-100,100)
 if(R.a<=-35&&R.st>=0&&R.st<3){R.st=-1;if(!quiet)big('NOVO INIMIGO',R.n+' não vai com a sua cara');vidaNote(R.n+' virou seu inimigo.')}
 else if(R.st===-1&&R.a>-10)R.st=0
 else if(R.st>=1&&R.st<2&&R.a>=45){R.st=2;if(!quiet)big('NOVA AMIZADE',R.n+' agora é seu amigo');vidaNote('Fez amizade com '+R.n+'.')}
 return R
}
function vidaFriend(r){let R=VIDA.rel[r];return R&&R.a>=40&&R.st>=2}
function single(r){let P=POP;return P.rAge[r]>=18&&P.rAge[r]<=70&&hh(r,400)<.5&&r!==VIDA.spouse}
function vidaTalk(w,L,now){
 let r=w.res,R=VIDA.rel[r],nm=popName(r),first=!R||R.a<5
 R=vidaRel(r)
 let lines=first?L:[L[0],[nm.first,['Oi de novo! ','E aí, sumido! ','Opa, tudo certo? '][floor(Math.random()*3)]+(R.st===-1?'O que você quer agora?':now)]]
 if(R.st===4)lines=[[nm.first,'Oi, amor! '+now]]
 say(lines,()=>vidaTalkMenu(w))
}
function vidaTalkMenu10(w){
 let r=w.res,R=vidaRel(r),nm=popName(r),P=POP,ela=nm.fem,o=[]
 const reply=(d,txt,after)=>{let today=R.last===CLK.day;R.last=CLK.day;vidaAff(r,today?Math.sign(d)*min(abs(d),2):d);say([[nm.first,txt]],after)}
 o.push({t:'Bater papo',fn:()=>{VIDA.humor=min(100,VIDA.humor+2);reply(4+floor(hh(r,CLK.day,410)*6),['Pois é, a Ilha tá cada vez mais movimentada.','Viu o preço do pão? Tá um absurdo!','Domingo tem churrasco lá em casa, aparece!','Essa obra na Estrada do Galeão não acaba nunca.','O Cocotá de noite tá bonito demais.'][floor(hh(r,CLK.day,411)*5)])}})
 o.push({t:'Elogiar',fn:()=>R.a>10?reply(6,'Ah, obrigad'+(ela?'a':'o')+'! Você também é gente boa.'):reply(-3,'Hã… valeu. A gente mal se conhece.')})
 if(R.st===0)o.push({t:'Pedir o telefone',fn:()=>{if(R.a>=15){R.st=1;vidaNote('Pegou o telefone de '+R.n+'.');say([[nm.first,'Claro! Anota aí. Me manda mensagem.']]);toast(R.n+' agora está nos seus contatos')}else reply(-2,'Melhor não, a gente acabou de se conhecer.')}})
 if(R.st>=1&&R.st<3)o.push({t:'Chamar para um açaí (R$ 24)',fn:()=>{if(DI.money<24)return toast('Sem dinheiro.');if(R.a<20)return reply(-2,'Hoje não dá, fica pra próxima.');DI.money-=24;VIDA.fome=min(100,VIDA.fome+20);vidaSkip(40,'Tomando açaí com '+nm.first+'…',()=>{vidaAff(r,12);VIDA.humor=min(100,VIDA.humor+8);toast('Vocês se divertiram · amizade +12')})}})
 if(R.st===2&&single(r)&&!(VIDA.spouse>=0)&&!Object.values(VIDA.rel).some(q=>q.st===3))o.push({t:'Chamar para sair (encontro)',fn:()=>{if(R.a>=60&&hh(r,CLK.day,412)<.75){R.st=3;R.since=CLK.day;vidaNote('Começou a namorar '+R.n+'.');say([[nm.first,'Achei que você nunca ia chamar! Vamos sim.']],()=>big('NAMORANDO',R.n))}else reply(-4,'Ah… gosto de você como amig'+(ela?'a':'o')+'.')}})
 if(R.st===3)o.push({t:'Pedir em casamento',fn:()=>{if(R.a>=85&&CLK.day-R.since>=4){R.st=4;VIDA.spouse=r;P.homeOv.set(r,VIDA.home.i);replan(r);vidaNote('Casou com '+R.n+'! Agora vocês moram juntos.');say([[nm.first,'SIM! Mil vezes sim!']],()=>big('CASAMENTO!',R.n+' vai morar com você'))}else reply(-6,'Calma, ainda é cedo pra isso…')}})
 if(R.st===4&&!VIDA.preg)o.push({t:'Conversar sobre ter um filho',fn:()=>{if(R.a>=70&&VIDA.home.area>=30){VIDA.preg={due:CLK.day+7};vidaNote('Vocês vão ter um bebê!');say([[nm.first,'Vamos! Vai ser lindo. Em uma semana a família cresce.']],()=>big('BEBÊ A CAMINHO','Nasce em 7 dias'))}else reply(-2,VIDA.home.area<30?'Num barraco desse tamanho? Primeiro uma casa maior.':'Ainda não, vamos esperar mais um pouco.')}})
 if(carOf(r)&&R.st>=2)o.push({t:'Pedir o carro emprestado',fn:()=>reply(1,'Se ele estiver aqui na rua, pode pegar. Cuida bem, hein!')})
 o.push({t:'Provocar',fn:()=>{reply(-22,['Qual é a tua, hein?','Vai procurar o que fazer!','Tá me tirando?'][floor(Math.random()*3)]);w.scared=3}})
 o.push({t:'Tchau',fn:()=>{}})
 let info=REL_TXT[R.st]+' · afinidade '+Math.round(R.a)+(single(r)?' · solteir'+(nm.fem?'a':'o'):'')
 vidaAsk(nm.full,info,o)
}
function vidaWet(w){
 if(!VIDA.on||w.res===undefined)return
 let R=vidaAff(w.res,-12);if(R.st===-1&&(VIDA.wetT||0)<elapsed){VIDA.wetT=elapsed+6;toast(R.n+': "Você me paga!"')}
}
// ---------- ação contextual ----------
function vidaContext10(pv){
 if(!VIDA.on)return null
 let P=POP,now=CLK.min,J=VIDA.job
 if(!onFoot){
  if(VIDA.inOwn&&pv<2){let [hx,hz]=homeDoor();if(hypot(hx-x,hz-t)<30)return {k:'F',txt:'Estacionar na sua vaga e sair',fn:()=>{let sp=vidaVaga();if(sp){x=sp.X;t=sp.Z;yaw=sp.a;seat()}exitCar()}}}
  return null
 }
 let [hx,hz]=homeDoor()
 if(hypot(hx-x,hz-t)<4.5)return {k:'F',txt:'Entrar em casa',fn:vidaEnter}
 if(J){let [jx,jz]=jobDoor(),d=hypot(jx-x,jz-t)
  if(d<16&&workday()){let td=VIDA.today
   if(!td.in&&now>=J.sh[0]-90&&now<J.sh[1]-30&&!td.falta&&CLK.day>=J.since)return {k:'F',txt:'Bater o ponto de entrada'+(now>J.sh[0]+10?' (atrasado)':''),fn:vidaClockIn}
   if(td.in&&!td.out&&now>=J.sh[1]-5)return {k:'F',txt:'Bater o ponto de saída',fn:()=>vidaClockOut(false)}
   if(td.in&&!td.out)return {k:'F',txt:'Trabalhar até o fim do turno ('+clockTxt(J.sh[1])+')',fn:vidaWorkSkip}
  }}
 if(VIDA.applied){let p=P.empP[VIDA.applied.e],i=P.PH[p],[ax,az]=i>=0?doorOf(i):[P.PX[p],P.PZ[p]]
  if(hypot(ax-x,az-t)<16){if(now>=8*60&&now<=18*60)return {k:'F',txt:'Fazer a entrevista: '+VIDA.applied.title,fn:vidaInterview};return {k:'',txt:'O RH atende das 8h às 18h',fn:null}}}
 for(let di=0;di<DEALERS.length;di++){let p=bizPos(DEALERS[di]);if(hypot(p.X-x,p.Z-t)<6)return {k:'F',txt:'Ver carros: '+DEALERS[di].name,fn:()=>vidaDealer(di)}}
 for(let si=0;si<STORES.length;si++){let p=bizPos(STORES[si]);if(hypot(p.X-x,p.Z-t)<9)return {k:'F',txt:'Ver móveis: '+STORES[si].name,fn:()=>vidaStore(si,false)}}
 // imóveis e carros anunciados que você foi ver
 if(VIDA.target&&VIDA.target.home!==undefined){let L=VIDA.target.L,[dx,dz]=doorOf(L.i);if(hypot(dx-x,dz-t)<9)return {k:'F',txt:(L.sale?'Comprar':'Alugar')+' este imóvel ('+(L.sale?money(L.price):money(L.rent)+'/mês')+')',fn:()=>vidaHomeDeal(L)}}
 if(VIDA.target&&VIDA.target.seller){let L=VIDA.target.seller,[dx,dz]=doorOf(homeOf(L.r));if(hypot(dx-x,dz-t)<14)return {k:'F',txt:'Negociar o '+fleet[L.car.kind].name+' de '+popName(L.r).first,fn:()=>vidaSeller(L)}}
 // ponto de ônibus
 for(let a of LIFE.anch.values())if(a.kind==='bus'&&hypot(a.X-x,a.Z-t)<5)return {k:'F',txt:'Pegar ônibus (R$ 4,70)',fn:vidaBusMenu}
 // comer na padaria, lanchonete, bar
 let l=P.nearPlaces(x,t,[0,1],30,3)
 for(let p of l){let nm=placeName(p),i=P.PH[p],[dx,dz]=i>=0?doorOf(i):[P.PX[p],P.PZ[p]];if(hypot(dx-x,dz-t)>7)continue
  if(/Padaria|Lanchonete|Bar|Restaurante|Sorveteria/.test(nm))return {k:'F',txt:'Comer '+(/Padaria/.test(nm)?'pão na chapa e café (R$ 12)':/Restaurante/.test(nm)?'um prato feito (R$ 26)':'um lanche (R$ 18)'),fn:()=>vidaEat('Comeu n'+nm,/Padaria/.test(nm)?12:/Restaurante/.test(nm)?26:18,/Padaria/.test(nm)?35:/Restaurante/.test(nm)?70:50)}
  if(P.PK[p]===1||/Mercadinho|Hortifrúti|Açougue/.test(nm))return {k:'F',txt:'Fazer compras para casa: 6 refeições (R$ 75)',fn:()=>{if(DI.money<75)return toast('Sem dinheiro.');DI.money-=75;VIDA.food+=6;toast('Comida em casa: '+VIDA.food+' refeições')}}
 }
 return null
}
// vaga do jogador na porta de casa
function vidaVaga(){
 let [hx,hz]=homeDoor(),q=near(hx,hz),rd=q.s;if(!rd)return null
 let e=rd.drive[0],u=cl((hx-e.x)*e.s+(hz-e.z)*e.c,4,max(4,rd.len-4)),lat=(hx-e.x)*e.c-(hz-e.z)*e.s,side=lat<0?-1:1
 let [X,Z]=pointOn(e,u,side*(rd.w-.95));return {X,Z,a:atan2(e.s,e.c)}
}
// ---------- marcadores ----------
function vidaMarks(list){
 if(!VIDA.on)return
 let [hx,hz]=homeDoor();list.push([hx,hz,0x6fd3ff])
 if(VIDA.job){let [jx,jz]=jobDoor();list.push([jx,jz,0xffa63c])}
 if(VIDA.target)list.push([VIDA.target.X,VIDA.target.Z,0x8ff0a4])
 for(let d of VIDA.deliv)if(d.truck&&flow.includes(d.truck))list.push([d.truck.x,d.truck.z,0xffffff])
}
// painel de objetivo do modo vida
function vidaObj10(){
 let J=VIDA.job,now=CLK.min,td=VIDA.today,s='',dist=(X,Z)=>{let d=hypot(X-x,Z-t);return d>950?(d/1000).toFixed(1).replace('.',',')+' km':Math.round(d)+' m'}
 s+='<small>'+DOW_TXT[CLK.day%7].toUpperCase()+' · DIA '+(CLK.day+1)+'</small>'
 if(J){let [jx,jz]=jobDoor()
  if(!workday())s+='<b>Folga hoje</b><p>Trabalho: '+J.title+' · volta '+(CLK.day%7===5?'segunda':'amanhã')+' às '+clockTxt(J.sh[0])+'</p>'
  else if(CLK.day<J.since)s+='<b>Emprego novo começa amanhã</b><p>'+J.title+' · '+clockTxt(J.sh[0])+'</p>'
  else if(td.falta)s+='<b>Você faltou hoje</b><p>Faltas: '+J.falta+'/3</p>'
  else if(!td.in&&now<J.sh[0]+120)s+='<b>Entrar às '+clockTxt(J.sh[0])+'</b><p>'+J.title+' · '+placeName(J.p)+' · '+dist(jx,jz)+'</p>'
  else if(td.in&&!td.out)s+='<b>Trabalhando até '+clockTxt(J.sh[1])+'</b><p>'+(now>=J.sh[1]-5?'Bata o ponto de saída':'Fique por perto ou pule o turno')+'</p>'
  else s+='<b>Dia de trabalho cumprido</b><p>Amanhã: '+clockTxt(J.sh[0])+'</p>'
 }else s+='<b>Sem emprego</b><p>Veja vagas no CELULAR · TRABALHO</p>'
 if(VIDA.applied)s+='<p style="color:#8ff0a4">Entrevista: '+VIDA.applied.title+'</p>'
 else if(VIDA.target)s+='<p style="color:#8ff0a4">'+VIDA.target.label+' · '+dist(VIDA.target.X,VIDA.target.Z)+'</p>'
 let nx=VIDA.deliv.find(d=>d.st!=='entregue');if(nx)s+='<p>Entrega: '+ITEM[nx.item].name+' · '+(nx.day===CLK.day?'hoje':DOW_TXT[nx.day%7])+' '+clockTxt(nx.min)+(nx.truck?' · caminhão a caminho':'')+'</p>'
 return s
}
// ---------- interface: barra de status, celular, escolhas ----------
function vidaUI(){
 if($('vBar'))return
 document.body.insertAdjacentHTML('beforeend',`<button id=vBar></button><div id=vPhone hidden><div class=ph><div class=phh><b>CELULAR</b><button id=vClose>✕</button></div><nav id=vTabs></nav><section id=vBody></section></div></div>
 <div id=vAsk hidden><div class=box><b id=vAskT></b><p id=vAskP></p><div id=vAskO></div><button id=vAskX>Fechar</button></div></div><div id=vFade hidden><b></b><i></i></div>`)
 $('vBar').onclick=e=>{e.stopPropagation();vidaPhone(true)}
 $('vClose').onclick=e=>{e.stopPropagation();vidaPhone(false)}
 $('vAskX').onclick=e=>{e.stopPropagation();vidaAskClose()}
 addEventListener('keydown',e=>{if(!VIDA.on||e.repeat)return;let k=e.key.toLowerCase();if((k==='v'||k==='tab')&&(running||!$('vPhone').hidden)&&$('vAsk').hidden&&!casaIsOpen()){e.preventDefault();vidaPhone($('vPhone').hidden)}if(k==='escape'){if(!$('vAsk').hidden)vidaAskClose();else if(!$('vPhone').hidden)vidaPhone(false)}})
 setInterval(vidaBar,500)
}
function casaIsOpen(){return typeof CASA!=='undefined'&&CASA.open}
function vidaBar10(){
 let b=$('vBar');if(!b)return
 if(!VIDA.on){b.hidden=true;return}
 b.hidden=false
 let h='<i>📱</i> '+money(DI.money)+' <u class="'+(VIDA.fome<25?'low':'')+'">🍽 '+Math.round(VIDA.fome)+'</u><u class="'+(VIDA.sono<25?'low':'')+'">💤 '+Math.round(VIDA.sono)+'</u>'
 if(h!==b.dataset.h){b.dataset.h=h;b.innerHTML=h}
}
let vAskStack=null
function vidaAsk(title,txt,opts){
 if(running){running=false;cancelAnimationFrame(runId);vAskStack='play'}
 $('vAskT').textContent=title;$('vAskP').textContent=txt
 let o=$('vAskO');o.innerHTML=''
 for(let op of opts){let b=document.createElement('button');b.textContent=op.t;if(op.dis){b.disabled=true}
  b.onclick=e=>{e.stopPropagation();$('vAsk').hidden=true;let resume=vAskStack;vAskStack=null;if(resume==='play'&&!casaIsOpen())play();op.fn&&op.fn()};o.appendChild(b)}
 $('vAsk').hidden=false
}
function vidaAskClose(){$('vAsk').hidden=true;if(vAskStack==='play'&&!casaIsOpen()&&$('vPhone').hidden)play();vAskStack=null}
// ---------- o celular ----------
let vTab='hoje'
function vidaPhone(open){
 if(open){if(running){running=false;cancelAnimationFrame(runId);vidaPhone.resume=true}$('vPhone').hidden=false;vidaTabs()}
 else{$('vPhone').hidden=true;if(vidaPhone.resume&&!casaIsOpen()){vidaPhone.resume=false;play()}}
}
function vidaTabs10(){
 let tabs=[['hoje','Hoje'],['trab','Trabalho'],['cont','Contatos'],['carros','Carros'],['imov','Imóveis'],['casa','Casa'],['news','Notícias']]
 $('vTabs').innerHTML=tabs.map(([k,n])=>'<button data-t='+k+(k===vTab?' class=on':'')+'>'+n+'</button>').join('')
 $('vTabs').querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();vTab=b.dataset.t;vidaTabs()})
 let B=$('vBody'),h='',P=POP,J=VIDA.job
 const btn=(id,txt,cls)=>'<button data-a="'+id+'"'+(cls?' class='+cls:'')+'>'+txt+'</button>'
 const acts={}
 if(vTab==='hoje'){
  let H=VIDA.home,hi=homeInfo(H.i)
  h+='<h3>'+DOW_TXT[CLK.day%7]+', dia '+(CLK.day+1)+' · '+clockTxt(CLK.min)+'</h3>'
  h+='<div class=kv><span>Dinheiro</span><b>'+money(DI.money)+'</b><span>Fome</span><b>'+bar(VIDA.fome)+'</b><span>Sono</span><b>'+bar(VIDA.sono)+'</b><span>Humor</span><b>'+bar(VIDA.humor)+'</b></div>'
  h+='<p><b>Casa:</b> '+H.kind+' '+H.area+' m² · '+hi.addr+', '+hi.bairro+' · '+(H.own?'própria':'aluguel '+money(H.rent)+'/mês')+'<br>Comida em casa: '+VIDA.food+' refeições</p>'
  h+='<p><b>Trabalho:</b> '+(J?J.title+' · '+clockTxt(J.sh[0])+'–'+clockTxt(J.sh[1])+' · seg a sex':'desempregado')+'</p>'
  h+='<p><b>Carro:</b> '+(VIDA.car?carTxt(VIDA.car)+' · vale '+money(carValue(VIDA.car)):'nenhum (ônibus R$ 4,70)')+'</p>'
  if(VIDA.spouse>=0||VIDA.kids.length||VIDA.preg)h+='<p><b>Família:</b> '+(VIDA.spouse>=0?'casado com '+popName(VIDA.spouse).full:'')+(VIDA.kids.length?' · filhos: '+VIDA.kids.map(k=>k.name+' ('+floor((CLK.day-k.born)/12)+' anos)').join(', '):'')+(VIDA.preg?' · bebê chega '+(VIDA.preg.due-CLK.day<=1?'amanhã':'em '+(VIDA.preg.due-CLK.day)+' dias'):'')+'</p>'
  if(VIDA.bills)h+='<p><b>Contas de ontem:</b> '+VIDA.bills.list.map(b=>b[0]+' '+money(b[1])).join(' · ')+' = <b>'+money(VIDA.bills.tot)+'</b></p>'
  if(VIDA.loans.length)h+='<p><b>Parcelas:</b> '+VIDA.loans.map(L=>L.what+': falta '+money(L.left)).join(' · ')+'</p>'
  h+=btn('mkHome','Marcar casa no mapa')+(J?btn('mkJob','Marcar trabalho no mapa'):'')+(VIDA.target?btn('noTgt','Tirar marcador verde'):'')
  acts.mkHome=()=>{let [X,Z]=homeDoor();VIDA.target={X,Z,label:'Casa'};vidaPhone(false)}
  acts.mkJob=()=>{let [X,Z]=jobDoor();VIDA.target={X,Z,label:'Trabalho'};vidaPhone(false)}
  acts.noTgt=()=>{VIDA.target=null;vidaTabs()}
  h+='<h4>Diário</h4><ul class=log>'+VIDA.log.slice(0,12).map(l=>'<li><i>D'+(l.day+1)+' '+clockTxt(l.min)+'</i> '+l.txt+'</li>').join('')+'</ul>'
 }
 if(vTab==='trab'){
  if(J)h+='<h3>'+J.title+'</h3><p>'+placeName(J.p)+'<br>'+money(J.sal)+'/mês (pago por dia: '+money(J.sal/22)+') · '+clockTxt(J.sh[0])+' às '+clockTxt(J.sh[1])+', segunda a sexta</p><div class=kv><span>Dias trabalhados</span><b>'+J.worked+'</b><span>Atrasos</span><b>'+J.late+'</b><span>Faltas</span><b>'+J.falta+'/3</b><span>Rumo à promoção</span><b>'+J.streak+'/8 dias sem atraso</b></div>'+btn('quit','Pedir demissão','warn')
  else h+='<h3>Desempregado</h3><p>Escolha uma vaga e vá até o lugar para a entrevista (8h às 18h).</p>'
  acts.quit=()=>vidaAsk('Pedir demissão?','Você perde o emprego atual.',[{t:'Sim, pedir demissão',fn:()=>{vidaQuit();vidaPhone(true)}},{t:'Não',fn:()=>vidaPhone(true)}])
  h+='<h4>Vagas na Ilha hoje · sua experiência: '+VIDA.xp+' dias</h4>'
  vidaVagas().forEach((v,k)=>{let p=P.empP[v.e],sh=SHIFT[v.shift];h+='<div class=card><b>'+v.title+'</b> · '+money(v.sal)+'/mês<br><small>'+placeName(p)+' · '+clockTxt(sh[0])+'–'+clockTxt(sh[1])+' · '+(v.req?'pede '+v.req+' dias de experiência':'sem experiência')+'</small>'+btn('ap'+k,VIDA.applied&&VIDA.applied.id===v.id?'Entrevista marcada':'Candidatar-se',VIDA.xp<v.req?'dim':'')+'</div>';acts['ap'+k]=()=>vidaApply(v)})
 }
 if(vTab==='cont'){
  let l=Object.entries(VIDA.rel).sort((a,b)=>b[1].a-a[1].a)
  h+='<h3>Contatos e conhecidos</h3>'+(l.length?'':'<p>Converse com as pessoas na rua (F) para conhecer gente. Com afinidade, peça o telefone, vire amigo, namore, case.</p>')
  for(let [r,R] of l){r=+r;h+='<div class=card><b>'+R.n+'</b> · '+REL_TXT[R.st]+' '+bar((R.a+100)/2)+'<br><small>'+P.rAge[r]+' anos · '+jobInfo(r).txt+'</small>'+(R.st>=1?btn('call'+r,'Ligar'):'')+btn('find'+r,'Onde mora?')+'</div>'
   acts['call'+r]=()=>{if(R.called===CLK.day)return toast('Vocês já se falaram hoje.');R.called=CLK.day;vidaAff(r,3);VIDA.humor=min(100,VIDA.humor+2);toast('Você ligou para '+R.n+' · afinidade +3');vidaTabs()}
   acts['find'+r]=()=>{let [X,Z]=doorOf(homeOf(r));VIDA.target={X,Z,label:'Casa de '+R.n};vidaPhone(false)}}
 }
 if(vTab==='carros'){
  h+='<h3>Carros</h3><p>'+(VIDA.car?'Seu carro: '+carTxt(VIDA.car)+' · vale '+money(carValue(VIDA.car))+' (na troca '+money(vidaTradeVal())+')':'Você ainda não tem carro.')+'</p>'
  if(VIDA.car)h+=btn('mkCar','Onde está meu carro?');acts.mkCar=()=>{let m=vidaMineStatic(),a=m?{x:m.x,t:m.z}:VIDA.carAt;if(a){VIDA.target={X:a.x,Z:a.t,label:'Seu carro'};vidaPhone(false)}}
  h+='<h4>Lojas</h4>'
  DEALERS.forEach((D,di)=>{let st=dealerStock(di);h+='<div class=card><b>'+D.name+'</b><br><small>'+D.sub+' · '+st.length+' carros · de '+money(min(...st.map(c=>c.price)))+' a '+money(max(...st.map(c=>c.price)))+'</small>'+btn('dl'+di,'Ir até a loja')+'</div>';acts['dl'+di]=()=>{let p=bizPos(D);VIDA.target={X:p.X,Z:p.Z,label:D.name};vidaPhone(false)}})
  h+='<h4>Classificados da Ilha (moradores vendendo)</h4>'
  classifieds().forEach((L,k)=>{let ad=popAddress(L.r);h+='<div class=card><b>'+carTxt(L.car)+'</b> · '+money(L.price)+'<br><small>'+popName(L.r).full+' · '+ad.where+', '+ad.bairro+'</small>'+btn('cl'+k,'Ir ver o carro')+'</div>';acts['cl'+k]=()=>{let [X,Z]=doorOf(homeOf(L.r));VIDA.target={X,Z,label:'Ver carro de '+popName(L.r).first,seller:L};vidaPhone(false)}})
 }
 if(vTab==='imov'){
  let hi=homeInfo(VIDA.home.i)
  h+='<h3>Imóveis</h3><p>Você mora: '+VIDA.home.kind+' '+VIDA.home.area+' m², '+hi.bairro+(VIDA.home.own?' (seu, vale '+money(hi.price)+')':' · aluguel '+money(VIDA.home.rent)+'/mês')+'</p>'
  for(let [k,L] of listings().entries()){h+='<div class=card><b>'+(L.sale?'VENDE':'ALUGA')+' · '+L.kind+' '+L.area+' m²</b>'+(L.rooms?' · '+L.rooms+' quarto'+(L.rooms>1?'s':''):'')+'<br><small>'+L.addr+', '+L.bairro+(L.bld?' · '+L.floor+'º andar':'')+'</small><br><b class=pr>'+(L.sale?money(L.price):money(L.rent)+'/mês')+'</b>'+btn('vi'+k,'Visitar')+'</div>'
   acts['vi'+k]=()=>{let [X,Z]=doorOf(L.i);VIDA.target={X,Z,label:'Visitar imóvel ('+L.bairro+')',home:L.i,L};vidaPhone(false)}}
 }
 if(vTab==='casa'){
  h+='<h3>Casa</h3><p>Itens na casa: '+VIDA.items.length+' · caixas para montar: '+VIDA.box.length+'</p>'
  let ds=VIDA.deliv.filter(d=>d.st!=='entregue');if(ds.length)h+='<h4>Entregas marcadas</h4>'+ds.map(d=>'<div class=card>'+ITEM[d.item].name+' · '+(d.day===CLK.day?'hoje':DOW_TXT[d.day%7])+' às '+clockTxt(d.min)+' · '+d.st+'</div>').join('')
  h+='<h4>Lojas (na loja o frete é grátis; pelo site, R$ 39)</h4>'
  STORES.forEach((S,si)=>{h+='<div class=card><b>'+S.name+'</b><br><small>'+S.sub+'</small>'+btn('st'+si,'Comprar pelo site')+btn('go'+si,'Ir até a loja')+'</div>';acts['st'+si]=()=>{vidaPhone(false);vidaStore(si,true)};acts['go'+si]=()=>{let p=bizPos(S);VIDA.target={X:p.X,Z:p.Z,label:S.name};vidaPhone(false)}})
 }
 if(vTab==='news'){
  h+='<h3>Notícias da Ilha</h3>'
  let n=(P.news||[]).slice(0,25);h+=n.length?n.map(q=>'<div class=card><small>Dia '+(q.day+1)+'</small><br>'+q.txt+'</div>').join(''):'<p>As notícias chegam a cada virada de dia: quem foi contratado, demitido, promovido, quem trocou de carro.</p>'
  if(P.stats)h+='<p>Desemprego na Ilha: '+(P.stats.unemp/P.workers.length*100).toFixed(1).replace('.',',')+'%</p>'
 }
 B.innerHTML=h
 B.querySelectorAll('button[data-a]').forEach(b=>b.onclick=e=>{e.stopPropagation();acts[b.dataset.a]&&acts[b.dataset.a]()})
}
function bar(v){return '<i class=bar><u style="width:'+cl(v,0,100)+'%"></u></i>'}
{
 let st=document.createElement('style');st.textContent=`
body.inside>*:not(#casa,#vAsk,#vPhone,#vFade,#vBar,#v6toast,#v6big,canvas:not(#mini):not(#large),script,style){visibility:hidden!important}
body.vida #fleetPicker,body.vida .garage,body.vida #hourPick{display:none!important}
#vBar{position:fixed;z-index:4;top:10px;left:50%;transform:translateX(-50%);background:#071824e0;color:#fff;border:1px solid #ffffff40;border-radius:20px;padding:6px 14px;font:700 13px Arial;display:flex;gap:10px;align-items:center;cursor:pointer;white-space:nowrap}
#vBar u{text-decoration:none;font-weight:600;color:#cfe}#vBar u.low{color:#ff6b6b;animation:v6b .7s infinite alternate}#vBar i{font-style:normal}
body:has(#panel:not([hidden])) #vBar,body:has(#atlas:not([hidden])) #vBar{display:none}
#vPhone{position:fixed;inset:0;z-index:20;background:#0009;display:flex;align-items:center;justify-content:center}
#vPhone .ph{width:min(430px,94vw);height:min(720px,92vh);background:#0b1b29;border:2px solid #ffffff30;border-radius:22px;display:flex;flex-direction:column;overflow:hidden;color:#fff;font:14px Arial}
#vPhone .phh{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:#071420}#vPhone .phh button{background:none;border:none;color:#fff;font-size:20px;padding:2px 8px}
#vTabs{display:flex;overflow-x:auto;gap:4px;padding:6px;background:#0a1824;flex:none}#vTabs button{flex:none;padding:7px 10px;border-radius:14px;border:1px solid #ffffff30;background:none;color:#cfe;font-size:12px}#vTabs button.on{background:#ffbf44;color:#081621;border-color:#ffbf44}
#vBody{overflow-y:auto;padding:10px 14px 30px;flex:1}#vBody h3{margin:6px 0 8px;font-size:17px}#vBody h4{margin:14px 0 6px;color:#ffbf44;font-size:13px;letter-spacing:1px}#vBody p{margin:6px 0;line-height:1.4;color:#dde}
#vBody .card{background:#122638;border-radius:10px;padding:9px 11px;margin:6px 0;line-height:1.35}#vBody .card small{color:#aac}#vBody .pr{color:#8ff0a4}
#vBody button{margin:6px 6px 0 0;padding:7px 11px;border-radius:9px;border:1px solid #8ff0a4;background:#0e2a22;color:#8ff0a4;font-size:12px}#vBody button.warn{border-color:#ff6b6b;color:#ff8b8b;background:#2a1010}#vBody button.dim{opacity:.45}
#vPhone b,#vAsk b{font-style:normal;font-family:Arial;letter-spacing:0;text-transform:none}#vPhone .phh b{font-size:15px;letter-spacing:2px}#vBody .kv b{font-size:14px}
#vBody .card b{font-size:14px}#vBody small,#vAsk small{letter-spacing:0;font-size:12px;text-transform:none;font-family:Arial}
#vBody .kv{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;align-items:center;margin:8px 0}#vBody .kv span{color:#aac}
.bar{display:inline-block;width:90px;height:7px;border-radius:4px;background:#ffffff22;overflow:hidden;vertical-align:middle}.bar u{display:block;height:100%;background:linear-gradient(90deg,#ff7a45,#8ff0a4)}
#vBody .log{padding-left:16px;margin:4px 0;color:#cdd;font-size:12px;line-height:1.5}#vBody .log i{color:#89a}
#vAsk{position:fixed;inset:0;z-index:25;background:#0008;display:flex;align-items:center;justify-content:center}
#vAsk .box{width:min(460px,94vw);max-height:88vh;overflow-y:auto;background:#0b1b29;border:2px solid #ffbf44;border-radius:16px;padding:14px 16px;color:#fff;font:14px Arial}
#vAsk b{font-size:16px}#vAsk p{color:#cdd;margin:6px 0 10px}#vAskO{display:flex;flex-direction:column;gap:6px}#vAskO button{text-align:left;padding:10px 12px;border-radius:10px;border:1px solid #ffffff40;background:#122638;color:#fff;font-size:13px}#vAskO button:hover{border-color:#ffbf44}
#vAskX{margin-top:10px;padding:8px 14px;border-radius:9px;background:none;border:1px solid #ffffff40;color:#aab}
#vFade{position:fixed;inset:0;z-index:30;background:#05101a;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font:700 20px Arial;transition:opacity .4s;gap:10px}#vFade i{font-style:normal;color:#ffbf44;font-size:28px}
#vFade[hidden],#vPhone[hidden],#vAsk[hidden],#vBar[hidden]{display:none!important}
#vidaBtn{background:#8ff0a4;color:#081621;border-color:#8ff0a4;margin-right:10px}#vidaBtn[hidden]{display:none}
@media (max-height:500px){#vBar{top:4px;font-size:11px;padding:4px 10px}}
`;document.head.appendChild(st)
}
