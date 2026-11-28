/* js/flow.js - game flow, start button, startup */
/* ============ flow ============ */
function levelLabel(n){
  const t = THEMES[clamp(Math.floor((n-1)/10),0,THEMES.length-1)];
  return (n-1)%10===0 ? 'World '+(Math.floor((n-1)/10)+1)+' · '+t.name : 'Level '+n;
}
function enterLevel(n, arrive){
  cin=null; camLock=null; warp.visible=false; camera.fov=60; camera.updateProjectionMatrix();
  inSecret=false; scene.background=skyTex;
  curLevel=n; save.last=n; persist();
  applyTheme(n); setMusicTheme(themeIdx);
  buildLevel(n);
  stars=0; P.cp=0; P.hp=MAXHP; P.full=null; P.floating=false; P.inhaling=false; P.inv=0; P.riding=false; P.grounded=false; P.ground=null;
  P.pos.copy(checkpoints[0].pos); P.vel.set(0,0,0); P.yaw=0;
  if(!arrive){ P.pos.y = checkpoints[0].pos.y-1+P.hh+.001; P.grounded=true; }
  cam.yaw=Math.PI; camT.copy(P.pos);
  $('lvl').textContent='Level '+n+' · '+TH.name;
  hud(); scatterWeather();
  if(arrive){ beginArrival(); toast(levelLabel(n)); }
}
function togglePause(){
  if(window.INTRO_ACTIVE) return;          // no pausing during the intro or ending cutscenes
  paused=!paused; $('pause').hidden=!paused; duckMusic(paused);
}
function startGame(){
  started=true; $('start').hidden=true; startMusic(); sfx(660,.15,'triangle',300);
  document.activeElement && document.activeElement.blur();
  if(!save.introSeen && save.last<=1){
    // first time: play the opening cutscene, then start level 1
    Intro.play(()=>{ save.introSeen=true; persist(); enterLevel(1, true); });
  } else {
    enterLevel(Math.min(save.last, save.unlocked), true);
  }
}
$('playBtn').addEventListener('click', startGame);
$('levelsBtn').addEventListener('click', ()=>openLevels('start'));
$('pLevelsBtn').addEventListener('click', ()=>openLevels('pause'));
$('levelsBack').addEventListener('click', ()=>{ $('levels').hidden=true; $(levelsFrom).hidden=false; });
$('restartBtn').addEventListener('click', ()=>{ $('pause').hidden=true; paused=false; duckMusic(false); inSecret ? enterSecret() : enterLevel(curLevel,true); });
$('mute').addEventListener('click', e=>{ toggleMute(); e.currentTarget.blur(); });
$('resumeBtn').addEventListener('click', togglePause);

try{ enterLevel(Math.min(save.last, save.unlocked), false); }   // backdrop for the menu
catch(err){ console.error('menu backdrop failed:', err); }
playLabel();

Promise.all([loadKirby(), loadDedede()]).then(()=>{
  Loader.finish();
  const b=$('playBtn'); b.disabled=false; playLabel(); $('levelsBtn').disabled=false;
  P.inv=0; requestAnimationFrame(t=>{ last=t; requestAnimationFrame(loop); });
}).catch(err=>{
  console.error(err);
  $('loadMsg').textContent='Could not load the game models: '+(err&&err.message||err);
  requestAnimationFrame(t=>{ last=t; requestAnimationFrame(loop); });
});
