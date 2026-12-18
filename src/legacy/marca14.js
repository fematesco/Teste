// ===================== v14: o marcador do destino não some quando você chega =====================
function markRings(list){
 if(!DI.rings){DI.rings=[];for(let i=0;i<8;i++){let m=new T.Mesh(new T.RingGeometry(1.55,2.05,40),new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false}));m.rotation.x=-PI/2;m.renderOrder=4;m.visible=false;scene.add(m);DI.rings.push(m)}}
 DI.rings.forEach((m,i)=>{
  let q=list[i];m.visible=!!q&&hypot(q[0]-x,q[1]-t)<260
  if(!m.visible)return
  let p=1+.14*sin(elapsed*3.2+i)
  m.position.set(q[0],H(q[0],q[1])+.09,-q[1]);m.scale.set(p,p,1)
  m.material.color.setHex(q[2]);m.material.opacity=.62+.25*sin(elapsed*3.2+i)
 })
}
