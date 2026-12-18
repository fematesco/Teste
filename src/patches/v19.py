# v19 · correções pedidas pelo jogador
# 1) Passageiro de ônibus/táxi não atropela ninguém (e nunca perde pontos na carteira):
#    o pedestre desvia do veículo em vez de cair.
R("if(!onFoot&&hypot(X-x,Z-t)<2.1&&hypot(vx,vt)>2.2&&DI){knock(o,vx,vt,true);vidaAtropelo(o);",
  "if(!onFoot&&hypot(X-x,Z-t)<2.1&&hypot(vx,vt)>2.2&&DI){if(typeof rideDodge==='function'&&rideDodge(o))return;knock(o,vx,vt,true);vidaAtropelo(o);")
R("function vidaAtropelo(w){\n if(typeof VIDA==='undefined'||!VIDA.on)return",
  "function vidaAtropelo(w){\n if(typeof VIDA==='undefined'||!VIDA.on)return\n if(typeof RIDE!=='undefined'&&RIDE)return")
R("function vidaMulta(txt,val,pts){\n let V=VIDA;",
  "function vidaMulta(txt,val,pts){\n if(typeof RIDE!=='undefined'&&RIDE)return\n let V=VIDA;")
# 2) Rolagem com o dedo: o controle de toque do jogo não "rouba" o arraste dentro do celular,
#    das perguntas e dos painéis de conversa/entrevista (antes, arrastar ali virava joystick).
R("const blocked='#v6btns,header,#panel,#atlas,#mini,#v6say,#odo,input,label,a,select'",
  "const blocked='#v6btns,header,#panel,#atlas,#mini,#v6say,#odo,input,label,a,select,textarea,#vPhone,#vAsk,#aiTalk,#aiIntv,#rideHud,.rolar'")
