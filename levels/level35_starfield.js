/* levels/level35_starfield.js - secret level: the Starfield (under level 35) */
/* ============ secret level: the Starfield (hidden under level 35's start) ============ */
function makeSecretGoal(x,y,z){
  const g = new THREE.Group();
  const s = new THREE.Mesh(STAR_BIG, matDarkStar); s.castShadow = true;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.5,.9,14,16,1,true), new THREE.MeshBasicMaterial({color:0xc8a8ff,transparent:true,opacity:.25,depthWrite:false,side:THREE.DoubleSide}));
  beam.position.y = 7;
  g.add(s, beam); g.userData.s = s; g.userData.y0 = y;
  g.position.set(x,y,z); levelGroup.add(g);
  return g;
}
function addSecretEntrance(){
  plat(0,-30,0,50,50,{thick:3});                 // hidden ground under the start
  tree(-14,-30,-10,1.2); tree(12,-30,14,1);
  killY = -45;                                   // falling lands on this ground first
  secretGoal = makeSecretGoal(-10,-27.6,6);      // the warp star clone
}
function buildSecret(){
  clearLevel();
  killY = -6;
  matGrass.color.setHex(0x3b2a78); matDirt.color.setHex(0x17112e); matRock.color.setHex(0x2a2050);
  const R = rng(4242), rr=(a,b)=>a+(b-a)*R();
  // the 50 x 50 x 50 box
  const box = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(50,50,50)),
    new THREE.LineBasicMaterial({color:0x6a4ad0, transparent:true, opacity:.35}));
  box.position.set(25,25,25); levelGroup.add(box);
  // background starfield
  const dots = new Float32Array(1400*3);
  for(let i=0;i<1400;i++){ dots[i*3]=rr(0,50); dots[i*3+1]=rr(0,50); dots[i*3+2]=rr(0,50); }
  const dotG = new THREE.BufferGeometry(); dotG.setAttribute('position', new THREE.BufferAttribute(dots,3));
  levelGroup.add(new THREE.Points(dotG, new THREE.PointsMaterial({map:dotTex, size:.45, transparent:true, depthWrite:false, color:0xe8e0ff})));
  // lots of collectible stars scattered through the box
  for(let i=0;i<520;i++) star(rr(2,48), rr(2,48), rr(2,48));
  // floating helix of islands climbing to the exit
  const N=20, CX=25, CZ=25, RAD=10;
  let endP = null;
  for(let i=0;i<=N;i++){
    const a=i*.55, x=CX+Math.cos(a)*RAD, z=CZ+Math.sin(a)*RAD, y=4+i*1.9;
    plat(x,y,z,4,4,{thick:2});
    star(x,y+1.3,z);
    if(i<N){ const na=(i+.5)*.55; star(CX+Math.cos(na)*RAD, y+.95, CZ+Math.sin(na)*RAD); }
    if(i%5===0){ const cp={pos:new THREE.Vector3(x,y+1.2,z), on:i===0, flag:null}; checkpoints.push(cp); makeFlag(cp,y); }
    if(i===N) endP = {x,y,z};
  }
  makeGoal(endP.x, endP.y+2.3, endP.z);          // exit warp star
}
function enterSecret(){
  cin=null; camLock=null; warp.visible=false; camera.fov=60; camera.updateProjectionMatrix();
  inSecret=true;
  buildSecret();
  scene.background = secretBg;
  scene.fog.color.setHex(0x030208); scene.fog.near=90; scene.fog.far=220;
  hemi.intensity=.5; sun.intensity=.15; wxPts.visible=false;
  stars=0; P.cp=0; P.hp=MAXHP; P.full=null; P.floating=false; P.inhaling=false; P.inv=0; P.riding=false; P.grounded=false; P.ground=null;
  P.pos.copy(checkpoints[0].pos); P.vel.set(0,0,0); P.yaw=0;
  cam.yaw=Math.PI; camT.copy(P.pos);
  $('lvl').textContent='Secret · The Starfield';
  hud(); beginArrival(); toast('Secret: The Starfield!');
}

