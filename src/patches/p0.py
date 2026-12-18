# P0 · ligações mínimas no código da v15 (cada R precisa casar uma única vez)

# relógio único: a rua e o "pular tempo" passam por advanceTime(); a virada do dia mora em dayRollover()
R(" CLK.min+=dt*(typeof clkRate==='function'?clkRate():CLK.scale)/60\n",
  " advanceTime(dt*(typeof clkRate==='function'?clkRate():CLK.scale)/60,'rua')\n")
R(" if(CLK.min>=1440){CLK.min-=1440;CLK.day++;if(POP){POP.done.clear();POP.lent.clear();popDay()}if(typeof vidaDay==='function')vidaDay()}\n", "")
R("  CLK.min+=k;vidaNeeds(k,sleeping)\n  if(CLK.min>=1440){CLK.min-=1440;CLK.day++;if(POP){POP.done.clear();POP.lent.clear();popDay()}vidaDay()}\n",
  "  advanceTime(k,'skip',()=>vidaNeeds(k,sleeping))\n")

# eventos de domínio: troca de emprego dos moradores
R(" const change=r=>{P.changes.set(r,{j:P.rJob[r],ti:P.rTitle[r],sal:P.rSal[r],sh:P.rShift[r]});replan(r)}",
  " const change=r=>{P.changes.set(r,{j:P.rJob[r],ti:P.rTitle[r],sal:P.rSal[r],sh:P.rShift[r]});replan(r);emit('NPC_JOB_CHANGED',{r,j:P.rJob[r],ti:P.rTitle[r]})}")

# salvamento versionado (as chaves antigas continuam iguais)
R("try{localStorage.setItem(SAVE_KEY,JSON.stringify(st));save()}catch(e){",
  "try{st=saveEnvelope(st);localStorage.setItem(SAVE_KEY,JSON.stringify(st));save()}catch(e){console.error(e);")
R("function savedGame(){try{let s=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');return s&&s.v===1?s:null}catch(e){return null}}",
  "function savedGame(){return saveRead()}")
R(" let st=savedGame();if(!st)return false\n CLK.min=st.min;",
  " let st=savedGame();if(!st)return false\n LG.live=false\n CLK.min=st.min;")
R(" vidaLoad(st.vida,st)\n document.querySelectorAll('#hourPick button')",
  " vidaLoad(st.vida,st);saveRestore(st)\n document.querySelectorAll('#hourPick button')")

# nova vida: semente nova, extrato aberto com o saldo inicial
R("  reset();vidaFoot(X,Z)\n  DI.money=VIDA.money\n",
  "  reset();vidaFoot(X,Z)\n  saveNewGame();ledgerOpen(VIDA.money);emit('GAME_NEW',{})\n")

# celular: abas extras e conteúdo dos módulos
R("['saude','Saúde'],['cont','Contatos'],['carros','Carros'],['imov','Imóveis'],['casa','Casa'],['news','Notícias']]",
  "['saude','Saúde'],['cont','Contatos'],['carros','Carros'],['imov','Imóveis'],['casa','Casa'],['news','Notícias']].concat(PH_TABS)")
R_after("function vidaTabs11(){","  if(P.stats)h+='<p>Desemprego na Ilha: '+(P.stats.unemp/P.workers.length*100).toFixed(1).replace('.',',')+'%</p>'\n }\n B.innerHTML=h",
  "  if(P.stats)h+='<p>Desemprego na Ilha: '+(P.stats.unemp/P.workers.length*100).toFixed(1).replace('.',',')+'%</p>'\n }\n for(let f of PH_EXT){try{h=f(vTab,h,{btn,acts,row})??h}catch(e){console.error(e)}}\n B.innerHTML=h")

# contatos com retrato
R("let wn=ondeEsta(r),sb=sabeTxt(r);h+='<div class=card><b>'+R.n+'</b>",
  "let wn=ondeEsta(r),sb=sabeTxt(r);h+='<div class=card>'+npcPortrait(r,56)+'<b>'+R.n+'</b>")

# extrato: cada conta da semana leva o nome dela
R("   DI.money-=val;tot+=val\n","   LG.note=what;DI.money-=val;LG.note='';tot+=val\n")
