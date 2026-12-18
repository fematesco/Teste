# v7.2: pessoas com corpo articulado
peo=open('people5.js',encoding='utf-8').read()
R("T.DefaultLoadingManager.onLoad=",peo+"\nT.DefaultLoadingManager.onLoad=")
# addon4: desenho antigo vira reserva; chamadas passam a usar visual e passada
R("function drawPerson(L,Hd,X,Z,a,phase,fall,k,skin,shirt,pants,hair,Y){","function drawPersonOld(L,Hd,X,Z,a,phase,fall,k,skin,shirt,pants,hair,Y){")
R("o.head=drawPerson(limb,headMesh,o.X,o.Z,o.fa??0,0,g,o.size,o.skin,o.shirt,0x273344,0x36211c)",
  "o.head=drawPerson(limb,headMesh,o.X,o.Z,o.fa??0,0,g,o.size,null,o.shirt,0,0,undefined,o.look||makeLook(o),0)")
R("let hd=drawPerson(L,Hd,x,t,yaw,sin(h.phase),g,1,0xb87850,0xff5fa2,0x24406a,0x2a1a12,H(x,t))",
  "let hd=drawPerson(L,Hd,x,t,yaw,h.phase,g,1,null,null,0,0,H(x,t),HERO_LOOK,min(1.35,abs(h.v)/3.4))")
R("   put(B,0x23345a,hd[0],hd[1]+.1,hd[2],.3,.08,.3,-yaw);put(B,0x23345a,hd[0]+s*.2,hd[1]+.07,hd[2]+c*.2,.26,.025,.16,-yaw)\n","")
R("hd=drawPerson(L,Hd,p.X,p.Z,a,0,0,1.02,c.skin,c.shirt,c.pants,c.hair,Y)",
  "hd=drawPerson(L,Hd,p.X,p.Z,a,elapsed*1.3+p.X,0,1.02,null,null,0,0,Y,c.look||(c.look=castLook(id,c)),.04)")
R("  if(c.prop==='chef')put(L,0xffffff,hd[0],hd[1]+.28,hd[2],.36,.36,.36,0)","  if(c.prop==='chef'){put(L,0xffffff,hd[0],hd[1]+.13,hd[2],.24,.06,.24,0);put(Hd,0xffffff,hd[0],hd[1]+.25,hd[2],.15,.12,.15,0)}")
R("  if(c.prop==='shades')put(B,0x0b0b0d,hd[0]+s*.12,hd[1]+.03,hd[2]+co*.12,.26,.06,.05,-a)","  if(c.prop==='shades')put(B,0x0b0b0d,hd[0]+s*.105,hd[1]+.02,hd[2]+co*.105,.2,.05,.03,-a)")
R("  if(c.prop==='straw'){put(L,0xd8b86a,hd[0],hd[1]+.12,hd[2],.85,.04,.85,0);put(L,0xd8b86a,hd[0],hd[1]+.2,hd[2],.36,.16,.36,0)}","  if(c.prop==='straw'){put(L,0xd8b86a,hd[0],hd[1]+.1,hd[2],.7,.03,.7,0);put(L,0xd8b86a,hd[0],hd[1]+.16,hd[2],.27,.13,.27,0);put(L,0x7a3b22,hd[0],hd[1]+.125,hd[2],.28,.03,.28,0)}")
R("  if(c.prop==='tophat'){put(L,0x111111,hd[0],hd[1]+.13,hd[2],.7,.03,.7,0);put(L,0x111111,hd[0],hd[1]+.34,hd[2],.36,.42,.36,0)}","  if(c.prop==='tophat'){put(L,0x111111,hd[0],hd[1]+.11,hd[2],.52,.03,.52,0);put(L,0x111111,hd[0],hd[1]+.28,hd[2],.26,.34,.26,0)}")
R(" for(let m of [L,Hd,B,cr,glow,limb,headMesh]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}\n markers()",
  " for(let m of [L,Hd,B,cr,glow,limb,headMesh]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}\n ppFlush()\n markers()")
# pedestres do trânsito
old=""" function part(mesh,col,A,B,D,w,h,d,p=0){
 put(mesh,col,X+k*(A*c+D*s),Y+k*(B+.024*phase*phase),Z+k*(D*c-A*s),k*w,k*h,k*d,-a,p)
 }
 part(limb,o.shirt,0,1.145,0,.455,.639,.315)
 part(headMesh,o.skin,0,1.587,0,.126,.169,.138)
 part(headMesh,0x36211c,0,1.681,-.016,.139,.112,.145)
 for(let i of [-1,1]){
 let f=i*phase
 part(limb,0x273344,i*.106,.552,.092*f,.184,.659,.206,-f*.33)
 part(limb,0x17191c,i*.106,.146,.20*f,.145,.253,.157,-f*.11)
 part(limb,0x18191b,i*.106,.06,.20*f+.043,.16,.117,.276)
 part(limb,o.skin,i*.234,1.117,-.123*f,.126,.578,.129,.42*f)
 }
}"""
new=""" let lk=o.look||makeLook(o),sp=abs(o.speed)
 drawPerson(limb,headMesh,X,Z,a,o.u*(sp>2.2?3.2:4.75)*(o.speed<0?-1:1),0,k,null,o.shirt,0,0,Y,lk,sp>2.2?1.25:min(1,.55+sp*.35))
}"""
assert s.count(old)==1, 'ped'
s=s.replace(old,new)
