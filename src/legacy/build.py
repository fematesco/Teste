src="/root/.claude/uploads/7ef8f1d1-eb52-57f8-b1e5-b93a921fea31/cb2c7620-Ilha-GT-2.html"
s=open(src,encoding='utf-8').read()
def R(a,b):
    global s
    assert s.count(a)==1,(a[:60],s.count(a)); s=s.replace(a,b)
R("<div id=desc>Explore a ilha a partir da Praia da Bica.</div>","<div id=desc>A maior ilha da Baía de Guanabara, a antiga Paranapuã dos tupis. Explore a partir da Praia da Bica: praias, barcas do Cocotá e os aviões do Galeão.</div>")
R("b.fillStyle='black';b.fillRect(gx-257,gz-257,514,514)","b.fillStyle='black';b.fillRect(gx-257,gz-257,514,514);airfield(b)")
R("function reserved(x,z){\n","function reserved(x,z){\n if(runwayHit(x,z))return true\n")
R("let map=canvas(512,128,b=>{\n","let map=canvas(512,128,b=>{\n let [main,sub]=name.split('|')\n")
R("b.fillText(name,256,68,474);b.font='bold 22px Arial';b.fillText(type===2?'PRAIA DA BICA':","b.fillText(main,256,68,474);b.font='bold 22px Arial';b.fillText(type===2?(sub||'Praia da Bica').toUpperCase():")
R("""if(e.name==='Praia da Bica'&&u%55===17){
 let X=x+si*6.15,Z=z-co*6.15,Y=base(X,Z)""","""if(e.quality>=2&&!e.name.startsWith('Praia ')&&e.len>60&&(u-6)%144===90){
 let ox=-si*side,oz=co*side,X=x+ox*.9+co*6,Z=z+oz*.9+si*6,Y=base(X,Z)
 if(near(X,Z).edge>.4&&Y>.3){
 obj(solid,0x3d4a55,X,Y+2.62,Z,4.6,.14,1.9,a)
 for(let k of [-1,1])obj(solid,0x5d6770,X+co*k*2.1+ox*.75,Y+1.3,Z+si*k*2.1+oz*.75,.1,2.6,.1)
 obj(pane,0xbfd9e3,X+ox*.8,Y+1.4,Z+oz*.8,4.2,1.9,.06,a)
 obj(solid,0x8a5a3a,X+ox*.45,Y+.48,Z+oz*.45,3,.08,.42,a)
 for(let k of [-1,1])obj(solid,0x4a4f55,X+co*k*1.3+ox*.45,Y+.22,Z+si*k*1.3+oz*.45,.08,.44,.36,a)
 obj(signMat('PONTO DE ÔNIBUS',0),0xffffff,X,Y+3.02,Z,2.3,.58,1,a+(side<0?PI:0),flat)
 }}
 if(e.name.startsWith('Praia ')&&u%55===17){
 let ox=-si*side,oz=co*side
 if(base(x+ox*30,z+oz*30)>base(x-ox*30,z-oz*30))return
 let X=x+ox*6.15,Z=z+oz*6.15,Y=base(X,Z)""")
R(" let X=x+ox*6.15,Z=z+oz*6.15,Y=base(X,Z)\n if(Y<.7)return"," let X=x+ox*6.15,Z=z+oz*6.15,Y=base(X,Z)\n if(Y<(e.name==='Praia da Bica'?.7:.3))return")
R("obj(signMat('QUIOSQUE   •   AÇAÍ',2),0xffffff,X-si*1.59,Y+2.28,Z+co*1.59,4.42,.76,1,a+PI,flat)",
  "obj(signMat(['QUIOSQUE   •   AÇAÍ','ÁGUA DE COCO','PEIXE FRITO','MATE   •   BISCOITO'][floor(u/55+abs(e.x))%4]+'|'+e.name,2),0xffffff,X-ox*1.59,Y+2.28,Z-oz*1.59,4.42,.76,1,a+(side<0?PI:0),flat)")
R("let side=beach?-Math.sign(e.sin||1):(rand()>.5?-1:1)","let side=beach?(e.name==='Praia da Bica'?-Math.sign(e.sin||1):base(e.x+e.cos*30,e.z-e.sin*30)<base(e.x-e.cos*30,e.z+e.sin*30)?-1:1):(rand()>.5?-1:1)")
R("b.beginPath();for(let p of city.coast)b.lineTo(sx(p[0]),sy(p[1]));b.closePath();b.fillStyle='#223e41';b.fill()",
  "b.beginPath();for(let p of city.coast)b.lineTo(sx(p[0]),sy(p[1]));b.closePath();b.fillStyle='#223e41';b.fill();atlasExtras(b,sx,sy,max(scale,k*1.2))")
R(" ren.render(scene,cam)\n if(running)runId"," islandTick(running?dt:0)\n ren.render(scene,cam)\n if(running)runId")
exec(open('patch2.py',encoding='utf-8').read())
add=open('addon.js',encoding='utf-8').read()
R("T.DefaultLoadingManager.onLoad=",add+"\nT.DefaultLoadingManager.onLoad=")
exec(open('patch3.py',encoding='utf-8').read())
exec(open('patch4.py',encoding='utf-8').read())
exec(open('patch5.py',encoding='utf-8').read())
exec(open('patch7.py',encoding='utf-8').read())
exec(open('patch8.py',encoding='utf-8').read())
exec(open('patch10.py',encoding='utf-8').read())
exec(open('patch11.py',encoding='utf-8').read())
exec(open('patch12.py',encoding='utf-8').read())
exec(open('patch13.py',encoding='utf-8').read())
exec(open('patch14.py',encoding='utf-8').read())
exec(open('patch15.py',encoding='utf-8').read())
open('/home/user/Teste/index.html','w',encoding='utf-8').write(s)
print(len(s))
