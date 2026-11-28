/* js/world.js - level infrastructure: platforms, trees, clouds, checkpoints */
/* ============ level infrastructure ============ */
const levelGroup = new THREE.Group(); scene.add(levelGroup);
const plats = [], cloudsList = [], checkpoints = [], hints = [];
let killY = -26, goal = null;
let secretGoal = null, inSecret = false;
function plat(cx, top, cz, w, d, o={}){
  const th = o.thick || 3;
  const g = new THREE.Group();
  const dirt = new THREE.Mesh(new THREE.BoxGeometry(w, th-.5, d), matDirt);
  dirt.position.y = -.5 - (th-.5)/2;
  const grass = new THREE.Mesh(new THREE.BoxGeometry(w+.25, .5, d+.25), matGrass);
  grass.position.y = -.25;
  const rock = new THREE.Mesh(new THREE.ConeGeometry(Math.min(w,d)*.5, th*1.6, 8), matDirt);
  rock.rotation.x = Math.PI; rock.position.y = -th - th*.8 + .2;
  [dirt,grass,rock].forEach(m=>{m.castShadow=true;m.receiveShadow=true;g.add(m)});
  g.position.set(cx, top, cz);
  levelGroup.add(g);
  const p = {g, hw:w/2, hd:d/2, th, base:new THREE.Vector3(cx,top,cz), move:o.move||null, t:0, dx:0,dy:0,dz:0};
  boxOf(p); plats.push(p); return p;
}
function boxOf(p){
  p.minx=p.g.position.x-p.hw; p.maxx=p.g.position.x+p.hw;
  p.minz=p.g.position.z-p.hd; p.maxz=p.g.position.z+p.hd;
  p.maxy=p.g.position.y; p.miny=p.g.position.y-p.th;
}
function tree(x,y,z,s=1){
  const g = new THREE.Group();
  const t = new THREE.Mesh(new THREE.CylinderGeometry(.18*s,.26*s,1.4*s,8), matTrunk); t.position.y=.7*s;
  const a = new THREE.Mesh(SPH, matLeaf); a.scale.setScalar(1.0*s); a.position.y=2.0*s;
  const b = new THREE.Mesh(SPH, matLeaf2); b.scale.setScalar(.7*s); b.position.set(.5*s,2.6*s,.1*s);
  [t,a,b].forEach(m=>{m.castShadow=true;g.add(m)});
  g.position.set(x,y,z); levelGroup.add(g);
}
function cloud(x,y,z,s=1){
  const g = new THREE.Group();
  for(let i=0;i<5;i++){
    const m = new THREE.Mesh(SPH, matCloud);
    m.scale.set((1.6+Math.random()*1.2)*s,(1.1+Math.random()*.5)*s,(1.4+Math.random())*s);
    m.position.set((i-2)*1.5*s, Math.random()*.5*s, (Math.random()-.5)*1.2*s);
    g.add(m);
  }
  g.position.set(x,y,z); levelGroup.add(g); cloudsList.push({g, sp:.15+Math.random()*.25, x0:x});
}
function makeFlag(cp, baseY){
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,2.2,8), M(0xffffff)); pole.position.y=1.1;
  const flagM = new THREE.MeshStandardMaterial({color:0xcfc4df, side:THREE.DoubleSide});
  const sh = new THREE.Shape(); sh.moveTo(0,0); sh.lineTo(1,-.35); sh.lineTo(0,-.7); sh.closePath();
  const fl = new THREE.Mesh(new THREE.ShapeGeometry(sh), flagM); fl.position.set(.06,2.15,0);
  g.add(pole, fl); g.position.set(cp.pos.x+1.3, baseY, cp.pos.z+1.3); levelGroup.add(g);
  cp.flag = flagM;
}
function clearLevel(){
  levelGroup.traverse(o=>{ if(o.geometry && o.geometry!==SPH && o.geometry!==STAR_SMALL && o.geometry!==STAR_BIG) o.geometry.dispose(); });
  while(levelGroup.children.length) levelGroup.remove(levelGroup.children[0]);
  plats.length=0; enemies.length=0; pickups.length=0; checkpoints.length=0; cloudsList.length=0; hints.length=0;
  starTotal=0; goal=null; secretGoal=null; killY=-26; floorMesh=null;
}

