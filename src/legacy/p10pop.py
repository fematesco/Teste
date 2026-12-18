p='pop8.js';s=open(p).read()
def R(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(s.count(a),a[:80])
    s=s.replace(a,b)
# --- dias de trabalho por tipo de empregador (bit 0 = segunda)
R("const ETK=Object.keys(ET)","""const ETK=Object.keys(ET)
// dias de trabalho: bit 0 = segunda ... bit 6 = domingo
const WD5=31,WD6=63,ALL=127
const ET_DAYS={escola:WD5,fora:WD5,naval:WD5,base:WD5,clinica:WD5,igreja:ALL,padaria:WD6,mercadinho:WD6,farmacia:WD6,lanchonete:WD6,loja:WD6,acougue:WD6,salao:WD6,oficina:WD6,hortifruti:WD6,academia:WD6,auto:WD5}
const DIAS=['segunda','terça','quarta','quinta','sexta','sábado','domingo']
function workDays(r,et){let m=ET_DAYS[et];if(m!==undefined)return m===WD6&&hh(r,215)<.3?(ALL&~(1<<floor(hh(r,216)*6))):m
 // quem trabalha todo dia tem uma folga por semana
 return ALL&~(1<<floor(hh(r,217)*7))}
function dow(){return CLK.day%7}""")
R("const OUT=3,oPlace=new Int32Array(N*OUT).fill(-1),","const OUT=3,oWk=new Uint8Array(N*OUT),oPlace=new Int32Array(N*OUT).fill(-1),")
R("for(let j=0;j<OUT;j++){oPlace[o+j]=-1;oMode[o+j]=0;oOut[o+j]=0}","for(let j=0;j<OUT;j++){oPlace[o+j]=-1;oMode[o+j]=0;oOut[o+j]=0;oWk[o+j]=ALL}\n  let wk=ALL")
R("oOut[o+ob]=outdoor?1:0;ob++","oOut[o+ob]=outdoor?1:0;oWk[o+ob]=wk;ob++")
# escola só de segunda a sexta
R("   out(S.p,sh[0]-5-u2*15,sh[1]+u3*10)\n","   wk=WD5;out(S.p,sh[0]-5-u2*15,sh[1]+u3*10);wk=ALL\n")
R("   out(fd?poiIdx.saida:poiIdx.cocota,","   wk=WD5;out(fd?poiIdx.saida:poiIdx.cocota,")
R("false,fd&&rCar[r]>=0?2:3)\n","false,fd&&rCar[r]>=0?2:3);wk=ALL\n")
R("    out(u1<.5?poiIdx.plaza:pick([0,1],2500,49),","    wk=WD6;out(u1<.5?poiIdx.plaza:pick([0,1],2500,49),")
R("9*60+u2*90,11*60+30+u3*60)\n    if(u4<.4)","9*60+u2*90,11*60+30+u3*60);wk=ALL\n    if(u4<.4)")
R("   out(w,s0-early,s1+(job===JOB_PONTE||job===JOB_BARCAS?40:3)+u3*12,false,mode)",
  "   wk=workDays(r,role===6?'taxi':job>=0?ETK[empET[job]]:'fora')\n   out(w,s0-early,s1+(job===JOB_PONTE||job===JOB_BARCAS?40:3)+u3*12,false,mode)")
R("POP={PX,PZ,PK,PH,Pn,","POP={oWk,setJob,tryEmp,eg,EG,pickTitle,workers,PX,PZ,PK,PH,Pn,")
# o dia de hoje vale para esta saída?
R("function homeOf(r){","function today(o){return (POP.oWk[o]>>dow())&1}\nfunction homeOf(r){")
R("  if(P.oPlace[o]<0||floor(dep/10)!==bk)continue\n","  if(P.oPlace[o]<0||floor(dep/10)!==bk||!today(o))continue\n")
R("if(P.oPlace[o]===p&&P.oOut[o]&&inSpan(now,arrOf(o)+3,P.oBack[o]))here.push(o)","if(P.oPlace[o]===p&&P.oOut[o]&&today(o)&&inSpan(now,arrOf(o)+3,P.oBack[o]))here.push(o)")
R("if(P.oPlace[o]!==p||P.oMode[o]!==2||!inSpan(now,arrOf(o)+1,P.oBack[o]))continue","if(P.oPlace[o]!==p||P.oMode[o]!==2||!today(o)||!inSpan(now,arrOf(o)+1,P.oBack[o]))continue")
# vagas na calçada quando a rua está cheia
R("""function parkSpot(o){
 let P=POP,p=P.oPlace[o],c=placeRoad(p);if(!c)return null
 let r=c.e.r,slot=floor(hh(o,91)*c.nS),u=cl(c.u0+(slot-(c.nS-1)/2)*6.4,6,max(6,r.len-7))
 let [X,Z]=pointOn(c.e,u,r.w-.95)
 return {X,Z,a:atan2(c.e.s,c.e.c),slot,p,u,e:c.e}""","""function parkSpot(o,alt){
 let P=POP,p=P.oPlace[o],c=placeRoad(p);if(!c)return null
 let r=c.e.r,slot=floor(hh(o,alt?92:91)*c.nS),u=cl(c.u0+(slot-(c.nS-1)/2)*6.4+(alt?3.2:0),6,max(6,r.len-7))
 // alt: em cima da calçada (meio-fio), quando as vagas da rua estão tomadas
 let [X,Z]=pointOn(c.e,u,alt?r.w+.55:r.w-.95)
 return {X,Z,a:atan2(c.e.s,c.e.c),slot:slot+(alt?1000:0),p,u,e:c.e,walk:!!alt}""")
R("   let sp=parkSpot(o);if(!sp||used.has(sp.slot))continue","   let sp=parkSpot(o);if(sp&&used.has(sp.slot))sp=parkSpot(o,1);if(!sp||used.has(sp.slot))continue")
# saída da Ilha: o carro some no fim da Linha Vermelha; volta para casa: estaciona na porta
R("""   o.arrived=true;o.parkT=1e9;o.dest=null
   if(o.key!==undefined){POP.done.add(o.key);POP.active.delete(o.key)}""","""   o.arrived=true;o.parkT=1e9;o.dest=null
   if(o.key!==undefined){POP.done.add(o.key);POP.active.delete(o.key)}
   if(o.trip>=0&&o.trip!==undefined&&POP.PK[POP.oPlace[o.trip]]===12&&o.leg===0)o.exitOk=true
   if(o.onArrive)o.onArrive(o)""")
R(" if(o.kind===5||o.res===undefined||o.trip===undefined||o.trip<0||o.leg!==0)return",
  " if(o.kind===5||o.res===undefined||o.trip===undefined||o.trip<0||o.exitOk)return\n if(o.leg===1){homePark(o);return}")
open(p,'w').write(s)
