/* js/physics.js - physics, enemy AI, collisions, the update step */
/* ============ physics ============ */
let landImpact=0;
function overlaps(b){
  return P.pos.x+P.r>b.minx && P.pos.x-P.r<b.maxx && P.pos.z+P.r>b.minz && P.pos.z-P.r<b.maxz &&
         P.pos.y+P.hh>b.miny && P.pos.y-P.hh<b.maxy;
}
function moveAxis(ax, d){
  if(d===0) return;
  P.pos[ax]+=d;
  for(const b of plats){
    if(!overlaps(b)) continue;
    if(ax==='y'){
      if(d<0){ P.pos.y=b.maxy+P.hh+.001; if(P.vel.y<0){ landImpact=Math.max(landImpact,-P.vel.y); P.vel.y=0; } P.grounded=true; P.ground=b; }
      else { P.pos.y=b.miny-P.hh-.001; if(P.vel.y>0) P.vel.y=0; }
    } else {
      const mn=ax==='x'?b.minx:b.minz, mx=ax==='x'?b.maxx:b.maxz;
      P.pos[ax] = d>0 ? mn-P.r-.001 : mx+P.r+.001;
      P.vel[ax]=0;
    }
  }
}

function hurt(from){
  if(P.inv>0 || cin) return;
  P.hp--; P.inv=1.8; P.floating=false; P.full=null; P.inhaling=false;
  const dx=P.pos.x-from.x, dz=P.pos.z-from.z, m=Math.hypot(dx,dz)||1;
  P.vel.set(dx/m*7, 8, dz/m*7); P.grounded=false; P.ground=null;
  sfx(180,.3,'sawtooth',-100,.08);
  if(P.hp<=0){ toast('Oh no! Back to checkpoint'); respawn(true); }
}
function respawn(full){
  const c = checkpoints[P.cp].pos;
  P.pos.copy(c); P.vel.set(0,0,0); P.floating=false; P.full=null; P.ground=null;
  if(full){ P.hp=MAXHP; }
  P.inv=1.2; K.k=1;
}

const fwd = new THREE.Vector3(), mouth = new THREE.Vector3(), tmp = new THREE.Vector3();
let hurtLock=0;

function update(dt){
  timeSec += dt;
  // platforms
  for(const p of plats){
    if(!p.move){ continue; }
    p.t += dt;
    const before = p.g.position.clone();
    const off = Math.sin(p.t*p.move.speed)*p.move.range;
    p.g.position.copy(p.base); p.g.position[p.move.axis] += off;
    p.dx=p.g.position.x-before.x; p.dy=p.g.position.y-before.y; p.dz=p.g.position.z-before.z;
    boxOf(p);
  }
  if(P.ground && P.ground.move){ P.pos.x+=P.ground.dx; P.pos.y+=P.ground.dy; P.pos.z+=P.ground.dz; }

  // input vector relative to camera
  let ix = (keys.KeyD||keys.ArrowRight?1:0) - (keys.KeyA||keys.ArrowLeft?1:0) + vk.mx;
  let iy = (keys.KeyW||keys.ArrowUp?1:0) - (keys.KeyS||keys.ArrowDown?1:0) - vk.my;
  const il = Math.hypot(ix,iy); if(il>1){ ix/=il; iy/=il; }
  if(keys.KeyQ) cam.yaw += dt*1.8; if(keys.KeyE) cam.yaw -= dt*1.8;
  const fx_ = -Math.sin(cam.yaw), fz_ = -Math.cos(cam.yaw);
  const rx_ = Math.cos(cam.yaw), rz_ = -Math.sin(cam.yaw);
  let dx = fx_*iy + rx_*ix, dz = fz_*iy + rz_*ix;

  const wantInhale = (keys.KeyJ||keys.ShiftLeft||keys.ShiftRight||vk.inhale) && !P.floating && !P.full;
  if(wantInhale && !P.inhaling) sfx(220,.25,'sawtooth',120,.04);
  P.inhaling = !!wantInhale;

  let top = P.floating ? 4.2 : (P.inhaling ? 2.2 : 7);
  const acc = P.grounded ? 14 : 6;
  P.vel.x = lerp(P.vel.x, dx*top, Math.min(1, acc*dt));
  P.vel.z = lerp(P.vel.z, dz*top, Math.min(1, acc*dt));
  if(Math.hypot(dx,dz)>.1 && !P.inhaling){
    const ty = Math.atan2(dx,dz); let d = ty-P.yaw; d = Math.atan2(Math.sin(d),Math.cos(d));
    P.yaw += d*Math.min(1, dt*14);
  }

  // jump / float
  P.coyote = P.grounded ? .1 : P.coyote-dt;
  P.jumpBuf -= dt;
  if(P.jumpBuf>0){
    if(P.grounded || P.coyote>0){
      P.vel.y = 11.2; P.grounded=false; P.coyote=0; P.jumpBuf=0; P.ground=null; K.sq=-.22; sfx(420,.14,'square',380,.05);
    } else if(P.flapReq && !P.inhaling){
      P.floating = true; P.vel.y = 6.6; P.jumpBuf=0; K.flapT=.3; K.sq=.12; sfx(520,.1,'triangle',260,.07);
    }
  }
  P.flapReq=false;
  if(!P.jumpHeld && P.vel.y>3 && !P.floating) P.vel.y *= .55; // short hop

  if(P.floating){ P.vel.y = lerp(P.vel.y, -1.5, Math.min(1, dt*2.6)); }
  else { P.vel.y = Math.max(P.vel.y - 30*dt, -24); }

  // move + collide
  landImpact = 0;
  const wasGround = P.grounded;
  P.grounded=false; P.ground=null;
  moveAxis('x', P.vel.x*dt); moveAxis('z', P.vel.z*dt); moveAxis('y', P.vel.y*dt);
  if(P.grounded && landImpact>4 && !wasGround){
    K.sq = clamp(landImpact/38, .05, .35); dust(tmp.copy(P.pos).setY(P.pos.y-.4)); sfx(140,.08,'sine',-40,.07);
  }
  if(P.grounded) P.floating=false;
  if(P.inv>0) P.inv -= dt;
  if(inSecret){ P.pos.x=clamp(P.pos.x,.6,49.4); P.pos.z=clamp(P.pos.z,.6,49.4); if(P.pos.y>49.4){ P.pos.y=49.4; if(P.vel.y>0) P.vel.y=0; } }
  if(P.pos.y < killY){ P.hp--; sfx(200,.4,'sine',-150); if(P.hp<=0){ toast('Oh no! Back to checkpoint'); respawn(true); } else { toast('Whoa! -1 heart'); respawn(false); } }

  fwd.set(Math.sin(P.yaw),0,Math.cos(P.yaw));
  mouth.copy(P.pos).addScaledVector(fwd,.45).y += .1;

  // enemies
  for(const e of enemies){
    if(e.boss){ updateBoss(e, dt); continue; }
    if(!e.alive) continue;
    e.t += dt;
    let pulled = false;
    if(P.inhaling && e.type!=='gordo'){
      tmp.copy(e.pos).sub(P.pos);
      const along = tmp.x*fwd.x + tmp.z*fwd.z;
      const lat = Math.hypot(tmp.x-fwd.x*along, tmp.z-fwd.z*along);
      if(along>.1 && along<5.2 && lat<.6+along*.4 && Math.abs(tmp.y)<2.4){
        pulled = true;
        tmp.copy(mouth).sub(e.pos); const dist=tmp.length();
        e.pos.addScaledVector(tmp.normalize(), Math.min(dist, (3.5 + (5.2-along)*2.6)*dt));
        if(dist<.75){
          e.alive=false; levelGroup.remove(e.m.g); P.full=e.type; P.inhaling=false; K.sq=.25;
          sfx(300,.2,'sine',500,.08); toast('Mouthful!');
          continue;
        }
      }
    }
    e.pulled = pulled;
    if(!pulled){
      if(e.type==='waddle'){
        const k = e.axis;
        e.pos[k] += e.dir*e.sp*dt;
        if(e.pos[k]>e.max){ e.pos[k]=e.max; e.dir=-1; } else if(e.pos[k]<e.min){ e.pos[k]=e.min; e.dir=1; }
        e.pos.y += (e.gy-e.pos.y)*Math.min(1,dt*8);
        e.m.g.rotation.y = k==='x' ? (e.dir>0?Math.PI/2:-Math.PI/2) : (e.dir>0?0:Math.PI);
        const s = Math.sin(e.t*9);
        e.m.inner.position.y = Math.abs(s)*.07; e.m.inner.rotation.z = s*.08;
        e.m.f1.position.z = .1+s*.12; e.m.f2.position.z = .1-s*.12;
      } else if(e.type==='bronto'){
        const o=e.o, s=Math.sin(e.t*o.sp), c=Math.cos(e.t*o.sp);
        e.pos.copy(e.base); e.pos[o.axis] += s*o.r; e.pos.y += Math.sin(e.t*2.4)*.5;
        const dirv = c>0?1:-1;
        e.m.g.rotation.y = o.axis==='x' ? (dirv>0?Math.PI/2:-Math.PI/2) : (dirv>0?0:Math.PI);
        const fl = Math.sin(e.t*16)*.7; e.m.w1.rotation.z = fl; e.m.w2.rotation.z = -fl;
      } else {
        const o=e.o; e.pos.copy(e.base); e.pos[o.axis] += Math.sin(e.t*o.sp)*o.r;
        e.m.inner.rotation.y += dt*1.5; e.m.inner.scale.setScalar(1+Math.sin(e.t*4)*.05);
      }
    }
    e.m.g.position.copy(e.pos);
    // contact with Kirby
    tmp.copy(e.pos).sub(P.pos);
    const hd = Math.hypot(tmp.x,tmp.z);
    const rr = e.type==='gordo' ? 1.0 : .88;
    if(hd<rr && Math.abs(tmp.y)<1.0 && !pulled){
      const stomp = e.type!=='gordo' && P.vel.y<-1 && (P.pos.y-P.hh) > e.pos.y+.05;
      if(stomp){ killEnemy(e); P.vel.y=9.5; P.floating=false; sfx(600,.12,'square',300); }
      else if(!pulled) hurt(e.pos);
    }
  }

  // projectiles
  for(let i=shots.length-1;i>=0;i--){
    const s=shots[i]; s.life-=dt; s.m.position.addScaledVector(s.v,dt);
    if(s.kind==='star'){ s.m.rotation.z += dt*14; } else { s.m.scale.setScalar(.35+(0.4-s.life)*2.2); }
    let dead = s.life<=0;
    for(const e of enemies){
      if(!e.alive) continue;
      if(e.boss){ if(s.kind==='star' && s.m.position.distanceTo(e.pos) < 1.7){ dead=true; damageBoss(e); } continue; }
      if(s.m.position.distanceTo(e.pos) < (s.kind==='star'?.9:1.0)){
        if(e.type==='gordo'){ if(s.kind==='star'){ dead=true; burst(s.m.position,3); sfx(120,.1,'square'); } continue; }
        killEnemy(e); if(s.kind==='star') dead=true;
      }
    }
    if(dead){ scene.remove(s.m); shots.splice(i,1); }
  }
  // fx
  for(let i=fx.length-1;i>=0;i--){
    const f=fx[i]; f.life-=dt; if(!f.noGrav) f.v.y-=12*dt; f.m.position.addScaledVector(f.v,dt); f.m.rotation.y+=f.spin*dt; f.m.rotation.x+=f.spin*dt*.5;
    f.m.scale.setScalar(Math.max(.001,f.sc*f.life/f.max));
    if(f.life<=0){ scene.remove(f.m); fx.splice(i,1); }
  }

  // pickups
  for(const p of pickups){
    if(p.got) continue;
    p.t+=dt; p.m.rotation.y += dt*2.4; p.m.position.y = p.y0 + Math.sin(p.t*3)*.12;
    if(p.m.position.distanceTo(P.pos)<(P.inhaling?2.2:1.0)){
      if(P.inhaling && p.m.position.distanceTo(P.pos)>1.0){ p.m.position.lerp(P.pos, Math.min(1,dt*8)); continue; }
      p.got=true; levelGroup.remove(p.m); stars++; sfx(900+Math.min(stars,20)*20,.1,'triangle',400,.06);
    }
  }
  // checkpoints
  checkpoints.forEach((c,i)=>{
    if(!c.on && c.pos.distanceTo(P.pos)<2.6){ c.on=true; P.cp=Math.max(P.cp,i); if(c.flag) c.flag.color.set(0xff8fb8); toast('Checkpoint!'); sfx(660,.2,'triangle',440); if(P.hp<MAXHP) P.hp++; }
  });
  // goal
  if(goal){
    goal.userData.s.rotation.y += dt*1.8; goal.position.y = goal.userData.y0 + Math.sin(timeSec*2)*.3;
    if(goal.position.distanceTo(P.pos)<2.2) startWarp();
  }
  if(secretGoal){ secretGoal.userData.s.rotation.y += dt*1.8; secretGoal.position.y = secretGoal.userData.y0 + Math.sin(timeSec*2)*.3;
    if(secretGoal.position.distanceTo(P.pos)<2.2) startWarp('secret'); }

  // hints
  let h=null;
  for(const z of hints){ if(Math.hypot(P.pos.x-z.x,P.pos.z-z.z)<z.r && Math.abs(P.pos.y-z.y)<6){ h=z.text; break; } }
  setHint(h);
  if(toastT>0){ toastT-=dt; if(toastT<=0) $('toast').classList.remove('on'); }
  hud();
}

function killEnemy(e){
  e.alive=false; levelGroup.remove(e.m.g); burst(e.pos, 9); sfx(500,.15,'square',300);
}

