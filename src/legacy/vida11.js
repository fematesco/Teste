// ================= VIDA NA ILHA (v11): a Ilha é o mundo — gerenciar a vida =================
// no modo vida, na rua, o relógio anda no ritmo do trânsito da Ilha (o mesmo da agenda dos moradores):
// assim o tempo que o GPS calcula é o tempo que você leva dirigindo de verdade
function clkRate(){return typeof VIDA!=='undefined'&&VIDA.on&&!casaIsOpen()?CLK.scale/SCHED:CLK.scale}
const WALK_MS=3.9
// ---------- atualização de saves antigos e campos novos ----------
function vida11Fix(){
 let V=VIDA;if(!V||!V.on)return
 if(!(V.v>=2)){
  V.v=2
  V.pantry=V.pantry||{r:V.food||0,s:0};delete V.food
  V.loans=(V.loans||[]).map(L=>L.rate!==undefined?L:{what:L.what,type:'fin',P:L.left,rate:0,inst:L.inst*7/30,n:max(1,Math.ceil(L.left/(L.inst*7/30))),left:max(1,Math.ceil(L.left/(L.inst*7/30))),home:L.home})
 }
 V.pantry=V.pantry||{r:0,s:0}
 V.peso=V.peso??76;V.alt=V.alt??1.74;V.kc=V.kc||{day:CLK.day,in:0,out:0,hist:[]}
 V.edu=V.edu||[];V.curso=V.curso||[];V.fam=V.fam??60;V.famLow=V.famLow||0
 V.props=V.props||[];V.ads=V.ads||[];V.fines=V.fines||[];V.late=V.late||[]
 V.cnh=V.cnh||{has:false,pts:0,susp:-1};V.acad=V.acad??-1;V.despejo=V.despejo||0;V.bicos=V.bicos||{}
 V.stats=V.stats||{};V.stats.batidas=V.stats.batidas||0
 if(V.job){if(V.job.off===undefined)V.job.off=floor(hh(V.job.e,V.job.since,91)*6);V.job.extra=V.job.extra||0}
 if(V.car)V.car.dmg=V.car.dmg||0
 vida12Fix()
}
// ---------- escala 5x1 ----------
function trabalhaDia(J,d){return ((d+J.off)%6)!==5}
function nextFolga(J){for(let k=0;k<7;k++)if(!trabalhaDia(J,CLK.day+k))return k;return 6}
function nextTrab(J){for(let k=1;k<7;k++)if(trabalhaDia(J,CLK.day+k))return k;return 1}
function diaTxt(k){return k===0?'hoje':k===1?'amanhã':DOW_TXT[(CLK.day+k)%7].toLowerCase()}
// ---------- qualificações e cursos ----------
const CURSOS=[
 {id:'medio',n:'Ensino médio (supletivo EJA)',aulas:12,sem:0,taxa:0,onde:'escola',ead:false},
 {id:'cnh',n:'Autoescola · carteira de motorista',aulas:6,sem:0,taxa:2400,onde:'auto',ead:false},
 {id:'info',n:'Curso de informática',aulas:6,sem:45,taxa:0,onde:'escola',ead:true},
 {id:'mec',n:'Técnico em mecânica',aulas:18,sem:110,taxa:0,onde:'facul',pre:'medio'},
 {id:'tecenf',n:'Técnico em enfermagem',aulas:20,sem:140,taxa:0,onde:'facul',pre:'medio'},
 {id:'adm',n:'Faculdade de administração',aulas:30,sem:210,taxa:0,onde:'univ',ead:true,pre:'medio'},
 {id:'ped',n:'Faculdade de pedagogia',aulas:30,sem:170,taxa:0,onde:'univ',ead:true,pre:'medio'},
 {id:'prog',n:'Faculdade de sistemas (programação)',aulas:30,sem:250,taxa:0,onde:'univ',ead:true,pre:'info'},
 {id:'dir',n:'Faculdade de direito',aulas:40,sem:320,taxa:0,onde:'univ',pre:'medio'},
 {id:'enf',n:'Faculdade de enfermagem',aulas:40,sem:290,taxa:0,onde:'univ',pre:'medio'},
 {id:'eng',n:'Faculdade de engenharia',aulas:45,sem:380,taxa:0,onde:'univ',pre:'medio'},
 {id:'med',n:'Faculdade de medicina',aulas:70,sem:900,taxa:0,onde:'univ',pre:'medio'},
 {id:'piloto',n:'Escola de aviação (piloto)',aulas:35,sem:1300,taxa:0,onde:'galeao',pre:'medio'}
]
const CURSO=Object.fromEntries(CURSOS.map(c=>[c.id,c]))
const REQS=[[/Médico/,'med'],[/Farmacêutico|^Enfermeiro/,'enf'],[/Técnico de enfermagem/,'tecenf'],[/Engenheiro|Controlador de voo/,'eng'],[/Piloto/,'piloto'],[/Advogado/,'dir'],
 [/^Professor(?! de natação| particular)|Diretor de escola/,'ped'],[/Programador|Pesquisador/,'prog'],[/Contador|Gerente|Administrador|Supervisor|Encarregado|Analista|Oficial/,'adm'],
 [/Mecânico|Técnico de manutenção|Eletricista|Soldador/,'mec'],[/Motorista|Taxista|empilhadeira/,'cnh'],
 [/Recepcionista|administrativo|Fiscal|Assistente social|Comissário|Bibliotecário|Agente|Inspetor|Telemarketing|telemarketing|Guarda municipal|Militar|Sargento|Técnico|Farmácia|farmácia|Instrutor|Salva-vidas|Controlador/,'medio']]
function reqOf(title){for(let [re,q] of REQS)if(re.test(title))return q;return null}
function temQual(q){if(!q)return true;let E=VIDA.edu;if(E.includes(q))return true;if(q==='medio')return E.some(x=>CURSO[x]&&CURSO[x].pre)||E.includes('mec');return false}
function qualTxt(q){return q?CURSO[q].n.replace(/ \(.*\)/,'').replace('Faculdade de ','Faculdade: '):'nenhuma'}
// onde são as aulas
function cursoLugar(C){
 let P=POP,[x0,z0]=homeDoor()
 if(C.onde==='univ')return P.poiIdx.univ;if(C.onde==='facul')return P.poiIdx.facul;if(C.onde==='galeao')return P.poiIdx.galeao
 if(C.onde==='auto')return null
 let l=P.nearPlaces(x0,z0,[2],2500,3);return l.length?l[0]:P.poiIdx.facul
}
const AUTOESCOLA={id:'cocota',name:'Autoescola Ilha',sub:'Carteira B · aulas das 8h às 20h',dx:-55}
function cursoPos(C){if(C.onde==='auto'){let p=bizPos(AUTOESCOLA);return [p.X,p.Z]}let p=cursoLugar(C),i=POP.PH[p];return i>=0?doorOf(i):[POP.PX[p],POP.PZ[p]]}
function cursoHora(C){let m=CLK.min;return C.onde==='auto'?m>=8*60&&m<=20*60:(m>=7*60&&m<=11*60)||(m>=18*60&&m<=21*60)}
function vidaMatricula(C){
 let V=VIDA;if(V.curso.some(c=>c.id===C.id))return toast('Você já está matriculado.')
 if(C.pre&&!temQual(C.pre))return toast('Precisa antes: '+qualTxt(C.pre))
 if(V.curso.length>=2)return toast('No máximo 2 cursos ao mesmo tempo.')
 if(C.taxa){if(DI.money<C.taxa)return toast('A matrícula custa '+money(C.taxa)+'.');DI.money-=C.taxa}
 V.curso.push({id:C.id,done:0,last:-1,since:CLK.day});vidaNote('Matriculou-se: '+C.n+'.')
 big('MATRÍCULA FEITA',C.n+(C.sem?' · '+money(C.sem)+'/semana':''));sfx('ok')
}
function vidaAula(c,ead){
 let C=CURSO[c.id];if(c.last===CLK.day)return toast('Já teve aula deste curso hoje. Volte amanhã.')
 let h=C.id==='cnh'?120:180
 vidaSkip(h,(ead?'Aula online: ':'Aula: ')+C.n+'…',()=>{
  c.done++;c.last=CLK.day;vidaBurn(ead?60:140);VIDA.humor=max(0,VIDA.humor-2)
  if(c.done>=C.aulas){
   if(C.id==='cnh'&&hh(CLK.day,c.done,93)<.3){c.done-=2;DI.money-=300;big('REPROVADO NA PROVA','Mais 2 aulas e nova taxa de R$ 300');return}
   VIDA.curso=VIDA.curso.filter(q=>q!==c);VIDA.edu.push(C.id)
   if(C.id==='cnh'){VIDA.cnh.has=true;big('CARTEIRA NA MÃO!','Agora você pode dirigir o seu carro')}
   else big('FORMATURA!',C.n+' concluído · novas vagas liberadas')
   vidaNote('Concluiu: '+C.n+'.');sfx('ok');VIDA.humor=min(100,VIDA.humor+20)
  }else toast('Aula '+c.done+'/'+C.aulas+' · '+C.n)
 })
}
// ---------- calorias e peso ----------
function vidaKc(){let V=VIDA;if(V.kc.day!==CLK.day){V.kc.hist.unshift({day:V.kc.day,in:Math.round(V.kc.in),out:Math.round(V.kc.out),peso:+V.peso.toFixed(1)});V.kc.hist.length=min(V.kc.hist.length,14);V.kc.day=CLK.day;V.kc.in=0;V.kc.out=0}return V.kc}
function vidaEatK(k){vidaKc().in+=k;VIDA.peso+=k/7700}
function vidaBurn(k){vidaKc().out+=k;VIDA.peso-=k/7700}
function imc(){return VIDA.peso/(VIDA.alt*VIDA.alt)}
function imcTxt(){let v=imc();return v<18.5?'abaixo do peso':v<25?'peso saudável':v<30?'sobrepeso':v<35?'obesidade grau 1':'obesidade grau 2'}
// metabolismo: o corpo gasta o tempo todo (por minuto de jogo)
function vidaMeta(m,sleeping){if(!VIDA.peso)return;vidaBurn(m*VIDA.peso*22/1440*(sleeping?.9:1))}
// esforço de cada trabalho por hora
function jobKcal(title){return /Gari|Ajudante|Auxiliar de produção|Operador de produção|Repositor|Açougueiro|Feirante|Maqueiro|Lavador|Soldador|Mecânico|Salva-vidas|Militar|Faxineiro|Jogador|Instrutor|natação|Pedreiro|Merendeira|Padeiro|Chapeiro|Cozinheiro|Ambulante|Empilhadeira|empilhadeira|Preparador/.test(title)?190:/Atendente|Vendedor|Garçom|Caixa|Balconista|Enfermeiro|enfermagem|Segurança|Guarda|Cabeleireiro|Manicure|Professor|Cobrador|Bilheteiro|Quiosqueiro|Roupeiro|Almoxarife|Sacristão|Comissário|Agente|Lavador/.test(title)?95:40}
// ---------- comida: despensa, mercado e restaurante ----------
const MEAL={r:{n:'comida rápida',kc:1150,f:45},s:{n:'comida caseira saudável',kc:800,f:45}}
function pantryCap(){let c=10;for(let it of VIDA.items){if(it.id==='geladeira')c=max(c,60);if(it.id==='geladeira2')c=max(c,120)}return c}
function pantryN(){return VIDA.pantry.r+VIDA.pantry.s}
function vidaCompra(kind,n,price){
 let V=VIDA,cap=pantryCap(),room=cap-pantryN()
 if(room<=0)return toast('A despensa está cheia ('+cap+' refeições). '+(cap<60?'Sem geladeira, a comida estraga: compre uma.':''))
 if(DI.money<price)return toast('Sem dinheiro: '+money(price)+'.')
 let k=min(n,room),pr=Math.round(price*k/n)
 DI.money-=pr;V.pantry[kind]+=k;vidaBurn(60);sfx('coin')
 toast('Compras: '+k+' refeições de '+MEAL[kind].n+' · − '+money(pr)+(k<n?' (só coube isso)':''))
}
function vidaMercado(nm,small){
 let o=[]
 if(!small){
  o.push({t:'Compra da semana econômica · 14 refeições rápidas · R$ 140',fn:()=>vidaCompra('r',14,140)})
  o.push({t:'Compra da semana saudável · 14 refeições caseiras · R$ 280',fn:()=>vidaCompra('s',14,280)})
  o.push({t:'Compra do mês econômica · 60 refeições rápidas · R$ 540',fn:()=>vidaCompra('r',60,540)})
  o.push({t:'Compra do mês saudável · 60 refeições caseiras · R$ 1.080',fn:()=>vidaCompra('s',60,1080)})
 }
 o.push({t:'Só uns itens · 4 refeições rápidas · R$ 52',fn:()=>vidaCompra('r',4,52)})
 if(/Hortifrúti|Supermercado|Mercado|Atacadão/.test(nm))o.push({t:'Frutas e verduras · 4 refeições saudáveis · R$ 88',fn:()=>vidaCompra('s',4,88)})
 vidaAsk(nm,'Despensa: '+VIDA.pantry.r+' rápidas + '+VIDA.pantry.s+' saudáveis (cabem '+pantryCap()+'). Comida rápida é barata e engorda; a caseira saudável mantém ou emagrece.',o)
}
function vidaComerFora(nm){
 let o=[],add=(t,p,kc,f)=>o.push({t:t+' · '+money(p)+' · '+kc+' kcal',fn:()=>{if(DI.money<p)return toast('Sem dinheiro.');DI.money-=p;VIDA.fome=min(100,VIDA.fome+f);VIDA.humor=min(100,VIDA.humor+3);vidaEatK(kc);sfx('coin');toast('Comeu n'+nm+' · − '+money(p))}})
 if(/Padaria/.test(nm)){add('Pão na chapa e café',12,520,35);add('Salgado e refrigerante',14,780,40);add('Tapioca e suco natural',18,430,38)}
 else if(/Restaurante/.test(nm)){add('Prato feito',28,900,70);add('Salada com grelhado',34,600,62);add('Feijoada',42,1400,85)}
 else if(/Sorveteria/.test(nm)){add('Sorvete',15,420,15);add('Açaí com granola',24,650,30)}
 else if(/Ilha Plaza/.test(nm)){add('Lanche na praça de alimentação',38,1250,62);add('Comida japonesa',55,700,60);add('Salada no self-service',36,560,58)}
 else{add('Hambúrguer e batata',26,1300,60);add('Pastel e caldo de cana',16,850,45);add('Sanduíche natural',19,480,40)}
 vidaAsk(nm,'Fome '+Math.round(VIDA.fome)+'/100 · peso '+VIDA.peso.toFixed(1).replace('.',',')+' kg',o)
}
function vidaComerCasa(kind,fam){
 let V=VIDA,n=fam?1+(V.spouse>=0?1:0)+V.kids.length:1
 if(V.pantry[kind]<n)return toast('Não tem comida suficiente em casa.')
 V.pantry[kind]-=n
 vidaSkip(fam?60:30,fam?'Jantando em família…':'Comendo em casa…',()=>{V.fome=min(100,V.fome+MEAL[kind].f+(fam?10:0));vidaEatK(MEAL[kind].kc);V.humor=min(100,V.humor+(fam?8:3));if(fam){vidaFam(10);if(V.spouse>=0)vidaAff(V.spouse,4,true)}toast(fam?'Janta em família · família +10':'Barriga cheia!')})
}
// ---------- família ----------
function temFamilia(){return VIDA.spouse>=0||VIDA.kids.length>0}
function vidaFam(d){if(!temFamilia())return;VIDA.fam=cl(VIDA.fam+d,0,100)}
function vidaFamDay(){
 let V=VIDA;if(!temFamilia())return
 V.fam=cl(V.fam-7+(V.today.home?4:0)-(V.today.extra?6:0)-(V.today.bico?4:0),0,100)
 if(V.fam<30&&V.spouse>=0){vidaAff(V.spouse,-4,true);if(!V.today.famWarn)toast(popName(V.spouse).first+' reclama: "Você só trabalha! A gente quase não te vê."',4200)}
 V.famLow=V.fam<12?V.famLow+1:0
 if(V.famLow>=3&&V.spouse>=0)vidaDivorcio()
}
function vidaDivorcio(){
 let V=VIDA,r=V.spouse,R=vidaRel(r),P=POP
 P.homeOv.delete(r);replan(r);R.st=0;R.a=-25;V.spouse=-1;V.famLow=0
 if(V.kids.length)V.pensao=true
 vidaNote('Divórcio: '+R.n+' saiu de casa'+(V.kids.length?' e levou as crianças. Você paga pensão toda semana.':'.'))
 big('DIVÓRCIO',R.n+' foi embora · cuide melhor de quem você ama')
}
// ---------- dinheiro: limite, contas da semana, empréstimos ----------
function vidaLimite(){return VIDA.sujo?0:VIDA.job?Math.round((200+VIDA.job.sal*.25)/10)*10:100}
function vidaWeekBills(){
 let V=VIDA,H=V.home,b=[]
 if(!H.own)b.push(['Aluguel',H.rent*7/30])
 b.push(['Luz, água e gás',(3+H.area*.12)*7])
 b.push(['Celular e internet',22])
 if(H.own)b.push(['IPTU'+(homeInfo(H.i).bld?' e condomínio':''),H.price*.00016+(homeInfo(H.i).bld?95:0)])
 for(let p of V.props)b.push(['IPTU: '+p.kind+' alugado',p.price*.00016])
 if(V.car)b.push(['Seguro, IPVA e combustível',carValue(V.car)*.0009+70])
 for(let L of V.loans)if(L.left>0)b.push([L.what+' · parcela '+(L.n-L.left+1)+'/'+L.n,L.inst,L])
 if(V.kids.length)b.push([V.pensao?'Pensão dos filhos':'Filhos: escola, roupa, saúde',V.kids.length*(V.pensao?190:130)])
 for(let c of V.curso){let C=CURSO[c.id];if(C.sem)b.push(['Mensalidade: '+C.n,C.sem])}
 if(V.acad>=CLK.day)b.push(['Academia',25])
 let f=V.fines.filter(f=>!f.paid);if(f.length)b.push(['Multas de trânsito ('+f.length+')',f.reduce((a,q)=>a+q.val,0),'fines'])
 for(let u of V.late)b.push(['Atrasado: '+u.what+' (+ multa e juros)',u.val,'late'])
 return b.map(q=>[q[0],Math.round(q[1]),q[2]])
}
function vidaRendas(){let s=0;for(let p of VIDA.props)if(p.tenant)s+=p.rent*7/30*.9;return Math.round(s)}
function vidaPayWeek(){
 let V=VIDA,b=vidaWeekBills(),lim=vidaLimite(),late=[],tot=0,unpaid=0,rent=0
 let inc=vidaRendas();if(inc){DI.money+=inc;vidaNote('Recebeu '+money(inc)+' de aluguel dos seus imóveis.')}
 for(let it of b){
  let [what,val,tag]=it
  if(DI.money-val>=-lim){
   DI.money-=val;tot+=val
   if(tag&&tag.P!==undefined){let L=tag,i=L.P*L.rate;L.P=max(0,L.P+i-L.inst);L.left--;if(L.left<=0||L.P<1){L.left=0;L.P=0;vidaNote('Quitou: '+L.what+'.')}}
   if(tag==='fines')for(let f of V.fines)f.paid=true
  }else{
   unpaid+=val
   if(tag&&tag.P!==undefined){let L=tag;L.P+=L.P*L.rate+L.inst*.02;if(L.type==='agiota'){V.humor=max(0,V.humor-25);vidaNote('O agiota mandou recado: a dívida cresceu.');toast('Recado do agiota: "Tô esperando o meu, hein!"',4200)}}
   else if(tag!=='fines')late.push({what:what.replace(/^Atrasado: /,'').replace(/ \(\+ multa e juros\)$/,''),val:val*1.03})
   if(/^Aluguel|Atrasado: Aluguel/.test(what))rent++
  }
 }
 V.loans=V.loans.filter(L=>L.left>0)
 V.late=late;V.sujo=unpaid>0
 V.despejo=rent?V.despejo+1:0
 V.billsW={day:CLK.day,list:b.map(q=>[q[0],q[1]]),tot,unpaid,inc}
 if(unpaid){big('CONTAS ATRASADAS','Faltaram '+money(unpaid)+' · nome sujo, multa e juros');vidaNote('Não conseguiu pagar '+money(unpaid)+' em contas: nome sujo.')}
 else vidaNote('Pagou as contas da semana: '+money(tot)+'.')
 if(V.despejo>=2&&!V.home.own)vidaDespejo()
 if(V.cnh.pts>0)V.cnh.pts=max(0,V.cnh.pts-2)
}
function vidaDespejo(){
 let V=VIDA,D=spot('dende'),H=city.homes,best=-1,bd=1e9
 for(let i=0;i<H.length;i+=3){let h=H[i];if(!h[7]||h[5]>2||i===V.home.i)continue;let d=hypot(h[0]-D.X,h[1]-D.Z)+hh(i,CLK.day,95)*400;if(d<bd&&near(h[0],h[1]).dist<14){bd=d;best=i}}
 if(best<0)return
 V.late=V.late.filter(u=>!/^Aluguel/.test(u.what));V.despejo=0
 for(let it of V.items)V.box.push(it.id);V.items=[]
 V.home={i:best,kind:'barraco',own:false,rent:360,price:0,area:15,loan:0}
 if(V.spouse>=0){POP.homeOv.set(V.spouse,best);replan(V.spouse)}
 vidaNote('Despejado por falta de pagamento: foi morar num barraco no Dendê. Os móveis estão nas caixas.')
 big('DESPEJO','Duas semanas sem pagar o aluguel · novo endereço no Dendê')
}
// empréstimos: parcela semanal pela tabela Price
const LOANT={banco:{n:'Empréstimo Banco da Ilha',rate:.011,terms:[8,16,26,52]},fin:{n:'Financeira Rápida',rate:.035,terms:[4,8,12]},agiota:{n:'Agiota do beco',rate:.10,terms:[4]}}
function pmt(P,i,n){return i?P*i/(1-Math.pow(1+i,-n)):P/n}
function loanMax(type){let V=VIDA,J=V.job;if(type==='banco')return J&&!V.sujo?Math.round(J.sal*4/100)*100:0;if(type==='fin')return J?(V.sujo?1500:4000):1000;return 2000}
function vidaLoan(type,P,n){
 let T=LOANT[type],inst=pmt(P,T.rate,n)
 VIDA.loans.push({what:T.n,type,P,rate:T.rate,inst,n,left:n});DI.money+=P
 vidaNote('Pegou '+money(P)+' emprestado ('+T.n+'): '+n+'x de '+money(inst)+' por semana.');big('DINHEIRO NA CONTA','+ '+money(P)+' · '+n+' parcelas semanais de '+money(inst));sfx('coin')
}
function vidaLoanMenu(type){
 let T=LOANT[type],mx=loanMax(type)
 if(mx<=0)return toast(type==='banco'?(VIDA.job?'Com o nome sujo o banco não empresta.':'O banco só empresta para quem tem emprego.'):'Sem crédito.')
 let o=[]
 for(let P of [300,500,1000,2000,4000,8000,15000,30000,60000])if(P<=mx)for(let n of T.terms){let inst=pmt(P,T.rate,n);o.push({t:money(P)+' em '+n+'x de '+money(inst)+' (total '+money(inst*n)+')',fn:()=>vidaLoan(type,P,n)})}
 vidaAsk(T.n,'Juros de '+(T.rate*100).toFixed(1).replace('.',',')+'% por semana. As parcelas entram nas contas de domingo.'+(type==='agiota'?' Atrasou, a dívida cresce e o agiota cobra.':''),o)
}
function vidaQuitar(L){
 let v=Math.round(L.P);if(DI.money<v)return toast('Para quitar precisa de '+money(v)+'.')
 DI.money-=v;L.left=0;L.P=0;VIDA.loans=VIDA.loans.filter(q=>q!==L);vidaNote('Quitou antes do prazo: '+L.what+' ('+money(v)+').');toast('Dívida quitada!');sfx('ok')
}
// cheque especial cobra juros por dia
function vidaJurosDia(){if(DI.money<0){let j=Math.round(-DI.money*.0027*100)/100;DI.money-=j;VIDA.jurosCE=(VIDA.jurosCE||0)+j}}
// ---------- imóveis para alugar, anúncios ----------
function vidaPropDay(){
 for(let p of VIDA.props){
  if(!p.tenant&&hh(p.i,CLK.day,96)<.22){p.tenant=true;toast('Seu imóvel '+(p.bairro?'na '+p.bairro+' ':'')+'foi alugado!');vidaNote('Um inquilino alugou o seu '+p.kind+' ('+money(p.rent)+'/mês).')}
  else if(p.tenant&&hh(p.i,CLK.day,97)<.02){p.tenant=false;vidaNote('O inquilino saiu do seu '+p.kind+'.')}
 }
 // anúncios que venderam
 for(let a of VIDA.ads.slice())if(CLK.day>=a.day){
  if(a.t==='car'){if(!VIDA.car||VIDA.inOwn&&!onFoot){a.day++;continue}vidaDropMine();VIDA.car=null;VIDA.carAt=null}
  DI.money+=a.val;VIDA.ads.splice(VIDA.ads.indexOf(a),1);vidaNote('Vendeu pelo anúncio: '+a.n+' ('+money(a.val)+').');toast('Vendido pelo anúncio: '+a.n+' · + '+money(a.val),4200)
 }
}
function vidaAnunciaItem(id){let I=ITEM[id],v=Math.round(I.price*(.6+hh(CLK.day,I.price,98)*.12));VIDA.ads.push({t:'item',id,n:I.name,val:v,day:CLK.day+1+floor(hh(CLK.day,I.price,99)*3)});toast('Anunciado: '+I.name+' por '+money(v)+' · vende em 1 a 3 dias')}
function vidaAnunciaCarro(){let c=VIDA.car;if(!c)return;if(VIDA.ads.some(a=>a.t==='car'))return toast('Seu carro já está anunciado.');let v=Math.round(carValue(c)*(1-(c.dmg||0)*.4)*(.95+hh(CLK.day,8,98)*.05)/100)*100;VIDA.ads.push({t:'car',n:carTxt(c),val:v,day:CLK.day+2+floor(hh(CLK.day,9,99)*3)});toast('Carro anunciado por '+money(v)+' · vende em 2 a 4 dias');vidaNote('Anunciou o '+carTxt(c)+' por '+money(v)+'.')}
function vidaVendeProp(p){
 let v=Math.round(p.price*.95),debt=0;for(let L of VIDA.loans)if(L.prop===p.i){debt+=L.P;L.left=0}
 VIDA.loans=VIDA.loans.filter(L=>L.left>0);DI.money+=v-debt;VIDA.props=VIDA.props.filter(q=>q!==p)
 vidaNote('Vendeu o '+p.kind+' alugado por '+money(v)+(debt?' (quitou '+money(debt)+')':'')+'.');toast('Imóvel vendido: + '+money(v-debt))
}
// ---------- bicos ----------
const BICOS=[
 {id:'panf',n:'Distribuir panfletos no Cocotá',h:3,pay:90,kc:520,from:8,to:16},
 {id:'lava',n:'Lavar carros num lava-jato',h:4,pay:150,kc:640,from:8,to:17},
 {id:'mud',n:'Ajudar numa mudança',h:5,pay:230,kc:1150,from:7,to:15},
 {id:'garc',n:'Garçom extra numa festa',h:6,pay:210,kc:620,from:17,to:20},
 {id:'entr',n:'Entregas de bicicleta',h:4,pay:140,kc:950,from:10,to:20},
 {id:'feira',n:'Ajudar na feira livre',h:4,pay:120,kc:700,from:6,to:9},
 {id:'aula',n:'Dar aulas particulares',h:2,pay:120,kc:110,from:14,to:20,req:'medio'},
 {id:'app',n:'Motorista de aplicativo (seu carro)',h:4,pay:240,kc:170,from:6,to:22,car:true},
 {id:'free',n:'Freela no computador',h:3,pay:260,kc:100,from:0,to:23,req:'info'},
 {id:'cons',n:'Consertar carros de vizinhos',h:3,pay:280,kc:420,from:8,to:17,req:'mec'},
 {id:'plant',n:'Plantão extra de enfermagem',h:6,pay:420,kc:600,from:7,to:19,req:'tecenf'}
]
function bicosHoje(){let d=CLK.day;return BICOS.filter((b,k)=>b.req||b.car||hh(d,k,120)<.6)}
function vidaBico(b){
 let V=VIDA,h=floor(CLK.min/60)
 if(V.bicos[b.id]===CLK.day)return toast('Esse bico você já fez hoje.')
 if(h<b.from||h>b.to)return toast('Esse bico é das '+b.from+'h às '+(b.to+b.h)+'h.')
 if(b.req&&!temQual(b.req))return toast('Precisa de: '+qualTxt(b.req))
 if(b.car&&(!V.car||!V.cnh.has||V.cnh.susp>=CLK.day))return toast('Precisa de carro e carteira de motorista.')
 if(V.sono<15)return toast('Você está cansado demais. Durma antes.')
 V.bicos[b.id]=CLK.day;V.today.bico=true
 vidaSkip(b.h*60,'Bico: '+b.n+'…',()=>{
  let pay=b.pay;if(b.car){V.car.km+=55;V.car.dmg=min(1,(V.car.dmg||0)+.01);pay-=55}
  DI.money+=pay;vidaBurn(b.kc);V.humor=max(0,V.humor-3);vidaFam(-3)
  vidaNote('Bico: '+b.n+' (+ '+money(pay)+').');toast('Bico feito: + '+money(pay)+' · '+b.kc+' kcal gastas');sfx('coin')
 })
}
// ---------- lazer ----------
function lazerOpts(kind,nm){
 let V=VIDA,o=[],fam=temFamilia(),n=1+(V.spouse>=0?1:0)+(V.pensao?0:V.kids.length)
 const go=(t,mins,cost,fx)=>o.push({t:t+(cost?' · '+money(cost):''),fn:()=>{if(DI.money<cost)return toast('Sem dinheiro.');DI.money-=cost;vidaSkip.noSt=true;vidaSkip(mins,t+'…',()=>{fx();vidaRelax(mins/6+6,'lazer')})}})
 if(kind==='praia'){
  go('Curtir a praia sozinho (2h)',120,0,()=>{V.humor=min(100,V.humor+14);vidaBurn(260);toast('Praia! Humor +14')})
  if(fam)go('Passeio na praia com a família (3h)',180,30,()=>{V.humor=min(100,V.humor+16);vidaFam(14);vidaBurn(300);toast('Dia de praia em família · família +14')})
 }
 if(kind==='plaza'){
  go('Cinema sozinho (2h30)',150,34,()=>{V.humor=min(100,V.humor+16);toast('Filme bom! Humor +16')})
  if(fam)go('Cinema com a família (2h30)',150,34*n,()=>{V.humor=min(100,V.humor+18);vidaFam(14);toast('Cinema em família · família +14')})
  go('Passear no shopping (1h)',60,0,()=>{V.humor=min(100,V.humor+5);vidaBurn(150)})
  o.push({t:'Comer na praça de alimentação',fn:()=>vidaComerFora('Ilha Plaza')})
 }
 if(kind==='estadio'){
  let dom=CLK.day%7===6&&CLK.min>=13*60&&CLK.min<=17*60
  if(dom){go('Ver o jogo da Portuguesa (2h)',120,40,()=>{let w=hh(CLK.day,5,130)<.45;V.humor=min(100,V.humor+(w?24:8));vidaEatK(500);toast(w?'Vitória da Lusa! Humor +24':'Empate sofrido… humor +8')})
   if(fam)go('Levar a família ao jogo (2h)',120,40*n,()=>{V.humor=min(100,V.humor+18);vidaFam(12);toast('Jogo em família · família +12')})}
  else o.push({t:'Tem jogo da Portuguesa aos domingos, das 13h às 17h',dis:true})
 }
 if(kind==='bar'){
  go('Tomar uma cerveja (1h30)',90,45,()=>{V.humor=min(100,V.humor+10);vidaEatK(480);let fr=Object.keys(V.rel).filter(r=>vidaFriend(+r)).slice(0,2);for(let r of fr)vidaAff(+r,4,true);toast(fr.length?'Resenha com os amigos · amizade +4':'Humor +10')})
 }
 if(kind==='academia'){
  if(V.acad<CLK.day)o.push({t:'Matricular na academia · R$ 25 por semana',fn:()=>{V.acad=CLK.day+28;toast('Matriculado! A mensalidade entra nas contas da semana.')}})
  else go('Treinar (1h30)',90,0,()=>{vidaBurn(480);V.humor=min(100,V.humor+6);V.sono=max(0,V.sono-6);toast('Treino feito · 480 kcal')})
 }
 if(kind==='praca'){
  go('Caminhar e correr na praça (1h)',60,0,()=>{vidaBurn(360);V.humor=min(100,V.humor+6);toast('Exercício · 360 kcal')})
  if(V.kids.length&&!V.pensao)go('Levar as crianças para brincar (1h30)',90,0,()=>{vidaFam(10);V.humor=min(100,V.humor+8);vidaBurn(200);toast('Família +10')})
 }
 return o
}
function vidaLazer(kind,nm){vidaAsk(nm,'Lazer também é vida: humor alto ajuda no trabalho e nas entrevistas.'+(temFamilia()?' Família: '+Math.round(VIDA.fam)+'/100.':''),lazerOpts(kind,nm))}
// ---------- presentes ----------
const GIFTS=[['Flores',45,8],['Chocolate',25,6],['Livro',55,7],['Perfume',190,14],['Relógio',450,20],['Joia',1200,30]]
function vidaPresente(r,after){
 let R=vidaRel(r),nm=popName(r)
 vidaAsk('Presente para '+nm.first,'Presente certo aproxima as pessoas. Um por dia.',GIFTS.map(([g,p,a])=>({t:g+' · '+money(p),fn:()=>{
  if(DI.money<p)return toast('Sem dinheiro.')
  if(R.gift===CLK.day)return toast('Você já deu um presente hoje.')
  DI.money-=p;R.gift=CLK.day;let d=a*(R.st>=3?1.5:R.st===-1?1.2:1)*(g==='Flores'&&R.st<3?.6:1)
  vidaAff(r,d);if(r===VIDA.spouse)vidaFam(5)
  say([[nm.first,R.st>=3?'Ai, que lindo! Você é demais.':R.a>20?'Pra mim? Obrigad'+(nm.fem?'a':'o')+'! Adorei.':'Nossa… obrigad'+(nm.fem?'a':'o')+', não precisava.']],after)}})))
}
// ---------- indicação de emprego por amigos ----------
function vidaIndicacao(r){
 let P=POP,R=vidaRel(r),nm=popName(r),e=P.rJob[r]
 if(R.askJob===CLK.day)return say([[nm.first,'Já te falei hoje: se aparecer alguma coisa, eu te aviso.']])
 R.askJob=CLK.day
 if(e<0)return say([[nm.first,'Eu mesm'+(nm.fem?'a':'o')+' tô sem emprego fixo, sinto muito.']])
 let et=ETK[P.empET[e]],ok=hh(r,CLK.day,140)<.2+R.a/220
 let l=ET[et].t.filter(a=>temQual(reqOf(a[0]))&&a[2].some(s=>SHIFT[s][1]>SHIFT[s][0])).sort((a,b)=>a[1]-b[1])
 if(!ok||!l.length)return say([[nm.first,'Lá n'+placeName(P.empP[e]).replace(/^(o|a) /,' ')+' não tá contratando agora'+(l.length?'':' alguém com a sua formação')+'. Mas fico de olho!']])
 let T=l[min(l.length-1,floor(hh(r,CLK.day,141)*min(2,l.length)))]
 let v={e,ti:T.id,title:T[0],sal:Math.round(T[1]*(.95+hh(r,CLK.day,142)*.12)/10)*10,req:0,shift:T[2].find(s=>SHIFT[s][1]>SHIFT[s][0]),id:'ind'+r+'_'+CLK.day,ind:r}
 say([[nm.first,'Olha, n'+placeName(P.empP[e])+' estão precisando de '+T[0].toLowerCase()+'. Eu te indico! '+money(v.sal)+' por mês.']],()=>vidaAsk('Indicação de '+nm.first,v.title+' · '+money(v.sal)+'/mês · '+clockTxt(SHIFT[v.shift][0])+'–'+clockTxt(SHIFT[v.shift][1])+' · escala 5x1',[
  {t:'Aceitar: começar amanhã',fn:()=>{vidaContrata(v);vidaAff(r,5)}},{t:'Agradecer e recusar',fn:()=>{}}]))
}
// alguém da sua rede liga com uma oferta
function vidaOfertaDia(){
 let fr=Object.keys(VIDA.rel).map(Number).filter(r=>vidaFriend(r)&&POP.rJob[r]>=0)
 if(!fr.length||hh(CLK.day,fr.length,143)>.05)return
 let r=fr[floor(hh(CLK.day,7,144)*fr.length)];VIDA.call={r,day:CLK.day}
 toast(popName(r).first+' ligou: tem uma vaga onde trabalha. Converse com '+(popName(r).fem?'ela':'ele')+'!',5000)
}
function vidaContrata(v){
 let P=POP;if(VIDA.job)P.empUsed[VIDA.job.e]--
 P.empUsed[v.e]++
 let J=vidaMakeJob(v.e,v.ti,v.shift);J.sal=v.sal;J.since=CLK.day+1;workdayFix(J);VIDA.job=J;VIDA.applied=null
 big('EMPREGO NOVO!',J.title+' · começa amanhã às '+clockTxt(J.sh[0]))
 vidaNote('Contratado como '+J.title+' n'+placeName(J.p)+' ('+money(J.sal)+'/mês).');VIDA.today.newJob=true;sfx('ok')
}
// ---------- promoção: chance pequena todo dia, cresce com o tempo de casa ----------
function vidaPromoChance(J){
 let p=min(.06,.003+J.worked*.0006)*(1+min(J.extra,20)*.02)*(VIDA.humor>60?1.15:VIDA.humor<30?.7:1)
 if(J.late>J.worked*.2)p*=.5;if(J.falta)p*=.6
 return p
}
// ---------- carro: dano, mecânico, CNH, radares, multas ----------
function vidaOficinas(){
 let P=POP;if(P.ofi)return P.ofi
 let l=[];for(let p of P.byKind[0]){let i=P.PH[p];if(i>=0&&P8.shop[floor(hh(i,52)*P8.shop.length)]==='Oficina')l.push(p)}
 if(P.poiIdx.oficinaCentral!==undefined)l.push(P.poiIdx.oficinaCentral)
 return P.ofi=l
}
function placeDoor(p){let P=POP,i=P.PH[p];return i>=0?doorOf(i):[P.PX[p],P.PZ[p]]}
function oficinaPerto(X,Z){let best=null,bd=1e9;for(let p of vidaOficinas()){let [a,b]=placeDoor(p),d=hypot(a-X,b-Z);if(d<bd){bd=d;best=p}}return best}
function consertoPreco(){let c=VIDA.car;return Math.round(((c.dmg||0)*(CARP[c.kind]||80000)*.085+160)/10)*10}
function consertoHoras(){let d=VIDA.car.dmg||0;return d<.2?2:d<.5?4:d<.8?7:10}
function vidaConserto(nm){
 let c=VIDA.car,pr=consertoPreco(),h=consertoHoras()
 vidaAsk(nm||'Oficina','Avaria: '+Math.round((c.dmg||0)*100)+'% · conserto '+money(pr)+' · fica pronto em '+h+' horas.',[{t:'Consertar · '+money(pr),fn:()=>{
  if(DI.money<pr&&DI.money-pr<-vidaLimite())return toast('Dinheiro insuficiente.')
  DI.money-=pr;vidaSkip(h*60,'Carro na oficina…',()=>{c.dmg=0;VIDA.fixing=true;repairCar();VIDA.fixing=false;vidaNote('Consertou o carro: '+money(pr)+'.');toast('Carro consertado!')})}}])
}
function vidaGuincho(){
 let c=VIDA.car,pr=consertoPreco()+350,h=consertoHoras()+3
 vidaAsk('Guincho e conserto','O guincho leva o carro para a oficina e devolve consertado na porta de casa. '+money(pr)+' · '+h+' horas.',[{t:'Chamar o guincho · '+money(pr),fn:()=>{
  if(DI.money-pr<-vidaLimite())return toast('Dinheiro insuficiente.')
  DI.money-=pr;if(VIDA.inOwn&&!onFoot){exitCar();vidaFoot(x,t)}vidaDropMine()
  let sp=vidaVaga();if(sp)VIDA.carAt={x:sp.X,t:sp.Z,yaw:sp.a}
  vidaSkip(60,'Esperando o guincho…',()=>{c.dmg=0;VIDA.fixing=true;repairCar();VIDA.fixing=false;vidaRestoreCar();vidaNote('Guincho e conserto: '+money(pr)+'.');toast('O carro volta consertado para a sua porta em '+(h-1)+' horas.')})}}])
}
const RADAR=[]
function radarInit(){
 if(RADAR.length||!POP)return
 let l=streets.filter(s=>s.quality>=2&&s.len>110&&s.drive&&s.drive.length)
 for(let k=0;k<120&&RADAR.length<30;k++){
  let s=l[floor(hh(k,77,5)*l.length)];if(!s||RADAR.some(r=>r.s===s||hypot(r.X-s.x,r.Z-s.z)<400))continue
  let e=s.drive[0],u=s.len*.5,[X,Z]=pointOn(e,u,0),[px,pz]=pointOn(e,u,s.w+1.4),lim=vlim(s)
  RADAR.push({s,X,Z,lim,cool:0})
  let Y=base(px,pz)
  let pole=new T.Mesh(new T.BoxGeometry(.18,5,.18),new T.MeshLambertMaterial({color:0x5b636b}));pole.position.set(px,Y+2.5,-pz);scene.add(pole)
  let box=new T.Mesh(new T.BoxGeometry(.6,.5,.45),new T.MeshLambertMaterial({color:0x2b2f33}));box.position.set(px,Y+4.6,-pz);scene.add(box)
  let c=document.createElement('canvas');c.width=128;c.height=160;let g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,128,160);g.fillStyle='#111';g.font='bold 15px Arial';g.textAlign='center';g.fillText('FISCALIZAÇÃO',64,22);g.fillText('ELETRÔNICA',64,40)
  g.beginPath();g.arc(64,100,46,0,PI*2);g.fillStyle='#fff';g.fill();g.lineWidth=12;g.strokeStyle='#d0141e';g.stroke();g.fillStyle='#111';g.font='bold 40px Arial';g.fillText(lim,64,114)
  let sg=new T.Mesh(new T.PlaneGeometry(.9,1.12),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),side:T.DoubleSide}));sg.position.set(px,Y+3.5,-pz);sg.rotation.y=PI/2-atan2(e.s,e.c);scene.add(sg)
 }
}
function curRoad(){let q=near(x,t);return q&&q.s&&q.dist<q.s.w+3?q.s:null}
function vidaMulta(txt,val,pts){
 let V=VIDA;V.fines.push({day:CLK.day,txt,val,pts,paid:false});V.cnh.pts+=pts
 vidaNote('Multa: '+txt+' ('+money(val)+', '+pts+' pontos).')
 big('MULTA: '+txt.toUpperCase(),money(val)+' · '+pts+' pontos na carteira ('+V.cnh.pts+'/20)')
 if(V.cnh.pts>=20){V.cnh.pts=0;V.cnh.susp=CLK.day+7;vidaNote('Carteira suspensa por 7 dias.');setTimeout(()=>big('CARTEIRA SUSPENSA','7 dias sem dirigir · vá de ônibus'),2600)}
}
function radarTick(){
 if(!VIDA.inOwn||onFoot)return
 let v=hypot(vx,vt)*3.6
 for(let R of RADAR){if(R.cool>elapsed||abs(R.X-x)>16||abs(R.Z-t)>16||hypot(R.X-x,R.Z-t)>15)continue
  R.cool=elapsed+12
  let ex=v-R.lim-7;if(ex<=0)continue
  let pc=ex/R.lim
  if(pc<=.2)vidaMulta('excesso de velocidade ('+Math.round(v)+' km/h numa via de '+R.lim+')',130,4)
  else if(pc<=.5)vidaMulta('excesso grave ('+Math.round(v)+' km/h numa via de '+R.lim+')',195,5)
  else vidaMulta('excesso gravíssimo ('+Math.round(v)+' km/h numa via de '+R.lim+')',880,7)
 }
}
function vidaCrash(o,imp){
 if(typeof VIDA==='undefined'||!VIDA.on||!VIDA.inOwn||onFoot||imp<2.5||(o.crashT||0)>elapsed)return
 o.crashT=elapsed+5
 let cost=Math.round((imp*imp*40+250)/10)*10;DI.money-=cost;VIDA.stats.batidas++
 if(o.res!==undefined){let nm=popName(o.res);vidaAff(o.res,-14,true);toast('Você bateu no carro de '+nm.first+' e pagou o conserto: − '+money(cost),4200)}
 else toast('Batida! Você pagou o prejuízo do outro carro: − '+money(cost),4200)
 vidaNote('Batida de carro: pagou '+money(cost)+' ao outro motorista.')
 if(imp>9){vidaMulta('direção perigosa (batida)',293,7)}
}
function vidaAtropelo(w){
 if(typeof VIDA==='undefined'||!VIDA.on)return
 DI.money-=1800;VIDA.humor=max(0,VIDA.humor-30)
 if(w.res!==undefined){let R=vidaAff(w.res,-60,true);if(R.st!==-1){R.st=-1}}
 vidaMulta('atropelamento',2935,7)
 vidaNote('Atropelou um pedestre: pagou '+money(1800)+' de hospital.')
}
// ---------- GPS ----------
const GPS={rt:null,t:0,key:'',poly:null,next:'',far:'',eta:0}
function gpsSet11(X,Z,label,extra){VIDA.target={X,Z,label,gps:true,...(extra||{})};GPS.t=0;vidaPhone(false);toast('GPS: rota para '+label)}
function gpsTick(dt){
 let T=VIDA.on&&VIDA.target
 if(!T){GPS.poly=null;GPS.rt=null;gpsUI();return}
 let dd=hypot(T.X-x,T.Z-t)
 // chegou: avisa uma vez, mas o marcador continua no lugar até você cancelar a rota ou escolher outro destino
 if(dd<22&&!T.arrived){T.arrived=true;toast('Você chegou: '+T.label)}
 else if(dd>60&&T.arrived)T.arrived=false
 GPS.t-=dt
 let key=T.X.toFixed(0)+','+T.Z.toFixed(0)
 if(GPS.t<=0||key!==GPS.key){
  GPS.t=onFoot?4:2.2;GPS.key=key
  let rt=dd>40?carRoute([x,t],[T.X,T.Z]):null;GPS.rt=rt
  if(rt){
   let pts=[],sec=0,dist=0,steps=[]
   rt.edges.forEach((e,i)=>{let ua=i===0?rt.u0:0,ub=i===rt.edges.length-1?rt.du:e.r.len;if(ub<ua)ub=ua
    pts.push(pointOn(e,ua,0),pointOn(e,ub,0));sec+=(ub-ua)/vms(e.r);dist+=ub-ua;steps.push([e,ub-ua])})
   pts.push([T.X,T.Z]);GPS.poly=pts;GPS.sec=sec;GPS.dist=dist+hypot(pts[pts.length-2][0]-T.X,pts[pts.length-2][1]-T.Z)
   // próxima manobra
   let acc=0,nx='Siga até '+T.label,nd=GPS.dist
   for(let i=1;i<steps.length;i++){acc+=steps[i-1][1];let a=steps[i-1][0],b=steps[i][0]
    let da=atan2(b.s,b.c)-atan2(a.s,a.c);while(da>PI)da-=2*PI;while(da<-PI)da+=2*PI
    let nm=b.r.name||'',same=nm&&nm===(a.r.name||'')
    if(same&&abs(da)<.7)continue
    if(abs(da)<.35&&!nm)continue
    nd=acc;nx=(abs(da)<.35?'Siga em frente':da>0?'Vire à direita':'Vire à esquerda')+(nm?(/^(Rua|Estrada|Avenida|Praia|Travessa|Linha|Ladeira|Praça|Via|Alameda|Ilha)/.test(nm)?' na ':' em ')+nm:'');break}
   GPS.next=nx;GPS.nd=nd
  }else{GPS.poly=[[x,t],[T.X,T.Z]];GPS.dist=dd;GPS.sec=dd/12;GPS.next='Siga até '+T.label;GPS.nd=dd}
 }
 if(dd<25){GPS.next='Você chegou ✓';GPS.nd=0;GPS.dist=dd;GPS.sec=0;GPS.poly=[[x,t],[T.X,T.Z]]}
 gpsUI()
}
function gpsEtaMin(){
 // minutos do relógio da Ilha: no carro anda na velocidade de cada rua; a pé, 3,9 m/s
 let sec=onFoot?GPS.dist/(bikeOn()?6.2:WALK_MS):GPS.sec
 return sec*CLK.scale/SCHED/60
}
function kmTxt(d){return d>950?(d/1000).toFixed(1).replace('.',',')+' km':Math.round(d/10)*10+' m'}
function gpsUI(){
 let el=$('vGps')
 if(!el){document.body.insertAdjacentHTML('beforeend','<div id=vGps hidden><b></b><span></span></div><div id=vLim hidden><b></b></div>');el=$('vGps')}
 let T=VIDA.on&&VIDA.target
 if(!T||!GPS.poly||!running){el.hidden=true}
 else{
  let eta=gpsEtaMin(),arr=clockTxt(CLK.min+eta),h='<b>'+(GPS.nd>15?kmTxt(GPS.nd)+' · ':'')+GPS.next+'</b><span>'+T.label+' · '+kmTxt(GPS.dist)+' · '+(eta<60?Math.max(1,Math.round(eta))+' min':floor(eta/60)+'h'+String(Math.round(eta%60)).padStart(2,'0'))+' '+(onFoot?(bikeOn()?'de bike':'a pé'):'de carro')+' · chega '+arr+'</span>'
  if(el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h}el.hidden=false
 }
 // placa de velocidade máxima da rua atual
 let L=$('vLim'),r=VIDA.on&&!onFoot&&running?curRoad():null
 if(!r){L.hidden=true;return}
 let lim=vlim(r),v=hypot(vx,vt)*3.6,cls=v>lim+7?'over':''
 L.hidden=false;if(L.dataset.l!=lim+cls){L.dataset.l=lim+cls;L.querySelector('b').textContent=lim;L.className=cls}
}
function gpsDraw(b,sx,sy,full,k){
 if(!VIDA.on)return
 let w=b.canvas.width,h=b.canvas.height,T=VIDA.target
 b.save()
 if(!full){b.beginPath();b.arc(w/2,h/2,w/2-10,0,PI*2);b.clip()}
 netDraw(b,sx,sy,full,k)
 if(GPS.poly&&T){b.beginPath();GPS.poly.forEach((p,i)=>{let u=sx(p[0]),v=sy(p[1]);i?b.lineTo(u,v):b.moveTo(u,v)})
 b.lineJoin='round';b.lineCap='round';b.strokeStyle='#0b1b29';b.lineWidth=7*k;b.stroke();b.strokeStyle='#4fd1ff';b.lineWidth=4*k;b.stroke()}
 // marcador do destino (pessoa, lugar) e da sua bicicleta estacionada
 const pin=(X,Z,col,txt)=>{let u=sx(X),v=sy(Z),r=(full?7:5)*k;b.beginPath();b.arc(u,v-r*1.4,r,0,PI*2);b.moveTo(u-r*.7,v-r*.9);b.lineTo(u,v);b.lineTo(u+r*.7,v-r*.9);b.fillStyle=col;b.fill();b.lineWidth=2*k;b.strokeStyle='#fff';b.stroke()
  if(full&&txt){b.font='bold '+Math.round(13*k)+'px Arial';b.textAlign='center';b.lineWidth=4*k;b.strokeStyle='#0b1b29';b.strokeText(txt,u,v-r*3);b.fillStyle='#fff';b.fillText(txt,u,v-r*3)}}
 if(T)pin(T.X,T.Z,T.follow!==undefined?'#ff4fa0':'#4fd1ff',T.label)
 if(VIDA.bike&&!VIDA.onBike)pin(VIDA.bike.x,VIDA.bike.t,'#8ff0a4',full?'Sua bicicleta':'')
 b.restore()
}
// destinos do GPS
function gpsDestinos(){
 let P=POP,o=[],add=(n,X,Z,ex)=>o.push({n,X,Z,d:hypot(X-x,Z-t),ex})
 let [hx,hz]=homeDoor();add('Casa',hx,hz)
 if(VIDA.job){let [jx,jz]=jobDoor();add('Trabalho · '+placeName(VIDA.job.p).replace(/^(o|a) /,''),jx,jz)}
 const nearest=(kinds,re,label)=>{let l=P.nearPlaces(x,t,kinds,3000,40);for(let p of l){let nm=placeName(p);if(!re||re.test(nm)){let [a,b]=placeDoor(p);add(label||nm.replace(/^(o|a) /,''),a,b);return}}}
 if(VIDA.car){let p=oficinaPerto(x,t);if(p!==null){let [a,b]=placeDoor(p);add('Mecânico · '+placeName(p).replace(/^(o|a) /,''),a,b)}let m=vidaMineStatic(),c=m?{x:m.x,t:m.z}:VIDA.carAt;if(c&&!VIDA.inOwn)add('Seu carro',c.x,c.t)}
 if(VIDA.bike&&!VIDA.onBike)add('Minha bicicleta',VIDA.bike.x,VIDA.bike.t)
 nearest([1],null,'Supermercado mais perto');nearest([0],/Padaria/,'Padaria mais perto');nearest([0],/Restaurante|Lanchonete/,'Restaurante ou lanchonete');nearest([0],/Academia/,'Academia mais perto');nearest([0],/Bar /,'Bar mais perto')
 nearest([9],null,'Praia mais perto');nearest([8],null,'Praça mais perto')
 for(let [id,n] of [['plaza','Ilha Plaza (cinema e shopping)'],['luso','Estádio Luso-Brasileiro'],['univ','Universidade da Ilha'],['facul','Faculdade Paranapuã'],['hospital','Hospital'],['cocota','Cocotá'],['galeao','Aeroporto do Galeão']]){let p=P.poiIdx[id];if(p!==undefined){let [a,b]=placeDoor(p);add(n,a,b)}}
 {let p=bizPos(AUTOESCOLA);add('Autoescola Ilha',p.X,p.Z)}
 for(let D of DEALERS){let p=bizPos(D);add(D.name,p.X,p.Z)}
 for(let S of STORES){let p=bizPos(S);add(S.name,p.X,p.Z)}
 return o
}
// ---------- tique do modo vida v11 ----------
function vida11Tick(dt){
 if(!VIDA.on)return
 // calorias andando (correr gasta mais)
 if(onFoot&&running){let d=hypot(x-(VIDA.fx??x),t-(VIDA.fz??t));if(d<15)vidaBurn(d*(bikeOn()?.035:abs(heroV)>5?.09:.06))}
 VIDA.fx=x;VIDA.fz=t
 // dano do seu carro continua no carro
 if(!onFoot&&VIDA.inOwn&&VIDA.car){
  if(!VIDA.dmgSync){VIDA.dmgSync=true;damage=VIDA.car.dmg||0}
  VIDA.car.dmg=damage
  if(damage>.9){vx*=.96;vt*=.96;if((VIDA.brokeT||0)<elapsed){VIDA.brokeT=elapsed+8;toast('Carro quebrado: leve a um mecânico ou chame o guincho (CELULAR → CARROS)')}}
 }else VIDA.dmgSync=false
 VIDA.r11=(VIDA.r11||0)-dt;if(VIDA.r11<=0){VIDA.r11=.25;radarInit();radarTick()}
 gpsTick(dt)
 vida12Tick(dt)
}
// a cada virada de dia (depois das contas antigas)
function vida11Day(){
 vidaJurosDia();vidaFamDay();vidaPropDay();vidaOfertaDia()
 if(CLK.day%7===0)vidaPayWeek()
 let V=VIDA,b=imc();if(b>32&&hh(CLK.day,3,150)<.15)toast('Check-up: o médico pediu para comer melhor e se exercitar (IMC '+b.toFixed(1).replace('.',',')+').',5000)
}
{
 let st=document.createElement('style');st.textContent=`
#vGps{position:fixed;z-index:3;top:46px;left:50%;transform:translateX(-50%);background:#0b2f3fe8;color:#fff;border:1px solid #4fd1ff;border-radius:12px;padding:7px 14px;font:13px Arial;text-align:center;max-width:min(560px,70vw);pointer-events:none}
#vGps b{display:block;font:700 15px Arial;letter-spacing:0;font-style:normal;text-transform:none}#vGps span{display:block;color:#bfe9ff;font-size:12px;margin-top:2px}
#vLim{position:fixed;z-index:3;right:calc(4vw + 6px);bottom:calc(3vw + 150px);width:54px;height:54px;border-radius:50%;background:#fff;border:7px solid #d0141e;display:flex;align-items:center;justify-content:center;pointer-events:none}
#vLim b{color:#111;font:900 19px Arial;font-style:normal;letter-spacing:-1px}#vLim.over{animation:vLimB .5s infinite alternate}@keyframes vLimB{to{background:#ffb3b3}}
#vGps[hidden],#vLim[hidden]{display:none!important}
body.inside #vGps,body.inside #vLim,body:has(#panel:not([hidden])) #vGps,body:has(#panel:not([hidden])) #vLim{display:none!important}
@media (max-height:500px){#vGps{top:34px;padding:4px 10px}#vGps b{font-size:12px}#vGps span{font-size:10px}#vLim{width:42px;height:42px;border-width:5px;bottom:calc(3vw + 120px)}#vLim b{font-size:15px}}
@media (pointer:coarse){#vLim{right:auto;left:calc(50% - 27px);bottom:auto;top:calc(46px + 62px)}}
`;document.head.appendChild(st)
}
