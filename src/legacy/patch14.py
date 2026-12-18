# v14: marcador do destino permanece
R(" DI.marks=list\n"," DI.marks=list;markRings(list)\n")
R("let d=hypot(q[0]-x,q[1]-t);b.visible=d>6\n","let d=hypot(q[0]-x,q[1]-t);b.visible=true\n")
R("b.material.opacity=cl(d/60,.25,.85)","b.material.opacity=cl(d/60,.32,.85)")
m14=open('marca14.js',encoding='utf-8').read()
R("T.DefaultLoadingManager.onLoad=",m14+"\nT.DefaultLoadingManager.onLoad=")
