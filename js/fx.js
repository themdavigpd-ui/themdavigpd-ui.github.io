/* js/fx.js - projectiles and particle effects */
/* ============ projectiles / fx ============ */
const shots = [];
const fx = [];
const matPuff = new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:.8});
function burst(p, n=8, geo=STAR_SMALL, mat=matStar, sc=.5){
  for(let i=0;i<n;i++){
    const m=new THREE.Mesh(geo,mat); m.scale.setScalar(sc); m.position.copy(p); scene.add(m);
    const a=Math.random()*Math.PI*2, up=1+Math.random()*3;
    fx.push({m, v:new THREE.Vector3(Math.cos(a)*(2+Math.random()*3), up, Math.sin(a)*(2+Math.random()*3)), life:.6, max:.6, sc, spin:Math.random()*8});
  }
}
function dust(p){ burst(p, 5, SPH, matPuff, .12); }
function spitStar(){
  const m=new THREE.Mesh(STAR_SMALL, matStar); m.scale.setScalar(1.5); scene.add(m);
  const f=new THREE.Vector3(Math.sin(P.yaw),0,Math.cos(P.yaw));
  m.position.copy(P.pos).addScaledVector(f,.7);
  shots.push({m, v:f.multiplyScalar(17), life:1.6, kind:'star'});
}
function puffAir(){
  const m=new THREE.Mesh(SPH, matPuff); m.scale.setScalar(.35); scene.add(m);
  const f=new THREE.Vector3(Math.sin(P.yaw),0,Math.cos(P.yaw));
  m.position.copy(P.pos).addScaledVector(f,.8);
  shots.push({m, v:f.multiplyScalar(10), life:.4, kind:'puff'});
}
function pressAction(){
  if(P.floating){ P.floating=false; P.vel.y=-1; puffAir(); sfx(300,.15,'sine',-150,.08); K.sq=.15; }
  else if(P.full){ P.full=null; spitStar(); sfx(700,.12,'square',-300); K.sq=-.2; }
}
function pressSwallow(){
  if(P.full){
    P.full=null; K.sq=.25;
    if(P.hp<MAXHP){ P.hp++; toast('Yum! +1 heart'); } else { stars++; toast('Yum!'); }
    sfx(400,.18,'sine',500,.08);
  }
}

