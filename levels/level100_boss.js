/* levels/level100_boss.js - level 100: King Dedede's arena (the final boss).
   Dedede has 3 hits. Spit a star at him or stomp on his head.
   He walks up to you, swings his hammer, and hops at you. Dodge and counter. */
const BOSS_HP = 3;

function buildBossArena(){
  plat(0, 0, 0, 46, 46, {thick:4});
  for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; deco(Math.cos(a)*20, 0, Math.sin(a)*20, 1.1); }
  backdrop(-30,30,-30,30);
  checkpoints.push({pos:new THREE.Vector3(-16,1,0), on:true, flag:null});
  for(let i=0;i<10;i++){ const a=i/10*Math.PI*2; star(Math.cos(a)*11, 1.3, Math.sin(a)*11); }
  hints.push({x:-16,z:0,r:9,y:0,text:'King Dedede! Spit stars at him or stomp his head. Watch that hammer!'});
  bossSpawn(4, 0, 0);
}

function bossSpawn(x, y, z){
  const d = makeDedede();
  if(!d) return null;                       // model not loaded yet (menu backdrop)
  const e = {type:'dedede', boss:true, alive:true, hp:BOSS_HP, t:0, st:0, state:'idle', hit:false, hitCool:0,
             face:Math.PI, jdx:0, jdz:0, done:false, pulled:false, o:{},
             pos:new THREE.Vector3(x, 1.0, z), g:d.g, mixer:d.mixer, acts:d.acts, cur:null};
  d.g.position.set(x, 0, z);
  levelGroup.add(d.g);
  enemies.push(e);
  setState(e, 'idle', 1.0);
  playBossAnim(e, 'idle', 0);
  return e;
}

function setState(e, s, t){ e.state = s; e.st = t; e.hit = false; }

function playBossAnim(e, name, fade=.2){
  const a = e.acts[name]; if(!a) return;
  if(e.cur && e.cur!==a) e.cur.fadeOut(fade);
  a.reset(); a.fadeIn(fade); a.play(); e.cur = a;
}

function moveBoss(e, dx, dz, d, step){
  const k = Math.max(d, .01), s = Math.min(step, d);
  e.pos.x = clamp(e.pos.x + dx/k*s, -20, 20);
  e.pos.z = clamp(e.pos.z + dz/k*s, -20, 20);
  e.g.position.set(e.pos.x, 0, e.pos.z);
}

// pick the next move
function bossAct(e){
  const dx = P.pos.x - e.pos.x, dz = P.pos.z - e.pos.z, d = Math.hypot(dx, dz);
  const r = Math.random();
  if(d < 7 && r < .55){ setState(e, 'hammer', 1.4); playBossAnim(e, 'hammer_swing', .15); }
  else if(r < .8){ const k=Math.max(d,.01); e.jdx=dx/k; e.jdz=dz/k; setState(e, 'jump', 1.2); playBossAnim(e, 'jump', .1); }
  else { setState(e, 'walk', 1.6); playBossAnim(e, 'walk', .3); }
}

function damageBoss(e){
  if(!e.alive || e.hitCool > 0) return;
  e.hp--; e.hitCool = 1.0; burst(e.pos, 10); sfx(260,.2,'square',-120);
  if(e.hp <= 0){ e.alive = false; e.st = 0; setHint(null); }
  else {
    setState(e, 'hurt', .6); playBossAnim(e, 'hurt', .05);
    toast('King Dedede: '+e.hp+(e.hp===1?' hit':' hits')+' left!');
  }
}

function updateBoss(e, dt){
  e.t += dt; e.mixer.update(dt); e.hitCool = Math.max(0, e.hitCool - dt);

  if(!e.alive){                       // defeated: flop over, then the warp star appears
    if(!e.done){ e.done = true; playBossAnim(e, 'defeat', .3); sfx(300,.8,'triangle',-200); burst(e.pos, 14); }
    e.st += dt;
    if(e.st > 2.2 && !goal){ makeGoal(0, 2.3, 0); toast('King Dedede is defeated! Reach the Warp Star!'); }
    return;
  }

  const dx = P.pos.x - e.pos.x, dz = P.pos.z - e.pos.z, d = Math.hypot(dx, dz);
  if(e.state!=='hammer' && e.state!=='jump') e.face = Math.atan2(dx, dz);
  e.g.rotation.y = e.face;
  e.st -= dt;

  switch(e.state){
    case 'idle':
      if(e.st <= 0) bossAct(e);
      break;
    case 'walk':
      moveBoss(e, dx, dz, d, 2.4*dt);
      if(e.st <= 0){ setState(e, 'idle', .9); playBossAnim(e, 'idle', .3); }
      break;
    case 'hammer':
      if(!e.hit && e.st <= .7){                 // the swing lands 0.7s in
        e.hit = true;
        const fwd = (dx*Math.sin(e.face) + dz*Math.cos(e.face)) / Math.max(d, .01);
        if(d < 3.2 && fwd > .2) hurt(e.pos);
      }
      if(e.st <= 0){ setState(e, 'idle', .6); playBossAnim(e, 'idle', .2); }
      break;
    case 'jump': {
      const elapsed = 1.2 - e.st;
      if(elapsed < 1.0) moveBoss(e, e.jdx, e.jdz, 1, 3.4*dt);
      if(!e.hit && elapsed >= 1.0){ e.hit = true; if(d < 2.8) hurt(e.pos); }
      if(e.st <= 0){ setState(e, 'idle', .5); playBossAnim(e, 'idle', .2); }
      break; }
    case 'hurt':
      if(e.st <= 0){ setState(e, 'idle', .5); playBossAnim(e, 'idle', .2); }
      break;
  }

  // stomping on his head hurts him; touching his body hurts Kirby
  const stomp = d < 1.5 && P.vel.y < -1 && (P.pos.y - P.hh) > e.pos.y + .8;
  if(stomp){ damageBoss(e); P.vel.y = 9.5; P.floating = false; sfx(600,.12,'square',300); }
  else if(d < 1.5 && Math.abs(P.pos.y - e.pos.y) < 2.2) hurt(e.pos);
}
