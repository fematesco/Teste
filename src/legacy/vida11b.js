// ---------- v11: versões novas das funções do modo vida ----------
function vidaPodeDirigir(){return !VIDA.on||(VIDA.cnh&&VIDA.cnh.has&&VIDA.cnh.susp<CLK.day)}
function vidaSemCarteira(){return VIDA.cnh&&VIDA.cnh.has?'Carteira suspensa até '+DOW_TXT[VIDA.cnh.susp%7].toLowerCase()+': vá de ônibus':'Sem carteira de motorista: faça a autoescola (CELULAR → ESTUDO)'}
function vidaDoce(c,id){let p=id==='tia'?5:6;if(DI.money<p)return toast('Sem dinheiro.');DI.money-=p;VIDA.fome=min(100,VIDA.fome+6);VIDA.humor=min(100,VIDA.humor+4);vidaEatK(id==='tia'?180:240);sfx('coin');say([[id,greet(id)]]);toast((id==='tia'?'Balas':'Brigadeiros')+' de '+c.name+' · − '+money(p))}
function vidaClockOut(early){
 let J=VIDA.job,td=VIDA.today,now=CLK.min
 let len=J.sh[1]-J.sh[0],done=cl((now-max(td.in,J.sh[0]))/len,0,1)
 let pay=J.sal/25*(early?done:1)*(td.late?.93:1)
 td.out=now;td.early=early;DI.money+=Math.round(pay);J.worked++;VIDA.xp++;VIDA.stats.worked++
 vidaBurn(jobKcal(J.title)*len/60*(early?done:1))
 if(early){J.warn++;big('SAIU MAIS CEDO','Pagou só '+Math.round(done*100)+'% do dia · '+money(pay))}
 else{toast('Fim do turno: '+money(pay)+' na conta (o salário cai todo dia)');sfx('coin')}
 vidaNote((early?'Saiu mais cedo do':'Trabalhou o dia n')+placeName(J.p).replace(/^(o|a) /,' ')+': '+money(pay)+'.')
 // promoção: pode acontecer ou não; a chance cresce com o tempo de casa
 if(!early&&hh(J.e,CLK.day,J.worked*7+1)<vidaPromoChance(J))setTimeout(vidaPromote,1800)
}
function vidaHoraExtra(){
 let J=VIDA.job,pay=Math.round(J.sal/25/8*2*1.5);VIDA.today.extra=true;J.extra=(J.extra||0)+1
 vidaSkip(120,'Hora extra…',()=>{DI.money+=pay;vidaBurn(jobKcal(J.title)*2);vidaFam(-6);toast('Hora extra: + '+money(pay)+(temFamilia()?' · a família sentiu sua falta':''));vidaNote('Fez 2 horas extras (+ '+money(pay)+').')})
}
function vidaPromote(){
 let J=VIDA.job;if(!J)return
 let T=TT[J.ti],l=ET[T.et].t.filter(a=>a[1]>J.sal&&temQual(reqOf(a[0]))).sort((a,b)=>a[1]-b[1])[0]
 if(l&&l[1]<J.sal*1.9){J.ti=l.id;J.title=l[0];J.sal=Math.max(l[1],Math.round(J.sal*1.08));let s=SHIFT[l[2][0]];if(s[1]>s[0])J.sh=[s[0],s[1]];big('PROMOÇÃO!','Agora você é '+l[0]+' · '+money(J.sal)+' por mês');vidaNote('Promovido a '+l[0]+' ('+money(J.sal)+'/mês).')}
 else{J.sal=Math.round(J.sal*1.07);big('AUMENTO!','Seu salário foi para '+money(J.sal)+' por mês'+(ET[T.et].t.some(a=>a[1]>J.sal&&!temQual(reqOf(a[0])))?' · estude para subir de cargo':''));vidaNote('Ganhou aumento: '+money(J.sal)+'/mês.')}
 VIDA.humor=min(100,VIDA.humor+15);sfx('ok')
}
function vidaVagas(){
 let P=POP,day=CLK.day;if(VIDA.vg&&VIDA.vg.day===day)return VIDA.vg.list
 let list=[],seen=new Set,free=[]
 for(let e=0;e<P.En;e++)if(P.empUsed[e]<P.empCap[e])free.push(e)
 free.sort((a,b)=>hh(a,day,499)-hh(b,day,499))
 for(let k=0;k<500&&list.length<14;k++){
  let e=k<free.length?free[k]:floor(hh(day,k,500)*P.En),et=ETK[P.empET[e]];if(seen.has(e)||et==='fora'||et==='auto'||et==='taxi')continue
  seen.add(e)
  let l=ET[et].t.filter(a=>a[2].some(s=>SHIFT[s][1]>SHIFT[s][0])),tw=l.reduce((a,b)=>a+b[3],0),u=hh(day,k,501)*tw,T=l[0];for(let a of l){u-=a[3];if(u<=0){T=a;break}}
  if(!T)continue
  let sal=Math.round(T[1]*(.95+hh(day,k,502)*.15)/10)*10,req=sal<2000?0:sal<3000?3:sal<5000?10:sal<9000?25:45
  list.push({e,ti:T.id,title:T[0],sal,req,q:reqOf(T[0]),shift:T[2].find(s=>SHIFT[s][1]>SHIFT[s][0]),id:day+'_'+k})
 }
 list.sort((a,b)=>a.sal-b.sal);VIDA.vg={day,list};return list
}
function vidaApply(v){
 if(!temQual(v.q)){toast('Essa vaga pede: '+qualTxt(v.q)+'. Veja cursos no CELULAR → ESTUDO.');return}
 if(VIDA.xp<v.req){toast('Essa vaga pede '+v.req+' dias de experiência. Você tem '+VIDA.xp+'.');return}
 VIDA.applied={...v,day:CLK.day};let p=POP.empP[v.e],[X,Z]=placeDoor(p)
 VIDA.target={X,Z,label:'Entrevista: '+v.title,keep:true}
 toast('Entrevista marcada: vá até '+placeName(p)+' hoje ou amanhã, das 8h às 18h · o GPS mostra o caminho');vidaPhone(false)
}
function vidaInterview(){
 let v=VIDA.applied,ok=hh(v.e,CLK.day,503)<.45+VIDA.xp*.01+(VIDA.humor-50)/300+vidaFriendsAt(v.e)*.08+(imc()>32?-.06:0)
 VIDA.applied=null;VIDA.target=null
 if(!ok){say([['Recrutadora','Obrigada por vir! Infelizmente escolhemos outro candidato. Continue tentando.']]);vidaNote('Fez entrevista para '+v.title+', mas não passou.');return}
 say([['Recrutadora','Parabéns, a vaga é sua! Começa amanhã: '+v.title+', das '+clockTxt(SHIFT[v.shift][0])+' às '+clockTxt(SHIFT[v.shift][1])+', escala 5x1, '+money(v.sal)+' por mês, pago por dia.']],()=>vidaContrata(v))
}
function vidaMakeJob(e,ti,shift){
 let P=POP,T=TT[ti],sh=SHIFT[shift!==undefined&&T.sh.includes(shift)?shift:T.sh.find(s=>SHIFT[s][1]>SHIFT[s][0])??T.sh[0]]
 if(sh[1]<sh[0])sh=SHIFT[1]
 return {e,p:P.empP[e],ti,title:T.n,sal:T.sal,sh:[sh[0],sh[1]],off:floor(hh(e,CLK.day,91)*6),since:CLK.day,worked:0,late:0,falta:0,warn:0,extra:0}
}
function workdayFix(J){if(!trabalhaDia(J,J.since))J.off=(J.off+1)%6;return J}
function workday(d){return VIDA.job&&trabalhaDia(VIDA.job,d??CLK.day)}
// virada de dia
function vidaDay(){
 if(!VIDA.on)return
 vida11Fix()
 // família
 if(VIDA.preg&&CLK.day>=VIDA.preg.due){let fem=hh(CLK.day,7,77)<.5,nm=(fem?P8.f:P8.m)[floor(hh(CLK.day,8,77)*(fem?P8.f:P8.m).length)]
  VIDA.kids.push({name:nm,fem,born:CLK.day});VIDA.preg=null;vidaFam(20);big('NASCEU '+(fem?'A ':'O ')+nm.toUpperCase()+'!','Parabéns! A família cresceu');vidaNote('Nasceu '+(fem?'a':'o')+' '+nm+'.')}
 if(VIDA.spouse>=0)vidaAff(VIDA.spouse,VIDA.today.home?1:-1,true)
 vida11Day()
 VIDA.today={}
}
// pagar: à vista, ou financiado com parcela semanal
function vidaPay11(what,price,cb){
 let opts=[],J=VIDA.job
 if(DI.money>=price)opts.push({t:'À vista · '+money(price),fn:()=>{DI.money-=price;cb()}})
 let ent=Math.round(price*.2/100)*100,home=price>150000,rate=home?.0021:.0045
 if(price>1500&&DI.money>=ent&&!VIDA.sujo){
  for(let n of home?[520,1040,1560]:[26,52,104,208]){let inst=pmt(price-ent,rate,n)
   if(!J||inst>J.sal*7/30*.45)continue
   opts.push({t:'Entrada '+money(ent)+' + '+n+'x semanais de '+money(inst)+' ('+Math.round(n/52*10)/10+' anos)',fn:()=>{DI.money-=ent;VIDA.loans.push({what:'Financiamento: '+what.replace(/^Comprar: /,''),type:'fin',P:price-ent,rate,inst,n,left:n});cb()}})}
 }
 if(!opts.length){toast(VIDA.sujo?'Nome sujo: só à vista ('+money(price)+').':'Dinheiro insuficiente: '+money(price)+(price>1500?' (ou entrada de '+money(ent)+' com emprego e parcela até 45% do salário)':''));return}
 vidaAsk(what,'Como você quer pagar? Parcelas entram nas contas de domingo.',opts)
}
// imóveis: comprar, alugar, investir
function vidaHomeDeal(L){
 let cur=VIDA.home,what=(L.kind==='apartamento'?'Apartamento':L.kind.charAt(0).toUpperCase()+L.kind.slice(1))+' '+L.area+' m² · '+L.bairro
 const move=(keep)=>{
  if(cur.own){let hi=homeInfo(cur.i)
   if(keep){VIDA.props.push({i:cur.i,kind:cur.kind,area:cur.area,price:hi.price,rent:hi.rent,bairro:hi.bairro,tenant:false});for(let Ln of VIDA.loans)if(Ln.home&&!Ln.prop)Ln.prop=cur.i;vidaNote('Colocou o imóvel antigo para alugar ('+money(hi.rent)+'/mês).')}
   else{let v=Math.round(hi.price*.95),debt=0;for(let Ln of VIDA.loans)if(Ln.home&&!Ln.prop){debt+=Ln.P;Ln.left=0}VIDA.loans=VIDA.loans.filter(q=>q.left>0);DI.money+=v-debt;vidaNote('Vendeu o imóvel antigo por '+money(v)+(debt?' (quitou '+money(debt)+' do financiamento)':'')+'.')}}
  VIDA.home={i:L.i,kind:L.kind,own:L.sale,rent:L.sale?0:L.rent,price:L.price,area:L.area,loan:0}
  let P=POP;if(!L.bld)for(let r=P.hFirst[L.i];r<P.hFirst[L.i+1];r++){if(r===VIDA.spouse)continue;let j=floor(hh(r,606)*city.homes.length);P.homeOv.set(r,j);VIDA.moved.push([r,j]);replan(r)}
  if(VIDA.spouse>=0){P.homeOv.set(VIDA.spouse,L.i);replan(VIDA.spouse)}
  vidaNote((L.sale?'Comprou ':'Alugou ')+what+' '+(L.kind==='apartamento'?'no ':'na ')+L.addr+'.');big(L.sale?'CASA PRÓPRIA!':'MUDANÇA!',what+(L.sale?'':' · aluguel '+money(L.rent)+'/mês'));sfx('ok')
  VIDA.ls=null;VIDA.target=null;vidaFam(8)
 }
 const ask=()=>{if(!cur.own)return move(false);let hi=homeInfo(cur.i);vidaAsk('E o imóvel onde você mora hoje?',hi.kind+' '+cur.area+' m² · vale '+money(hi.price),[{t:'Vender por '+money(hi.price*.95),fn:()=>move(false)},{t:'Manter e alugar para alguém ('+money(hi.rent)+'/mês, menos 10% da imobiliária)',fn:()=>move(true)}])}
 if(!L.sale){vidaAsk('Alugar: '+what,'Aluguel de '+money(L.rent)+' por mês (cobrado toda semana, no domingo), mais 1 mês de caução.',[{t:'Assinar contrato · caução '+money(L.rent),fn:()=>{if(DI.money<L.rent){toast('Precisa de '+money(L.rent)+' para a caução.');return}DI.money-=L.rent;ask()}}]);return}
 let price=Math.round(L.price*1.03)
 vidaAsk('Comprar: '+what,'Preço com ITBI e cartório: '+money(price)+'.',[
  {t:'Comprar para morar',fn:()=>vidaPay('Comprar: '+what,price,()=>{let Ln=VIDA.loans[VIDA.loans.length-1];if(Ln&&Ln.what.includes(what))Ln.home=true;ask()})},
  {t:'Comprar para alugar (renda toda semana)',fn:()=>vidaInvest(L,price,what)}])
}
function vidaInvest(L,price,what){
 vidaPay('Comprar: '+what,price,()=>{let Ln=VIDA.loans[VIDA.loans.length-1];if(Ln&&Ln.what.includes(what))Ln.prop=L.i
  VIDA.props.push({i:L.i,kind:L.kind,area:L.area,price:L.price,rent:L.rent,bairro:L.bairro,tenant:false});VIDA.ls=null;VIDA.target=null
  vidaNote('Comprou '+what+' para alugar ('+money(L.rent)+'/mês).');big('IMÓVEL PARA RENDA',what+' · procurando inquilino');sfx('ok')})
}
// conversa
function vidaTalkMenu(w){
 let r=w.res,R=vidaRel(r),nm=popName(r),P=POP,ela=nm.fem,o=[]
 const reply=(d,txt,after)=>{let today=R.last===CLK.day;R.last=CLK.day;vidaAff(r,today?Math.sign(d)*min(abs(d),2):d);say([[nm.first,txt]],after)}
 o.push({t:'Bater papo'+((R.know||[]).length<TOPICOS.length&&R.a>=(TOPICOS.find(T=>!(R.know||[]).includes(T.id))||{a:999}).a?' (conhecer melhor)':''),fn:()=>vidaPapo(w,()=>vidaTalkMenu(w))})
 o.push({t:'Elogiar',fn:()=>R.a>10?reply(6,'Ah, obrigad'+(ela?'a':'o')+'! Você também é gente boa.'):reply(-3,'Hã… valeu. A gente mal se conhece.')})
 if(R.st===0)o.push({t:'Pedir o telefone',fn:()=>{if(R.a>=15){R.st=1;vidaNote('Pegou o telefone de '+R.n+'.');say([[nm.first,'Claro! Anota aí. Me manda mensagem.']]);toast(R.n+' agora está nos seus contatos')}else reply(-2,'Melhor não, a gente acabou de se conhecer.')}})
 if(R.st!==0||R.a>=10)o.push({t:'Dar um presente',fn:()=>vidaPresente(r,()=>vidaTalkMenu(w))})
 if(R.st>=1&&R.st<3)o.push({t:'Chamar para um açaí (R$ 24)',fn:()=>{if(DI.money<24)return toast('Sem dinheiro.');if(R.a<20)return reply(-2,'Hoje não dá, fica pra próxima.');DI.money-=24;VIDA.fome=min(100,VIDA.fome+20);vidaEatK(650);vidaSkip(40,'Tomando açaí com '+nm.first+'…',()=>{vidaAff(r,12);VIDA.humor=min(100,VIDA.humor+8);toast('Vocês se divertiram · amizade +12')})}})
 if(R.st>=1&&R.a>=35&&P.rJob[r]>=0||VIDA.call&&VIDA.call.r===r&&VIDA.call.day===CLK.day)o.push({t:'Perguntar se tem vaga onde '+(ela?'ela':'ele')+' trabalha',fn:()=>vidaIndicacao(r)})
 if(R.st===2&&single(r)&&!(VIDA.spouse>=0)&&!Object.values(VIDA.rel).some(q=>q.st===3))o.push({t:'Chamar para sair (encontro)',fn:()=>{if(R.a>=60&&hh(r,CLK.day,412)<.75-(imc()>32?.15:0)){R.st=3;R.since=CLK.day;vidaNote('Começou a namorar '+R.n+'.');say([[nm.first,'Achei que você nunca ia chamar! Vamos sim.']],()=>big('NAMORANDO',R.n))}else reply(-4,'Ah… gosto de você como amig'+(ela?'a':'o')+'.')}})
 if(R.st===3)o.push({t:'Pedir em casamento',fn:()=>{if(R.a>=85&&CLK.day-R.since>=4){R.st=4;VIDA.spouse=r;VIDA.fam=70;P.homeOv.set(r,VIDA.home.i);replan(r);vidaNote('Casou com '+R.n+'! Agora vocês moram juntos.');say([[nm.first,'SIM! Mil vezes sim!']],()=>big('CASAMENTO!',R.n+' vai morar com você · cuide da família'))}else reply(-6,'Calma, ainda é cedo pra isso…')}})
 if(R.st===4&&!VIDA.preg)o.push({t:'Conversar sobre ter um filho',fn:()=>{if(R.a>=70&&VIDA.home.area>=30&&VIDA.fam>=50){VIDA.preg={due:CLK.day+7};vidaNote('Vocês vão ter um bebê!');say([[nm.first,'Vamos! Vai ser lindo. Em uma semana a família cresce.']],()=>big('BEBÊ A CAMINHO','Nasce em 7 dias'))}else reply(-2,VIDA.home.area<30?'Num barraco desse tamanho? Primeiro uma casa maior.':VIDA.fam<50?'Você mal para em casa… primeiro a gente precisa de mais tempo juntos.':'Ainda não, vamos esperar mais um pouco.')}})
 o.push({t:'Provocar',fn:()=>{reply(-22,['Qual é a tua, hein?','Vai procurar o que fazer!','Tá me tirando?'][floor(Math.random()*3)]);w.scared=3}})
 o.push({t:'Tchau',fn:()=>{}})
 let info=REL_TXT[R.st]+' · afinidade '+Math.round(R.a)+(single(r)?' · solteir'+(nm.fem?'a':'o'):'')+' · '+jobInfo(r).txt
 vidaAsk(nm.full,info,o)
}
// ação contextual (F)
function vidaContext(pv){
 if(!VIDA.on)return null
 let P=POP,now=CLK.min,J=VIDA.job
 if(!onFoot){
  if(VIDA.inOwn&&pv<2){
   let [hx,hz]=homeDoor();if(hypot(hx-x,hz-t)<30)return {k:'F',txt:'Estacionar na sua vaga e sair',fn:()=>{let sp=vidaVaga();if(sp){x=sp.X;t=sp.Z;yaw=sp.a;seat()}exitCar()}}
   if(VIDA.car&&(VIDA.car.dmg||damage)>.02){let p=oficinaPerto(x,t);if(p!==null){let [a,b]=placeDoor(p);if(hypot(a-x,b-t)<22)return {k:'F',txt:'Mecânico: consertar o carro ('+money(consertoPreco())+')',fn:()=>vidaConserto(placeName(p).replace(/^(o|a) /,''))}}}
  }
  return null
 }
 if(!VIDA.onBike&&VIDA.bike&&hypot(VIDA.bike.x-x,VIDA.bike.t-t)<1.8)return {k:'F',txt:'Subir na bicicleta',fn:bikeMount}
 let [hx,hz]=homeDoor()
 if(hypot(hx-x,hz-t)<4.5&&performance.now()-(VIDA.exitT||0)>900)return {k:'F',txt:'Entrar em casa',fn:vidaEnter}
 {let m=vidaMineStatic();if(m&&m.x!==undefined&&hypot(m.x-x,m.z-t)<fleet[m.kind].l+1.3)return vidaPodeDirigir()?{k:'F',txt:'Entrar no seu '+fleet[m.kind].name,fn:()=>boardCar(m,m.kind,m.color)}:{k:'',txt:vidaSemCarteira(),fn:null}}
 if(J){let [jx,jz]=jobDoor(),d=hypot(jx-x,jz-t)
  if(d<16&&workday()){let td=VIDA.today
   if(!td.in&&now>=J.sh[0]-90&&now<J.sh[1]-30&&!td.falta&&CLK.day>=J.since)return {k:'F',txt:'Bater o ponto de entrada'+(now>J.sh[0]+10?' (atrasado)':''),fn:vidaClockIn}
   if(td.in&&!td.out&&now>=J.sh[1]-5)return {k:'F',txt:'Bater o ponto de saída',fn:()=>vidaClockOut(false)}
   if(td.in&&!td.out)return {k:'F',txt:'Trabalhar até o fim do turno ('+clockTxt(J.sh[1])+')',fn:vidaWorkSkip}
   if(td.out&&!td.early&&!td.extra&&now<J.sh[1]+90)return {k:'F',txt:'Fazer 2h de hora extra (+'+money(J.sal/25/8*3)+')',fn:vidaHoraExtra}
  }}
 if(VIDA.applied){let p=P.empP[VIDA.applied.e],[ax,az]=placeDoor(p)
  if(hypot(ax-x,az-t)<16){if(now>=8*60&&now<=18*60)return {k:'F',txt:'Fazer a entrevista: '+VIDA.applied.title,fn:vidaInterview};return {k:'',txt:'O RH atende das 8h às 18h',fn:null}}}
 for(let di=0;di<DEALERS.length;di++){let p=bizPos(DEALERS[di]);if(hypot(p.X-x,p.Z-t)<6)return {k:'F',txt:'Ver carros: '+DEALERS[di].name,fn:()=>vidaDealer(di)}}
 for(let si=0;si<STORES.length;si++){let p=bizPos(STORES[si]);if(hypot(p.X-x,p.Z-t)<9)return {k:'F',txt:'Ver móveis: '+STORES[si].name,fn:()=>vidaStore(si,false)}}
 // autoescola e aulas
 {let p=bizPos(AUTOESCOLA);if(hypot(p.X-x,p.Z-t)<9){let c=VIDA.curso.find(q=>q.id==='cnh')
  if(VIDA.cnh.has)return {k:'',txt:'Autoescola Ilha: você já tem carteira',fn:null}
  if(!c)return {k:'F',txt:'Matricular na autoescola ('+money(CURSO.cnh.taxa)+')',fn:()=>vidaMatricula(CURSO.cnh)}
  return cursoHora(CURSO.cnh)?{k:'F',txt:'Aula de direção ('+(c.done+1)+'/'+CURSO.cnh.aulas+')',fn:()=>vidaAula(c,false)}:{k:'',txt:'Aulas de direção das 8h às 20h',fn:null}}}
 for(let c of VIDA.curso){let C=CURSO[c.id];if(C.onde==='auto')continue;let [a,b]=cursoPos(C);if(hypot(a-x,b-t)<18)return cursoHora(C)?{k:'F',txt:'Assistir aula: '+C.n+' ('+(c.done+1)+'/'+C.aulas+')',fn:()=>vidaAula(c,false)}:{k:'',txt:'Aulas: 7h às 11h ou 18h às 21h',fn:null}}
 if(VIDA.target&&VIDA.target.home!==undefined){let L=VIDA.target.L,[dx,dz]=doorOf(L.i);if(hypot(dx-x,dz-t)<9)return {k:'F',txt:(L.sale?'Comprar':'Alugar')+' este imóvel ('+(L.sale?money(L.price):money(L.rent)+'/mês')+')',fn:()=>vidaHomeDeal(L)}}
 if(VIDA.target&&VIDA.target.seller){let L=VIDA.target.seller,[dx,dz]=doorOf(homeOf(L.r));if(hypot(dx-x,dz-t)<14)return {k:'F',txt:'Negociar o '+fleet[L.car.kind].name+' de '+popName(L.r).first,fn:()=>vidaSeller(L)}}
 for(let a of LIFE.anch.values())if(a.kind==='bus'&&hypot(a.X-x,a.Z-t)<5)return {k:'F',txt:'Pegar ônibus (R$ 4,70)',fn:vidaBusMenu}
 // comércio: comer, mercado, academia, bar, oficina
 let l=P.nearPlaces(x,t,[0,1],30,3)
 for(let p of l){let nm=placeName(p),[dx,dz]=placeDoor(p);if(hypot(dx-x,dz-t)>7)continue
  if(/Padaria|Lanchonete|Restaurante|Sorveteria/.test(nm))return {k:'F',txt:'Comer n'+nm,fn:()=>vidaComerFora(nm)}
  if(/^o Bar /.test(nm))return {k:'F',txt:'Entrar n'+nm,fn:()=>vidaAsk(nm,'O que vai ser?',[{t:'Comer alguma coisa',fn:()=>vidaComerFora(nm)}].concat(lazerOpts('bar',nm)))}
  if(/Academia/.test(nm))return {k:'F',txt:'Academia: '+(VIDA.acad>=CLK.day?'treinar':'matricular'),fn:()=>vidaLazer('academia',nm)}
  if(/Oficina/.test(nm)&&VIDA.car&&(VIDA.car.dmg||0)>.02)return {k:'F',txt:'Mecânico: consertar o carro ('+money(consertoPreco())+')',fn:()=>vidaConserto(nm.replace(/^(o|a) /,''))}
  if(P.PK[p]===1||/Mercadinho|Hortifrúti|Açougue/.test(nm))return {k:'F',txt:'Fazer compras n'+nm,fn:()=>vidaMercado(nm.replace(/^(o|a) /,''),P.PK[p]!==1)}
 }
 // lazer: shopping, estádio, praias e praças
 const poi=(id,R)=>{let p=P.poiIdx[id];if(p===undefined)return false;return hypot(P.PX[p]-x,P.PZ[p]-t)<R}
 if(poi('plaza',60))return {k:'F',txt:'Ilha Plaza: cinema, compras, comida',fn:()=>vidaLazer('plaza','Ilha Plaza')}
 if(poi('luso',70))return {k:'F',txt:'Estádio Luso-Brasileiro',fn:()=>vidaLazer('estadio','Estádio Luso-Brasileiro')}
 let bp=P.nearPlaces(x,t,[9],60,1);if(bp.length)return {k:'F',txt:'Curtir a praia',fn:()=>vidaLazer('praia',placeName(bp[0]).replace(/^(o|a) /,''))}
 let pp=P.nearPlaces(x,t,[8],35,1);if(pp.length)return {k:'F',txt:'Praça: caminhar, brincar',fn:()=>vidaLazer('praca',placeName(pp[0]).replace(/^(o|a) /,''))}
 return null
}
// painel de objetivo
function vidaObj(){
 let J=VIDA.job,now=CLK.min,td=VIDA.today,s='',dist=(X,Z)=>kmTxt(hypot(X-x,Z-t))
 s+='<small>'+DOW_TXT[CLK.day%7].toUpperCase()+' · DIA '+(CLK.day+1)+'</small>'
 if(J){let [jx,jz]=jobDoor()
  if(!workday())s+='<b>Folga hoje (escala 5x1)</b><p>'+J.title+' · volta '+diaTxt(nextTrab(J))+' às '+clockTxt(J.sh[0])+'</p>'
  else if(CLK.day<J.since)s+='<b>Emprego novo começa amanhã</b><p>'+J.title+' · '+clockTxt(J.sh[0])+'</p>'
  else if(td.falta)s+='<b>Você faltou hoje</b><p>Faltas: '+J.falta+'/3</p>'
  else if(!td.in&&now<J.sh[0]+120)s+='<b>Entrar às '+clockTxt(J.sh[0])+'</b><p>'+J.title+' · '+placeName(J.p)+' · '+dist(jx,jz)+'</p>'
  else if(td.in&&!td.out)s+='<b>Trabalhando até '+clockTxt(J.sh[1])+'</b><p>'+(now>=J.sh[1]-5?'Bata o ponto de saída':'Fique por perto ou pule o turno')+'</p>'
  else s+='<b>Dia de trabalho cumprido</b><p>Próximo turno: '+diaTxt(nextTrab(J))+' às '+clockTxt(J.sh[0])+'</p>'
 }else s+='<b>Sem emprego</b><p>Veja vagas e bicos no CELULAR</p>'
 if(VIDA.applied)s+='<p style="color:#8ff0a4">Entrevista: '+VIDA.applied.title+'</p>'
 let nx=VIDA.deliv.find(d=>d.st!=='entregue');if(nx)s+='<p>Entrega: '+ITEM[nx.item].name+' · '+(nx.day===CLK.day?'hoje':DOW_TXT[nx.day%7])+' '+clockTxt(nx.min)+(nx.truck?' · caminhão a caminho':'')+'</p>'
 if(CLK.day%7===6){let tot=vidaWeekBills().reduce((a,b)=>a+b[1],0);s+='<p style="color:'+(DI.money-tot<-vidaLimite()?'#ff8b8b':'#ffbf44')+'">Contas da semana vencem hoje à meia-noite: '+money(tot)+'</p>'}
 if(temFamilia()&&VIDA.fam<35)s+='<p style="color:#ff8b8b">A família sente a sua falta ('+Math.round(VIDA.fam)+'/100)</p>'
 return s
}
function vidaBar(){
 let b=$('vBar');if(!b)return
 if(!VIDA.on){b.hidden=true;return}
 b.hidden=false
 let h='<i>📱</i> '+money(DI.money)+' <u class="'+(VIDA.fome<25?'low':'')+'">🍽 '+Math.round(VIDA.fome)+'</u><u class="'+(VIDA.sono<25?'low':'')+'">💤 '+Math.round(VIDA.sono)+'</u><u class="'+(VIDA.stress>75?'low':'')+'">😣 '+Math.round(VIDA.stress)+'</u>'+(temFamilia()?'<u class="'+(VIDA.fam<30?'low':'')+'">❤ '+Math.round(VIDA.fam)+'</u>':'')
 if(h!==b.dataset.h){b.dataset.h=h;b.innerHTML=h}
}
// ---------- o celular ----------
function vidaTabs(){
 let V=VIDA,tabs=[['hoje','Hoje'],['ir','GPS'],['trab','Trabalho'],['bicos','Bicos'],['estudo','Estudo'],['banco','Banco'],['saude','Saúde'],['cont','Contatos'],['carros','Carros'],['imov','Imóveis'],['casa','Casa'],['news','Notícias']]
 $('vTabs').innerHTML=tabs.map(([k,n])=>'<button data-t='+k+(k===vTab?' class=on':'')+'>'+n+'</button>').join('')
 $('vTabs').querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();vTab=b.dataset.t;vidaTabs()})
 let B=$('vBody'),h='',P=POP,J=V.job
 const btn=(id,txt,cls)=>'<button data-a="'+id+'"'+(cls?' class='+cls:'')+'>'+txt+'</button>'
 const acts={},row=(a,b)=>'<span>'+a+'</span><b>'+b+'</b>'
 const bills=vidaWeekBills(),btot=bills.reduce((a,b)=>a+b[1],0),dleft=(6-CLK.day%7)
 if(vTab==='hoje'){
  let H=V.home,hi=homeInfo(H.i)
  h+='<h3>'+DOW_TXT[CLK.day%7]+', dia '+(CLK.day+1)+' · '+clockTxt(CLK.min)+'</h3>'
  h+='<div class=kv>'+row('Dinheiro',money(DI.money)+(DI.money<0?' (cheque especial)':''))+row('Fome',bar(V.fome))+row('Sono',bar(V.sono))+row('Humor',bar(V.humor))+row('Estresse',sbar(V.stress))+(temFamilia()?row('Família',bar(V.fam)):'')+row('Peso',V.peso.toFixed(1).replace('.',',')+' kg · '+imcTxt())+'</div>'
  h+='<p><b>Contas da semana:</b> '+money(btot)+' · vencem '+(dleft?'domingo à meia-noite (faltam '+dleft+' dia'+(dleft>1?'s':'')+')':'<b style="color:#ffbf44">hoje à meia-noite</b>')+'<br>Saldo depois das contas: <b style="color:'+(DI.money-btot<0?'#ff8b8b':'#8ff0a4')+'">'+money(DI.money-btot)+'</b>'+(vidaRendas()?' · + '+money(vidaRendas())+' de aluguéis':'')+'</p>'
  h+='<p><b>Casa:</b> '+H.kind+' '+H.area+' m² · '+hi.addr+', '+hi.bairro+' · '+(H.own?'própria':'aluguel '+money(H.rent)+'/mês')+'<br>Despensa: '+V.pantry.r+' refeições rápidas, '+V.pantry.s+' saudáveis</p>'
  h+='<p><b>Trabalho:</b> '+(J?J.title+' · '+clockTxt(J.sh[0])+'–'+clockTxt(J.sh[1])+' · escala 5x1 · próxima folga '+diaTxt(nextFolga(J)):'desempregado')+'</p>'
  h+='<p><b>Carro:</b> '+(V.car?carTxt(V.car)+((V.car.dmg||0)>.02?' · <span style="color:#ff8b8b">avaria '+Math.round(V.car.dmg*100)+'%</span>':''):'nenhum (ônibus R$ 4,70)')+' · '+(V.cnh.has?'carteira: '+V.cnh.pts+' pontos'+(V.cnh.susp>=CLK.day?' (SUSPENSA)':''):'sem carteira')+'</p>'
  if(V.spouse>=0||V.kids.length||V.preg)h+='<p><b>Família:</b> '+(V.spouse>=0?'casado com '+popName(V.spouse).full:'')+(V.kids.length?' · filhos: '+V.kids.map(k=>k.name+' ('+floor((CLK.day-k.born)/12)+' anos)').join(', '):'')+(V.preg?' · bebê chega '+(V.preg.due-CLK.day<=1?'amanhã':'em '+(V.preg.due-CLK.day)+' dias'):'')+'</p>'
  h+=btn('gHome','GPS: casa')+(J?btn('gJob','GPS: trabalho'):'')+(V.target?btn('noTgt','Tirar destino'):'')+btn('w30','Esperar 30 min')+btn('w60','Esperar 1 hora')
  acts.gHome=()=>{let [X,Z]=homeDoor();gpsSet(X,Z,'Casa')};acts.gJob=()=>{let [X,Z]=jobDoor();gpsSet(X,Z,'Trabalho')}
  acts.noTgt=()=>{V.target=null;vidaTabs()}
  acts.w30=()=>{vidaPhone(false);vidaSkip(30,'Esperando…')};acts.w60=()=>{vidaPhone(false);vidaSkip(60,'Esperando…')}
  h+='<h4>Diário</h4><ul class=log>'+V.log.slice(0,12).map(l=>'<li><i>D'+(l.day+1)+' '+clockTxt(l.min)+'</i> '+l.txt+'</li>').join('')+'</ul>'
 }
 if(vTab==='ir'){
  h+='<h3>GPS</h3><p>Escolha o destino: a rota mais rápida aparece no mapa, considerando a velocidade máxima de cada rua.'+(V.target?'<br>Indo para: <b>'+V.target.label+'</b> · '+kmTxt(hypot(V.target.X-x,V.target.Z-t))+' em linha reta':'')+'</p>'
  if(V.target){h+=btn('noTgt','Cancelar rota','warn');acts.noTgt=()=>{V.target=null;vidaTabs()}}
  gpsDestinos().sort((a,b)=>a.d-b.d).forEach((d,k)=>{h+='<div class=card><b>'+d.n+'</b><br><small>'+kmTxt(d.d)+' em linha reta</small>'+btn('g'+k,'Traçar rota')+(d.d>450?btn('b'+k,'🚌 Ônibus'):'')+'</div>';acts['g'+k]=()=>gpsSet(d.X,d.Z,d.n);acts['b'+k]=()=>{vidaPhone(false);gpsSet11(d.X,d.Z,d.n,{noAsk:true});modoMenu(d.X,d.Z,d.n)}})
  h+='<h4>Diversão e esporte</h4><p><small>Estresse: '+sbar(V.stress)+'<br>O estresse sobe com trabalho, trânsito e ônibus cheio, e só baixa com lazer, esporte e gente.</small></p>'
  funList().map(F=>({F,d:hypot(F.X-x,F.Z-t)})).sort((a,b)=>a.d-b.d).forEach(({F,d},k)=>{let ab=funAberto(F);h+='<div class=card><b>'+F.ic+' '+F.n+'</b><br><small>'+(ab?'<span style="color:#8ff0a4">aberto</span>':'fechado')+' · '+funHoras(F)+' · '+kmTxt(d)+'</small>'+btn('f'+k,'Ir até lá')+'</div>';acts['f'+k]=()=>gpsSet(F.X,F.Z,F.ic+' '+F.n)})
  h+='<h4>Linhas de ônibus</h4><p><small>Passagem '+fareTxt()+' · bilhete único: a segunda condução em até 2h30 sai de graça. Marque um destino e escolha "Ônibus" para ver quais linhas pegar e quanto andar.</small></p>'
  if(NET)NET.lines.forEach(L=>{h+='<div class=card><b>'+L.num+'</b> '+L.name+'<br><small>'+L.stops.length+' pontos · '+kmTxt(L.len)+' · a cada '+L.freq+' min</small></div>'})
 }
 if(vTab==='trab'){
  if(J){let T=TT[J.ti],pc=vidaPromoChance(J)
   h+='<h3>'+J.title+'</h3><p>'+placeName(J.p)+'<br>'+money(J.sal)+'/mês · cai na conta '+money(J.sal/25)+' por dia trabalhado<br>'+clockTxt(J.sh[0])+' às '+clockTxt(J.sh[1])+' · escala 5x1 (5 dias de trabalho, 1 de folga) · próxima folga: '+diaTxt(nextFolga(J))+'</p>'
   h+='<div class=kv>'+row('Dias trabalhados',J.worked)+row('Atrasos',J.late)+row('Faltas',J.falta+'/3')+row('Horas extras',(J.extra||0)*2+' h')+row('Chance de promoção',(pc*100).toFixed(1).replace('.',',')+'% por dia')+'</div>'
   h+='<p><small>Promoção não tem meta: pode acontecer ou não. A chance cresce com o tempo de casa; atrasos e faltas derrubam, hora extra e bom humor ajudam. Cargos acima pedem formação.</small></p>'+btn('quit','Pedir demissão','warn')
   acts.quit=()=>vidaAsk('Pedir demissão?','Você perde o emprego atual.',[{t:'Sim, pedir demissão',fn:()=>{vidaQuit();vidaPhone(true)}},{t:'Não',fn:()=>vidaPhone(true)}])
  }else h+='<h3>Desempregado</h3><p>Escolha uma vaga e vá até o lugar para a entrevista (8h às 18h). Amigos também indicam vagas.</p>'
  if(V.call&&V.call.day===CLK.day)h+='<div class=card><b>'+popName(V.call.r).full+'</b> ligou: tem vaga onde trabalha. Converse com '+(popName(V.call.r).fem?'ela':'ele')+'.'+btn('callF','Onde mora?')+'</div>',acts.callF=()=>{let [X,Z]=doorOf(homeOf(V.call.r));gpsSet(X,Z,'Casa de '+popName(V.call.r).first)}
  h+='<h4>Vagas na Ilha hoje · experiência: '+V.xp+' dias · formação: '+(V.edu.filter(e=>e!=='cnh').map(qualTxt).join(', ')||'fundamental')+'</h4>'
  vidaVagas().forEach((v,k)=>{let p=P.empP[v.e],sh=SHIFT[v.shift],okq=temQual(v.q);h+='<div class=card><b>'+v.title+'</b> · '+money(v.sal)+'/mês<br><small>'+placeName(p)+' · '+clockTxt(sh[0])+'–'+clockTxt(sh[1])+' · '+(v.q?'pede '+qualTxt(v.q)+(okq?' ✓':' ✗'):'sem formação')+' · '+(v.req?v.req+' dias de experiência':'sem experiência')+'</small>'+btn('ap'+k,V.applied&&V.applied.id===v.id?'Entrevista marcada':'Candidatar-se',V.xp<v.req||!okq?'dim':'')+'</div>';acts['ap'+k]=()=>vidaApply(v)})
 }
 if(vTab==='bicos'){
  h+='<h3>Bicos de hoje</h3><p>Trabalhos avulsos: dinheiro extra que custa tempo, energia'+(temFamilia()?' e tempo com a família':'')+'. Um de cada por dia.</p>'
  bicosHoje().forEach((b,k)=>{let okq=!b.req||temQual(b.req),done=V.bicos[b.id]===CLK.day;h+='<div class=card><b>'+b.n+'</b> · '+money(b.pay)+'<br><small>'+b.h+' horas · das '+b.from+'h às '+(b.to+b.h)+'h · gasta '+b.kc+' kcal'+(b.req?' · pede '+qualTxt(b.req)+(okq?' ✓':' ✗'):'')+(b.car?' · precisa de carro e carteira':'')+'</small>'+btn('b'+k,done?'Feito hoje':'Fazer agora',done||!okq?'dim':'')+'</div>';acts['b'+k]=()=>{vidaPhone(false);vidaBico(b)}})
 }
 if(vTab==='estudo'){
  h+='<h3>Estudo e qualificação</h3><p>Formação: '+(V.edu.length?V.edu.map(e=>CURSO[e].n).join(', '):'ensino fundamental')+'</p>'
  if(V.curso.length){h+='<h4>Cursando</h4>';V.curso.forEach((c,k)=>{let C=CURSO[c.id],hasPc=V.items.some(i=>i.id==='pc');h+='<div class=card><b>'+C.n+'</b> · '+c.done+'/'+C.aulas+' aulas '+bar(c.done/C.aulas*100)+'<br><small>'+(C.onde==='auto'?'Autoescola Ilha · 8h às 20h':placeName(cursoLugar(C))+' · 7h às 11h ou 18h às 21h')+(C.ead?' · ou online em casa, no computador':'')+(c.last===CLK.day?' · aula de hoje feita':'')+'</small>'+btn('gc'+k,'GPS até a aula')+(C.ead&&hasPc?'':'')+'</div>';acts['gc'+k]=()=>{let [X,Z]=cursoPos(C);gpsSet(X,Z,'Aula: '+C.n)}})}
  h+='<h4>Cursos na Ilha</h4>'
  CURSOS.forEach((C,k)=>{if(V.edu.includes(C.id)||V.curso.some(c=>c.id===C.id))return;let ok=!C.pre||temQual(C.pre)
   h+='<div class=card><b>'+C.n+'</b><br><small>'+C.aulas+' aulas de '+(C.id==='cnh'?'2':'3')+'h · '+(C.taxa?'pacote '+money(C.taxa):C.sem?money(C.sem)+'/semana':'gratuito')+(C.pre?' · pede '+qualTxt(C.pre)+(ok?' ✓':' ✗'):'')+(C.ead?' · tem aula online':'')+'</small>'+btn('m'+k,'Matricular',ok?'':'dim')+'</div>';acts['m'+k]=()=>{vidaMatricula(C);vidaTabs()}})
 }
 if(vTab==='banco'){
  h+='<h3>Banco da Ilha</h3><div class=kv>'+row('Saldo',money(DI.money))+row('Cheque especial',money(vidaLimite())+' de limite · 8% ao mês')+row('Nome',V.sujo?'<span style="color:#ff8b8b">sujo (contas atrasadas)</span>':'limpo')+(V.jurosCE?row('Juros pagos no cheque',money(V.jurosCE)):'')+'</div>'
  h+='<h4>Contas desta semana · vencem '+(dleft?'domingo, meia-noite':'hoje, meia-noite')+'</h4>'+bills.map(b=>'<div class=card>'+b[0]+' · <b>'+money(b[1])+'</b></div>').join('')+'<p>Total: <b>'+money(btot)+'</b>'+(vidaRendas()?' · entra '+money(vidaRendas())+' de aluguéis':'')+' · saldo depois: <b style="color:'+(DI.money-btot<0?'#ff8b8b':'#8ff0a4')+'">'+money(DI.money-btot)+'</b></p><p><small>Guarde durante a semana: o salário cai todo dia, as contas vêm de uma vez no domingo. Faltou dinheiro: multa de 2%, juros e nome sujo. Duas semanas sem aluguel: despejo.</small></p>'
  if(V.billsW)h+='<p><small>Semana passada: pagou '+money(V.billsW.tot)+(V.billsW.unpaid?' · ficaram '+money(V.billsW.unpaid)+' atrasados':'')+'</small></p>'
  if(V.loans.length){h+='<h4>Dívidas</h4>';V.loans.forEach((L,k)=>{h+='<div class=card><b>'+L.what+'</b><br><small>saldo devedor '+money(L.P)+' · '+L.left+' de '+L.n+' parcelas de '+money(L.inst)+'/semana · juros '+(L.rate*100).toFixed(2).replace('.',',')+'%/semana</small>'+btn('q'+k,'Quitar ('+money(L.P)+')')+'</div>';acts['q'+k]=()=>{vidaQuitar(L);vidaTabs()}})}
  h+='<h4>Pegar dinheiro emprestado</h4>'
  for(let ty of ['banco','fin','agiota']){let T=LOANT[ty],mx=loanMax(ty);h+='<div class=card><b>'+T.n+'</b> · '+(T.rate*100).toFixed(1).replace('.',',')+'% por semana<br><small>'+(ty==='banco'?'Pede emprego e nome limpo · até 4 salários':ty==='fin'?'Aprova rápido, juros altos':'Sem perguntas. Atrasou, a dívida cresce e o agiota cobra')+' · limite hoje: '+money(mx)+'</small>'+btn('L'+ty,'Simular',mx?'':'dim')+'</div>';acts['L'+ty]=()=>vidaLoanMenu(ty)}
  let fu=V.fines.filter(f=>!f.paid);if(fu.length||V.cnh.has){h+='<h4>Carteira e multas</h4><p>'+(V.cnh.has?'Pontos: '+V.cnh.pts+'/20'+(V.cnh.susp>=CLK.day?' · SUSPENSA até '+DOW_TXT[V.cnh.susp%7].toLowerCase():''):'Sem carteira')+'</p>'+fu.map(f=>'<div class=card>Dia '+(f.day+1)+': '+f.txt+' · <b>'+money(f.val)+'</b> · '+f.pts+' pts</div>').join('')}
 }
 if(vTab==='saude'){
  let kc=vidaKc(),b=imc()
  h+='<h3>Saúde</h3><div class=kv>'+row('Peso',V.peso.toFixed(1).replace('.',',')+' kg')+row('Altura',V.alt.toFixed(2).replace('.',',')+' m')+row('IMC',b.toFixed(1).replace('.',',')+' · '+imcTxt())+row('Hoje comeu',Math.round(kc.in)+' kcal')+row('Hoje gastou',Math.round(kc.out)+' kcal')+row('Balanço',(kc.in-kc.out>0?'+':'')+Math.round(kc.in-kc.out)+' kcal')+'</div>'
  h+='<p><small>Comida rápida é barata, tem mais caloria e engorda aos poucos; comida caseira saudável e restaurante leve mantêm ou emagrecem. Tudo gasta caloria: cada trabalho tem o seu esforço, andar e se exercitar gastam mais. De carro gasta pouco; de ônibus você anda até o ponto e gasta mais. 7.700 kcal a mais ou a menos = 1 kg.</small></p>'
  h+='<h4>Estresse · '+Math.round(V.stress)+'/100</h4><p>'+sbar(V.stress)+'<br><small>Acumula ao longo da semana: trabalho, trânsito, ônibus, fome e sono ruim. Baixa com esporte, conversa, passeios, samba, praia, pesca e qualquer diversão da Ilha (aba GPS → Diversão). Acima de 70 o humor cai e a chance de promoção diminui; em 100 vem a estafa: um dia inteiro de atestado.</small></p>'
  if(kc.hist.length)h+='<h4>Últimos dias</h4>'+kc.hist.slice(0,7).map(d=>'<div class=card>Dia '+(d.day+1)+': comeu '+d.in+' · gastou '+d.out+' kcal · '+String(d.peso).replace('.',',')+' kg</div>').join('')
  if(temFamilia())h+='<h4>Família · '+Math.round(V.fam)+'/100</h4><p><small>O laço com a família precisa ser cultivado: jantar juntos, passear na praia, cinema, jogo no estádio, brincar com as crianças, chegar cedo em casa. Hora extra e bicos enriquecem, mas afastam. Abaixo de 12 por 3 dias seguidos, vem o divórcio.</small></p>'
 }
 if(vTab==='cont'){
  let l=Object.entries(V.rel).sort((a,b)=>b[1].a-a[1].a)
  h+='<h3>Contatos e conhecidos</h3>'+(l.length?'':'<p>Converse com as pessoas na rua (F) para conhecer gente. Com afinidade, peça o telefone, dê presentes, vire amigo, namore, case. Amigos indicam vagas.</p>')
  for(let [r,R] of l){r=+r;let wn=ondeEsta(r),sb=sabeTxt(r);h+='<div class=card><b>'+R.n+'</b> · '+REL_TXT[R.st]+' '+bar((R.a+100)/2)+'<br><small>'+P.rAge[r]+' anos · '+jobInfo(r).txt+'</small><small class=where>📍 Agora: '+wn.txt+' · '+kmTxt(hypot(wn.X-x,wn.Z-t))+'</small>'+(sb?'<small class=know>Você sabe: '+sb+'</small>':'<small class=know>Converse mais para conhecer melhor</small>')+btn('now'+r,'📍 Ir até '+(popName(r).fem?'ela':'ele')+' agora')+btn('map'+r,'🗺 Ver no mapa')+(R.st>=1?btn('call'+r,'Ligar'):'')+btn('find'+r,'GPS: onde mora')+'</div>'
   acts['now'+r]=()=>vidaSeguir(r,false);acts['map'+r]=()=>vidaSeguir(r,true)
   acts['call'+r]=()=>{if(R.called===CLK.day)return toast('Vocês já se falaram hoje.');R.called=CLK.day;vidaAff(r,3);V.humor=min(100,V.humor+2);toast('Você ligou para '+R.n+' · afinidade +3');vidaTabs()}
   acts['find'+r]=()=>{let [X,Z]=doorOf(homeOf(r));gpsSet(X,Z,'Casa de '+R.n)}}
 }
 if(vTab==='carros'){
  h+='<h3>Carros</h3><p>'+(V.car?'Seu carro: '+carTxt(V.car)+' · vale '+money(carValue(V.car))+' (na troca '+money(vidaTradeVal())+')'+((V.car.dmg||0)>.02?'<br><span style="color:#ff8b8b">Avaria: '+Math.round(V.car.dmg*100)+'% · conserto '+money(consertoPreco())+'</span>':''):'Você ainda não tem carro.')+'<br>'+(V.cnh.has?'Carteira: '+V.cnh.pts+'/20 pontos':'Sem carteira: faça a autoescola (aba ESTUDO)')+'</p>'
  if(V.car){h+=btn('mkCar','GPS: meu carro');acts.mkCar=()=>{let m=vidaMineStatic(),a=m?{x:m.x,t:m.z}:V.carAt;if(a)gpsSet(a.x,a.t,'Seu carro')}
   if((V.car.dmg||0)>.02){h+=btn('ofi','GPS: mecânico mais perto')+btn('gui','Chamar guincho');acts.ofi=()=>{let p=oficinaPerto(x,t);if(p!==null){let [a,b]=placeDoor(p);gpsSet(a,b,'Mecânico')}};acts.gui=vidaGuincho}
   h+=btn('adCar',V.ads.some(a=>a.t==='car')?'Anunciado':'Anunciar à venda');acts.adCar=()=>{vidaAnunciaCarro();vidaTabs()}}
  h+='<h4>Lojas</h4>'
  DEALERS.forEach((D,di)=>{let st=dealerStock(di);h+='<div class=card><b>'+D.name+'</b><br><small>'+D.sub+' · '+st.length+' carros · de '+money(min(...st.map(c=>c.price)))+' a '+money(max(...st.map(c=>c.price)))+'</small>'+btn('dl'+di,'GPS até a loja')+'</div>';acts['dl'+di]=()=>{let p=bizPos(D);gpsSet(p.X,p.Z,D.name)}})
  h+='<h4>Classificados da Ilha (moradores vendendo)</h4>'
  classifieds().forEach((L,k)=>{let ad=popAddress(L.r);h+='<div class=card><b>'+carTxt(L.car)+'</b> · '+money(L.price)+(L.price>=8000?'<small class=know>'+finTxt(L.price,'car')+'</small>':'')+'<br><small>'+popName(L.r).full+' · '+ad.where+', '+ad.bairro+'</small>'+btn('cl'+k,'Ir ver o carro')+'</div>';acts['cl'+k]=()=>{let [X,Z]=doorOf(homeOf(L.r));VIDA.target={X,Z,label:'Ver carro de '+popName(L.r).first,seller:L,keep:true};vidaPhone(false)}})
 }
 if(vTab==='imov'){
  let hi=homeInfo(V.home.i)
  h+='<h3>Imóveis</h3><p>Você mora: '+V.home.kind+' '+V.home.area+' m², '+hi.bairro+(V.home.own?' (seu, vale '+money(hi.price)+')':' · aluguel '+money(V.home.rent)+'/mês')+'</p>'
  if(V.props.length){h+='<h4>Seus imóveis para alugar · renda '+money(vidaRendas())+'/semana</h4>';V.props.forEach((p,k)=>{h+='<div class=card><b>'+p.kind+' '+p.area+' m²</b> · '+(p.bairro||'')+'<br><small>'+(p.tenant?'alugado · '+money(p.rent)+'/mês (menos 10% da imobiliária)':'vazio · procurando inquilino')+' · vale '+money(p.price)+'</small>'+btn('vp'+k,'Vender ('+money(p.price*.95)+')')+'</div>';acts['vp'+k]=()=>{vidaVendeProp(p);vidaTabs()}})}
  h+='<h4>Anúncios da semana</h4>'
  for(let [k,L] of listings().entries()){h+='<div class=card><b>'+(L.sale?'VENDE':'ALUGA')+' · '+L.kind+' '+L.area+' m²</b>'+(L.rooms?' · '+L.rooms+' quarto'+(L.rooms>1?'s':''):'')+'<br><small>'+L.addr+', '+L.bairro+(L.bld?' · '+L.floor+'º andar':'')+(L.sale?' · rende ~'+money(L.rent)+'/mês alugado':'')+'</small><br><b class=pr>'+(L.sale?money(L.price):money(L.rent)+'/mês')+'</b>'+(L.sale?'<small class=know>'+finTxt(L.price*1.03,'home')+'</small>':'')+btn('vi'+k,'Visitar')+'</div>'
   acts['vi'+k]=()=>{let [X,Z]=doorOf(L.i);VIDA.target={X,Z,label:'Visitar imóvel ('+L.bairro+')',home:L.i,L,keep:true};vidaPhone(false)}}
 }
 if(vTab==='casa'){
  h+='<h3>Casa</h3><p>Itens na casa: '+V.items.length+' · caixas para montar: '+V.box.length+'<br>Despensa: '+V.pantry.r+' rápidas + '+V.pantry.s+' saudáveis · cabem '+pantryCap()+'</p>'
  let ds=V.deliv.filter(d=>d.st!=='entregue');if(ds.length)h+='<h4>Entregas marcadas</h4>'+ds.map(d=>'<div class=card>'+ITEM[d.item].name+' · '+(d.day===CLK.day?'hoje':DOW_TXT[d.day%7])+' às '+clockTxt(d.min)+' · '+d.st+'</div>').join('')
  if(V.ads.length)h+='<h4>Seus anúncios</h4>'+V.ads.map(a=>'<div class=card>'+a.n+' · '+money(a.val)+' · deve vender '+diaTxt(max(0,a.day-CLK.day))+'</div>').join('')
  h+='<h4>Lojas (na loja o frete é grátis; pelo site, R$ 39)</h4>'
  STORES.forEach((S,si)=>{h+='<div class=card><b>'+S.name+'</b><br><small>'+S.sub+'</small>'+btn('st'+si,'Comprar pelo site')+btn('go'+si,'GPS até a loja')+'</div>';acts['st'+si]=()=>{vidaPhone(false);vidaStore(si,true)};acts['go'+si]=()=>{let p=bizPos(S);gpsSet(p.X,p.Z,S.name)}})
 }
 if(vTab==='news'){
  h+='<h3>Notícias da Ilha</h3>'
  let n=(P.news||[]).slice(0,25);h+=n.length?n.map(q=>'<div class=card><small>Dia '+(q.day+1)+'</small><br>'+q.txt+'</div>').join(''):'<p>As notícias chegam a cada virada de dia: quem foi contratado, demitido, promovido, quem trocou de carro.</p>'
  if(P.stats)h+='<p>Desemprego na Ilha: '+(P.stats.unemp/P.workers.length*100).toFixed(1).replace('.',',')+'%</p>'
 }
 B.innerHTML=h
 B.querySelectorAll('button[data-a]').forEach(b=>b.onclick=e=>{e.stopPropagation();acts[b.dataset.a]&&acts[b.dataset.a]()})
}
