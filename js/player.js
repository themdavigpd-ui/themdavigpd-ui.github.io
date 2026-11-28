/* js/player.js - player state, input, camera controls */
/* ============ player state ============ */
const P = {
  pos:new THREE.Vector3(0,1,-3), vel:new THREE.Vector3(), r:.38, hh:.47,
  grounded:false, ground:null, coyote:0, jumpBuf:0, jumpHeld:false, flapReq:false,
  floating:false, inhaling:false, full:null, hp:5, inv:0, yaw:0, cp:0, riding:false,
};
const MAXHP = 5;
let started=false, paused=false, cin=null, camLock=null, stars=0, starTotal=0, timeSec=0, curLevel=1;

/* ============ input ============ */
const keys = {};
const vk = {mx:0,my:0,inhale:false};
const cam = {yaw:Math.PI, pitch:.42, dist:9};
addEventListener('keydown', e=>{
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) e.preventDefault();
  if(e.repeat) return;
  keys[e.code] = true;
  if(e.code==='KeyM') toggleMute();
  if(!started || paused || cin) { if(e.code==='Escape' && started && !cin) togglePause(); return; }
  if(e.code==='Space') pressJump();
  else if(e.code==='KeyK' || e.code==='KeyX') pressAction();
  else if(e.code==='KeyL' || e.code==='KeyC') pressSwallow();
  else if(e.code==='Escape') togglePause();
});
addEventListener('keyup', e=>{ keys[e.code]=false; if(e.code==='Space') P.jumpHeld=false; });
addEventListener('blur', ()=>{ for(const k in keys) keys[k]=false; P.jumpHeld=false; });
function pressJump(){ P.jumpBuf=.15; P.jumpHeld=true; P.flapReq=true; }

// camera drag / wheel
let camPtr=null, lx=0, ly=0;
canvas.addEventListener('pointerdown', e=>{ camPtr=e.pointerId; lx=e.clientX; ly=e.clientY; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e=>{
  if(e.pointerId!==camPtr) return;
  cam.yaw -= (e.clientX-lx)*0.006; cam.pitch = clamp(cam.pitch + (e.clientY-ly)*0.005, .05, 1.25);
  lx=e.clientX; ly=e.clientY;
});
const endCam = e=>{ if(e.pointerId===camPtr) camPtr=null; };
canvas.addEventListener('pointerup', endCam); canvas.addEventListener('pointercancel', endCam);
canvas.addEventListener('wheel', e=>{ cam.dist = clamp(cam.dist + e.deltaY*0.01, 5, 18); e.preventDefault(); }, {passive:false});

// touch controls: shown on phones and tablets, hidden on a PC with a mouse or trackpad
function updateTouchClass(){
  const touchMain = matchMedia('(pointer:coarse)').matches || (matchMedia('(hover:none)').matches && navigator.maxTouchPoints > 0);
  const mouseMain = matchMedia('(any-pointer:fine)').matches && matchMedia('(hover:hover)').matches;
  document.body.classList.toggle('coarse', touchMain && !mouseMain);
}
updateTouchClass();
['(pointer:coarse)','(any-pointer:fine)','(hover:hover)'].forEach(q=>{
  const mq = matchMedia(q);
  if(mq.addEventListener) mq.addEventListener('change', updateTouchClass); else if(mq.addListener) mq.addListener(updateTouchClass);
});
{
  const joy=$('joy'), knob=$('knob'); let jp=null;
  const set=e=>{
    const r=joy.getBoundingClientRect(); const cx=r.left+r.width/2, cy=r.top+r.height/2;
    let dx=(e.clientX-cx)/50, dy=(e.clientY-cy)/50; const m=Math.hypot(dx,dy); if(m>1){dx/=m;dy/=m;}
    vk.mx=dx; vk.my=dy; knob.style.transform=`translate(${dx*34}px,${dy*34}px)`;
  };
  joy.addEventListener('pointerdown',e=>{jp=e.pointerId;joy.setPointerCapture(e.pointerId);set(e);});
  joy.addEventListener('pointermove',e=>{if(e.pointerId===jp)set(e);});
  const up=e=>{if(e.pointerId===jp){jp=null;vk.mx=vk.my=0;knob.style.transform='';}};
  joy.addEventListener('pointerup',up); joy.addEventListener('pointercancel',up);
  const btn=(id,down,upf)=>{
    const el=$(id);
    el.addEventListener('pointerdown',e=>{e.preventDefault(); if(started&&!paused&&!cin) down();});
    const u=()=>{ if(upf) upf(); };
    el.addEventListener('pointerup',u); el.addEventListener('pointercancel',u); el.addEventListener('pointerleave',u);
  };
  btn('bJump',pressJump,()=>{P.jumpHeld=false;});
  btn('bInhale',()=>{vk.inhale=true;},()=>{vk.inhale=false;});
  btn('bSpit',()=>pressAction());
  btn('bSwallow',()=>pressSwallow());
}

