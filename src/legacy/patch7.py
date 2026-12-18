# v7.3: pedestres vivos, câmera livre, HUD deitado
import re
life=open('life7.js',encoding='utf-8').read()
R("T.DefaultLoadingManager.onLoad=",life+"\nT.DefaultLoadingManager.onLoad=")
# pontos de encontro registrados ao montar os quarteirões
R("obj(signMat('PONTO DE ÔNIBUS',0),0xffffff,X,Y+3.02,Z,2.3,.58,1,a+(side<0?PI:0),flat)",
  "obj(signMat('PONTO DE ÔNIBUS',0),0xffffff,X,Y+3.02,Z,2.3,.58,1,a+(side<0?PI:0),flat);lifeAnchor(X-ox*.75,Z-oz*.75,-ox,-oz,'bus')")
R("obj(signMat(['QUIOSQUE   •   AÇAÍ','ÁGUA DE COCO','PEIXE FRITO','MATE   •   BISCOITO'][floor(u/55+abs(e.x))%4]+'|'+e.name,2),0xffffff,X-ox*1.59,Y+2.28,Z-oz*1.59,4.42,.76,1,a+(side<0?PI:0),flat)",
  "obj(signMat(['QUIOSQUE   •   AÇAÍ','ÁGUA DE COCO','PEIXE FRITO','MATE   •   BISCOITO'][floor(u/55+abs(e.x))%4]+'|'+e.name,2),0xffffff,X-ox*1.59,Y+2.28,Z-oz*1.59,4.42,.76,1,a+(side<0?PI:0),flat);lifeAnchor(X-ox*3.6,Z-oz*3.6,-ox,-oz,'beach')")
R(" let col=choose([0x136c72,0xbc4433,0xc5832e,0x2f6db5,0x2e8b57,0xc9a227,0x8e3b5c])\n",
  " let col=choose([0x136c72,0xbc4433,0xc5832e,0x2f6db5,0x2e8b57,0xc9a227,0x8e3b5c])\n {let p1=P(0,half+2.3),p2=P(0,half+3.3);lifeAnchor(p1[0],p1[1],p2[0]-p1[0],p2[1]-p1[1],market?'market':'shop')}\n")
# pedestre antigo sai; o novo está em life7.js
i=s.index("function pedestrian(o,dt){\n if(o.down>0)return fallen(o,dt)\n if(o.scared>0)v6scared(o,dt)\n let r=o.r")
j=s.index("function traffic(dt){",i)
s=s[:i]+s[j:]
# vagas para grupos parados
R(" for(let j=0;j<200&&walkers.length<38;j++){"," lifeGroups()\n for(let j=0;j<200&&walkers.length<38-lifeReserve();j++){")
R(" for(let j=walkers.length-1;j>=0;j--){\n let o=walkers[j]"," lifeFrame()\n for(let j=walkers.length-1;j>=0;j--){\n let o=walkers[j]")
# mira assistida usa a velocidade real do pedestre
R("for(let w of walkers)if(!(w.down>0)&&w.X!==undefined){let a=atan2(w.r.sin,w.r.cos);consider(w.X,w.Z,base(w.X,w.Z)+1.3*w.size,w.speed*sin(a),w.speed*cos(a))}",
  "for(let w of walkers)if(!(w.down>0)&&w.X!==undefined)consider(w.X,w.Z,base(w.X,w.Z)+1.3*w.size,w.vx||0,w.vz||0)")
# carros esperam quem atravessa
R(" if(DI.park&&onFoot)follow(DI.park.x,DI.park.t,fleet[DI.park.kind].l,DI.park.yaw,0)\n}",
  " if(DI.park&&onFoot)follow(DI.park.x,DI.park.t,fleet[DI.park.kind].l,DI.park.yaw,0)\n lifeYield(follow,o)\n}")
# câmera livre
R(" let aim=new T.Vector3(x-gap*s,y+lift+roadShock*.073,-t+gap*c)",
  " let [s7,c7]=camOrbit(s,c,running?dt:0)\n let aim=new T.Vector3(x-gap*s7,y+lift+roadShock*.073,-t+gap*c7)")
R(" cam.lookAt(x+4*s,y-(onFoot?-.3:portrait?.81:[.56,1.16,.37][cameraMode]),-t-4*c)",
  " cam.lookAt(x+4*s7,y-(onFoot?-.3:portrait?.81:[.56,1.16,.37][cameraMode]),-t-4*c7)")
