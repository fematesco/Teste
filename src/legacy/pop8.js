// ===== Ilha viva: cada morador tem casa, rotina e destino; cada carro tem dono e viagem =====
// Relógio do jogo: 1 s real = 6 s na Ilha (um dia dura 4 horas de jogo)
// um dia inteiro dura 50 minutos reais: 1 s real = 28,8 s na Ilha
var CLK={min:7*60+10,day:0,scale:1440/50}
// a agenda de cada viagem anda 4x mais rápido que o carro visto de perto, para o trajeto caber no dia de 50 min
const SCHED=4
var POP=null
function hh(a,b=0,c=0){let h=Math.imul(a|0,374761393)^Math.imul((b|0)+7,668265263)^Math.imul((c|0)+13,2246822519);h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;h=Math.imul(h^(h>>>15),2246822519);h^=h>>>13;return (h>>>0)/4294967296}
const P8={
 m:['João','José','Carlos','Paulo','Luiz','Marcos','Rafael','Bruno','Pedro','Lucas','Gabriel','Mateus','Rodrigo','Fernando','André','Thiago','Diego','Felipe','Leandro','Wagner','Sérgio','Roberto','Antônio','Francisco','Jorge','Ricardo','Eduardo','Alexandre','Vinícius','Caio','Arthur','Davi','Miguel','Heitor','Bernardo','Enzo','Renan','Fábio','Márcio','Wellington','Edson','Gilberto','Nilton','Valdir','Luciano'],
 f:['Maria','Ana','Juliana','Fernanda','Patrícia','Aline','Camila','Amanda','Bruna','Letícia','Carla','Márcia','Sandra','Cláudia','Rosângela','Vera','Lúcia','Beatriz','Larissa','Gabriela','Vitória','Alice','Helena','Valentina','Laura','Sofia','Débora','Tatiane','Simone','Regina','Neide','Sônia','Elaine','Priscila','Rayane','Jéssica','Daniele','Luana','Kátia','Cristina','Marlene','Terezinha','Glória','Ivone','Rita'],
 s:['Silva','Santos','Oliveira','Souza','Lima','Pereira','Ferreira','Costa','Rodrigues','Almeida','Nascimento','Carvalho','Araújo','Ribeiro','Gomes','Martins','Barbosa','Rocha','Dias','Teixeira','Moreira','Cardoso','Mendes','Freitas','Correia','Pinto','Vieira','Monteiro','Batista','Campos','Macedo','Lopes','Fonseca','Coelho','Machado','Andrade','Ramos','Nunes','Cavalcanti','Moura','Brito','Siqueira','Peixoto','Antunes','Xavier'],
 shop:['Padaria','Mercadinho','Farmácia','Lanchonete','Loja de roupas','Açougue','Salão de beleza','Oficina','Papelaria','Pet shop','Hortifrúti','Bar','Restaurante','Academia','Ótica','Lava-jato','Loja de material de construção','Sorveteria','Barbearia','Clínica'],
 market:['Supermercado','Mercado','Atacadão'],
 school:['Cecília Meireles','Monteiro Lobato','Tia Ciata','Darcy Ribeiro','Anísio Teixeira','Paulo Freire','Chiquinha Gonzaga','Machado de Assis','Pixinguinha','Carolina Maria de Jesus','Cartola','Vinicius de Moraes','Clarice Lispector','Noel Rosa','Tom Jobim'],
 kinds:['comércio','mercado','escola','shopping','barcas','aeroporto','clube','igreja','praça','praia']
}
const ROLE=['criança','estudante','universitário','trabalhador','do lar','aposentado','taxista']
// ---------- empregos: tipos de empregador, cargos, salário mensal e turnos ----------
// turnos [entrada, saída] em minutos
const SHIFT=[[7*60,16*60],[8*60,17*60],[6*60,14*60],[14*60,22*60],[22*60,6*60],[9*60,18*60],[5*60+30,13*60+30],[10*60,18*60],[13*60,21*60+30],[7*60,12*60+30],[13*60,18*60+30],[7*60,19*60]]
// [nome, salário/mês, turnos possíveis, peso]
const ET={
 padaria:{n:8,t:[['Padeiro',2100,[6],2],['Balconista',1650,[6,10],4],['Caixa',1700,[2,3],2],['Gerente da padaria',3400,[1],1]]},
 mercadinho:{n:5,t:[['Atendente',1600,[1,3],3],['Repositor',1580,[0],2],['Encarregado',2600,[0],1]]},
 farmacia:{n:6,t:[['Atendente de farmácia',1750,[2,3],4],['Farmacêutico',4800,[1],1]]},
 lanchonete:{n:5,t:[['Chapeiro',1700,[7,8],2],['Atendente',1600,[7,8],3]]},
 loja:{n:4,t:[['Vendedor',1900,[1,5],4],['Gerente de loja',3600,[1],1]]},
 acougue:{n:4,t:[['Açougueiro',2200,[0],2],['Caixa',1650,[0],1]]},
 salao:{n:4,t:[['Cabeleireiro',2300,[5],2],['Manicure',1800,[5],2]]},
 oficina:{n:5,t:[['Mecânico',2600,[1],2],['Ajudante de mecânico',1550,[1],2],['Lavador',1520,[1],1]]},
 bar:{n:3,t:[['Garçom',1800,[8,3],2],['Cozinheiro',2300,[7,8],1]]},
 restaurante:{n:10,t:[['Garçom',1800,[8,7],4],['Cozinheiro',2300,[7,8],2],['Auxiliar de cozinha',1580,[7],2],['Gerente do restaurante',3900,[7],1]]},
 academia:{n:6,t:[['Instrutor de academia',2400,[2,3],3],['Recepcionista',1700,[2,3],1]]},
 clinica:{n:12,t:[['Recepcionista',1800,[1],3],['Técnico de enfermagem',2900,[1],3],['Médico',14000,[9,10],1]]},
 hortifruti:{n:4,t:[['Feirante',1600,[6],3]]},
 supermercado:{n:0,t:[['Operador de caixa',1720,[2,3],6],['Repositor',1650,[2,3],5],['Açougueiro',2300,[0],1],['Padeiro',2100,[6],1],['Segurança',2200,[11],1],['Gerente de supermercado',5200,[1],.3]]},
 escola:{n:0,t:[['Professor',4600,[9,10,0],6],['Merendeira',1700,[0],2],['Inspetor escolar',1900,[0],1],['Diretor de escola',7800,[0],.2]]},
 shopping:{n:5200,t:[['Vendedor',1950,[7,8],8],['Segurança',2300,[11],1],['Gerente de loja',4200,[7],1],['Faxineiro',1580,[2,3],1.5],['Atendente da praça de alimentação',1650,[7,8],3]]},
 barcas:{n:150,t:[['Marinheiro',3200,[2,3],2],['Bilheteiro',2000,[2,3],1]]},
 aeroporto:{n:32000,t:[['Agente de aeroporto',2900,[2,3,4],8],['Mecânico de aeronaves',7200,[2,3,4],2],['Comissário de bordo',5200,[2,3],2],['Controlador de voo',11500,[2,3,4],.4],['Segurança do aeroporto',2500,[2,3,4],2],['Faxineiro',1650,[2,3,4],2],['Piloto',22000,[2,3],.5],['Atendente de loja do aeroporto',1900,[2,3],2]]},
 clube:{n:120,t:[['Professor de natação',2600,[2,3],1],['Garçom',1800,[8],2]]},
 igreja:{n:10,t:[['Sacristão',1700,[1],1]]},
 praca:{n:8,t:[['Ambulante',1500,[7],2],['Quiosqueiro',1900,[7,8],1]]},
 praia:{n:20,t:[['Quiosqueiro',1900,[7,8],2],['Salva-vidas',3100,[7],1],['Ambulante',1500,[7],2]]},
 hospital:{n:3200,t:[['Enfermeiro',5600,[11,2,3],3],['Técnico de enfermagem',3100,[11,2,3,4],5],['Médico',15500,[11,2,3],1.5],['Recepcionista',1900,[2,3],1],['Maqueiro',1800,[11],1]]},
 naval:{n:6000,t:[['Soldador naval',3800,[0,3],4],['Engenheiro naval',11000,[1],.6],['Operador de máquinas',3200,[0,3,4],3],['Auxiliar de produção',2100,[0,3],4]]},
 base:{n:4000,t:[['Militar da Aeronáutica',4200,[0],5],['Sargento da Aeronáutica',5800,[0],1.5],['Oficial da Aeronáutica',11000,[1],.3]]},
 fora:{n:0,t:[['Auxiliar administrativo no Centro',2400,[1],5],['Bancário no Centro',5400,[1],1.5],['Professor no Fundão',6200,[1],.8],['Técnico na Petrobras',9800,[1],.6],['Vendedor na Zona Norte',2000,[1],3],['Enfermeiro no Fundão',5600,[11],.8],['Programador no Centro',8500,[5],.8],['Advogado no Centro',9500,[5],.5],['Porteiro na Tijuca',1900,[11,4],1.5],['Atendente de telemarketing',1600,[0,3],2]]},
 auto:{n:0,t:[['Costureira em casa',1700,[5],2],['Manicure em domicílio',1900,[5],2],['Professor particular',2200,[10],1],['Eletricista autônomo',3000,[0],1],['Programador remoto',8000,[5],.5],['Artesão',1600,[5],1],['Motorista de aplicativo',2800,[5],2]]},
 taxi:{n:0,t:[['Taxista',3500,[2,3,4],1]]},
 escritorio:{n:10000,t:[['Auxiliar administrativo',2300,[1],5],['Recepcionista',1800,[1],1.5],['Analista',5200,[1,5],2],['Contador',6400,[1],.8],['Programador',8200,[5],1],['Advogado',9000,[5],.5],['Atendente de telemarketing',1600,[2,3],3],['Gerente de escritório',11000,[1],.3],['Faxineiro',1580,[2,3],1],['Segurança',2200,[11],1]]},
 industria:{n:9000,t:[['Operador de produção',2200,[0,3,4],6],['Auxiliar de produção',1750,[0,3],5],['Técnico de manutenção',3900,[0,3],1.5],['Engenheiro de produção',10500,[1],.4],['Operador de empilhadeira',2400,[0,3],1.5],['Almoxarife',2100,[0],1],['Supervisor de produção',5200,[0,3],.5],['Motorista de caminhão',3100,[2],1]]},
 universidade:{n:4000,t:[['Professor universitário',9800,[9,10,1],2],['Técnico administrativo',3800,[1],2],['Pesquisador',7600,[1],.6],['Bibliotecário',3600,[1],.4],['Segurança',2300,[11],1],['Faxineiro',1600,[2,3],1.5],['Atendente da cantina',1650,[7],1]]},
 prefeitura:{n:2800,t:[['Gari',1900,[6,2],5],['Guarda municipal',3400,[11,2,3],2],['Agente administrativo',3100,[1],2],['Fiscal da prefeitura',4800,[1],.6],['Assistente social',4200,[1],.6],['Agente de saúde',2200,[1],2],['Administrador regional',14000,[1],.05]]},
 garagem:{n:1500,t:[['Motorista de ônibus',3300,[2,3,4],5],['Cobrador',1900,[2,3],2],['Mecânico de ônibus',3200,[0,3],1],['Despachante de ônibus',2300,[2,3],1]]},
 estadio:{n:900,t:[['Segurança do estádio',2100,[8],3],['Bilheteiro',1700,[8],1],['Garçom',1800,[8],2],['Roupeiro',1900,[1],.5],['Preparador físico',4800,[1],.3],['Jogador de futebol',6500,[1],.4],['Treinador',12000,[1],.03],['Professor de natação',2600,[2,3],1]]}
}
const ETK=Object.keys(ET)
// dias de trabalho: bit 0 = segunda ... bit 6 = domingo
const WD5=31,WD6=63,ALL=127
const ET_DAYS={escola:WD5,fora:WD5,naval:WD5,base:WD5,clinica:WD5,igreja:ALL,padaria:WD6,mercadinho:WD6,farmacia:WD6,lanchonete:WD6,loja:WD6,acougue:WD6,salao:WD6,oficina:WD6,hortifruti:WD6,academia:WD6,auto:WD5}
const DIAS=['segunda','terça','quarta','quinta','sexta','sábado','domingo']
const ESC=255
function workDays(r,et){return et==='escola'||et==='universidade'&&hh(r,218)<.5?WD5:ESC}
// na escala 5x1, a folga de cada um roda pelos dias da semana
function folgaOff(r){return floor(hh(r,217)*6)}
function trabalha(r,day){return ((day+folgaOff(r))%6)!==5}
function dow(){return CLK.day%7}
// títulos numerados (para guardar em vetores)
const TT=[];for(let k of ETK)ET[k].t.forEach(a=>{a.id=TT.length;TT.push({n:a[0],sal:a[1],sh:a[2],w:a[3],et:k})})
const SHOP_ET={'Padaria':'padaria','Mercadinho':'mercadinho','Farmácia':'farmacia','Lanchonete':'lanchonete','Loja de roupas':'loja','Açougue':'acougue','Salão de beleza':'salao','Oficina':'oficina','Papelaria':'loja','Pet shop':'loja','Hortifrúti':'hortifruti','Bar':'bar','Restaurante':'restaurante','Academia':'academia','Ótica':'loja','Lava-jato':'oficina','Loja de material de construção':'loja','Sorveteria':'bar','Barbearia':'salao','Clínica':'clinica'}
// escolas: tipo, nome, idades, horários de cada turno e vagas por turno
const SCH=[
 {n:'Creche Municipal',a:[1,3],sh:[[7*60+30,16*60+30]],cap:150,staff:22},
 {n:'Escola Municipal',a:[4,14],sh:[[7*60,11*60+30],[13*60,17*60+30]],cap:450,staff:38},
 {n:'Colégio Estadual',a:[15,17],sh:[[7*60,12*60+20],[12*60+40,18*60]],cap:550,staff:40},
 {n:'Colégio particular',a:[4,17],sh:[[7*60+15,12*60+30]],cap:800,staff:55}
]
const JOB_NONE=-1,JOB_AUTO=-2,JOB_PONTE=-3,JOB_BARCAS=-4
// v11: [id, perto de, deslocamento X, deslocamento Z, tipo de lugar]
const BIG11=[['escCocota','cocota',-260,-120,11],['escCacuia','cacuia',150,-170,11],['indTaua','dende',560,90,11],['indGaleao','aviao',-900,180,11],['univ','pitang',-260,180,11],['facul','paranapua',-220,-120,11],['prefeitura','cocota',-120,160,11],['garagem','galeaoEstr',340,-90,11],['oficinaCentral','jg',260,-80,11]]
const BIG11_NAME={escCocota:'o Centro Empresarial do Cocotá',escCacuia:'o Centro Empresarial da Cacuia',indTaua:'o Polo Industrial do Tauá',indGaleao:'o Distrito Industrial do Galeão',univ:'a Universidade da Ilha',facul:'a Faculdade Paranapuã',prefeitura:'a Região Administrativa da Ilha',garagem:'a Garagem de Ônibus da Ilha',oficinaCentral:'a Oficina Central do Jardim Guanabara'}
function popInit(){
 if(POP)return POP
 let T0=performance.now(),homes=city.homes,Hn=homes.length
 // ---------- comércio na beira das avenidas ----------
 let px=[],pz=[],pk=[],ph=[]
 const isPlace=new Uint8Array(Hn)
 function addPlace(X,Z,k,home){px.push(X);pz.push(Z);pk.push(k);ph.push(home);if(home>=0)isPlace[home]=1;return px.length-1}
 const curbOf=(i)=>{let h=homes[i],q=near(h[0],h[1]),s=q.s;if(!s)return null;let dx=h[0]-q.X,dz=h[1]-q.Z,dl=hypot(dx,dz)||1,off=min(dl,s.w+1.2);return [q.X+dx/dl*off,q.Z+dz/dl*off,q,s]}
 for(let i=0;i<Hn;i++){
  let h=homes[i],q=near(h[0],h[1]),s=q.s;if(!s)continue
  let avenue=s.quality>=2&&q.dist<max(h[2],h[3])*.6+s.w+10,zone=h[6]||0
  if(!avenue||h[7])continue
  let pc=[2,3,6,9,12].includes(zone)?.8:.45
  if(hh(i,7)>=pc)continue
  let k=h[2]*h[3]>=380&&h[2]<60&&h[3]<60&&hh(i,8)<.55?1:0
  let c=curbOf(i);if(c)addPlace(c[0],c[1],k,i)
 }
 // ---------- moradores ----------
 const hFirst=new Uint32Array(Hn+1),cFirst=new Uint32Array(Hn+1)
 let N=0,C=0
 for(let i=0;i<Hn;i++){
  let bld=homes[i][5]>=4
  hFirst[i]=N;cFirst[i]=C
  N+=bld?20+floor(hh(i,2)*11):4+(hh(i,2)<.5?0:1)
  C+=bld?5+floor(hh(i,3)*6):1+(hh(i,3)<.45?1:0)
 }
 hFirst[Hn]=N;cFirst[Hn]=C
 const rHome=new Uint32Array(N),rAge=new Uint8Array(N),rRole=new Uint8Array(N),rCar=new Int16Array(N).fill(-1)
 for(let i=0;i<Hn;i++){
  let n0=hFirst[i],n=hFirst[i+1]-n0,cars=cFirst[i+1]-cFirst[i],bld=homes[i][5]>=4,carNext=0,drivers=[]
  for(let k=0;k<n;k++){
   let r=n0+k;rHome[r]=i
   let kk=bld?k%4:k,a=hh(i,k,11),age
   if(kk<2)age=24+floor(a*44)
   else{let b=hh(i,k,12);age=b<.4?1+floor(a*17):b<.6?18+floor(a*12):b<.82?30+floor(a*35):65+floor(a*25)}
   rAge[r]=age
   let role=age<6?0:age<18?1:age<25?(hh(i,k,14)<.45?2:3):age<65?(hh(i,k,14)<.8?3:4):5
   if(role===3&&hh(i,k,15)<.025)role=6
   rRole[r]=role
   if(age>=18&&age<=78&&hh(i,k,13)<.7)drivers.push(r)
  }
  drivers.sort((u,v)=>(rRole[v]===6?9:rRole[v]===3?2:rRole[v]===2?1:0)-(rRole[u]===6?9:rRole[u]===3?2:rRole[u]===2?1:0))
  for(let r of drivers){if(carNext>=cars)break;rCar[r]=carNext++}
 }
 // ---------- escolas onde há crianças (uma grade de 800 m) ----------
 const SG=800,kidCell=new Map,schType=new Int8Array(N).fill(-1)
 for(let r=0;r<N;r++){
  let a=rAge[r],i=rHome[r],h=homes[i],ty=-1
  if(a<=3){if(hh(r,120)<.35)ty=0}
  else if(a<=17){ty=!h[7]&&hh(i,121)<.16?3:a<=14?1:2}
  if(ty<0)continue
  schType[r]=ty
  let key=floor(h[0]/SG)+','+floor(h[1]/SG)+':'+ty;kidCell.set(key,(kidCell.get(key)||0)+1)
 }
 const schools=[]
 // candidatos: casas grandes, sem ser favela nem comércio
 const candCell=new Map
 for(let i=0;i<Hn;i++){let h=homes[i];if(h[7]||isPlace[i]||h[5]>3||h[2]*h[3]<90)continue;let key=floor(h[0]/SG)+','+floor(h[1]/SG);if(!candCell.has(key))candCell.set(key,[]);candCell.get(key).push(i)}
 for(let l of candCell.values())l.sort((a,b)=>homes[b][2]*homes[b][3]-homes[a][2]*homes[a][3])
 for(let [key,n] of kidCell){
  let [cell,ty]=key.split(':'),T=SCH[+ty],need=Math.ceil(n/(T.cap*T.sh.length)),l=candCell.get(cell)
  if(!l){let [gx,gz]=cell.split(',').map(Number);for(let a=-1;a<=1&&!l;a++)for(let b=-1;b<=1&&!l;b++)l=candCell.get((gx+a)+','+(gz+b))}
  if(!l)continue
  for(let j=0;j<need&&l.length;j++){
   let i=l.splice(floor(hh(schools.length,9)*min(l.length,6)),1)[0],c=curbOf(i);if(!c)continue
   let p=addPlace(c[0],c[1],2,i)
   schools.push({p,ty:+ty,used:T.sh.map(()=>0),i})
  }
 }
 // ---------- grandes lugares da Ilha ----------
 const POI={cocota:4,plaza:3,luso:6,ajuda:7,galeao:5,aviao:8,bica:9,zumbi:9,bandeira:9,pitang:9,ribeira:9,monero:8,bancarios:8,jg:8,paranapua:8,dende:8,cacuia:8,galeaoEstr:8}
 let poiIdx={}
 for(let id in POI){try{let p=spot(id);poiIdx[id]=addPlace(p.X,p.Z,POI[id],-1-Object.keys(poiIdx).length)}catch(e){}}
 // hospital, polo naval, base aérea: perto dos lugares conhecidos, na rua mais próxima
 const onRoad=(X,Z)=>{let q=near(X,Z);return q.s?[q.X,q.Z]:[X,Z]}
 try{let p=spot('cacuia'),a=onRoad(p.X+180,p.Z+140);poiIdx.hospital=addPlace(a[0],a[1],10,-50)}catch(e){}
 try{let p=spot('ribeira'),a=onRoad(p.X+120,p.Z-60);poiIdx.naval=addPlace(a[0],a[1],11,-51)}catch(e){}
 try{let p=spot('galeao'),a=onRoad(p.X+700,p.Z-420);poiIdx.base=addPlace(a[0],a[1],11,-52)}catch(e){}
 // saída da Ilha: a ponta da Linha Vermelha mais longe do centro da Ilha
 {let cx=0,cz=0;for(let k=0;k<Hn;k+=50){cx+=homes[k][0];cz+=homes[k][1]}cx/=Hn/50;cz/=Hn/50
  let best=null,bd=-1;for(let s of streets)if(s.name==='Linha Vermelha')for(let [X,Z] of [[s.x,s.z],[s.X,s.Z]]){let d=hypot(X-cx,Z-cz);if(d>bd){bd=d;best=[X,Z]}}
  if(best)poiIdx.saida=addPlace(best[0],best[1],12,-53)}
 // v11: centros de emprego da própria Ilha
 for(let [id,sp,dx,dz,k] of BIG11){try{let p=spot(sp),a=onRoad(p.X+dx,p.Z+dz);poiIdx[id]=addPlace(a[0],a[1],k,-60-Object.keys(poiIdx).length)}catch(e){}}
 let Pn=px.length
 const PX=new Float32Array(px),PZ=new Float32Array(pz),PK=new Uint8Array(pk),PH=new Int32Array(ph)
 const GS=300,pg=new Map
 for(let p=0;p<Pn;p++){let key=floor(PX[p]/GS)+','+floor(PZ[p]/GS);if(!pg.has(key))pg.set(key,[]);pg.get(key).push(p)}
 let byKind=[];for(let k=0;k<13;k++)byKind[k]=[];for(let p=0;p<Pn;p++)byKind[PK[p]].push(p)
 const farCache=new Map
 function nearPlaces(X,Z,kinds,R,maxN){
  let gx=floor(X/GS),gz=floor(Z/GS)
  if(R>600){
   let key=gx+','+gz+':'+kinds.join('.'),l=farCache.get(key)
   if(!l){let cx=(gx+.5)*GS,cz=(gz+.5)*GS,all=[];for(let k of kinds)for(let p of byKind[k])all.push([hypot(PX[p]-cx,PZ[p]-cz),p]);all.sort((u,v)=>u[0]-v[0]);l=all.slice(0,10).map(v=>v[1]);farCache.set(key,l)}
   let out=[];for(let p of l){let d=hypot(PX[p]-X,PZ[p]-Z);if(d<R)out.push([d,p])}
   out.sort((u,v)=>u[0]-v[0]);return out.slice(0,maxN||6).map(v=>v[1])
  }
  let out=[],n=Math.ceil(R/GS)
  for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){let l=pg.get((gx+a)+','+(gz+b));if(l)for(let p of l)if(kinds.includes(PK[p])){let d=hypot(PX[p]-X,PZ[p]-Z);if(d<R)out.push([d,p])}}
  out.sort((u,v)=>u[0]-v[0]);return out.slice(0,maxN||6).map(v=>v[1])
 }
 // ---------- empregadores e vagas ----------
 const empP=[],empET=[],empCap=[],placeEmp=new Int32Array(Pn).fill(-1)
 const addEmp=(p,et,cap)=>{placeEmp[p]=empP.length;empP.push(p);empET.push(ETK.indexOf(et));empCap.push(max(1,cap|0))}
 for(let p=0;p<Pn;p++){
  let k=PK[p],i=PH[p]
  if(k===0){let nm=P8.shop[floor(hh(i,52)*P8.shop.length)],et=SHOP_ET[nm]||'loja';addEmp(p,et,ET[et].n*2*(.7+hh(i,53)*.6))}
  else if(k===1){let m=floor(hh(i,51)*3);addEmp(p,'supermercado',[380,160,520][m]*(.8+hh(i,54)*.4))}
  else if(k===2){let s=schools.find(s=>s.p===p);addEmp(p,'escola',SCH[s?s.ty:1].staff)}
 }
 const big={plaza:'shopping',cocota:'barcas',galeao:'aeroporto',luso:'estadio',ajuda:'igreja',hospital:'hospital',naval:'naval',base:'base',escCocota:'escritorio',escCacuia:'escritorio',indTaua:'industria',indGaleao:'industria',univ:'universidade',facul:'universidade',prefeitura:'prefeitura',garagem:'garagem',oficinaCentral:'oficina'}
 const bigCap={facul:1500,oficinaCentral:60}
 for(let id in big)if(poiIdx[id]!==undefined)addEmp(poiIdx[id],big[id],bigCap[id]||ET[big[id]].n)
 for(let p of byKind[8])addEmp(p,'praca',ET.praca.n)
 for(let p of byKind[9])addEmp(p,'praia',ET.praia.n)
 const En=empP.length,empUsed=new Int32Array(En),EG=900,eg=new Map
 for(let e=0;e<En;e++){let p=empP[e];if(PK[p]>=3&&PK[p]!==8&&PK[p]!==9)continue;let key=floor(PX[p]/EG)+','+floor(PZ[p]/EG);if(!eg.has(key))eg.set(key,[]);eg.get(key).push(e)}
 const empOf={};for(let id in big)if(poiIdx[id]!==undefined)empOf[id]=placeEmp[poiIdx[id]]
 // ---------- quem trabalha onde ----------
 const rJob=new Int32Array(N).fill(JOB_NONE),rTitle=new Int16Array(N).fill(-1),rSal=new Uint16Array(N),rShift=new Int8Array(N).fill(-1),rSchool=new Int16Array(N).fill(-1),rSchSh=new Int8Array(N)
 const pickTitle=(et,salt)=>{let l=ET[et].t,tw=l.reduce((a,b)=>a+b[3],0),u=salt*tw;for(let a of l){u-=a[3];if(u<=0)return a.id}return l[l.length-1].id}
 const setJob=(r,job,et,day)=>{
  let ti=pickTitle(et,hh(r,210,day)),T=TT[ti]
  rJob[r]=job;rTitle[r]=ti;rShift[r]=T.sh[floor(hh(r,211,day)*T.sh.length)];rSal[r]=Math.round(T.sal*(.85+hh(r,212,day)*.35)/10)
 }
 const BIGP=[['galeao',.17],['naval',.032],['base',.021],['hospital',.017],['plaza',.028],['escCocota',.053],['escCacuia',.053],['indTaua',.048],['indGaleao',.048],['univ',.021],['facul',.008],['prefeitura',.015],['garagem',.008],['luso',.005],['cocota',.001]]
 const workers=[];for(let r=0;r<N;r++)if(rRole[r]===3||rRole[r]===6)workers.push(r)
 workers.sort((a,b)=>hh(a,199)-hh(b,199))
 let freeE=null
 const tryEmp=(e)=>{if(e===undefined||e<0||empUsed[e]>=empCap[e])return false;empUsed[e]++;return true}
 for(let r of workers){
  if(rRole[r]===6){rJob[r]=JOB_AUTO;setJob(r,JOB_AUTO,'taxi',0);rJob[r]=JOB_AUTO;continue}
  let u=hh(r,200)
  if(u<.09){rJob[r]=JOB_NONE;continue}
  if(u<.20){setJob(r,JOB_AUTO,'auto',0);continue}
  let h=homes[rHome[r]],v=hh(r,201),e=-1
  const bigTry=(id)=>{let x=empOf[id];if(tryEmp(x))e=x}
  {let acc=0;for(let [id,pr] of BIGP){acc+=pr;if(v<acc){bigTry(id);break}}}
  if(e<0){
   let gx=floor(h[0]/EG),gz=floor(h[1]/EG)
   for(let k=0;k<10&&e<0;k++){let a=floor(hh(r,203,k)*3)-1,b=floor(hh(r,204,k)*3)-1,l=eg.get((gx+a)+','+(gz+b));if(!l)continue;let c=l[floor(hh(r,205,k)*l.length)];if(tryEmp(c))e=c}
  }
  if(e>=0){setJob(r,e,ETK[empET[e]],0);continue}
  if(freeE===null){freeE=[];for(let k=0;k<empCap.length;k++)if(empUsed[k]<empCap[k])freeE.push(k)}
  for(let k=0;k<6&&e<0&&freeE.length;k++){let i=floor(hh(r,207,k)*freeE.length),c=freeE[i];if(tryEmp(c))e=c;else{freeE[i]=freeE[freeE.length-1];freeE.pop()}}
  if(e>=0){setJob(r,e,ETK[empET[e]],0);continue}
  rJob[r]=JOB_NONE
 }
 // ---------- matrícula: escola mais próxima com vaga, no turno possível ----------
 const byType=[[],[],[],[]];for(let s=0;s<schools.length;s++)byType[schools[s].ty].push(s)
 const kids=[];for(let r=0;r<N;r++)if(schType[r]>=0)kids.push(r)
 kids.sort((a,b)=>hh(a,130)-hh(b,130))
 for(let r of kids){
  let ty=schType[r],h=homes[rHome[r]],T=SCH[ty],l=byType[ty].map(s=>[hypot(PX[schools[s].p]-h[0],PZ[schools[s].p]-h[1]),s]).sort((a,b)=>a[0]-b[0])
  let pref=T.sh.length>1?(rAge[r]<=8||ty===2?(hh(r,131)<.6?0:1):(hh(r,131)<.45?0:1)):0
  for(let [d,s] of l){let S=schools[s],done=false;for(let sh of [pref,1-pref]){if(sh>=T.sh.length)continue;if(S.used[sh]<T.cap){S.used[sh]++;rSchool[r]=s;rSchSh[r]=sh;done=true;break}}if(done)break}
 }
 // ---------- rotinas: cada um com seu horário ----------
 const OUT=3,oWk=new Uint8Array(N*OUT),oPlace=new Int32Array(N*OUT).fill(-1),oGo=new Uint16Array(N*OUT),oBack=new Uint16Array(N*OUT),oMode=new Uint8Array(N*OUT),oOut=new Uint8Array(N*OUT)
 const homeOv=new Map
 const hOf=(r)=>{let v=homeOv.get(r);return v===undefined?rHome[r]:v}
 function plan(r,day=0){
  let i=hOf(r),h=homes[i],X=h[0],Z=h[1],role=rRole[r],o=r*OUT,ob=0,age=rAge[r]
  for(let j=0;j<OUT;j++){oPlace[o+j]=-1;oMode[o+j]=0;oOut[o+j]=0;oWk[o+j]=ALL}
  let wk=ALL
  const out=(place,arr,back,outdoor,mode)=>{
   if(!(place>=0)||ob>=OUT)return
   let d=hypot(PX[place]-X,PZ[place]-Z),car=rCar[r]>=0&&!(POP&&POP.carGone&&POP.carGone.has(r))
   if(!mode){
    if(role===6)mode=2
    else if(age<18)mode=d<1200?1:3
    else if(car&&d>(age>=60?250:380))mode=2
    else if(d<(age>=65?600:900))mode=1
    else mode=3
   }
   let dep=arr-durOf(mode,d)
   back=max(back,arr+15)
   oPlace[o+ob]=place;oGo[o+ob]=(((dep|0)%1440)+1440)%1440;oBack[o+ob]=(((back|0)%1440)+1440)%1440;oMode[o+ob]=mode;oOut[o+ob]=outdoor?1:0;oWk[o+ob]=wk;ob++
  }
  const pick=(kinds,R,salt)=>{let l=nearPlaces(X,Z,kinds,R,5);return l.length?l[floor(hh(r,salt,day%7)*l.length)]:-1}
  let u1=hh(r,21),u2=hh(r,22),u3=hh(r,23),u4=hh(r,24,day%7)
  // escola: entra e sai no horário do turno (os pequenos vão com um adulto)
  if(rSchool[r]>=0){
   let S=schools[rSchool[r]],T=SCH[S.ty],sh=T.sh[rSchSh[r]]
   wk=WD5;out(S.p,sh[0]-5-u2*15,sh[1]+u3*10);wk=ALL
   if(age>=8&&u4<.3)out(pick([8,9],1500,32),(sh[1]<13*60?15*60:18*60+20)+u2*50,(sh[1]<13*60?17*60:19*60+40)+u3*40,true)
   return
  }
  if(role===0)return
  if(role===2){
   let fd=u1<.68
   wk=WD5;out(fd?poiIdx.univ:poiIdx.facul,(u2<.7?8*60:u2<.9?13*60:18*60+30)-25,(u2<.7?16*60:u2<.9?18*60+20:22*60+30)+u3*30,false);wk=ALL
   if(u4<.3)out(pick([8,9,6],2500,33),19*60+u2*40,21*60+u3*90,true)
   else if(u4<.42)out(pick([0],1800,48),21*60+30+u2*90,23*60+50+u3*200)
   return
  }
  if(role===3||role===6){
   let job=rJob[r],sh=rShift[r]>=0?SHIFT[rShift[r]]:null
   if(job===JOB_NONE){
    // desempregado: sai para procurar emprego e entregar currículo
    wk=WD6;out(u1<.5?poiIdx.plaza:pick([0,1],2500,49),9*60+u2*90,11*60+30+u3*60);wk=ALL
    if(u4<.4)out(pick([8,9],1500,50),15*60+u2*60,17*60+u3*60,true)
    return
   }
   if(job===JOB_AUTO&&role!==6){
    if(u4<.5)out(pick([1,0],1500,51),10*60+u2*240,11*60+u2*240+u3*40)
    if(u3<.3)out(pick([8,9,6],2000,52),18*60+30+u2*60,20*60+u3*60,true)
    return
   }
   let w,early=10+u2*20
   if(role===6)w=[poiIdx.cocota,poiIdx.galeao,poiIdx.plaza][floor(u1*3)]
   else if(job===JOB_PONTE){w=poiIdx.saida;early=40+u2*30}
   else if(job===JOB_BARCAS){w=poiIdx.cocota;early=35+u2*20}
   else w=empP[job]
   let s0=sh[0],s1=sh[1];if(s1<s0)s1+=1440
   let mode=job===JOB_PONTE?(rCar[r]>=0&&hh(r,206)<.8?2:3):0
   wk=workDays(r,role===6?'taxi':job>=0?ETK[empET[job]]:'auto')
   out(w,s0-early,s1+(job===JOB_PONTE||job===JOB_BARCAS?40:3)+u3*12,false,mode)
   // depois do trabalho: mercado, praça ou bar
   let end=s1%1440
   if(end>=12*60&&end<=20*60){
    if(u4<.25)out(pick([1,0],1200,37),end+40+u2*40,end+70+u2*60)
    else if(u4<.45)out(pick([8,9,6],2200,38),max(end+60,19*60)+u2*45,max(end+150,20*60+30)+u3*80,true)
    else if(age<40&&u4<.55)out(pick([0],1800,47),21*60+u2*100,23*60+40+u3*210)
   }else if(end<12*60&&u4<.4)out(pick([1,0],1500,46),11*60+u2*120,12*60+u2*120+u3*40)
   return
  }
  if(role===4){
   out(pick([1,0],1500,39),8*60+30+u1*150,9*60+40+u1*150+u2*50)
   if(u2<.5)out(pick([1],4000,43),11*60+u3*120,12*60+u3*120+u4*50)
   if(u3<.55)out(pick([8,9,7],1500,40),15*60+30+u2*90,17*60+u4*90,true)
   return
  }
  if(role===5){
   out(pick([0],900,41),6*60+20+u1*180,7*60+u1*180+u2*50,u3<.4)
   if(u2<.35)out(pick([1],4000,44),10*60+u3*150,11*60+u3*150+u4*40)
   if(u4<.6)out(pick([8,9,7],1200,42),15*60+u2*120,16*60+30+u2*120+u3*60,true)
  }
 }
 for(let r=0;r<N;r++)plan(r)
 // ---------- índices ----------
 const B=144,bucket=[];for(let b=0;b<B;b++)bucket[b]=[]
 for(let r=0;r<N;r++)for(let j=0;j<OUT;j++){let o=r*OUT+j;if(oPlace[o]<0||oMode[o]===0)continue
  bucket[floor(oGo[o]/10)].push(o*2);bucket[floor(oBack[o]/10)].push(o*2+1)}
 const buckets=bucket.map(b=>Int32Array.from(b))
 const atPlace=new Map,carAt=new Map
 for(let o=0;o<N*OUT;o++){if(oPlace[o]<0)continue;let p=oPlace[o]
  if(oOut[o]){if(!atPlace.has(p))atPlace.set(p,[]);atPlace.get(p).push(o)}
  if(oMode[o]===2){if(!carAt.has(p))carAt.set(p,[]);carAt.get(p).push(o)}}
 POP={oWk,setJob,tryEmp,eg,EG,pickTitle,workers,PX,PZ,PK,PH,Pn,nearPlaces,byKind,poiIdx,hFirst,cFirst,rHome,rAge,rRole,rCar,oPlace,oGo,oBack,oMode,oOut,OUT,N,C,buckets,atPlace,carAt,pRoad:new Map,
  rJob,rTitle,rSal,rShift,rSchool,rSchSh,schools,empP,empET,empCap,empUsed,placeEmp,En,homeOv,plan,extra:[],
  carGone:new Set,carOv:new Map,news:[],changes:new Map,
  active:new Map,done:new Set,lent:new Set,routes:new Map,scan:0,tick:0,prevMin:CLK.min,firstPass:true,ms:0,astar:0}
 for(let b=0;b<B;b++)POP.extra.push([])
 POP.initMs=Math.round(performance.now()-T0)
 return POP
}
function today(o){let w=POP.oWk[o];return w===255?trabalha(floor(o/POP.OUT),CLK.day):(w>>dow())&1}
function homeOf(r){let v=POP.homeOv.get(r);return v===undefined?POP.rHome[r]:v}
// refaz a rotina de alguém (mudou de emprego, de casa...) e põe as novas saídas no índice
function replan(r){
 let P=POP;P.plan(r,CLK.day)
 for(let j=0;j<P.OUT;j++){let o=r*P.OUT+j;if(P.oPlace[o]<0)continue
  P.extra[floor(P.oGo[o]/10)].push(o*2);P.extra[floor(P.oBack[o]/10)].push(o*2+1)
  let p=P.oPlace[o]
  if(P.oOut[o]){if(!P.atPlace.has(p))P.atPlace.set(p,[]);P.atPlace.get(p).push(o)}
  if(P.oMode[o]===2){if(!P.carAt.has(p))P.carAt.set(p,[]);P.carAt.get(p).push(o)}}
}
// ---------- identidade de cada morador ----------
function popName(r){
 let P=POP,i=P.rHome[r],k=r-P.hFirst[i],fem=hh(i,k,16)<.52,sur=P8.s[floor(hh(i,17)*P8.s.length)],sur2=P8.s[floor(hh(i,k,18)*P8.s.length)]
 let first=(fem?P8.f:P8.m)[floor(hh(i,k,19)*(fem?P8.f:P8.m).length)]
 return {first,full:first+' '+(sur2!==sur&&hh(i,k,20)<.5?sur2+' ':'')+sur,fem}
}
function homeStreet(i){let h=city.homes[i],q=near(h[0],h[1]);return q.s?.name||''}
function emB(b){return /^(Praia|Freguesia|Portuguesa|Ribeira|Cidade|Ilha|Vila|Ponta)/.test(b)?'na ':/^Pitangueiras/.test(b)?'nas ':/^Bancários/.test(b)?'nos ':'no '}
function popAddress(r){
 let P=POP,i=homeOf(r),h=city.homes[i],k=r-P.hFirst[P.rHome[r]],st=homeStreet(i),num=10+floor(hh(i,30)*980)
 let bairro=districts[h[6]]?.[0]||'Ilha do Governador'
 let where=(st?st:'rua sem nome')+', '+num,prep=!st?'numa ':/^(Largo|Beco|Caminho|Morro|Parque|Conjunto|Condomínio)/.test(st)?'no ':'na '
 if(h[5]>=4)where+=', apartamento '+((floor(k/4)%max(1,h[5]-1)+1)*100+(k%4)+1)
 return {where,bairro,bld:h[5]>=4,prep,st}
}
function placeName(p){
 let P=POP,k=P.PK[p]
 if(P.special&&P.special.has(p))return P.special.get(p).art+P.special.get(p).name
 if(k>=3){for(let id in P.poiIdx)if(P.poiIdx[id]===p)return {cocota:'as Barcas do Cocotá',plaza:'o Ilha Plaza',luso:'o Estádio Luso-Brasileiro',ajuda:'a igreja de N. Sra. da Ajuda',galeao:'o Aeroporto do Galeão',aviao:'a Praça do Avião',bica:'a Praia da Bica',zumbi:'a Praia do Zumbi',bandeira:'a Praia da Bandeira',pitang:'a Praia das Pitangueiras',ribeira:'a Praia da Ribeira',monero:'a praça do Moneró',bancarios:'a praça dos Bancários',jg:'a praça do Jardim Guanabara',paranapua:'a praça da Paranapuã',dende:'a praça do Dendê',cacuia:'a praça da Cacuia',galeaoEstr:'a praça da Estrada do Galeão',hospital:'o Hospital Municipal Paulino Werneck',naval:'o Polo Naval da Ribeira',base:'a Base Aérea do Galeão',saida:'a Linha Vermelha',...BIG11_NAME}[id]||'um lugar da Ilha'}
 let i=P.PH[p],st=i>=0?homeStreet(i):''
 if(k===2){let S=P.schools.find(s=>s.p===p),ty=S?S.ty:1;return (ty>=2?'o ':'a ')+SCH[ty].n+' '+P8.school[floor(hh(i,50)*P8.school.length)]}
 let n=k===1?P8.market[floor(hh(i,51)*3)]:P8.shop[floor(hh(i,52)*P8.shop.length)]
 return (['Padaria','Farmácia','Lanchonete','Loja de roupas','Oficina','Papelaria','Academia','Ótica','Loja de material de construção','Sorveteria','Barbearia','Clínica'].includes(n)?'a ':'o ')+n+(st?' da '+st:'')
}
// o que a pessoa faz da vida (cargo, local, salário)
function jobInfo(r){
 let P=POP,j=P.rJob[r],ti=P.rTitle[r],age=P.rAge[r],role=P.rRole[r]
 if(P.rSchool[r]>=0){let S=P.schools[P.rSchool[r]],sh=SCH[S.ty].sh[P.rSchSh[r]];return {txt:(age<=3?'Fica n':'Estuda n')+placeName(S.p),place:S.p,shift:sh,kid:true}}
 if(role===0)return {txt:'Fica em casa com a família'}
 if(role===2)return {txt:'Faz faculdade n'+placeName(P.oPlace[r*P.OUT]===P.poiIdx.facul?P.poiIdx.facul:P.poiIdx.univ)}
 if(role===4)return {txt:'Cuida da casa'}
 if(role===5)return {txt:'Aposentad'+(popName(r).fem?'a':'o')}
 if(j===JOB_NONE)return {txt:'Desempregad'+(popName(r).fem?'a':'o')+', procurando emprego',none:true}
 let T=TT[ti],sh=SHIFT[P.rShift[r]],sal=P.rSal[r]*10
 let where=j>=0?placeName(P.empP[j]):j===JOB_PONTE?'fora da Ilha (vai pela Linha Vermelha)':j===JOB_BARCAS?'fora da Ilha (vai de barca)':'por conta própria'
 return {txt:T.n+(j>=0?' n'+where:j===JOB_AUTO?'':' '+where),title:T.n,place:j>=0?P.empP[j]:null,shift:sh,sal,where}
}
function brl(v){return 'R$ '+Math.round(v).toLocaleString('pt-BR')}
function carOf(r){
 let P=POP,i=P.rHome[r],s=P.rCar[r];if(s<0||P.carGone.has(r))return null
 let ov=P.carOv.get(r);if(ov)return {kind:ov.kind,color:ov.color,id:P.cFirst[i]+s,year:ov.year}
 if(P.rRole[r]===6)return {kind:6,color:0xffffff,id:P.cFirst[i]+s}
 let u=hh(i,s,60),kind=u<.2?1:u<.4?2:u<.56?3:u<.7?4:u<.78?8:u<.85?9:u<.91?7:u<.95?12:11
 let color=[7].includes(kind)?0xffffff:kind===12?[0xf2f2f0,0xd9d4c4,0xbfc4c8,0xe8d9a0][floor(hh(i,s,61)*4)]:kind===9||kind===11?[0xd23a1f,0x2a6fae,0xe6c229,0x2f8f5a,0x1a1a1a,0xf2f2f0][floor(hh(i,s,61)*6)]:vehicleColours[floor(hh(i,s,61)*vehicleColours.length)]
 return {kind,color,id:P.cFirst[i]+s}
}
// pernas da viagem: o = índice da saída, leg = 0 ida / 1 volta
// vaga fixa de cada carro perto do destino (sempre a mesma, todo dia)
function placeRoad(p){
 let P=POP;if(P.pRoad.has(p))return P.pRoad.get(p)
 let X=P.PX[p],Z=P.PZ[p];rtInit();let r=nearOK(X,Z),c=null
 if(r&&r.drive.length){
  let e=r.drive.find(e=>(X-e.x)*e.c-(Z-e.z)*e.s>0)||r.drive[0]
  c={e,u0:cl((X-e.x)*e.s+(Z-e.z)*e.c,0,r.len),nS:P.PK[p]>=3?16:P.PK[p]===1?8:4}
 }
 P.pRoad.set(p,c);return c
}
function parkSpot(o,alt){
 let P=POP,p=P.oPlace[o],c=placeRoad(p);if(!c)return null
 let r=c.e.r,slot=floor(hh(o,alt?92:91)*c.nS),u=cl(c.u0+(slot-(c.nS-1)/2)*6.4+(alt?3.2:0),6,max(6,r.len-7))
 // alt: em cima da calçada (meio-fio), quando as vagas da rua estão tomadas
 let [X,Z]=pointOn(c.e,u,alt?r.w+.55:r.w-.95)
 return {X,Z,a:atan2(c.e.s,c.e.c),slot:slot+(alt?1000:0),p,u,e:c.e,walk:!!alt}
}
function legEnds(o,leg){
 let P=POP,r=floor(o/P.OUT),h=city.homes[homeOf(r)],p=P.oPlace[o]
 let home=[h[0],h[1]],pl=[P.PX[p],P.PZ[p]]
 if(P.oMode[o]===2){let sp=parkSpot(o);if(sp)pl=[sp.X,sp.Z]}
 return leg?[pl,home]:[home,pl]
}
function durOf(m,len){
 // minutos da Ilha previstos para a viagem, pela distância em linha reta
 let v=m===2?8.5:1.3
 if(m===3)len=min(len,420)
 return len*1.3/v/SCHED*CLK.scale/60
}
function legDur(o,leg,len){return durOf(POP.oMode[o],len)}
// chegada prevista ao destino de uma saída
function arrOf(o){let P=POP,h=city.homes[homeOf((o/P.OUT)|0)],p=P.oPlace[o];return P.oGo[o]+durOf(P.oMode[o],hypot(P.PX[p]-h[0],P.PZ[p]-h[1]))}
// now está entre a e b (minutos, com a virada da meia-noite)
function inSpan(now,a,b){a=((a%1440)+1440)%1440;b=((b%1440)+1440)%1440;if(b<a)b+=1440;if(now<a)now+=1440;return now>=a&&now<b}
// ---------- rotas: carros preferem as vias principais; pedestres, o caminho mais curto ----------
var RT=null
function rtInit(){
 if(RT)return RT
 let id=new Map,nx=[],nz=[],out=[],walk=[]
 const nid=(k,X,Z)=>{let v=id.get(k);if(v===undefined){v=nx.length;id.set(k,v);nx.push(X);nz.push(Z);out.push([]);walk.push([])}return v}
 for(let r of streets){
  let a=nid(r.x+','+r.z,r.x,r.z),b=nid(r.X+','+r.Z,r.X,r.Z);r.na=a;r.nb=b
  walk[a].push(r);walk[b].push(r)
  for(let e of r.drive){e.from=e.dir===1?a:b;e.to=e.dir===1?b:a;out[e.from].push(e)}
 }
 let n=nx.length
 // rede principal: ruas por onde se chega e se sai de carro (sem becos de mão única sem saída)
 let inn=[];for(let v=0;v<n;v++)inn.push([]);for(let v=0;v<n;v++)for(let e of out[v])inn[e.to].push(e)
 let big=null;for(let r of streets)if(r.drive.length&&(!big||(r.quality||1)*1e5+r.len>(big.quality||1)*1e5+big.len))big=r
 const reach=(start,adj,key)=>{let m=new Uint8Array(n),st=[start];m[start]=1;while(st.length){let v=st.pop();for(let e of adj[v]){let w=e[key];if(!m[w]){m[w]=1;st.push(w)}}}return m}
 let fw=reach(big.na,out,'to'),bw=reach(big.na,inn,'from')
 for(let r of streets)r.ok=r.drive.some(e=>fw[e.from]&&bw[e.to])
 RT={id,nx:Float32Array.from(nx),nz:Float32Array.from(nz),out,walk,n,g:new Float64Array(n),st:new Int32Array(n),prev:new Array(n),stamp:0}
 return RT
}
function nearOK(X,Z){
 let q=near(X,Z);if(q.s&&q.s.ok)return q.s
 let best=null,bd=1e9
 for(let R of [60,160])if(!best)region(X,Z,R,c=>c.paths.forEach(r=>{if(!r.ok)return;let u=cl((X-r.x)*r.sin+(Z-r.z)*r.cos,0,r.len),d=hypot(X-r.x-r.sin*u,Z-r.z-r.cos*u);if(d<bd){bd=d;best=r}}))
 return best
}
const SPD=[7,7.5,12.5,16]
function vlim(r){
 if(r.vl)return r.vl
 let v=r.name==='Linha Vermelha'?90:r.quality===3?60:r.quality===2?(/^(Praia|Rua) /.test(r.name||'')?40:50):(favelaAt((r.x+r.X)/2,(r.z+r.Z)/2)?20:30)
 return r.vl=v
}
// velocidade média realista em cada rua (um pouco abaixo do limite)
function vms(r){return r.vm||(r.vm=vlim(r)/3.6*.86)}
function heapPush(H,f,v){H.push([f,v]);let i=H.length-1;while(i>0){let p=(i-1)>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}}
function heapPop(H){let top=H[0],last=H.pop();if(H.length){H[0]=last;let i=0;for(;;){let l=2*i+1,r=l+1,m=i;if(l<H.length&&H[l][0]<H[m][0])m=l;if(r<H.length&&H[r][0]<H[m][0])m=r;if(m===i)break;[H[m],H[i]]=[H[i],H[m]];i=m}}return top}
// rota de carro: de um ponto (na rua mais próxima) até outro
function carRoute(A,Bp){
 let R=rtInit(),ra=nearOK(A[0],A[1]),rb=nearOK(Bp[0],Bp[1]);if(!ra||!rb)return null
 let ua=cl((A[0]-ra.x)*ra.sin+(A[1]-ra.z)*ra.cos,0,ra.len),ub=cl((Bp[0]-rb.x)*rb.sin+(Bp[1]-rb.z)*rb.cos,0,rb.len)
 let stamp=++R.stamp,H=[],best=Infinity,bestEnd=null,gx=Bp[0],gz=Bp[1]
 const uOn=(e,u)=>e.dir===1?u:e.r.len-u
 const goalCost=(e)=>{let du=cl(uOn(e,ub),6,max(6,e.r.len-7));return du/vms(e.r)}
 // mesma rua e na frente: rota direta
 for(let e of ra.drive){
  let u0=uOn(e,ua)
  if(ra===rb&&uOn(e,ub)>u0+8){return {edges:[e],u0,du:cl(uOn(e,ub),6,max(6,e.r.len-7)),len:uOn(e,ub)-u0}}
  let c=(e.r.len-u0)/vms(e.r)
  if(R.st[e.to]!==stamp||c<R.g[e.to]){R.st[e.to]=stamp;R.g[e.to]=c;R.prev[e.to]={e,p:null,u0};heapPush(H,c+hypot(R.nx[e.to]-gx,R.nz[e.to]-gz)/14,e.to)}
 }
 let it=0
 while(H.length&&it<30000){
  let [f,v]=heapPop(H);it++
  if(f>=best)break
  let g=R.g[v]
  for(let e of R.out[v]){
   let pe=R.prev[v].e;if(e.r===pe.r)continue
   if(e.r===rb){let c=g+goalCost(e);if(c<best){best=c;bestEnd={e,from:v}}}
   let c=g+e.r.len/vms(e.r)+.6
   if(R.st[e.to]!==stamp||c<R.g[e.to]){R.st[e.to]=stamp;R.g[e.to]=c;R.prev[e.to]={e,p:v};heapPush(H,c+hypot(R.nx[e.to]-gx,R.nz[e.to]-gz)/14,e.to)}
  }
 }
 POP&&(POP.astar+=it)
 if(!bestEnd)return null
 let edges=[bestEnd.e],v=bestEnd.from,u0=0
 while(v!==null&&v!==undefined){let pr=R.prev[v];edges.push(pr.e);if(pr.p===null){u0=pr.u0;break}v=pr.p}
 edges.reverse()
 let len=-u0,du=cl(uOn(bestEnd.e,ub),6,max(6,bestEnd.e.r.len-7));for(let i=0;i<edges.length-1;i++)len+=edges[i].r.len;len+=du
 return {edges,u0,du,len}
}
// rota a pé: sequência de ruas
function walkRoute(A,Bp){
 let R=rtInit(),qa=near(A[0],A[1]),qb=near(Bp[0],Bp[1]);if(!qa.s||!qb.s)return null
 let ra=qa.s,rb=qb.s,ua=cl((A[0]-ra.x)*ra.sin+(A[1]-ra.z)*ra.cos,0,ra.len),ub=cl((Bp[0]-rb.x)*rb.sin+(Bp[1]-rb.z)*rb.cos,0,rb.len)
 if(ra===rb)return {roads:[ra],ua,ub,len:abs(ub-ua)}
 let stamp=++R.stamp,H=[],gx=Bp[0],gz=Bp[1],best=Infinity,bestEnd=null
 for(let [nd,c] of [[ra.na,ua],[ra.nb,ra.len-ua]]){if(R.st[nd]!==stamp||c<R.g[nd]){R.st[nd]=stamp;R.g[nd]=c;R.prev[nd]={r:ra,p:null};heapPush(H,c+hypot(R.nx[nd]-gx,R.nz[nd]-gz),nd)}}
 let it=0
 while(H.length&&it<12000){
  let [f,v]=heapPop(H);it++
  if(f>=best)break
  let g=R.g[v]
  for(let r of R.walk[v]){
   if(r===R.prev[v].r)continue
   if(r===rb){let c=g+(r.na===v?ub:r.len-ub);if(c<best){best=c;bestEnd={r,from:v}}continue}
   let w=r.na===v?r.nb:r.na,c=g+r.len
   if(R.st[w]!==stamp||c<R.g[w]){R.st[w]=stamp;R.g[w]=c;R.prev[w]={r,p:v};heapPush(H,c+hypot(R.nx[w]-gx,R.nz[w]-gz),w)}
  }
 }
 POP&&(POP.astar+=it)
 if(!bestEnd)return null
 let roads=[bestEnd.r],v=bestEnd.from
 while(v!==null&&v!==undefined){let pr=R.prev[v];roads.push(pr.r);if(pr.p===null)break;v=pr.p}
 roads.reverse()
 return {roads,ua,ub,len:best}
}
function routeFor(key,mode,A,Bp){
 let P=POP,c=P.routes.get(key);if(c!==undefined)return c
 c=mode===2?carRoute(A,Bp):walkRoute(A,Bp)
 P.routes.set(key,c);if(P.routes.size>900)P.routes.delete(P.routes.keys().next().value)
 return c
}
// ponto da rota de carro a uma distância s do início
function carAt(rt,s){
 let e=rt.edges,u=rt.u0+s
 for(let i=0;i<e.length;i++){let L=i===e.length-1?rt.du:e[i].r.len;if(u<=L||i===e.length-1)return {i,u:min(u,L)};u-=e[i].r.len}
}
// ---------- o carro segue a própria rota ----------
function routeNext(o){
 let R=o.route,i=o.ri||0
 if(R[i]!==o.e){let j=R.indexOf(o.e,i);if(j<0)return null;i=j}
 o.ri=i
 return R[i+1]||null
}
function popDrive(o,goal){
 if(o.arrived){
  let r=o.e.r;if(!o.parkedDone&&o.v<.3&&o.curb>max(0,r.w-.95-(r.one?.32*r.w:r.w*.465))-.15)parkNow(o)
  return goal
 }
 if(!o.route)return goal
 if(o.ri===o.route.length-1&&o.e===o.route[o.ri]){
  // freia para parar na porta do destino
  let left=o.destU-o.u
  goal=min(goal,max(1.2,left*.55))
  if(left<1.5){
   o.arrived=true;o.parkT=1e9;o.dest=null
   if(o.key!==undefined){POP.done.add(o.key);POP.active.delete(o.key)}
   if(o.trip>=0&&o.trip!==undefined&&POP.PK[POP.oPlace[o.trip]]===12&&o.leg===0)o.exitOk=true
   if(o.onArrive)o.onArrive(o)
  }
 }
 return goal
}
function popGone(o){
 if(o.key===undefined||!POP)return
 if(POP.active.get(o.key)===o)POP.active.delete(o.key)
 if(o.gone)POP.done.add(o.key)
}
function popClear(){if(!POP)return;POP.active.clear();POP.firstPass=true}
// ---------- relógio ----------
function popClock(dt){
 CLK.min+=dt*(typeof clkRate==='function'?clkRate():CLK.scale)/60
 // salva sozinho a cada 30 s de jogo
 if(dt>0){if(!CLK.started){CLK.started=true;saveUI()}CLK.saveT=(CLK.saveT||0)+dt;if(CLK.saveT>30){CLK.saveT=0;gameSave(false)}}
 if(CLK.min>=1440){CLK.min-=1440;CLK.day++;if(POP){POP.done.clear();POP.lent.clear();popDay()}if(typeof vidaDay==='function')vidaDay()}
 let el=$('clk');if(el){let m=floor(CLK.min),s=String(floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');if(el.textContent!==s)el.textContent=s}
}
function clockTxt(m){m=floor(m)%1440;return floor(m/60)+'h'+(m%60?String(m%60).padStart(2,'0'):'')}
// ---------- materialização: só aparece quem está mesmo a caminho ----------
const R_CAR=235,R_WALK=135
function popCounts(){let c=0,w=0;for(let o of flow)if(!o.static&&o.kind!==10&&!o.arrived)c++;for(let q of walkers)if(!(q.down>0))w++;return [c,w]}
function popTick(){
 let P=popInit();rtInit()
 let now=CLK.min,t0=performance.now()
 let [nc,nw]=popCounts()
 let wantKind=DI&&DI.want
 // varre um pedaço das saídas em andamento a cada chamada
 let cand=[],first=P.firstPass
 let b1=floor(now/10),span=first?17:3
 let lists=[],bs=[];for(let k=0;k<span;k++){let b=b1-k;if(b<0)b+=144;lists.push(P.buckets[b],P.extra[b]);bs.push(b,b)}
 if(!first){let k=P.scan++%17,b=b1-k;if(b<0)b+=144;lists=[P.buckets[b],P.extra[b],P.buckets[b1],P.extra[b1]];bs=[b,b,b1,b1]}
 const homes=city.homes,OUT=P.OUT,PX=P.PX,PZ=P.PZ
 for(let li=0;li<lists.length;li++){let L=lists[li],bk=bs[li];for(let q=0;q<L.length;q++){
  let v=L[q],o=v>>1,leg=v&1,key=v
  let dep=leg?P.oBack[o]:P.oGo[o],m=P.oMode[o]
  if(P.oPlace[o]<0||floor(dep/10)!==bk||!today(o))continue
  let el=now-dep;if(el<0)el+=1440;if(el>240)continue
  // sem alocar nada: casa e lugar direto dos vetores
  let h=homes[homeOf((o/OUT)|0)],pl=P.oPlace[o],ax0=leg?PX[pl]:h[0],az0=leg?PZ[pl]:h[1],bx0=leg?h[0]:PX[pl],bz0=leg?h[1]:PZ[pl]
  let Ld=hypot(bx0-ax0,bz0-az0)
  if(Ld>40&&hypot((ax0+bx0)/2-x,(az0+bz0)/2-t)>Ld/2+(m===2?R_CAR+80:R_WALK+60))continue
  if(m===2){let sp=parkSpot(o);if(sp){if(leg){ax0=sp.X;az0=sp.Z}else{bx0=sp.X;bz0=sp.Z}}}
  let dur=legDur(o,leg,Ld)
  if(el>dur*1.15+2)continue
  if(P.active.has(key)||P.done.has(key))continue
  let A=[ax0,az0],Bp=[bx0,bz0]
  let f=el/max(dur,.5),X=A[0]+(Bp[0]-A[0])*f,Z=A[1]+(Bp[1]-A[1])*f
  // distância do jogador ao trecho ainda por percorrer
  let ax=X-x,az=Z-t,bx=Bp[0]-X,bz=Bp[1]-Z,bl=bx*bx+bz*bz||1,s=cl(-(ax*bx+az*bz)/bl,0,1)
  let dmin=hypot(ax+bx*s,az+bz*s),R=m===2?R_CAR:R_WALK
  // só calcula a rota de quem está mesmo por perto agora (a linha reta engana um pouco: folga de 30%)
  if(dmin>R+40||hypot(ax,az)>(R+60)*1.3)continue
  let r=floor(o/P.OUT),car=m===2?carOf(r):null
  if(m===2&&(!car||P.lent.has(car.id)))continue
  cand.push({key,o,leg,f,el,dur,A,Bp,m,d:hypot(X-x,Z-t)-(car&&wantKind&&car.kind===wantKind?400:0),car})
 }}
 busCands(P,now,cand)
 cand.sort((a,b)=>a.d-b.d)
 P.scanMs=performance.now()-t0;P.scanMax=max(P.scanMax||0,P.scanMs)
 let t1=performance.now()
 for(let c of cand){
  if(performance.now()-t1>(first?120:2.2))break
  if(c.m===2&&nc>=36||c.m!==2&&nw>=44)continue
  if(c.m===2){if(spawnCarLeg(c,first))nc++}
  else if(spawnWalkLeg(c,first))nw++
 }
 if(wantKind&&!first)errand(P,wantKind)
 if(P.tick%8===4||first)parkedPresence(P,now,first)
 if(P.tick%8===6||first)homeCars(P,now,first)
 // gente ao ar livre: praças, praias e porta da padaria
 if(P.tick++%8===0||first)presence(P,now,first)
 P.firstPass=false
 P.prevMin=now
 P.ms=performance.now()-t0
}
function spawnCarLeg(c,first){
 let P=POP,D=P.dbg||(P.dbg={try:0,noRoute:0,far:0,seen:0,near:0,coll:0,ok:0});D.try++
 let rt=routeFor(c.rk!==undefined?c.rk:c.key,2,c.A,c.Bp);if(!rt){D.noRoute++;return false}
 let s=rt.len*min(1,c.f),at=carAt(rt,s)
 // no começo da viagem o carro sai da garagem, na rua de casa
 let start=c.el<1.5&&s<20
 let e=rt.edges[at.i],[X,Z]=pointOn(e,at.u,0),d=hypot(X-x,Z-t)
 if(d>R_CAR){D.far++;return false}
 if(!start&&!first&&(d<55||v6seen(X,Z))){D.seen++;return false}
 if(start&&d<7){D.near++;return false}
 let pk=c.leg===1&&c.o>=0?P.active.get('pk'+c.o):null
 for(let q of flow)if(q!==pk&&q.x!==undefined&&hypot(q.x-X,q.z-Z)<q.len+fleet[c.car.kind].l+4){D.coll++;return false}
 if(pk){let i=flow.indexOf(pk);if(i>=0)flow.splice(i,1);P.active.delete('pk'+c.o)}
 // saindo de casa: o carro estacionado na porta é o mesmo que sai
 if(c.leg===0&&c.o>=0){let r=floor(c.o/P.OUT),hc=P.active.get('hc'+r);if(hc){let i=flow.indexOf(hc);if(i>=0)flow.splice(i,1);P.active.delete('hc'+r)}}
 D.ok++
 let o={e,u:at.u,kind:c.car.kind,v:start?0:7+hh(c.key,3)*3,len:fleet[c.car.kind].l,color:c.car.color,stall:0,dwell:start?1.5:0,
  route:rt.edges,ri:at.i,destU:rt.du,key:c.key,res:c.res!==undefined?c.res:c.o>=0?floor(c.o/P.OUT):undefined,carId:c.car.id,trip:c.o,leg:c.leg,line:c.line}
 o.next=nextLink(o);aimCar(o,0);flow.push(o);v6spawned(o);o.dest=null
 if(start){let r=e.r,base0=r.one?.32*r.w:r.w*.465;o.curb=max(0,r.w-.95-base0)}
 P.active.set(c.key,o)
 return true
}
function doorOf(i){
 let h=city.homes[i],q=near(h[0],h[1]);if(!q.s)return [h[0],h[1]]
 let dx=q.X-h[0],dz=q.Z-h[1],dl=hypot(dx,dz)||1,c=cos(h[4]),s=sin(h[4])
 let ext=abs(dx/dl*c+dz/dl*s)*h[2]/2+abs(dz/dl*c-dx/dl*s)*h[3]/2
 let k=min(dl,ext+.4);return [h[0]+dx/dl*k,h[1]+dz/dl*k]
}
function spawnWalkLeg(c,first){
 let P=POP,r=floor(c.o/P.OUT)
 let A=c.leg?c.A:doorOf(homeOf(r)),Bp=c.leg?doorOf(homeOf(r)):c.Bp
 if(c.m===3){
  // vai de ônibus: caminha até o ponto mais próximo e espera lá
  let st=busStopNear(c.leg?Bp:A);if(!st)return false
  if(c.leg)return false
  Bp=st;c.bus=true
 }
 let rt=routeFor(c.key+(c.bus?.5:0),1,A,Bp);if(!rt)return false
 let s=rt.len*min(1,c.f)
 if(c.bus&&s>=rt.len){return spawnWaiting(c,Bp,r)}
 // posição ao longo das ruas da rota
 let dd=s,road=rt.roads[0],ri=0,u=rt.ua,sp=1
 let pos=null,node=null
 for(let i=0;i<rt.roads.length;i++){
  let rd=rt.roads[i],nextR=rt.roads[i+1],uStart=i===0?rt.ua:(node===rd.na?0:rd.len),uEnd
  if(nextR)uEnd=(rd.na===nextR.na||rd.na===nextR.nb)?0:rd.len;else uEnd=rt.ub
  let seg=abs(uEnd-uStart)
  if(dd<=seg||!nextR){let dir=uEnd>=uStart?1:-1;pos={i,u:uStart+dir*min(dd,seg),dir};break}
  dd-=seg;node=uEnd===0?rd.na:rd.nb
 }
 if(!pos)return false
 let rd=rt.roads[pos.i]
 let start=c.el<1&&s<6
 // lado da calçada: o da porta de casa no começo, senão qualquer um
 let lat=(A[0]-rd.x)*rd.cos-(A[1]-rd.z)*rd.sin,side=pos.i===0?(lat<0?-1:1):(hh(c.key,5)<.5?-1:1),Lw=side*(rd.w+1.1)
 let [X,Z]=pointOn(rd.drive[0],pos.u,Lw),d=hypot(X-x,Z-t)
 if(d>R_WALK)return false
 if(!start&&!first&&(d<30||v6seen(X,Z,2)))return false
 let w={X,Z,u:pos.u,L:Lw,r:rd,speed:pos.dir*(rAgeSpeed(r)),size:.9+hh(r,70)*.18,res:r,key:c.key,trip:c.o,leg:c.leg,
  wr:rt.roads,wi:pos.i,du:rt.ub,goal:Bp,toBus:!!c.bus,want:hh(r,71)<.12}
 if(start){w.X=A[0];w.Z=A[1];w.path={X,Z,r:rd,u:pos.u,L:Lw,sp:w.speed,cross:false,look:0,wait:0}}
 walkers.push(w);P.active.set(c.key,w);addCompanion(w,c)
 return true
}
function rAgeSpeed(r){let a=POP.rAge[r];return a>=70?.85:a>=60?1.05:a<12?1.25:1.15+hh(r,72)*.45}
function busStopNear(p){
 let best=null,bd=650
 for(let a of LIFE.anch.values())if(a.kind==='bus'){let d=hypot(a.X-p[0],a.Z-p[1]);if(d<bd){bd=d;best=[a.X+a.ox*.5,a.Z+a.oz*.5]}}
 if(!best)for(let s of stops){let d=hypot(s[1]-p[0],s[2]-p[1]);if(d<bd*2){bd=d;best=[s[1],s[2]]}}
 return best
}
function spawnWaiting(c,at,r){
 let P=POP,n=0;for(let w of walkers)if(w.bus&&hypot(w.X-at[0],w.Z-at[1])<6)n++
 if(n>=6)return false
 let a=n*1.1,X=at[0]+sin(a)*.9*(1+n*.15),Z=at[1]+cos(a)*.9*(1+n*.15),d=hypot(X-x,Z-t)
 if(d>R_WALK||d<30&&v6seen(X,Z,2))return false
 let q=near(X,Z),rd=q.s;if(!rd)return false
 let e=rd.drive[0],lat=(X-e.x)*e.c-(Z-e.z)*e.s
 let w={X,Z,stand:true,bus:true,a:atan2(-(X-q.X),-(Z-q.Z)),u:cl((X-e.x)*e.s+(Z-e.z)*e.c,3,rd.len-3),L:(lat<0?-1:1)*(rd.w+1.1),r:rd,speed:1.2,size:.9+hh(r,70)*.18,res:r,key:c.key,trip:c.o,leg:c.leg,seed:hh(r,73)*9,until:CLK.min+8+hh(r,74)*12,want:hh(r,71)<.1}
 walkers.push(w);P.active.set(c.key,w);return true
}
// presença ao ar livre: quem está na praça, na praia ou batendo papo na porta da padaria
function presence(P,now,first){
 let list=P.nearPlaces(x,t,[0,1,8,9,6,7],R_WALK+40,40)
 let [nc,nw]=popCounts()
 for(let p of list){
  let ids=P.atPlace.get(p);if(!ids)continue
  let here=[]
  for(let o of ids){if(P.oPlace[o]===p&&P.oOut[o]&&today(o)&&inSpan(now,arrOf(o)+3,P.oBack[o]))here.push(o)}
  if(!here.length)continue
  // pontos de encontro perto do lugar
  let anchors=[];for(let a of LIFE.anch.values())if(hypot(a.X-P.PX[p],a.Z-P.PZ[p])<70)anchors.push(a)
  if(!anchors.length)anchors.push({X:P.PX[p],Z:P.PZ[p],ox:0,oz:0,kind:'street'})
  for(let j=0;j<here.length&&j<12;j++){
   let o=here[j],key=o*2+100000000;if(P.active.has(key)||P.done.has(key))continue
   if(nw>=44)return
   let g=floor(j/3),m=j%3,a=anchors[g%anchors.length],cx=a.X+a.ox*.4+(g>=anchors.length?(g/anchors.length|0)*3*(a.oz||1):0),cz=a.Z+a.oz*.4-(g>=anchors.length?(g/anchors.length|0)*3*(a.ox||0):0)
   let ang=m/3*2*PI+hh(p,g)*2,R=.75,X=cx+sin(ang)*R,Z=cz+cos(ang)*R,d=hypot(X-x,Z-t)
   if(d>R_WALK||!first&&d<35&&v6seen(X,Z,2))continue
   if(wet(X,Z)||near(X,Z).edge<.2)continue
   let q=near(X,Z),rd=q.s;if(!rd)continue
   let e=rd.drive[0],lat=(X-e.x)*e.c-(Z-e.z)*e.s,r=floor(o/P.OUT)
   let gr=P.groups||(P.groups=new Map),gk=p*100+g,grp=gr.get(gk)
   if(!grp||grp.members.every(w=>!walkers.includes(w))){grp={talker:null,tT:0,kind:a.kind,members:[],end:1e9};if(a.kind==='beach'&&hh(p,g,3)<.6)grp.umb={X:cx-a.oz*1.7,Z:cz+a.ox*1.7,col:[0xff5a36,0xffc94a,0xf2f2f0,0x2fc0c8][floor(hh(p,g,4)*4)]};gr.set(gk,grp)}
   let w={X,Z,stand:true,group:grp,a:atan2(cx-X,cz-Z),u:cl((X-e.x)*e.s+(Z-e.z)*e.c,3,rd.len-3),L:(lat<0?-1:1)*(rd.w+1.1),r:rd,speed:1.1,size:.9+hh(r,70)*.18,res:r,key,trip:o,leg:2,seed:hh(r,73)*9,until:P.oBack[o],want:hh(r,71)<.15}
   grp.members.push(w);walkers.push(w);P.active.set(key,w);nw++
  }
 }
}
// quem estava parado vai embora na hora certa
function popStand(o){
 if(o.until===undefined||!POP)return
 let now=CLK.min,u=o.until;if(u<now-720)u+=1440
 if(now<u)return
 let P=POP;o.stand=false;o.until=undefined
 if(o.group)o.group.members=o.group.members.filter(m=>m!==o)
 o.group=null
 if(o.bus){o.gone=true;o.boarded=true;return}
 // volta pra casa a pé pela rota
 let A=[o.X,o.Z],home=doorOf(homeOf(o.res)),rt=walkRoute(A,home)
 P.active.delete(o.key);P.done.add(o.key);o.key=o.trip*2+1;P.done.add(o.key);P.active.set(o.key,o)
 if(!rt||rt.len>2500){o.gone=true;return}
 let rd=rt.roads[0],sp=rAgeSpeed(o.res)
 let dir=rt.roads.length===1?(rt.ub>=rt.ua?1:-1):((rt.roads[1].na===rd.na||rt.roads[1].nb===rd.na)?-1:1)
 let lat=(o.X-rd.x)*rd.cos-(o.Z-rd.z)*rd.sin,L=(lat<0?-1:1)*(rd.w+1.1),[X,Z]=pointOn(rd.drive[0],rt.ua,L)
 o.wr=rt.roads;o.wi=0;o.du=rt.ub;o.goal=home;o.leg=1
 o.path={X,Z,r:rd,u:rt.ua,L,sp:dir*sp,cross:false,look:0,wait:0}
}
// ônibus que passa leva quem está esperando no ponto
function popBoard(){
 for(let q of flow){
  if(q.kind!==5||q.v>2.5||q.x===undefined)continue
  for(let w of walkers)if(w.bus&&w.stand&&hypot(w.X-q.x,w.Z-q.z)<9){w.gone=true;w.boarded=true}
 }
}
// pedestre seguindo a rota (substitui a escolha aleatória da esquina)
function routeTurn(o,end){
 let nx=o.wr[o.wi+1];if(!nx)return false
 let r=o.r,node=end?r.nb:r.na
 if(nx.na!==node&&nx.nb!==node)return false
 let start=nx.na===node,g=nodeGap(nx,start?0:1),u0=start?g:nx.len-g
 if(nx.len<2*g+2)u0=nx.len/2
 let w=nx.w+1.1,pA=pointOn(nx.drive[0],u0,w),pB=pointOn(nx.drive[0],u0,-w)
 // no último trecho, fica do lado do destino; antes disso, às vezes atravessa
 let want=null
 if(o.wi+1===o.wr.length-1&&o.goal){let lat=(o.goal[0]-nx.x)*nx.cos-(o.goal[1]-nx.z)*nx.sin;want=lat<0?-1:1}
 let nearA=hypot(pA[0]-o.X,pA[1]-o.Z)<hypot(pB[0]-o.X,pB[1]-o.Z)
 let L=want!==null?want*w:(nearA!==(hh(o.key,o.wi)<.25)?w:-w),p=L===w?pA:pB
 let hits=false
 for(let f of [.2,.4,.6,.8]){let X=o.X+(p[0]-o.X)*f,Z=o.Z+(p[1]-o.Z)*f;if(near(X,Z).edge<-.2){hits=true;break}}
 let sp=abs(o.speed),nextDir=o.wi+1===o.wr.length-1?(o.du>=u0?1:-1):(start?1:-1)
 o.path={X:p[0],Z:p[1],r:nx,u:u0,L,sp:nextDir*sp,cross:hits,look:0,wait:0}
 o.wi++
 return true
}
// chegou: entra em casa, no trabalho ou na loja
function routeArrive(o){
 let g=o.goal;if(!g){o.gone=true;return}
 let hits=near((o.X+g[0])/2,(o.Z+g[1])/2).edge<-.2
 o.path={X:g[0],Z:g[1],r:o.r,u:o.u,L:o.L,sp:o.speed,cross:hits,look:0,wait:0,end:true}
}

// ---------- ônibus: linhas com horário entre os pontos da Ilha ----------
function busLines(P){
 if(P.lines)return P.lines
 let L=[]
 for(let i=0;i<stops.length;i++){
  let d=stops.map((s,j)=>[hypot(s[1]-stops[i][1],s[2]-stops[i][2]),j]).filter(v=>v[0]>700).sort((a,b)=>a[0]-b[0])
  for(let k=0;k<2&&k<d.length;k++)L.push({a:i,b:d[k][1],len:d[k][0],off:hh(i,k,80)*20})
 }
 return P.lines=L
}
function busCands(P,now,cand){
 let nb=0;for(let q of flow)if(q.kind===5&&!q.arrived)nb++
 if(nb>=3)return
 busLines(P).forEach((ln,li)=>{
  let A=[stops[ln.a][1],stops[ln.a][2]],Bp=[stops[ln.b][1],stops[ln.b][2]]
  let dur=ln.len*1.4/8*CLK.scale/60
  for(let k=0;k<72;k++){
   // de madrugada passa um por hora
   let dep=ln.off+k*20;if(dep<5*60&&k%3)continue
   let el=now-dep;if(el<0)el+=1440;if(el>dur)continue
   let key=300000000+li*100+k;if(P.active.has(key)||P.done.has(key))continue
   let f=el/dur,X=A[0]+(Bp[0]-A[0])*f,Z=A[1]+(Bp[1]-A[1])*f
   let ax=X-x,az=Z-t,bx=Bp[0]-X,bz=Bp[1]-Z,bl=bx*bx+bz*bz||1,s=cl(-(ax*bx+az*bz)/bl,0,1)
   if(hypot(ax+bx*s,az+bz*s)>R_CAR+260)continue
   cand.push({key,rk:'L'+li,o:-1,leg:0,f,el,dur,A,Bp,m:2,d:hypot(X-x,Z-t),car:{kind:5,color:0xffffff,id:-1-li},line:stops[ln.b][0]})
  }
 })
}
// a missão pede um carro: um morador por perto que tem esse carro sai para resolver alguma coisa
function errand(P,kind){
 if(elapsed<(P.errT||0))return
 P.errT=elapsed+12
 for(let q of flow)if(q.kind===kind&&q.x!==undefined&&hypot(q.x-x,q.z-t)<300)return
 let best=-1,bd=230,homes=city.homes
 for(let i=0;i<homes.length;i++){
  let h=homes[i],d=hypot(h[0]-x,h[1]-t);if(d>=bd||d<45)continue
  for(let r=P.hFirst[i];r<P.hFirst[i+1];r++){let c=carOf(r);if(c&&c.kind===kind&&!P.lent.has(c.id)){best=r;bd=d;break}}
 }
 if(best<0)return
 let i=P.rHome[best],A=doorOf(i),pl=P.nearPlaces(A[0],A[1],[0,1],1400,8).filter(p=>hypot(P.PX[p]-A[0],P.PZ[p]-A[1])>250)
 if(!pl.length)return
 let p=pl[floor(hh(best,CLK.day,81)*pl.length)],key='e'+best+'_'+CLK.day+'_'+floor(CLK.min)
 spawnCarLeg({key,o:-1,res:best,leg:0,f:0,el:0,dur:1,A,Bp:[P.PX[p],P.PZ[p]],m:2,car:carOf(best),errand:p},true)
}
// ---------- conversar com as pessoas ----------
const ROLE_TXT=['','estudante','universitário','trabalhador','do lar','aposentado','taxista']
function popTalk(w){
 let P=POP,r=w.res,nm=popName(r),age=P.rAge[r],role=P.rRole[r],ad=popAddress(r),i=P.rHome[r],h=city.homes[i]
 w.talkT=14;w.stand=w.stand||false
 let who=nm.first,L=[['Você',['Oi, tudo bem? Como você se chama?','Boa! Posso te perguntar uma coisa?','E aí, vizinho! Qual o seu nome?'][floor(Math.random()*3)]]]
 let ela=nm.fem
 if(age<6){L.push([who,'Eu sou '+(ela?'a ':'o ')+nm.first+' e tenho '+age+' ano'+(age>1?'s':'')+'! Moro ali ó, n'+(ad.bld?'o prédio':'a casa')+(ad.st?' d'+(ad.prep==='no '?'o ':'a ')+ad.st:'')+'.']);say(L);return}
 L.push([who,'Prazer, eu sou '+(ela?'a ':'o ')+nm.full+'. Tenho '+age+' anos e moro '+ad.prep+ad.where+', '+emB(ad.bairro)+ad.bairro+'.'])
 // casa e carros
 let n=P.hFirst[i+1]-P.hFirst[i],nc=P.cFirst[i+1]-P.cFirst[i]
 let mine=carOf(r)
 if(ad.bld){
  L.push([who,'O prédio tem '+h[5]+' andares e moram umas '+n+' pessoas, com '+nc+' carros na garagem.'+(mine?' O meu é '+(mine.kind===6?'o táxi':'um '+fleet[mine.kind].name)+'.':' Eu não tenho carro.')])
 }else{
  let cars=[];for(let q=P.hFirst[i];q<P.hFirst[i+1];q++){let c=carOf(q);if(c)cars.push(c.kind===6?'o táxi':'um '+fleet[c.kind].name)}
  L.push([who,'Lá em casa somos '+n+'. '+(cars.length?'A gente tem '+(cars.length===1?'um carro só: '+cars[0]:cars.length+' carros: '+cars.join(' e '))+'.':'Carro a gente não tem, vai de ônibus mesmo.')])
 }
 // trabalho ou escola, com horário
 let J=jobInfo(r),o0=r*P.OUT,rot=[]
 for(let j=0;j<P.OUT;j++){let o=o0+j;if(P.oPlace[o]<0)continue;rot.push(o)}
 let how=(o)=>P.oMode[o]===2?(P.rRole[r]===6?'de táxi':'de carro'):P.oMode[o]===3?'de ônibus':'a pé'
 if(J.kid&&rot.length){let o=rot[0];L.push([who,J.txt+', no turno da '+(J.shift[0]<12*60?'manhã':'tarde')+': entro às '+clockTxt(J.shift[0])+' e saio às '+clockTxt(J.shift[1])+'. Saio de casa às '+clockTxt(P.oGo[o])+' '+how(o)+(age<10&&P.oMode[o]===1?' com alguém lá de casa':'')+'.'])}
 else if(J.shift&&rot.length){let o=rot[0];L.push([who,'Sou '+J.txt.charAt(0).toLowerCase()+J.txt.slice(1)+', ganho uns '+brl(J.sal)+' por mês. Meu turno é das '+clockTxt(J.shift[0])+' às '+clockTxt(J.shift[1])+'; saio de casa às '+clockTxt(P.oGo[o])+' '+how(o)+'.'])}
 else if(rot.length){let o=rot[0];L.push([who,J.txt+'. Hoje vou n'+placeName(P.oPlace[o])+': saio às '+clockTxt(P.oGo[o])+' '+how(o)+' e volto lá pelas '+clockTxt(P.oBack[o])+'.'])}
 else L.push([who,J.txt+'. '+(age>=65?'Hoje fico em casa, vendo a vida passar da janela.':'Hoje é dia de ficar em casa.')])
 if(rot.length&&!today(rot[0])&&J.shift&&P.oWk[rot[0]]===255)L.push([who,'Mas hoje é minha folga. Trabalho na escala 5x1: cinco dias de trabalho, um de folga.'])
 else if(rot.length&&!today(rot[0])&&(J.kid||J.shift)){let dd=[];for(let k=0;k<7;k++)if(P.oWk[rot[0]]>>k&1)dd.push(DIAS[k]);L.push([who,J.kid?'Mas hoje é '+DIAS[dow()]+', não tem aula!':'Mas hoje é minha folga. Trabalho '+(dd.length===5&&P.oWk[rot[0]]===31?'de segunda a sexta':dd.length===6&&P.oWk[rot[0]]===63?'de segunda a sábado':dd.join(', '))+'.'])}
 if(rot.length>1&&!J.kid){let o2=rot[1];L.push([who,'Depois ainda passo n'+placeName(P.oPlace[o2])+', das '+clockTxt(arrOf(o2))+' às '+clockTxt(P.oBack[o2])+'.'])}
 // agora
 let now
 if(w.with!==undefined)now='Agora tô '+(w.leg===1?'trazendo ':'levando ')+(popName(w.with).fem?'a ':'o ')+popName(w.with).first+(w.leg===1?' da escola.':' pra escola.')
 else if(w.bus)now='Agora tô esperando o ônibus aqui no ponto.'
 else if(w.leg===2)now='Agora tô aqui de bobeira até umas '+clockTxt(w.until||P.oBack[w.trip])+'.'
 else if(w.leg===1)now='Agora tô voltando pra casa.'
 else if(w.trip>=0)now='Agora tô indo pr'+placeName(P.oPlace[w.trip])+'.'
 else now='Agora tô indo resolver umas coisas.'
 if(typeof vidaTalk==='function'&&VIDA.on)return vidaTalk(w,L,now)
 L.push([who,now+' Bom passeio pela Ilha!'])
 say(L)
}
// emprestou o carro: o dono desce e segue a pé até onde ia
function popLend(o){
 if(!POP||o.res===undefined)return null
 let P=POP;P.lent.add(o.carId);if(o.key!==undefined){P.done.add(o.key);P.active.delete(o.key)}
 let r=o.res,goal=o.trip>=0?legEnds(o.trip,o.leg)[1]:doorOf(homeOf(r)),A=[o.x,o.z]
 if(hypot(goal[0]-A[0],goal[1]-A[1])>1500)goal=doorOf(homeOf(r))
 let rt=walkRoute(A,goal);if(!rt||rt.len>2500)return {res:r}
 let rd=rt.roads[0],sp=rAgeSpeed(r),dir=rt.roads.length===1?(rt.ub>=rt.ua?1:-1):((rt.roads[1].na===rd.na||rt.roads[1].nb===rd.na)?-1:1)
 let lat=(o.x-rd.x)*rd.cos-(o.z-rd.z)*rd.sin,L=(lat<0?-1:1)*(rd.w+1.1),[X,Z]=pointOn(rd.drive[0],rt.ua,L)
 return {res:r,key:'b'+o.key,trip:o.trip,leg:o.leg,X:o.x,Z:o.z,r:rd,u:rt.ua,L,speed:dir*sp,size:.9+hh(r,70)*.18,wr:rt.roads,wi:0,du:rt.ub,goal,
  path:{X,Z,r:rd,u:rt.ua,L,sp:dir*sp,cross:false,look:0,wait:0}}
}
function popOwner(o){
 if(o.kind===5)return o.line?'Motorista da linha '+o.line:'Motorista do ônibus'
 if(!POP||o.res===undefined)return o.kind===6?'Taxista':'Motorista'
 return popName(o.res).first
}
// escolher a hora do dia no painel
function popHour(m){
 CLK.min=m;if(POP){POP.done.clear();POP.lent.clear();POP.active.clear();POP.firstPass=true;POP.groups&&POP.groups.clear()}
 clearTraffic()
 document.querySelectorAll('#hourPick button').forEach(b=>b.classList.toggle('on',+b.dataset.m===m))
 popClock(0)
}

// o carro chegou: vira carro estacionado e o dono vai a pé até a porta
function parkNow(o){
 let P=POP;o.parkedDone=true
 if(o.kind===5||o.res===undefined||o.trip===undefined||o.trip<0||o.exitOk)return
 if(o.leg===1){homePark(o);return}
 let r=o.e.r,d0=r.drive[0],[X,Z]=pointOn(o.e,o.u,r.w+1.1)
 o.static=true;o.v=0;o.dwell=1e9;o.parked=true;o.curb=max(o.curb||0,1)
 let key='pk'+o.trip;P.active.set(key,o);o.key=key
 let u0=cl((X-d0.x)*d0.s+(Z-d0.z)*d0.c,1,r.len-1),L0=(X-d0.x)*d0.c-(Z-d0.z)*d0.s
 let p=P.oPlace[o.trip],goal=[P.PX[p],P.PZ[p]],ph=P.PH[p]
 if(ph>=0)goal=doorOf(ph)
 let du=cl((goal[0]-d0.x)*d0.s+(goal[1]-d0.z)*d0.c,1,r.len-1),sp=rAgeSpeed(o.res)*(du>=u0?1:-1)
 let w={X:o.x,Z:o.z,u:u0,L:L0,r,speed:sp,size:.9+hh(o.res,70)*.18,res:o.res,key:'ar'+o.trip,trip:o.trip,leg:0,
  wr:[r],wi:0,du,goal,path:{X,Z,r,u:u0,L:L0,sp,cross:false,look:0,wait:0}}
 walkers.push(w)
}
// carros estacionados agora perto do jogador: quem chegou ao destino e ainda não foi embora
function parkedPresence(P,now,first){
 // quem já foi embora leva o carro (se ninguém estiver olhando, ou se a volta já está na rua)
 for(let j=flow.length-1;j>=0;j--){let q=flow[j];if(!q.parked||q.trip===undefined)continue
  if(inSpan(now,arrOf(q.trip),P.oBack[q.trip]+2))continue
  if(P.active.has(q.trip*2+1)||!v6seen(q.x,q.z)){flow.splice(j,1);if(P.active.get(q.key)===q)P.active.delete(q.key)}}
 let cnt=0;for(let q of flow)if(q.parked)cnt++
 if(cnt>=40)return
 let list=P.nearPlaces(x,t,[0,1,2,3,4,5,6,7,8,9,10,11],R_CAR,30)
 for(let p of list){
  let ids=P.carAt.get(p);if(!ids)continue
  let used=new Set;for(let q of flow)if(q.parked&&q.trip!==undefined&&P.oPlace[q.trip]===p&&q.slot!==undefined)used.add(q.slot)
  for(let o of ids){
   if(P.oPlace[o]!==p||P.oMode[o]!==2||!today(o)||!inSpan(now,arrOf(o)+1,P.oBack[o]))continue
   let key='pk'+o;if(P.active.has(key))continue
   let r=floor(o/P.OUT),car=carOf(r);if(!car||P.lent.has(car.id))continue
   let sp=parkSpot(o);if(sp&&used.has(sp.slot))sp=parkSpot(o,1);if(!sp||used.has(sp.slot))continue
   let d=hypot(sp.X-x,sp.Z-t);if(d>R_CAR)continue
   if(!first&&d<70&&v6seen(sp.X,sp.Z))continue
   if(flow.some(q=>q.x!==undefined&&hypot(q.x-sp.X,q.z-sp.Z)<q.len+fleet[car.kind].l+1))continue
   used.add(sp.slot)
   let s=staticCar(car.kind,car.color,sp.X,sp.Z,sp.a,{key,res:r,carId:car.id,trip:o,leg:0,parked:true,slot:sp.slot,curb:1})
   P.active.set(key,s)
   if(++cnt>=40)return
  }
 }
}
// ---------- v10: carros na porta de casa (rua e calçada) ----------
function homeSpot(r){
 let P=POP,i=P.rHome[r],h=city.homes[i],q=near(h[0],h[1]),rd=q.s;if(!rd||!rd.drive||!rd.drive.length)return null
 let e=rd.drive[0],u0=cl((h[0]-e.x)*e.s+(h[1]-e.z)*e.c,0,rd.len),lat=(h[0]-e.x)*e.c-(h[1]-e.z)*e.s,side=lat<0?-1:1
 let nc=P.cFirst[i+1]-P.cFirst[i],s=P.rCar[r],curb=max(2,floor((h[2]+3)/5.6))
 // os primeiros na rua, junto ao meio-fio; quando falta vaga, em cima da calçada
 let walk=s>=curb,k=walk?s-curb:s,n=walk?nc-curb:min(nc,curb)
 let u=cl(u0+(k-(n-1)/2)*5.6+(walk?2.8:0),5,max(5,rd.len-5))
 let [X,Z]=pointOn(e,u,side*(walk?rd.w+.55:rd.w-.95))
 return {X,Z,a:atan2(e.s,e.c)+(side<0?PI:0),walk}
}
function carOut(r,now){
 let P=POP
 for(let j=0;j<P.OUT;j++){let o=r*P.OUT+j;if(P.oPlace[o]<0||P.oMode[o]!==2||!today(o))continue
  let h=city.homes[homeOf(r)],p=P.oPlace[o],d=durOf(2,hypot(P.PX[p]-h[0],P.PZ[p]-h[1]))
  if(inSpan(now,P.oGo[o]-1,P.oBack[o]+d+2))return true
  if(P.active.has('pk'+o)||P.active.has(o*2)||P.active.has(o*2+1))return true}
 return false
}
function homePark(o){
 // voltou para casa: fica estacionado na porta até a próxima saída
 let P=POP,r=o.res,key='hc'+r
 if(P.active.has(key)){let q=P.active.get(key),i=flow.indexOf(q);if(i>=0&&q!==o)flow.splice(i,1)}
 o.static=true;o.v=0;o.dwell=1e9;o.parked=true;o.hc=true;o.curb=max(o.curb||0,1);o.key=key;o.trip=undefined;o.route=null
 P.active.set(key,o)
}
function homeCars(P,now,first){
 if(!P.hgrid){P.hgrid=new Map;let H=city.homes;for(let i=0;i<H.length;i++){if(P.cFirst[i+1]===P.cFirst[i])continue;let k=floor(H[i][0]/100)+','+floor(H[i][1]/100);if(!P.hgrid.has(k))P.hgrid.set(k,[]);P.hgrid.get(k).push(i)}}
 // quem saiu leva o carro (se ninguém estiver olhando)
 for(let j=flow.length-1;j>=0;j--){let q=flow[j];if(!q.hc)continue
  if(!carOut(q.res,now)||P.active.get(q.key)!==q)continue
  if(!v6seen(q.x,q.z)){flow.splice(j,1);P.active.delete(q.key)}}
 let cnt=0;for(let q of flow)if(q.hc)cnt++
 if(cnt>=36)return
 let gx=floor(x/100),gz=floor(t/100),R=2,cand=[]
 for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){let l=P.hgrid.get((gx+a)+','+(gz+b));if(l)for(let i of l){let h=city.homes[i],d=hypot(h[0]-x,h[1]-t);if(d<200)cand.push([d,i])}}
 cand.sort((a,b)=>a[0]-b[0])
 for(let [d0,i] of cand){
  for(let r=P.hFirst[i];r<P.hFirst[i+1];r++){
   if(P.rCar[r]<0||P.homeOv.has(r)||P.active.has('hc'+r))continue
   let car=carOf(r);if(!car||P.lent.has(car.id)||(typeof VIDA!=='undefined'&&VIDA.sold&&VIDA.sold.has(car.id)))continue
   if(carOut(r,now))continue
   let sp=homeSpot(r);if(!sp)continue
   let d=hypot(sp.X-x,sp.Z-t);if(d>R_CAR)continue
   if(!first&&d<70&&v6seen(sp.X,sp.Z))continue
   if(flow.some(q=>q.x!==undefined&&hypot(q.x-sp.X,q.z-sp.Z)<(q.len+fleet[car.kind].l)*.5+.6))continue
   let s=staticCar(car.kind,car.color,sp.X,sp.Z,sp.a,{key:'hc'+r,res:r,carId:car.id,parked:true,hc:true,curb:1})
   P.active.set('hc'+r,s)
   if(++cnt>=36)return
  }
 }
}
// ---------- v10: criança pequena vai para a escola com um adulto da casa ----------
function companionOf(r){
 let P=POP,i=P.rHome[r],best=-1,bs=-1
 for(let q=P.hFirst[i];q<P.hFirst[i+1];q++){if(P.rAge[q]<18||q===r)continue
  let sc=(P.rRole[q]===4?5:P.rRole[q]===5?4:P.rJob[q]===JOB_NONE?3:1)+hh(q,77)
  if(sc>bs){bs=sc;best=q}}
 return best
}
function addCompanion(w,c){
 let P=POP,r=w.res;if(P.rAge[r]>=10||P.rSchool[r]<0||c.bus)return
 let o=c.o;if(P.oPlace[o]!==P.schools[P.rSchool[r]].p)return
 let a=companionOf(r);if(a<0)return
 let side=Math.sign(w.L)||1,k={...w,res:a,key:'cp'+c.key,size:.9+hh(a,70)*.18,L:w.L+side*.7,with:r,want:false}
 if(w.path)k.path={...w.path,L:w.path.L+side*.7};k.wr=w.wr
 walkers.push(k);w.withAdult=a
}
// ---------- v10: a vida segue: contratações, demissões, promoções, carro novo ----------
function popDay(){
 let P=POP;if(!P)return
 let day=CLK.day,news=[],hired=0,fired=0,prom=0,cars=0
 const hood=r=>{let h=city.homes[homeOf(r)];return districts[h[6]]?.[0]||'Ilha'}
 const note=(r,txt)=>{if(news.length<14&&hh(r,day,301)<.25)news.push({day,txt:popName(r).full+' ('+hood(r)+') '+txt})}
 const change=r=>{P.changes.set(r,{j:P.rJob[r],ti:P.rTitle[r],sal:P.rSal[r],sh:P.rShift[r]});replan(r)}
 for(let r of P.workers){
  if(P.rRole[r]!==3||(typeof VIDA!=='undefined'&&VIDA.on&&VIDA.spouse===r&&false))continue
  let j=P.rJob[r],u=hh(r,day,300)
  if(j>=0||j===JOB_PONTE||j===JOB_BARCAS){
   if(u<.0022){let t=TT[P.rTitle[r]].n;if(j>=0)P.empUsed[j]--;P.rJob[r]=JOB_NONE;P.rTitle[r]=-1;P.rShift[r]=-1;fired++;note(r,'foi demitid'+(popName(r).fem?'a':'o')+' do cargo de '+t+'.');change(r);continue}
   if(u>.9965){let T=TT[P.rTitle[r]],l=ET[T.et].t,up=l.filter(a=>a[1]>T.sal).sort((a,b)=>a[1]-b[1])[0]
    if(up&&hh(r,day,302)<.4){P.rTitle[r]=up.id;P.rSal[r]=Math.round(up[1]*(.9+hh(r,day,303)*.25)/10);note(r,'foi promovid'+(popName(r).fem?'a':'o')+' a '+up[0]+'.')}
    else{P.rSal[r]=Math.round(P.rSal[r]*1.1);note(r,'ganhou aumento.')}
    prom++;change(r)}
   continue
  }
  if(j===JOB_NONE&&u<.07){
   let h=city.homes[homeOf(r)],gx=floor(h[0]/P.EG),gz=floor(h[1]/P.EG),e=-1
   for(let k=0;k<14&&e<0;k++){let a=floor(hh(r,day,310+k)*3)-1,b=floor(hh(r,day,330+k)*3)-1,l=P.eg.get((gx+a)+','+(gz+b));if(!l)continue;let c=l[floor(hh(r,day,350+k)*l.length)];if(P.tryEmp(c))e=c}
   if(e<0&&hh(r,day,304)<.5){for(let k=0;k<8&&e<0;k++){let c=floor(hh(r,day,370+k)*P.En),et=ETK[P.empET[c]];if(P.PK[P.empP[c]]>=10||et==='escritorio'||et==='industria'||et==='aeroporto')if(P.tryEmp(c))e=c}}
   if(e>=0)P.setJob(r,e,ETK[P.empET[e]],day+1)
   else continue
   hired++;let ji=jobInfo(r);note(r,'conseguiu emprego: '+ji.txt+'.');change(r)
  }
 }
 // troca de carro: quem ganha bem compra um melhor, quem aperta vende
 for(let k=0;k<160;k++){
  let r=floor(hh(day,k,320)*P.N);if(P.rCar[r]<0||P.carGone.has(r))continue
  let sal=(P.rSal[r]||150)*10,cur=carOf(r);if(!cur)continue
  let kind=sal>9000?[3,11,0][floor(hh(r,day,321)*3)]:sal>4000?[2,3,8][floor(hh(r,day,322)*3)]:[1,2,9][floor(hh(r,day,323)*3)]
  if(kind===cur.kind)continue
  P.carOv.set(r,{kind,color:vehicleColours[floor(hh(r,day,324)*vehicleColours.length)],year:2026-floor(hh(r,day,325)*(sal>9000?3:12))})
  cars++;note(r,'trocou de carro: agora anda de '+fleet[kind].name+'.')
 }
 P.stats={day,hired,fired,prom,cars,unemp:P.workers.reduce((a,r)=>a+(P.rRole[r]===3&&P.rJob[r]===JOB_NONE?1:0),0)}
 news.push({day,txt:'Emprego na Ilha: '+hired+' contratações, '+fired+' demissões e '+prom+' promoções ontem. Desempregados: '+P.stats.unemp.toLocaleString('pt-BR')+'.'})
 P.news=news.concat(P.news).slice(0,60)
 // limpa entradas repetidas do índice extra
 for(let b=0;b<P.extra.length;b++)if(P.extra[b].length>400)P.extra[b]=[...new Set(P.extra[b])]
}
function popSaveState(){
 let P=POP;if(!P)return null
 return {ch:[...P.changes].map(([r,c])=>[r,c.j,c.ti,c.sal,c.sh]),ov:[...P.carOv].map(([r,c])=>[r,c.kind,c.color,c.year||0]),gone:[...P.carGone],news:P.news.slice(0,30),stats:P.stats||null}
}
function popLoadState(s){
 let P=POP;if(!P||!s)return
 for(let [r,j,ti,sal,sh] of s.ch||[]){
  if(P.rJob[r]>=0)P.empUsed[P.rJob[r]]--
  P.rJob[r]=j;P.rTitle[r]=ti;P.rSal[r]=sal;P.rShift[r]=sh;if(j>=0)P.empUsed[j]++
  P.changes.set(r,{j,ti,sal,sh});replan(r)}
 for(let [r,kind,color,year] of s.ov||[])P.carOv.set(r,{kind,color,year})
 for(let r of s.gone||[]){P.carGone.add(r);replan(r)}
 P.news=s.news||[];P.stats=s.stats||null
}
// ---------- salvar para continuar depois ----------
const SAVE_KEY='ilhagt-save'
function gameSave(manual){
 if(!DI||!CLK.started)return
 let st={v:1,at:Date.now(),min:CLK.min,day:CLK.day,x,t,yaw,onFoot:!!onFoot,car:carIndex,color:material(11).color.getHex(),
  park:DI.park?{x:DI.park.x,t:DI.park.t,yaw:DI.park.yaw,kind:DI.park.kind,color:DI.park.color}:null,
  energy:DI.energy,tank:DI.tank,gun:DI.gun,lent:POP?[...POP.lent]:[],where:locationLabel||'',pop:popSaveState()}
 if(typeof vidaSave==='function')st.vida=vidaSave()
 try{localStorage.setItem(SAVE_KEY,JSON.stringify(st));save()}catch(e){if(manual)toast('Não deu para salvar neste navegador.');return}
 if(manual)toast('Jogo salvo · dia '+(CLK.day+1)+' · '+clockTxt(CLK.min)+(st.where?' · '+st.where:''))
 saveUI()
}
function savedGame(){try{let s=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');return s&&s.v===1?s:null}catch(e){return null}}
function gameLoad(){
 let st=savedGame();if(!st)return false
 CLK.min=st.min;CLK.day=st.day||0
 popInit();POP.done.clear();POP.active.clear();POP.lent=new Set(st.lent||[]);POP.firstPass=true;POP.groups&&POP.groups.clear()
 if(st.pop&&!POP.loaded){POP.loaded=true;popLoadState(st.pop)}
 if(DI){DI.energy=st.energy??DI.energy;DI.tank=st.tank??DI.tank;if(st.gun!==undefined)DI.gun=st.gun;DI.park=null}
 if(st.park){takeCar(st.park.kind);material(11).color.setHex(st.park.color);x=st.park.x;t=st.park.t;yaw=st.park.yaw}
 else{takeCar(st.car);material(11).color.setHex(st.color);x=st.x;t=st.t;yaw=st.yaw}
 vx=vt=vy=ry=rp=rr=steer=0;onFoot=false;seat()
 if(st.onFoot){
  if(st.park)exitCar()
  onFoot=true;x=st.x;t=st.t;yaw=st.yaw;y=H(x,t)+.9;if(DI)DI.hero.v=0
 }
 lastSpot={X:x,Z:t,a:yaw}
 clearTraffic();popClock(0)
 document.querySelectorAll('#hourPick button').forEach(b=>b.classList.remove('on'))
 return true
}
function saveUI(){
 let s=savedGame(),c=$('contBtn'),b=$('saveBtn');if(!c)return
 c.hidden=!s||!!CLK.started
 if(s){let m=floor(s.min);c.textContent='CONTINUAR · DIA '+((s.day||0)+1)+' · '+String(floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
 b.hidden=!CLK.started
}
{
 let c=$('contBtn'),b=$('saveBtn')
 if(c)c.onclick=e=>{e.stopPropagation();if(gameLoad()){CLK.started=true;saveUI();play()}}
 if(b)b.onclick=e=>{e.stopPropagation();gameSave(true)}
 addEventListener('pagehide',()=>gameSave(false))
 document.addEventListener('visibilitychange',()=>{if(document.hidden)gameSave(false)})
 saveUI()
}
