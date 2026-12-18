# v12: bicicleta, casa sem bugs, comida automática, conversas, celular sempre à mão, financiamento, nada some
R("function casaOpen(){\n","function casaOpen10(){\n")
R("function casaClose(){\n","function casaClose10(){\n")
R("function vidaNeeds(m,sleeping){\n","function vidaNeeds10(m,sleeping){\n")
v12=open('vida12.js',encoding='utf-8').read()
R("T.DefaultLoadingManager.onLoad=",v12+"\nT.DefaultLoadingManager.onLoad=")
# o carro do jogador nunca é removido por distância
R("function v6gone(o,d){\n if(d>340)return true\n","function v6gone(o,d){\n if(o.mine)return false\n if(d>340)return true\n")
# se você desmaiar dirigindo o seu carro, ele fica estacionado onde estava
R(" if(!onFoot){onFoot=true;DI.park=null}\n x=p.X+sin(p.a)*1.6"," if(!onFoot){if(typeof VIDA!=='undefined'&&VIDA.on&&VIDA.inOwn){exitCar();vidaParkMine()}onFoot=true;DI.park=null}\n x=p.X+sin(p.a)*1.6")
# bicicleta: mais rápido que a pé
R("want=keys.w?(run?6.6:3.9):keys.s?-1.7:0","want=keys.w?(run?spdRun():spdWalk()):keys.s?-1.7:0")
R("want=jy>.18?(m>.9&&jy>.5?6.6:3.9*min(1,.35+(jy-.18)/.5)):jy<-.35?-1.7:0","want=jy>.18?(m>.9&&jy>.5?spdRun():spdWalk()*min(1,.35+(jy-.18)/.5)):jy<-.35?-1.7:0")
R(" h.phase+=h.v*dt*2.15\n"," h.phase+=h.v*dt*(bikeOn()?.85:2.15)\n")
R("let hd=drawPerson(L,Hd,x,t,yaw,h.phase,g,1,null,null,0,0,H(x,t),HERO_LOOK,min(1.35,abs(h.v)/3.4))",
  "let bk=bikeOn()&&g<.1,hd=drawPerson(L,Hd,x,t,yaw,h.phase,g,1,null,null,0,0,H(x,t)+(bk?.24:0),HERO_LOOK,bk?.45:min(1.35,abs(h.v)/3.4))")
R("  // boné e lançador de tortas\n  if(g<.5){","  // (na Ilha não tem arma nenhuma)\n  if(false){")
R(" // personagens\n let tags=0\n"," vida12Draw(dt)\n // personagens\n let tags=0\n")
R("$('gear').textContent=onFoot?'A PÉ '","$('gear').textContent=onFoot?(bikeOn()?'BIKE ':'A PÉ ')")
# o celular e a bicicleta ficam visíveis dentro de casa
R("body.inside>*:not(#casa,#vAsk,#vPhone,#vFade,#vBar,","body.inside>*:not(#casa,#vAsk,#vPhone,#vFade,#vBar,#vTel,")
R("Dá pra ir a pé ou de ônibus (R$ 4,70).","Vou de bicicleta (tecla B ou 🚲 para descer e subir), a pé ou de ônibus (R$ 4,70).")
R("dealerStock(di).map(c=>({t:carTxt(c)+' · '+money(c.price),","dealerStock(di).map(c=>({t:carTxt(c)+' · '+money(c.price)+(c.price>=8000?' · ou financiado':''),")
R("['Dica','No CELULAR (tecla V):","['Dica','No CELULAR (botão 📱 embaixo do mapa ou tecla V, até dentro de casa):")
R("['tel','CELULAR']]","['tel','📱 CELULAR']]")
