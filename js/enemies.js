/* js/enemies.js - enemies: waddle dees, bronto burts, gordos */
/* ============ enemies ============ */
const enemies = [];
const eMat = {
  orange:M(0xf0883a), foot:M(0xc4421b), face:M(0xffdcb0), black:new THREE.MeshStandardMaterial({color:0x1b1530,roughness:.3}),
  white:M(0xffffff), pink:M(0xf48fb1), pinkLt:M(0xffd6e8), wing:new THREE.MeshStandardMaterial({color:0xfff0f6,roughness:.6,side:THREE.DoubleSide}),
  gordo:M(0x3d3f4e), spike:M(0xc4c8d8), yellow:M(0xffe14d),
};
function part(geo,mat,x,y,z,sx,sy,sz){ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.scale.set(sx,sy,sz); m.castShadow=true; return m; }
function eyes(g, y, z, sp=.11, s=1){
  for(const sgn of [-1,1]){
    g.add(part(SPH,eMat.black, sgn*sp, y, z, .05*s,.09*s,.04*s));
    g.add(part(SPH,eMat.white, sgn*sp+ .01*sgn*-1, y+.04*s, z+.03, .02*s,.03*s,.02*s));
  }
}
function makeWaddle(){
  const g=new THREE.Group(), inner=new THREE.Group(); g.add(inner);
  inner.add(part(SPH,eMat.orange,0,0,0,.46,.43,.46));
  inner.add(part(SPH,eMat.face,0,.02,.3,.31,.28,.2));
  eyes(inner,.07,.46);
  const f1=part(SPH,eMat.foot,-.2,-.38,.1,.17,.1,.23), f2=part(SPH,eMat.foot,.2,-.38,.1,.17,.1,.23);
  inner.add(f1,f2);
  return {g, inner, f1, f2};
}
function makeBronto(){
  const g=new THREE.Group(), inner=new THREE.Group(); g.add(inner);
  inner.add(part(SPH,eMat.pink,0,0,0,.42,.4,.42));
  inner.add(part(SPH,eMat.pinkLt,0,0,.28,.27,.24,.18));
  eyes(inner,.06,.43,.1,.9);
  const w1=new THREE.Group(), w2=new THREE.Group();
  w1.add(part(SPH,eMat.wing,.38,0,0,.42,.05,.22)); w2.add(part(SPH,eMat.wing,-.38,0,0,.42,.05,.22));
  w1.position.set(.3,.3,-.05); w2.position.set(-.3,.3,-.05);
  inner.add(w1,w2);
  return {g, inner, w1, w2};
}
function makeGordo(){
  const g=new THREE.Group(), inner=new THREE.Group(); g.add(inner);
  inner.add(part(SPH,eMat.gordo,0,0,0,.5,.5,.5));
  const n=16, ga=Math.PI*(3-Math.sqrt(5));
  for(let i=0;i<n;i++){
    const y=1-(i/(n-1))*2, r=Math.sqrt(1-y*y), a=ga*i;
    const dir=new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r);
    const c=new THREE.Mesh(new THREE.ConeGeometry(.12,.5,8), eMat.spike);
    c.quaternion.setFromUnitVectors(AY,dir); c.position.copy(dir).multiplyScalar(.58); c.castShadow=true;
    inner.add(c);
  }
  const face=new THREE.Group(); face.position.set(0,0,0);
  for(const s of [-1,1]){
    face.add(part(SPH,eMat.white,s*.17,.08,.43,.1,.1,.06));
    face.add(part(SPH,eMat.black,s*.17,.07,.48,.04,.05,.03));
  }
  inner.add(face);
  return {g, inner, face};
}
function addEnemy(type, x, y, z, o={}){
  const e = {type, alive:true, t:Math.random()*6, pulled:false, base:new THREE.Vector3(x,y,z), pos:new THREE.Vector3(x,y,z), o};
  let m;
  if(type==='waddle'){
    m=makeWaddle(); e.axis=o.axis||'x'; e.dir=Math.random()<.5?-1:1; e.min=o.min; e.max=o.max; e.gy=y; e.sp=1.5;
  } else if(type==='bronto'){ m=makeBronto(); }
  else { m=makeGordo(); }
  e.m=m; m.g.position.copy(e.pos); levelGroup.add(m.g); enemies.push(e); return e;
}
function waddleOn(p, off, axis='x', top=p.maxy){
  const c = p.g.position, half=(axis==='x'?p.hw:p.hd)-1.2;
  addEnemy('waddle', c.x + (axis==='x'?off:0), top+.42, c.z + (axis==='z'?off:0), {axis, min:(axis==='x'?c.x:c.z)-half, max:(axis==='x'?c.x:c.z)+half});
}
