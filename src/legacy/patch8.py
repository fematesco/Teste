# v8: Ilha viva — moradores, rotinas, viagens com origem e destino
pop=open('pop8.js',encoding='utf-8').read()
R("T.DefaultLoadingManager.onLoad=",pop+"\nT.DefaultLoadingManager.onLoad=")
# sem carros e pedestres aleatórios: só quem está mesmo indo a algum lugar
i=s.index("function seedFlow(){\n")
j=s.index("let nextSpawn=0",i)
s=s[:i]+"function seedFlow(){\n popTick();popBoard()\n}\n"+s[j:]
R(" if(elapsed>=nextSpawn){seedFlow();nextSpawn=elapsed+.77}"," popClock(dt)\n if(elapsed>=nextSpawn){seedFlow();nextSpawn=elapsed+.25}")
R("function clearTraffic(){let keep=flow.filter(o=>o.keep);flow.length=walkers.length=0;flow.push(...keep);nextSpawn=0}",
  "function clearTraffic(){let keep=flow.filter(o=>o.keep);flow.length=walkers.length=0;flow.push(...keep);nextSpawn=0;popClear()}")
# rota própria
R("function nextLink(o){\n let best=null","function nextLink(o){\n if(o.route)return routeNext(o)\n let best=null")
R("o.next2=nextLink({e:o.next,kind:o.kind,dest:o.dest,chase:o.chase})","o.next2=nextLink({e:o.next,kind:o.kind,dest:o.dest,chase:o.chase,route:o.route,ri:o.ri})")
R(" if(v6gone(o,d)){flow.splice(j,1);continue}"," if(v6gone(o,d)){popGone(o);flow.splice(j,1);continue}")
R(" if(!o.next){flow.splice(j,1);continue}"," if(!o.next){popGone(o);flow.splice(j,1);continue}")
R(" let dw=hypot(x-o.X,t-o.Z);if(dw>170||dw>138&&!v6seen(o.X,o.Z,2))walkers.splice(j,1);else pedestrian(o,dt)",
  " let dw=hypot(x-o.X,t-o.Z);if(o.gone||dw>170||dw>138&&!v6seen(o.X,o.Z,2)){popGone(o);walkers.splice(j,1)}else pedestrian(o,dt)")
R(" if(o.chase)return chaseGoal(o,goal,dt,d)\n if(o.dest&&!o.parkT){"," if(o.chase)return chaseGoal(o,goal,dt,d)\n if(o.route)goal=popDrive(o,goal)\n if(o.dest&&!o.parkT){")
# estacionado que sai de cena volta a aparecer depois no mesmo lugar
R("let o=flow[j];if(o.static){if(v6static(o,dt))flow.splice(j,1);continue}","let o=flow[j];if(o.static){if(v6static(o,dt)){popGone(o);flow.splice(j,1)}continue}")
# carro estacionado de morador: o dono não está, não dá para pegar
R("  if(best.static)return {k:'F',txt:'Entrar no '+g.name,fn:()=>boardCar(best,best.kind,best.color)}",
  "  if(best.static&&best.res!==undefined)return {k:'',txt:'Carro de '+popName(best.res).first+' ('+g.name+'), estacionado: '+(popName(best.res).fem?'ela':'ele')+' está n'+placeName(POP.oPlace[best.trip]),fn:null}\n  if(best.static)return {k:'F',txt:'Entrar no '+g.name,fn:()=>boardCar(best,best.kind,best.color)}")
# conversar
R(" for(let w of walkers)if(w.want&&!(w.down>0)&&w.X!==undefined&&hypot(w.X-x,w.Z-t)<2.4)return {k:'F',txt:'Vender um doce (R$ 7)',fn:()=>sellTo(w)}",
  " for(let w of walkers)if(w.want&&!(w.down>0)&&w.X!==undefined&&hypot(w.X-x,w.Z-t)<2.4)return {k:'F',txt:'Vender um doce (R$ 7)',fn:()=>sellTo(w)}\n {let tw=null,td=2.6;for(let w of walkers)if(w.res!==undefined&&!(w.down>0)&&!(w.scared>0)&&w.X!==undefined){let d=hypot(w.X-x,w.Z-t);if(d<td){td=d;tw=w}}\n  if(tw)return {k:'F',txt:'Conversar com '+(popName(tw.res).fem?'a ':'o ')+popName(tw.res).first,fn:()=>popTalk(tw)}}")
# emprestar: quem desce é o dono, com nome e destino
R(" lines.push([o.kind===5?'Motorista do ônibus':o.kind===6?'Taxista':'Motorista',ans])"," lines.push([popOwner(o),ans])")
R(" if(no){lines.push(['Motorista',no]);"," if(no){lines.push([popOwner(o),no]);")
R("  walkers.push({X:o.x,Z:o.z,u:cl(u,3,r.len-3),L:side*(r.w+1.1),r,speed:(Math.random()<.5?-1:1)*1.3,",
  "  let pw=popLend(o);if(pw&&pw.wr){walkers.push(pw)}else walkers.push({res:pw?pw.res:undefined,X:o.x,Z:o.z,u:cl(u,3,r.len-3),L:side*(r.w+1.1),r,speed:(Math.random()<.5?-1:1)*1.3,")
R("<button id=start>JOGAR</button><button id=goMap>ABRIR MAPA</button>","<button id=contBtn hidden>CONTINUAR</button><button id=start>JOGAR</button><button id=goMap>ABRIR MAPA</button><button id=saveBtn hidden>SALVAR JOGO</button>")
# relógio no HUD e hora do dia no painel
R("<div id=loc><small>RIO DE JANEIRO</small><span id=street></span></div>","<div id=loc><small>RIO DE JANEIRO</small><span id=clk>07:10</span><span id=street></span></div>")
R("<div class=mixers>","<div id=hourPick><small>HORA DO DIA</small><button data-m=430>MANHÃ 7h10</button><button data-m=720>ALMOÇO 12h</button><button data-m=1050>FIM DE TARDE 17h30</button><button data-m=1200>NOITE 20h</button></div><div class=mixers>")
i=s.index("</style>");s=s[:i]+"#clk{color:#ffbf44;font-weight:900;margin-right:9px;font-variant-numeric:tabular-nums}#hourPick{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:1.4vh 0}#hourPick small{width:100%}#hourPick button{padding:6px 9px;font-size:10px;opacity:.7}#hourPick button.on,#hourPick button.on:hover{opacity:1;border-color:#ffbf44;background:#ffbf44;color:#081621}@media(max-height:500px){#hourPick{margin:4px 0}#hourPick small{display:none}#hourPick button{padding:4px 6px;font-size:9px}}#contBtn{background:#ffbf44;color:#081621;border-color:#ffbf44;margin-right:10px}#saveBtn{border-color:#8ff0a4;color:#8ff0a4}#contBtn[hidden],#saveBtn[hidden]{display:none}@media(pointer:fine) and (min-width:761px) and (min-height:500px){body #v6btns{top:auto;bottom:calc(3vw + 292px);flex-direction:row}}\n"+s[i:]
R("T.DefaultLoadingManager.onLoad=","document.querySelectorAll('#hourPick button').forEach(b=>{b.classList.toggle('on',+b.dataset.m===430);b.onclick=e=>{e.stopPropagation();popHour(+b.dataset.m)}})\nT.DefaultLoadingManager.onLoad=")
# salva ao pausar
R("function pause(){if(running){repairCar();","function pause(){if(running){gameSave(false);repairCar();")
