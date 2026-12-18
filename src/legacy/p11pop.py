# v11: a Ilha é o mundo — empregos só dentro da Ilha, escala 5x1, limites de velocidade
s=open('pop8_v10.bak',encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a)); s=s.replace(a,b)

# ---- novos empregadores (no fim, para não mudar os índices dos cargos antigos) ----
R(""" taxi:{n:0,t:[['Taxista',3500,[2,3,4],1]]}
}""",""" taxi:{n:0,t:[['Taxista',3500,[2,3,4],1]]},
 escritorio:{n:10000,t:[['Auxiliar administrativo',2300,[1],5],['Recepcionista',1800,[1],1.5],['Analista',5200,[1,5],2],['Contador',6400,[1],.8],['Programador',8200,[5],1],['Advogado',9000,[5],.5],['Atendente de telemarketing',1600,[2,3],3],['Gerente de escritório',11000,[1],.3],['Faxineiro',1580,[2,3],1],['Segurança',2200,[11],1]]},
 industria:{n:9000,t:[['Operador de produção',2200,[0,3,4],6],['Auxiliar de produção',1750,[0,3],5],['Técnico de manutenção',3900,[0,3],1.5],['Engenheiro de produção',10500,[1],.4],['Operador de empilhadeira',2400,[0,3],1.5],['Almoxarife',2100,[0],1],['Supervisor de produção',5200,[0,3],.5],['Motorista de caminhão',3100,[2],1]]},
 universidade:{n:4000,t:[['Professor universitário',9800,[9,10,1],2],['Técnico administrativo',3800,[1],2],['Pesquisador',7600,[1],.6],['Bibliotecário',3600,[1],.4],['Segurança',2300,[11],1],['Faxineiro',1600,[2,3],1.5],['Atendente da cantina',1650,[7],1]]},
 prefeitura:{n:2800,t:[['Gari',1900,[6,2],5],['Guarda municipal',3400,[11,2,3],2],['Agente administrativo',3100,[1],2],['Fiscal da prefeitura',4800,[1],.6],['Assistente social',4200,[1],.6],['Agente de saúde',2200,[1],2],['Administrador regional',14000,[1],.05]]},
 garagem:{n:1500,t:[['Motorista de ônibus',3300,[2,3,4],5],['Cobrador',1900,[2,3],2],['Mecânico de ônibus',3200,[0,3],1],['Despachante de ônibus',2300,[2,3],1]]},
 estadio:{n:900,t:[['Segurança do estádio',2100,[8],3],['Bilheteiro',1700,[8],1],['Garçom',1800,[8],2],['Roupeiro',1900,[1],.5],['Preparador físico',4800,[1],.3],['Jogador de futebol',6500,[1],.4],['Treinador',12000,[1],.03],['Professor de natação',2600,[2,3],1]]}
}""")
R(" aeroporto:{n:18000,"," aeroporto:{n:32000,")
R(" naval:{n:3000,"," naval:{n:6000,")
R(" base:{n:2500,"," base:{n:4000,")
R(" hospital:{n:1400,"," hospital:{n:3200,")
R(" shopping:{n:2600,"," shopping:{n:5200,")
R("ET_DAYS={escola:WD5,","ET_DAYS={escola:WD5,")
# escala 5x1: todo trabalhador folga 1 dia a cada 6 (marca 255); escola continua de segunda a sexta
R("""function workDays(r,et){let m=ET_DAYS[et];if(m!==undefined)return m===WD6&&hh(r,215)<.3?(ALL&~(1<<floor(hh(r,216)*6))):m
 // quem trabalha todo dia tem uma folga por semana
 return ALL&~(1<<floor(hh(r,217)*7))}""","""const ESC=255
function workDays(r,et){return et==='escola'||et==='universidade'&&hh(r,218)<.5?WD5:ESC}
// na escala 5x1, a folga de cada um roda pelos dias da semana
function folgaOff(r){return floor(hh(r,217)*6)}
function trabalha(r,day){return ((day+folgaOff(r))%6)!==5}""")

# ---- grandes lugares novos dentro da Ilha ----
R("""  if(best)poiIdx.saida=addPlace(best[0],best[1],12,-53)}""","""  if(best)poiIdx.saida=addPlace(best[0],best[1],12,-53)}
 // v11: centros de emprego da própria Ilha
 for(let [id,sp,dx,dz,k] of BIG11){try{let p=spot(sp),a=onRoad(p.X+dx,p.Z+dz);poiIdx[id]=addPlace(a[0],a[1],k,-60-Object.keys(poiIdx).length)}catch(e){}}""")
R("const JOB_NONE=-1,JOB_AUTO=-2,JOB_PONTE=-3,JOB_BARCAS=-4","""const JOB_NONE=-1,JOB_AUTO=-2,JOB_PONTE=-3,JOB_BARCAS=-4
// v11: [id, perto de, deslocamento X, deslocamento Z, tipo de lugar]
const BIG11=[['escCocota','cocota',-260,-120,11],['escCacuia','cacuia',150,-170,11],['indTaua','dende',560,90,11],['indGaleao','aviao',-900,180,11],['univ','pitang',-260,180,11],['facul','paranapua',-220,-120,11],['prefeitura','cocota',-120,160,11],['garagem','galeaoEstr',340,-90,11],['oficinaCentral','jg',260,-80,11]]
const BIG11_NAME={escCocota:'o Centro Empresarial do Cocotá',escCacuia:'o Centro Empresarial da Cacuia',indTaua:'o Polo Industrial do Tauá',indGaleao:'o Distrito Industrial do Galeão',univ:'a Universidade da Ilha',facul:'a Faculdade Paranapuã',prefeitura:'a Região Administrativa da Ilha',garagem:'a Garagem de Ônibus da Ilha',oficinaCentral:'a Oficina Central do Jardim Guanabara'}""")
R("""  else if(k===1){let m=floor(hh(i,51)*3);addEmp(p,'supermercado',[120,55,150][m]*(.8+hh(i,54)*.4))}""",
  """  else if(k===1){let m=floor(hh(i,51)*3);addEmp(p,'supermercado',[380,160,520][m]*(.8+hh(i,54)*.4))}""")
R("addEmp(p,et,ET[et].n*(.7+hh(i,53)*.6))}","addEmp(p,et,ET[et].n*2*(.7+hh(i,53)*.6))}")
R(" const big={plaza:'shopping',cocota:'barcas',galeao:'aeroporto',luso:'clube',ajuda:'igreja',hospital:'hospital',naval:'naval',base:'base'}",
  " const big={plaza:'shopping',cocota:'barcas',galeao:'aeroporto',luso:'estadio',ajuda:'igreja',hospital:'hospital',naval:'naval',base:'base',escCocota:'escritorio',escCacuia:'escritorio',indTaua:'industria',indGaleao:'industria',univ:'universidade',facul:'universidade',prefeitura:'prefeitura',garagem:'garagem',oficinaCentral:'oficina'}")
R(" for(let id in big)if(poiIdx[id]!==undefined)addEmp(poiIdx[id],big[id],ET[big[id]].n)",
  " const bigCap={facul:1500,oficinaCentral:60}\n for(let id in big)if(poiIdx[id]!==undefined)addEmp(poiIdx[id],big[id],bigCap[id]||ET[big[id]].n)")
R("""  if(v<.10)bigTry('galeao');else if(v<.13)bigTry('naval');else if(v<.155)bigTry('base');else if(v<.17)bigTry('hospital');else if(v<.19)bigTry('plaza');else if(v<.195)bigTry('cocota')""",
  """  {let acc=0;for(let [id,pr] of BIGP){acc+=pr;if(v<acc){bigTry(id);break}}}""")
R(""" const workers=[];for(let r=0;r<N;r++)""",""" const BIGP=[['galeao',.17],['naval',.032],['base',.021],['hospital',.017],['plaza',.028],['escCocota',.053],['escCacuia',.053],['indTaua',.048],['indGaleao',.048],['univ',.021],['facul',.008],['prefeitura',.015],['garagem',.008],['luso',.005],['cocota',.001]]
 const workers=[];for(let r=0;r<N;r++)""")
R("""  if(e>=0){setJob(r,e,ETK[empET[e]],0);continue}
  setJob(r,hh(r,202)<.72?JOB_PONTE:JOB_BARCAS,'fora',0)
 }""","""  if(e>=0){setJob(r,e,ETK[empET[e]],0);continue}
  if(freeE===null){freeE=[];for(let k=0;k<empCap.length;k++)if(empUsed[k]<empCap[k])freeE.push(k)}
  for(let k=0;k<6&&e<0&&freeE.length;k++){let i=floor(hh(r,207,k)*freeE.length),c=freeE[i];if(tryEmp(c))e=c;else{freeE[i]=freeE[freeE.length-1];freeE.pop()}}
  if(e>=0){setJob(r,e,ETK[empET[e]],0);continue}
  rJob[r]=JOB_NONE
 }""")
R(" const tryEmp=(e)=>{"," let freeE=null\n const tryEmp=(e)=>{")
# universitários: faculdade dentro da Ilha
R("""   let fd=u1<.65
   wk=WD5;out(fd?poiIdx.saida:poiIdx.cocota,(u2<.7?8*60:u2<.9?13*60:18*60+30)-25,(u2<.7?16*60:u2<.9?18*60+20:22*60+30)+u3*30,false,fd&&rCar[r]>=0?2:3);wk=ALL""",
  """   let fd=u1<.68
   wk=WD5;out(fd?poiIdx.univ:poiIdx.facul,(u2<.7?8*60:u2<.9?13*60:18*60+30)-25,(u2<.7?16*60:u2<.9?18*60+20:22*60+30)+u3*30,false);wk=ALL""")
R("""   wk=workDays(r,role===6?'taxi':job>=0?ETK[empET[job]]:'fora')""","""   wk=workDays(r,role===6?'taxi':job>=0?ETK[empET[job]]:'auto')""")
R("""function today(o){return (POP.oWk[o]>>dow())&1}""","""function today(o){let w=POP.oWk[o];return w===255?trabalha(floor(o/POP.OUT),CLK.day):(w>>dow())&1}""")
# nomes
R("base:'a Base Aérea do Galeão',saida:'a Linha Vermelha'}[id]","base:'a Base Aérea do Galeão',saida:'a Linha Vermelha',...BIG11_NAME}[id]")
R("plaza:'o Ilha Plaza',luso:'o Luso-Brasileiro'","plaza:'o Ilha Plaza',luso:'o Estádio Luso-Brasileiro'")
R("""if(role===2)return {txt:'Faz faculdade'+(P.oPlace[r*P.OUT]===P.poiIdx.cocota?' no Centro (vai de barca)':' no Fundão')}""",
  """if(role===2)return {txt:'Faz faculdade n'+placeName(P.oPlace[r*P.OUT]===P.poiIdx.facul?P.poiIdx.facul:P.poiIdx.univ)}""")
# conversa sobre a folga
R("""if(rot.length&&!today(rot[0])&&(J.kid||J.shift)){let dd=[];""","""if(rot.length&&!today(rot[0])&&J.shift&&P.oWk[rot[0]]===255)L.push([who,'Mas hoje é minha folga. Trabalho na escala 5x1: cinco dias de trabalho, um de folga.'])
 else if(rot.length&&!today(rot[0])&&(J.kid||J.shift)){let dd=[];""")
# contratação diária: só dentro da Ilha
R("""   if(e>=0)P.setJob(r,e,ETK[P.empET[e]],day+1)
   else if(hh(r,day,304)<.5)P.setJob(r,hh(r,day,305)<.72?JOB_PONTE:JOB_BARCAS,'fora',day+1)
   else continue""","""   if(e<0&&hh(r,day,304)<.5){for(let k=0;k<8&&e<0;k++){let c=floor(hh(r,day,370+k)*P.En),et=ETK[P.empET[c]];if(P.PK[P.empP[c]]>=10||et==='escritorio'||et==='industria'||et==='aeroporto')if(P.tryEmp(c))e=c}}
   if(e>=0)P.setJob(r,e,ETK[P.empET[e]],day+1)
   else continue""")

# ---- limites de velocidade por rua (km/h) e rota mais rápida ----
R("const SPD=[7,7.5,12.5,16]","""const SPD=[7,7.5,12.5,16]
function vlim(r){
 if(r.vl)return r.vl
 let v=r.name==='Linha Vermelha'?90:r.quality===3?60:r.quality===2?(/^(Praia|Rua) /.test(r.name||'')?40:50):(favelaAt((r.x+r.X)/2,(r.z+r.Z)/2)?20:30)
 return r.vl=v
}
// velocidade média realista em cada rua (um pouco abaixo do limite)
function vms(r){return r.vm||(r.vm=vlim(r)/3.6*.86)}""")
s=s.replace("/SPD[e.r.quality||1]","/vms(e.r)")
R("heapPush(H,c+hypot(R.nx[e.to]-gx,R.nz[e.to]-gz)/11,e.to)","heapPush(H,c+hypot(R.nx[e.to]-gx,R.nz[e.to]-gz)/14,e.to)",2)
open('pop8.js','w',encoding='utf-8').write(s)
print('ok',s.count('vms(e.r)'))
s=open('pop8.js',encoding='utf-8').read()
R(" CLK.min+=dt*CLK.scale/60\n"," CLK.min+=dt*(typeof clkRate==='function'?clkRate():CLK.scale)/60\n")
open('pop8.js','w',encoding='utf-8').write(s)
print('ok2')
