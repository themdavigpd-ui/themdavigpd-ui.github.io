/* js/warp.js - warp star cinematic and arrival */
/* ============ warp star cinematic ============ */
const warp = new THREE.Group();
{
  const m = new THREE.Mesh(STAR_BIG, matStar); m.rotation.x = -Math.PI/2; m.castShadow = true; warp.add(m);
  const glow = new THREE.Mesh(new THREE.RingGeometry(1.25,1.8,40), new THREE.MeshBasicMaterial({color:0xfff0a0,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false}));
  glow.rotation.x = -Math.PI/2; warp.add(glow); warp.userData.glow = glow;
  warp.visible = false; scene.add(warp);
}
const flashEl = $('flash'), tmp2 = new THREE.Vector3();
function flash(on, ms){ flashEl.style.transition = 'opacity '+ms+'ms ease'; flashEl.style.opacity = on ? '1' : '0'; }
function trail(p, n){
  for(let i=0;i<n;i++){
    const m = new THREE.Mesh(STAR_SMALL, matStar); const sc = .35+Math.random()*.35; m.scale.setScalar(sc);
    m.position.set(p.x+(Math.random()-.5)*1.6, p.y+(Math.random()-.5)*1.6, p.z+(Math.random()-.5)*1.6); scene.add(m);
    fx.push({m, v:new THREE.Vector3((Math.random()-.5)*3,(Math.random()-.5)*3,(Math.random()-.5)*3), life:.6, max:.6, sc, spin:Math.random()*10, noGrav:true});
  }
}
function stepFx(dt){
  for(let i=fx.length-1;i>=0;i--){
    const f=fx[i]; f.life-=dt; if(!f.noGrav) f.v.y-=12*dt; f.m.position.addScaledVector(f.v,dt); f.m.rotation.y+=f.spin*dt; f.m.rotation.x+=f.spin*dt*.5;
    f.m.scale.setScalar(Math.max(.001,f.sc*f.life/f.max));
    if(f.life<=0){ scene.remove(f.m); fx.splice(i,1); }
  }
}
function warpJingle(){
  [1047,1319,1568,2093,2637,3136].forEach((f,i)=>sfx(f,.2,'triangle',0,.07,i*.07));
  sfx(300,1.0,'sine',900,.05);
}
function startWarp(kind='normal'){
  if(cin) return;
  const src = kind==='secret' ? secretGoal : goal;
  if(!src) return;
  const back = inSecret;                          // leaving the Starfield: return to level 35's start
  const gp = src.position.clone();
  cin = {phase:'join', t:0, from:P.pos.clone(), gp, kind, back,
         next: back ? curLevel : (curLevel<100 ? curLevel+1 : 1), final: !back && curLevel>=100};
  src.visible = false; warp.visible = true; warp.position.copy(gp);
  P.vel.set(0,0,0); P.floating=false; P.inhaling=false; P.full=null; P.riding=true; P.grounded=false; P.ground=null;
  setHint(null); warpJingle();
  if(kind==='normal' && !back) recordBest(curLevel, stars, starTotal);
  if(kind==='normal' && !back && curLevel<100 && save.unlocked<curLevel+1){ save.unlocked=curLevel+1; persist(); }
  if(kind==='secret' && !save.secret){ save.secret=true; persist(); }
}
function beginArrival(){
  const sp = checkpoints[0].pos, top = sp.y-1;
  const E = new THREE.Vector3(sp.x, top+.15, sp.z), S = E.clone().add(new THREE.Vector3(-16,52,40));
  cin = {phase:'arrive', t:0, S, E, dur:1.25};
  warp.visible = true; warp.position.copy(S); warp.rotation.y = 0;
  P.riding = true; P.pos.copy(S).y += 1.0; P.vel.set(0,0,0); P.yaw = 0;
  camLock = E.clone().setY(E.y+1); camT.copy(camLock); camera.fov = 68; camera.updateProjectionMatrix();
  sfx(1500,1.2,'sawtooth',-1300,.05);
}
function cinStep(dt){
  const c = cin; c.t += dt; timeSec += dt;
  if(toastT>0){ toastT-=dt; if(toastT<=0) $('toast').classList.remove('on'); }
  const spin = warp.userData.glow;
  if(c.phase==='join'){
    const u = clamp(c.t/1.0,0,1), e = u*u*(3-2*u);
    tmp2.copy(c.gp).y += 1.0;
    P.pos.lerpVectors(c.from, tmp2, e); P.pos.y += Math.sin(e*Math.PI)*1.2;
    warp.position.copy(c.gp); warp.rotation.y += dt*(4+10*u);
    spin.material.opacity = .4+.4*Math.sin(c.t*18);
    trail(warp.position, 1);
    if(u>=1){
      c.phase='fly'; c.t=0;
      c.dir = new THREE.Vector3(-Math.sin(cam.yaw)*.75, .6, -Math.cos(cam.yaw)*.75).normalize();
      P.yaw = Math.atan2(c.dir.x, c.dir.z);
      sfx(180,1.8,'sawtooth',1500,.05); sfx(120,1.8,'square',900,.025);
    }
  } else if(c.phase==='fly'){
    const v = 6 + c.t*c.t*30;
    warp.position.addScaledVector(c.dir, v*dt); warp.rotation.y += dt*18;
    P.pos.copy(warp.position).y += 1.0;
    trail(warp.position, 3);
    camera.fov = 60 + 26*clamp(c.t/1.9,0,1); camera.updateProjectionMatrix();
    if(c.t>=1.9){ c.phase='flash'; c.t=0; flash(true,350); }
  } else if(c.phase==='flash'){
    if(c.t>=.45){
      const next=c.next, fin=c.final;
      warp.visible=false; cin=null; camera.fov=60; camera.updateProjectionMatrix();
      if(c.kind==='secret') enterSecret();          // builds the Starfield and starts the arrival
      else if(fin){ flash(false,700); stepFx(dt); Ending.play(); return; }   // beat level 100: the ending
      else { enterLevel(next, true); toast(c.back ? 'Back to '+levelLabel(next) : levelLabel(next)); }
      flash(false,700);
      stepFx(dt); return;
    }
  } else if(c.phase==='arrive'){
    const u = clamp(c.t/c.dur,0,1), e = 1-Math.pow(1-u,3);   // fast at the start, settles at the spawn
    warp.position.lerpVectors(c.S, c.E, e); warp.rotation.y += dt*(6+16*(1-e));
    P.pos.copy(warp.position).y += 1.0;
    spin.material.opacity = .5;
    trail(warp.position, u<.9 ? 3 : 1);
    if(u>=1){
      warp.visible=false;
      burst(c.E, 28, STAR_SMALL, matStar, 1.0); burst(c.E, 10, SPH, matPuff, .25);
      sfx(160,.5,'sawtooth',-110,.12); [3136,2637,2093,1568].forEach((f,i)=>sfx(f,.16,'triangle',0,.06,i*.05));
      P.riding=false; P.pos.set(c.E.x, c.E.y+P.hh+.25, c.E.z); P.vel.set(0,4,0); K.sq=-.2;
      cin=null; camLock=null; camera.fov=60; camera.updateProjectionMatrix();
    }
  }
  stepFx(dt);
  root.position.copy(P.pos);
}

