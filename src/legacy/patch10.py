# v10: vida do jogador, mercados, casa por dentro
vida=open('vida10.js',encoding='utf-8').read()
casa=open('casa10.js',encoding='utf-8').read()
R("T.DefaultLoadingManager.onLoad=",vida+"\n"+casa+"\nT.DefaultLoadingManager.onLoad=")
# quem sai da Ilha some no fim da Linha Vermelha
R("function v6gone(o,d){\n if(d>340)return true\n if(o.keep)return false","function v6gone(o,d){\n if(d>340)return true\n if(o.exitOk&&(d>70||!v6seen(o.x,o.z)))return true\n if(o.keep)return false")
# ações do modo vida
R(" if(DI.line)return {k:'F',txt:'Continuar',fn:skipLine}\n let pv=onFoot?abs(heroV):hypot(vx,vt)\n"," if(DI.line)return {k:'F',txt:'Continuar',fn:skipLine}\n let pv=onFoot?abs(heroV):hypot(vx,vt)\n if(VIDA.on){let vc=vidaContext(pv);if(vc)return vc}\n")
R("  if(best.static&&best.res!==undefined)return","  if(best.mine)return {k:'F',txt:'Entrar no seu '+g.name,fn:()=>boardCar(best,best.kind,best.color)}\n  if(best.lot)return {k:'F',txt:'Ver: '+carTxt(best.lot)+' · '+money(best.lot.price),fn:()=>vidaBuyStock(best.lot)}\n  if(best.static&&best.res!==undefined)return")
R("  return {k:'F',txt:'Com licença, me empresta? ('+g.name+')',fn:()=>borrow(best)}",
  "  if(VIDA.on&&(best.res===undefined||!vidaFriend(best.res)))return {k:'',txt:best.res===undefined?'Este veículo não está disponível':popName(best.res).first+' não te conhece: só amigos emprestam o carro',fn:null}\n  return {k:'F',txt:'Com licença, me empresta? ('+g.name+')',fn:()=>borrow(best)}")
# o seu carro: estacionado continua seu
R(" DI.park={x,t,y,yaw,pitch,roll,kind:carIndex,color:material(11).color.getHex()}"," DI.park={x,t,y,yaw,pitch,roll,kind:carIndex,color:material(11).color.getHex(),mine:VIDA.on&&VIDA.inOwn}")
R(" let p=DI.park;DI.park=null;onFoot=false\n"," let p=DI.park;DI.park=null;onFoot=false;if(VIDA.on)VIDA.inOwn=!!p.mine\n")
R(" if(DI.park){let p=DI.park;staticCar(p.kind,p.color,p.x,p.t,p.yaw);DI.park=null}\n let i=flow.indexOf(o);if(i>=0)flow.splice(i,1)\n onFoot=false",
  " if(DI.park){let p=DI.park;staticCar(p.kind,p.color,p.x,p.t,p.yaw,p.mine?{keep:true,mine:true}:undefined);DI.park=null}\n let i=flow.indexOf(o);if(i>=0)flow.splice(i,1)\n onFoot=false;if(VIDA.on)VIDA.inOwn=!!o.mine")
R("function v6leaveFoot(){\n if(!DI)return\n if(DI.park){let p=DI.park;staticCar(p.kind,p.color,p.x,p.t,p.yaw);DI.park=null}",
  "function v6leaveFoot(){\n if(!DI)return\n if(DI.park){let p=DI.park;staticCar(p.kind,p.color,p.x,p.t,p.yaw,p.mine?{keep:true,mine:true}:undefined);DI.park=null}")
R(" onFoot=false;DI.park=null;DI.hero.down=0;"," if(typeof VIDA!=='undefined'&&VIDA.on&&DI.park&&DI.park.mine)vidaParkMine()\n onFoot=false;DI.park=null;DI.hero.down=0;")
R(" seat();cam.position.set(x-6.55*sin(yaw),y+2.68,-t+6.55*cos(yaw))\n}"," seat();cam.position.set(x-6.55*sin(yaw),y+2.68,-t+6.55*cos(yaw))\n if(typeof VIDA!=='undefined'&&VIDA.on&&!VIDA.inOwn)vidaFoot(x,t)\n}")
# sem teletransporte no modo vida
R("function travel(index,pt){\n","function travel(index,pt){\n if(VIDA.on){inMap=false;$('atlas').hidden=true;toast('Na vida real não tem teletransporte: vá a pé, de ônibus ou de carro.');play();return}\n")
# marcadores, painel, mapa, água
R(" if(DI.ev){let p=spot(DI.ev.at);list.push([p.X,p.Z,0xff9a3c])}\n DI.marks=list"," if(DI.ev){let p=spot(DI.ev.at);list.push([p.X,p.Z,0xff9a3c])}\n vidaMarks(list)\n DI.marks=list")
R(" if(html!==DI.objHTML){"," if(VIDA.on&&!(s||DI.stage==='talk'))html=vidaObj()+(DI.ev?html.slice(html.indexOf('<div class=ev>')):'')\n if(html!==DI.objHTML){")
R(" if(DI.park)dot(DI.park.x,DI.park.t,'#6fd3ff',5)"," if(DI.park)dot(DI.park.x,DI.park.t,'#6fd3ff',5)\n for(let o of flow)if(o.mine)dot(o.x,o.z,'#6fd3ff',6)")
R("if(w.wet>=1){w.wet=0;knock(w,p.vx,p.vz,false);","if(w.wet>=1){w.wet=0;knock(w,p.vx,p.vz,false);vidaWet(w);")
R("  fireTick(dt);dropsTick(dt)","  fireTick(dt);dropsTick(dt);vidaTick(dt)")
# pausa no modo vida
R("menu('Garagem','Escolha o carro ou ajuste o som.','CONTINUAR')","menu(VIDA.on?'Pausa':'Garagem',VIDA.on?'Vida na Ilha · '+DOW_TXT[CLK.day%7]+', dia '+(CLK.day+1)+' · '+clockTxt(CLK.min):'Escolha o carro ou ajuste o som.','CONTINUAR')")
# botões do menu
R("<button id=contBtn hidden>CONTINUAR</button><button id=start>JOGAR</button>","<button id=contBtn hidden>CONTINUAR</button><button id=vidaBtn>VIDA NA ILHA</button><button id=start>PASSEIO LIVRE</button>")
R(" c.hidden=!s||!!CLK.started\n"," c.hidden=!s||!!CLK.started\n let vb=$('vidaBtn');if(vb)vb.hidden=!!CLK.started\n")
R(" if(c)c.onclick=e=>{e.stopPropagation();if(gameLoad()){CLK.started=true;saveUI();play()}}",
  " if(c)c.onclick=e=>{e.stopPropagation();if(gameLoad()){CLK.started=true;saveUI();play()}}\n let vb=$('vidaBtn');if(vb)vb.onclick=e=>{e.stopPropagation();if(savedGame()&&!confirm('Começar uma vida nova? O jogo salvo será substituído.'))return;vidaStart(false)}")
R(" lastSpot={X:x,Z:t,a:yaw}\n clearTraffic();popClock(0)"," lastSpot={X:x,Z:t,a:yaw}\n clearTraffic();popClock(0)\n vidaLoad(st.vida,st)")
R(" onFoot=true;x=fx;t=fz;y=H(x,t)+.9;"," onFoot=true;if(VIDA.on)VIDA.inOwn=false;x=fx;t=fz;y=H(x,t)+.9;")
R(" let money='R$ '+DI.money,sw=bagTotal()+' DOCES'"," let money='R$ '+Math.round(DI.money).toLocaleString('pt-BR'),sw=bagTotal()+' DOCES'")
