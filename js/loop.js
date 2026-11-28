/* js/loop.js - camera, shadow, particles, main loop */
/* ============ camera / shadow blob / loop ============ */
const camT = new THREE.Vector3(0,1.5,-3);
function updateCam(dt){
  const tx=camLock?camLock.x:P.pos.x, ty=camLock?camLock.y:P.pos.y+.9, tz=camLock?camLock.z:P.pos.z;
  const k=1-Math.exp(-dt*9), ky=1-Math.exp(-dt*4);
  camT.x+=(tx-camT.x)*k; camT.z+=(tz-camT.z)*k; camT.y+=(ty-camT.y)*ky;
  const cp=Math.cos(cam.pitch), d=cam.dist*(P.floating?1.15:1);
  camera.position.set(camT.x+Math.sin(cam.yaw)*cp*d, camT.y+Math.sin(cam.pitch)*d, camT.z+Math.cos(cam.yaw)*cp*d);
  camera.lookAt(camT);
  sun.position.set(P.pos.x+16, P.pos.y+30, P.pos.z+10); sun.target.position.copy(P.pos);
}
function updateBlob(){
  let best=-1e9;
  for(const b of plats){
    if(P.pos.x>b.minx-.2 && P.pos.x<b.maxx+.2 && P.pos.z>b.minz-.2 && P.pos.z<b.maxz+.2 && b.maxy<=P.pos.y && b.maxy>best) best=b.maxy;
  }
  if(best<-1e8){ blob.visible=false; return; }
  blob.visible=true; blob.position.set(P.pos.x,best+.03,P.pos.z);
  const h=P.pos.y-P.hh-best; blob.scale.setScalar(Math.max(.4, (P.floating?1.8:1)*(1-h*.04)));
  blob.material.opacity = clamp(.4-h*.02,.1,.4);
}

// inhale particles
const PN=60, pGeo=new THREE.BufferGeometry(), pArr=new Float32Array(PN*3), pT=new Float32Array(PN), pA=new Float32Array(PN), pD=new Float32Array(PN);
for(let i=0;i<PN;i++){ pT[i]=Math.random(); pA[i]=Math.random()*6.28; pD[i]=1+Math.random()*4; }
pGeo.setAttribute('position', new THREE.BufferAttribute(pArr,3));
const pts = new THREE.Points(pGeo, new THREE.PointsMaterial({color:0xffffff,size:.16,transparent:true,opacity:.9,depthWrite:false}));
pts.frustumCulled=false; pts.visible=false; scene.add(pts);
function updateParticles(dt){
  pts.visible = P.inhaling;
  if(!P.inhaling) return;
  const side = tmp.set(fwd.z,0,-fwd.x);
  for(let i=0;i<PN;i++){
    pT[i]+=dt*1.8; pA[i]+=dt*7; if(pT[i]>=1){ pT[i]=0; pD[i]=1+Math.random()*4; pA[i]=Math.random()*6.28; }
    const t=pT[i], d=pD[i]*(1-t), spread=(.2+d*.4)*Math.min(1,d);
    pArr[i*3]   = mouth.x + fwd.x*d + side.x*Math.cos(pA[i])*spread;
    pArr[i*3+1] = mouth.y + Math.sin(pA[i])*spread;
    pArr[i*3+2] = mouth.z + fwd.z*d + side.z*Math.cos(pA[i])*spread;
  }
  pGeo.attributes.position.needsUpdate = true;
}

function frame(dt){
  if(window.INTRO_ACTIVE) return;       // the intro cutscene draws its own frames
  if(cin) cinStep(dt);
  else if(started && !paused) update(dt);
  else if(!started){ cam.yaw += dt*.15; }
  root.position.copy(P.pos);
  yawG.rotation.y = P.yaw;
  animKirby(dt);
  cloudsList.forEach(c=>{ c.g.position.x += c.sp*dt; if(c.g.position.x>c.x0+25) c.g.position.x=c.x0-25; });
  updateCam(dt); updateWorld(dt); updateBlob(); updateParticles(dt);
  renderer.render(scene, camera);
}
let last = performance.now();
function loop(now){
  const dt = Math.min(.033, (now-last)/1000); last=now;
  frame(dt);
  requestAnimationFrame(loop);
}

