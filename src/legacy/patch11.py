# v11: a Ilha é o mundo; jogo de vida, sem armas, sem missões, sem pegar carro dos outros
v11=open('vida11.js',encoding='utf-8').read()+"\n"+open('vida11b.js',encoding='utf-8').read()
R("T.DefaultLoadingManager.onLoad=",v11+"\nT.DefaultLoadingManager.onLoad=")
# velocidade máxima de cada rua também para o trânsito
R(" goal=min(goal,turnLimit(o,r))\n goal=v6car(o,goal,dt,d)\n"," goal=min(goal,turnLimit(o,r),vlim(r)/3.6*(.93+.07*(fleet[o.kind].cruise||1)))\n goal=v6car(o,goal,dt,d)\n")
# batida em outro carro e atropelamento custam caro
R("   impact(-rel,x-nx*R,t-nz*R,nx,nz)\n","   impact(-rel,x-nx*R,t-nz*R,nx,nz);vidaCrash(o,-rel)\n")
R("knock(o,vx,vt,true);addHeat(.8);","knock(o,vx,vt,true);vidaAtropelo(o);")
# no modo vida, o carro só se conserta no mecânico
R("function repairCar(){\n","function repairCar(){\n if(typeof VIDA!=='undefined'&&VIDA.on&&VIDA.inOwn&&!VIDA.fixing)return\n")
R("'Carro avariado  •  G para consertar na garagem'","(VIDA.on?'Carro avariado  •  leve a um mecânico (CELULAR → GPS)':'Carro avariado  •  G para consertar na garagem')")
# GPS no minimapa e no mapa grande
R(" for(let o of flow)if(o.kind===10&&(o.chase||o.blitz)&&o.x!==undefined)dot(o.x,o.z,(elapsed*4|0)%2?'#ff3b3b':'#3fa0ff',6)"," gpsDraw(b,sx,sy,full,k)")
# sem armas
R("function fireTick(dt){\n","function fireTick(dt){\n keys.fire=false\n")
R("  if(running&&'123'.includes(k)&&k.length===1)selectGun(+k-1)\n  if(running&&k==='x')selectGun(DI.gun+1)\n","")
# sem missões, eventos de doces e fiscais
R("  missionTick(dt);eventTick(dt)\n","")
R("  if(DI.stage==='idle'&&STORY[DI.m]?.who===id)return {k:'F',txt:'Conversar com '+c.name,fn:startMission}\n  if(c.shop&&onFoot)return {k:'F',txt:'Comprar doces com '+c.name+' (10 por R$ 25)',fn:()=>buy(c)}\n",
  "  if(c.shop&&onFoot&&VIDA.on)return {k:'F',txt:'Comprar '+(id==='tia'?'balas (R$ 5)':'brigadeiros (R$ 6)')+' com '+c.name,fn:()=>vidaDoce(c,id)}\n")
R(" for(let w of walkers)if(w.want&&!(w.down>0)&&w.X!==undefined&&hypot(w.X-x,w.Z-t)<2.4)return {k:'F',txt:'Vender um doce (R$ 7)',fn:()=>sellTo(w)}\n","")
# carro dos outros não se pega
R("  if(best.mine)return {k:'F',txt:'Entrar no seu '+g.name,fn:()=>boardCar(best,best.kind,best.color)}",
  "  if(best.mine)return vidaPodeDirigir()?{k:'F',txt:'Entrar no seu '+g.name,fn:()=>boardCar(best,best.kind,best.color)}:{k:'',txt:vidaSemCarteira(),fn:null}")
R("""  if(best.static)return {k:'F',txt:'Entrar no '+g.name,fn:()=>boardCar(best,best.kind,best.color)}
  if(best.asked&&best.refuse)return null
  if(best.v>2.5)return {k:'',txt:'Espere o '+g.name+' parar',fn:null}
  if(VIDA.on&&(best.res===undefined||!vidaFriend(best.res)))return {k:'',txt:best.res===undefined?'Este veículo não está disponível':popName(best.res).first+' não te conhece: só amigos emprestam o carro',fn:null}
  return {k:'F',txt:'Com licença, me empresta? ('+g.name+')',fn:()=>borrow(best)}""","""  return null""")
R(" if(DI.park){let p=DI.park,g=fleet[p.kind];if(hypot(p.x-x,p.t-t)<g.l+1.6)return {k:'F',txt:'Entrar no '+g.name,fn:enterPark}}",
  " if(DI.park){let p=DI.park,g=fleet[p.kind];if(hypot(p.x-x,p.t-t)<g.l+1.6)return VIDA.on&&!vidaPodeDirigir()?{k:'',txt:vidaSemCarteira(),fn:null}:{k:'F',txt:'Entrar no '+g.name,fn:enterPark}}")
# painel: vida ou passeio livre
R(" if(VIDA.on&&!(s||DI.stage==='talk'))html=vidaObj()+(DI.ev?html.slice(html.indexOf('<div class=ev>')):'')\n",
  " html=VIDA.on?vidaObj():'<small>PASSEIO LIVRE</small><b>Explore a Ilha</b><p>Dirija ou ande a pé, converse com os moradores. Para viver a Ilha de verdade, escolha VIDA NA ILHA no menu.</p>'\n")
# botões e painel de armas somem
R("#v6btns button#v6pie{border-color:#6fd3ff}","#v6btns button#v6pie{border-color:#6fd3ff}#v6pie,#v6gun,#v6wal{display:none!important}")
# textos
R("<title>Ilha GT • Rio de Janeiro</title>","<title>Vida na Ilha • Ilha do Governador</title>")
R("<div id=desc>Doce Ilha: o Barão do Adoçante quer acabar com os doces da Ilha. Ande a pé, peça carros com licença, use armas de água e ajude a Tia das Balas, a Dona Clacluda e o Fábio Júnior a manter a Ilha adoçada.</div>",
  "<div id=desc>Vida na Ilha: a Ilha do Governador é o mundo inteiro. Comece num barraco no Dendê com um emprego simples e construa a sua vida: trabalho, estudo, contas da semana, família, casa e carro. Ou faça um passeio livre pela Ilha.</div>")
R("WASD anda ou dirige　 •　 F sai, entra ou pede carro　 •　 Espaço esguicha　 •　 1-3 armas　 •　 Shift corre","WASD anda ou dirige　 •　 F ação (entrar, sair, conversar)　 •　 V celular　 •　 Shift corre")
R("<div id=loading><b>ILHA <em>GT</em>","<div id=loading><b>VIDA NA <em>ILHA</em>")
R("<header><b>ILHA <em>GT</em></b>","<header><b>VIDA NA <em>ILHA</em></b>")
