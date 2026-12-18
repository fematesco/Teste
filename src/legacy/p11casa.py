s=open('casa10_v10.bak',encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a)); s=s.replace(a,b)
a=s.index(" if(['cook','fridge','eat'].includes(I.act)){")
b=s.index(" if(!o.length)o.push({t:'Só enfeite")
s=s[:a]+""" let fam=temFamilia()&&!VIDA.pensao,fn=1+(VIDA.spouse>=0?1:0)+(VIDA.pensao?0:VIDA.kids.length)
 if(['cook','fridge','eat'].includes(I.act)){
  if(!has('cook')&&!has('fridge'))o.push({t:'Precisa de fogão, fogareiro ou geladeira',dis:true})
  else if(!pantryN())o.push({t:'Despensa vazia: faça compras no mercado',dis:true})
  else{
   if(VIDA.pantry.r)o.push({t:'Comer comida rápida ('+VIDA.pantry.r+' na despensa · '+MEAL.r.kc+' kcal)',fn:()=>vidaComerCasa('r',false)})
   if(VIDA.pantry.s)o.push({t:'Comer comida caseira saudável ('+VIDA.pantry.s+' · '+MEAL.s.kc+' kcal)',fn:()=>vidaComerCasa('s',false)})
   if(fam&&has('cook')){if(VIDA.pantry.s>=fn)o.push({t:'Fazer janta saudável para a família ('+fn+' porções)',fn:()=>vidaComerCasa('s',true)});else if(VIDA.pantry.r>=fn)o.push({t:'Janta rápida em família ('+fn+' porções)',fn:()=>vidaComerCasa('r',true)})}
  }
 }
 if(I.act==='tv'||I.act==='game'){o.push({t:(I.act==='tv'?'Ver TV':'Jogar videogame')+' por 1 hora',fn:()=>vidaSkip(60,I.act==='tv'?'Vendo TV…':'Jogando…',()=>{VIDA.humor=min(100,VIDA.humor+12);toast('Humor +12')})})
  if(fam)o.push({t:I.act==='tv'?'Ver um filme com a família (2h)':'Jogar com a família (1h)',fn:()=>vidaSkip(I.act==='tv'?120:60,'Em família…',()=>{VIDA.humor=min(100,VIDA.humor+12);vidaFam(9);toast('Família +9')})})}
 if(I.act==='rest'){o.push({t:'Descansar 1 hora',fn:()=>vidaSkip(60,'Descansando no sofá…',()=>{VIDA.sono=min(100,VIDA.sono+12);VIDA.humor=min(100,VIDA.humor+5)},true)})
  if(fam)o.push({t:'Conversar com a família (30 min)',fn:()=>vidaSkip(30,'Conversando em família…',()=>{vidaFam(6);if(VIDA.spouse>=0)vidaAff(VIDA.spouse,3,true);VIDA.humor=min(100,VIDA.humor+4);toast('Família +6')})})}
 if(I.act==='pc'){
  for(let c of VIDA.curso){let C=CURSO[c.id];if(C.ead)o.push({t:'Aula online: '+C.n+' ('+(c.done+1)+'/'+C.aulas+')',fn:()=>vidaAula(c,true)})}
  let fb=BICOS.find(b=>b.id==='free');if(temQual('info'))o.push({t:'Freela no computador (3h, '+money(fb.pay)+')',fn:()=>vidaBico(fb)})
  o.push({t:'Procurar vagas',fn:()=>{vTab='trab';vidaPhone(true)}})
  o.push({t:'Ver cursos',fn:()=>{vTab='estudo';vidaPhone(true)}})
 }
 if(I.act==='read')o.push({t:'Ler um livro 1 hora (+1 dia de experiência)',fn:()=>vidaSkip(60,'Lendo…',()=>{VIDA.xp+=1;VIDA.humor=min(100,VIDA.humor+6)})})
 if(I.act==='baby')o.push({t:VIDA.kids.length&&!VIDA.pensao?'Brincar com '+VIDA.kids[VIDA.kids.length-1].name:'O berço está vazio por enquanto',dis:!VIDA.kids.length||VIDA.pensao,fn:()=>vidaSkip(30,'Brincando com o bebê…',()=>{VIDA.humor=min(100,VIDA.humor+15);vidaFam(8)})})
 if(it.id==='churras')o.push({t:'Churrasco com amigos e família (4h · R$ 180)',fn:()=>{if(DI.money<180)return toast('Sem dinheiro para a carne.');DI.money-=180;vidaSkip(240,'Churrasco na laje…',()=>{let fr=Object.keys(VIDA.rel).map(Number).filter(r=>VIDA.rel[r].st>=1).sort((a,b)=>VIDA.rel[b].a-VIDA.rel[a].a).slice(0,4);for(let r of fr)vidaAff(r,8,true);vidaFam(16);VIDA.humor=min(100,VIDA.humor+20);vidaEatK(1100);VIDA.fome=min(100,VIDA.fome+60);toast('Churrasco! '+(fr.length?fr.length+' amigos vieram · ':'')+'humor +20')})}})
"""+s[b:]
R(""" if(k==='guard'||k==='vend'){
  CASA.scene.remove(m)""",""" const off=()=>{CASA.scene.remove(m);CASA.objs.splice(CASA.objs.indexOf(m),1);VIDA.items.splice(VIDA.items.indexOf(it),1);CASA.sel=null;casaUI()}
 if(k==='vend'){let I=ITEM[it.id],v=Math.round(I.price*.35);vidaAsk('Vender: '+I.name,'Vender agora para o brechó do bairro, ou anunciar na internet por um preço melhor (vende em 1 a 3 dias).',[
   {t:'Vender agora · '+money(v),fn:()=>{off();DI.money+=v;toast('Vendeu '+I.name+' por '+money(v))}},
   {t:'Anunciar na internet · cerca de '+money(I.price*.65),fn:()=>{off();vidaAnunciaItem(it.id)}}]);return}
 if(k==='guard'){
  CASA.scene.remove(m)""")
open('casa10.js','w',encoding='utf-8').write(s)
print('ok')
