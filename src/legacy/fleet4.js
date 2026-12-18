
// ===== Doce Ilha: frota ampliada (cada modelo com potência, peso e aderência próprios) =====
Object.assign(fleet[5],{desc:'Ônibus urbano · Diesel',track:1.1,power:.62,grip:.8,turn:.4,stiff:13,damp:1.9,cg:1.15,mass:11000,red:2600,cyl:6,idle:620,drag:.0068,diesel:true,range:6.5})
Object.assign(fleet[6],{desc:'Sedã de praça · 4 cilindros',range:12})
fleet.push(
 {name:'Perua do Doce',desc:'Perua clássica · 1.6 a ar',w:.9,l:2.16,r:.33,track:.82,ax:1.2,h:1.98,power:.7,grip:.82,turn:.57,stiff:17,damp:2,cg:.82,mass:1250,red:4600,cyl:4,idle:830,drag:.0064,range:8.5,cruise:.82,acc:.65},
 {name:'Cabrita 2.0',desc:'Picape média · Turbodiesel',w:.96,l:2.6,r:.37,track:.88,ax:1.55,h:1.78,power:1.42,grip:.95,turn:.53,stiff:20,damp:2.5,cg:.66,mass:1800,red:4600,cyl:4,idle:760,drag:.0048,diesel:true,range:11,cruise:.97,acc:.9},
 {name:'Besouro 1300',desc:'Clássico popular · 4 cilindros a ar',w:.8,l:2.0,r:.32,track:.74,ax:1.2,h:1.5,power:.68,grip:.84,turn:.63,stiff:18,damp:2,cg:.55,mass:820,red:5200,cyl:4,idle:900,drag:.0052,range:9,cruise:.85,acc:.7},
 {name:'Viatura da Glicose',desc:'Van da fiscalização · Turbodiesel',w:1.0,l:2.6,r:.36,track:.92,ax:1.62,h:2.2,power:1.3,grip:.9,turn:.55,stiff:17,damp:2.1,cg:.8,mass:2300,red:4400,cyl:4,idle:720,drag:.005,diesel:true,range:10,cruise:1.05,acc:1.1},
 {name:'Trovão V8',desc:'Cupê esportivo · V8 aspirado',w:.98,l:2.36,r:.36,track:.9,ax:1.42,h:1.3,power:2.3,grip:.98,turn:.52,stiff:27,damp:2.5,cg:.45,mass:1600,red:6200,cyl:8,idle:700,drag:.0036,range:17,cruise:1.18,acc:1.5},
 {name:'Baú da Paçoca',desc:'Caminhão-baú leve · Diesel',w:1.12,l:3.3,r:.44,track:1.02,ax:2.05,h:2.3,power:.86,grip:.84,turn:.46,stiff:15,damp:2,cg:1,mass:5200,red:3200,cyl:4,idle:650,drag:.0066,diesel:true,range:7.5,cruise:.8,acc:.55}
)
for(let [k,c,a] of [[1,.95,1],[2,1,1],[3,1.08,1.25],[4,.9,.8],[6,1,1]])Object.assign(fleet[k],{cruise:c,acc:a})
const GARAGE=[0,1,2,3,4,6,7,8,9,11,12,5]
function garageStep(d){let i=GARAGE.indexOf(carIndex);if(i<0)i=0;return GARAGE[(i+d+GARAGE.length)%GARAGE.length]}
function garageKind(id){return fleet[id]&&fleet[id].power?id:0}
