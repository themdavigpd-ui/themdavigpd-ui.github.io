/* js/collectibles.js - stars and the level goal */
/* ============ collectibles / goal ============ */
const pickups = [];
function star(x,y,z){
  const m=new THREE.Mesh(STAR_SMALL, matStar); m.position.set(x,y,z); m.castShadow=true; levelGroup.add(m);
  pickups.push({m, y0:y, t:Math.random()*6, got:false}); starTotal++;
}
function makeGoal(x,y,z){
  goal = new THREE.Group();
  const s = new THREE.Mesh(STAR_BIG, matStar); s.castShadow=true;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.5,.9,14,16,1,true), new THREE.MeshBasicMaterial({color:0xfff0a0,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide}));
  beam.position.y=7;
  goal.add(s, beam); goal.userData.s = s; goal.userData.y0 = y;
  goal.position.set(x,y,z); levelGroup.add(goal);
}

