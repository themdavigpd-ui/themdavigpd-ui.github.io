/* audio/music.js - synthesized music, one tune per world */
/* ============ music (synthesized chiptune, one tune per world) ============ */
const MU = {on:true, duck:false, playing:false, step:0, next:0, gain:null, noise:null, bpm:128, cfg:null, theme:-1, dly:null, fb:null, wet:null};
const mf = n => 440*Math.pow(2,(n-69)/12);
const _ = null;
const MEL_A = [
  [76,_,72,_,76,_,79,_,76,_,72,_,67,_,72,_],
  [76,_,72,_,69,_,72,_,76,_,81,_,79,_,76,_],
  [77,_,74,_,72,_,77,_,81,_,77,_,74,_,72,_],
  [71,_,74,_,79,_,74,_,71,_,67,_,71,_,74,_],
];
const MEL_B = [
  [79,_,_,76,72,_,76,_,79,_,84,_,79,_,76,_],
  [81,_,_,76,72,_,69,_,72,_,76,_,81,_,_,_],
  [77,_,81,_,84,_,81,_,77,_,74,_,72,_,74,_],
  [74,_,79,_,83,_,79,_,74,_,71,_,67,_,_,_],
];
//@@MUSIC_START
const MJ=[0,4,7], MN=[0,3,7];
// Each world: tempo, key/scale, 4-chord loop, instruments, drum style, echo. Melodies are generated per world (seeded, so they never change).
const MUSIC_DEF = [
  {bpm:128, orig:true, prog:[[60,MJ],[57,MN],[53,MJ],[55,MJ]],
   lead:{type:'square',vol:.03,dur:1.9}, arp:{type:'square',vol:.011,every:2,dur:1.6,seq:[0,1,2,1]},
   bass:{type:'triangle',vol:.13,dur:2.6,root:[0,3,8,11],fifth:[6,14]}, drums:'pop'},
  // desert: phrygian-dominant, darbuka groove
  {bpm:104, key:62, scale:[0,1,4,5,7,8,10], lo:69, hi:86, prog:[[62,MJ],[63,MJ],[62,MJ],[60,MN]],
   rhythm:['x..x.xx.x..x.x.x','x.xx..x.x.x..x..','x..x.xx.x..xx.x.','x.x..x.xx...x.x.'],
   lead:{type:'sawtooth',vol:.018,dur:1.7,vib:12}, arp:{type:'triangle',vol:.012,every:2,dur:1.4,seq:[0,1,2,1]},
   bass:{type:'triangle',vol:.14,dur:2.2,root:[0,6,10],fifth:[3,14]}, drums:'desert', echo:{t:.28,fb:.28,wet:.12}},
  // seaside: lydian, slow rolling arpeggios and wave wash
  {bpm:92, key:65, scale:[0,2,4,6,7,9,11], lo:72, hi:91, prog:[[65,MJ],[67,MJ],[69,MN],[60,MJ]],
   rhythm:['x.....x.....x...','x...x.....x.....','x.....x...x.x...','x.......x.x.....'],
   lead:{type:'sine',vol:.04,dur:3}, arp:{type:'triangle',vol:.011,every:2,dur:1.8,seq:[0,1,2,3,2,1]},
   bass:{type:'sine',vol:.16,dur:7,root:[0,8],fifth:[]}, drums:'wave', echo:{t:.36,fb:.4,wet:.28}},
  // jungle: minor pentatonic, tribal toms and wood blocks
  {bpm:118, key:57, scale:[0,3,5,7,10], lo:69, hi:88, prog:[[57,MN],[55,MJ],[53,MJ],[55,MJ]],
   rhythm:['x..x..x.x..x.x..','x..x.xx...x..x..','x.xx..x.x..x..x.','x..x..x.x.x...x.'],
   lead:{type:'square',vol:.026,dur:1.1}, arp:{type:'triangle',vol:.014,every:4,dur:.9,seq:[1,2,0,2]},
   bass:{type:'triangle',vol:.13,dur:1.6,root:[0,6,8,14],fifth:[3,11]}, drums:'tribal', echo:{t:.2,fb:.2,wet:.08}},
  // snow: major pentatonic, music-box chimes and sleigh bells
  {bpm:86, key:62, scale:[0,2,4,7,9], lo:74, hi:95, prog:[[62,MJ],[57,MJ],[59,MN],[55,MJ]],
   rhythm:['x...x...x.x.x...','x.x...x...x.....','x...x.x.x.......','x.x.x...x...x...'],
   lead:{type:'sine',vol:.032,dur:2.4}, dbl:{type:'sine',vol:.014,off:12,dur:1.2}, arp:{type:'sine',vol:.01,every:2,dur:1.2,seq:[3,4,5,4]},
   bass:{type:'sine',vol:.15,dur:6,root:[0,8],fifth:[]}, drums:'soft', echo:{t:.4,fb:.38,wet:.25}},
  // cave: dark natural minor, sparse notes, deep drone, heavy echo, water drips
  {bpm:80, key:60, scale:[0,2,3,5,7,8,10], lo:60, hi:84, prog:[[60,MN],[56,MJ],[58,MJ],[55,MJ]],
   rhythm:['x.......x...x...','....x.......x...','x.....x.........','..x.....x.......'],
   lead:{type:'triangle',vol:.032,dur:3.2}, arp:null, drip:[84,88,91,93,96],
   bass:{type:'triangle',vol:.15,dur:7.5,root:[0],fifth:[8]}, drums:'cave', echo:{t:.46,fb:.48,wet:.38}},
  // mountain: heroic major, brass layer, marching drums
  {bpm:108, key:55, scale:[0,2,4,5,7,9,11], lo:67, hi:91, prog:[[55,MJ],[62,MJ],[64,MN],[60,MJ]],
   rhythm:['x..xx.x.x..xx.x.','x.x.x..xx.x.x...','x..xx.x.x..x.xx.','x.xx..x.x.x.x...'],
   lead:{type:'square',vol:.028,dur:2}, dbl:{type:'sawtooth',vol:.01,off:-12,dur:2}, arp:{type:'square',vol:.009,every:2,dur:1.5,seq:[0,1,2,1]},
   bass:{type:'triangle',vol:.14,dur:2.2,root:[0,4,8,12],fifth:[6,14]}, drums:'march', echo:{t:.3,fb:.25,wet:.16}},
  // sky: bright lydian, fast sparkling arpeggios
  {bpm:134, key:63, scale:[0,2,4,6,7,9,11], lo:72, hi:96, prog:[[63,MJ],[67,MN],[68,MJ],[58,MJ]],
   rhythm:['x.x.xx.x..x.x.x.','x.x.x.xx.x.xx.x.','x.xx.x.x.x.x.xx.','x.x.x.x..xx.x.x.'],
   lead:{type:'triangle',vol:.034,dur:1.7}, dbl:{type:'sine',vol:.012,off:12,dur:1},
   arp:{type:'sine',vol:.009,every:1,dur:1.1,seq:[0,1,2,3,4,5,4,3]},
   bass:{type:'triangle',vol:.12,dur:1.8,root:[0,3,8,11],fifth:[6,14]}, drums:'airy', echo:{t:.22,fb:.3,wet:.2}},
  // haunted: harmonic minor, wobbling theremin lead, heartbeat drums
  {bpm:92, key:57, scale:[0,2,3,5,7,8,11], lo:66, hi:88, prog:[[57,MN],[52,MJ],[57,MN],[53,MJ]],
   rhythm:['x..x..x.........','....x...x.x.....','x.....x...x.x...','..x.....x.......'],
   lead:{type:'triangle',vol:.04,dur:3,vib:35}, arp:{type:'sawtooth',vol:.005,every:4,dur:2.5,seq:[0,2,1,2]},
   bass:{type:'triangle',vol:.14,dur:5,root:[0,8],fifth:[12]}, drums:'ghost', echo:{t:.5,fb:.45,wet:.34}},
  // volcano castle: fast harmonic minor, galloping bass, metal drums
  {bpm:148, key:62, scale:[0,2,3,5,7,8,11], lo:62, hi:88, prog:[[62,MN],[58,MJ],[60,MJ],[57,MJ]],
   rhythm:['x.x.x.xxx.x.x.xx','x.x.xx.xx.x.x.x.','x.x.x.xxx.x.xx.x','x.xx.x.xx.x.x.x.'],
   lead:{type:'square',vol:.03,dur:1.1}, dbl:{type:'sawtooth',vol:.01,off:12,dur:1.1}, arp:{type:'square',vol:.009,every:2,dur:1,seq:[0,2,1,2]},
   bass:{type:'sawtooth',vol:.06,dur:1.3,root:[0,2,4,6,8,10,12,14],fifth:[]}, drums:'metal', echo:{t:.2,fb:.15,wet:.08}},
];
function genMel(cfg, seed){
  const R = rng(seed), pool = [];
  for(let m=cfg.lo;m<=cfg.hi;m++) if(cfg.scale.includes(((m-cfg.key)%12+12)%12)) pool.push(m);
  const out = []; let idx = Math.floor(pool.length/2);
  for(let b=0;b<4;b++){
    const ch = cfg.prog[b], tones = ch[1].map(i=>(ch[0]+i)%12), pat = cfg.rhythm[b%cfg.rhythm.length], bar = new Array(16).fill(null);
    for(let s=0;s<16;s++){
      if(pat[s]!=='x') continue;
      if(s%4===0){ let best=idx, bd=99;
        for(let j=Math.max(0,idx-3);j<=Math.min(pool.length-1,idx+3);j++) if(tones.includes(pool[j]%12) && Math.abs(j-idx)<bd){ bd=Math.abs(j-idx); best=j; }
        idx = best;
      } else idx = clamp(idx + Math.floor(R()*5) - 2, 0, pool.length-1);
      if(idx>pool.length-3) idx-=2; if(idx<2) idx+=2;
      bar[s] = pool[idx];
    }
    out.push(bar);
  }
  return out;
}
const MUSIC = MUSIC_DEF.map((c,i)=>{
  if(c.orig){ c.melA=MEL_A; c.melB=MEL_B; }
  else { c.melA=genMel(c, i*101+7); c.melB=genMel(c, i*101+53); }
  return c;
});
//@@MUSIC_END
function mTone(t,f,d,type,vol,vib){
  const o=actx.createOscillator(), g=actx.createGain();
  o.type=type; o.frequency.value=f;
  g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(vol,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+d);
  if(vib){ const l=actx.createOscillator(), lg=actx.createGain(); l.frequency.value=5.5; lg.gain.value=vib; l.connect(lg); lg.connect(o.detune); l.start(t); l.stop(t+d+.02); }
  o.connect(g); g.connect(MU.gain); o.start(t); o.stop(t+d+.02);
}
function mNoise(t,d,type,freq,vol){
  const src=actx.createBufferSource(); src.buffer=MU.noise;
  const f=actx.createBiquadFilter(); f.type=type; f.frequency.value=freq;
  const g=actx.createGain(); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.0001,t+d);
  src.connect(f); f.connect(g); g.connect(MU.gain); src.start(t, Math.random()*.5, d+.02);
}
function mKick(t,v=1,f=130){
  const o=actx.createOscillator(), g=actx.createGain();
  o.type='sine'; o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(f*.35,t+.12);
  g.gain.setValueAtTime(.24*v,t); g.gain.exponentialRampToValueAtTime(.0001,t+.17);
  o.connect(g); g.connect(MU.gain); o.start(t); o.stop(t+.2);
}
function mDrums(style,s,bar,t){
  const e2=s%2===0, has=(...a)=>a.includes(s);
  switch(style){
    case 'pop':
      if(s%8===0 || (s===10 && bar%2===1)) mKick(t);
      if(s%8===4) mNoise(t,.12,'bandpass',1800,.07);
      if(e2) mNoise(t, s%4===2?.07:.03, 'highpass', 7000, s%4===2?.045:.025);
      break;
    case 'desert':
      if(has(0,6,10)) mKick(t,.9,110);
      if(has(4,12)) mNoise(t,.1,'bandpass',1200,.06);
      if(e2 && s%4!==0) mNoise(t,.04,'highpass',7500,.025);
      if(s===14) mNoise(t,.09,'bandpass',5000,.035);
      break;
    case 'wave':
      if(s===0) mKick(t,.55,100);
      if(has(4,12)) mNoise(t,.2,'bandpass',3500,.03);
      if(s===0 && bar%4===0) mNoise(t,.9,'lowpass',900,.05);
      break;
    case 'tribal':
      if(has(0,3,6,10,12)) mKick(t,.9,95);
      if(has(4,12)) mNoise(t,.1,'bandpass',900,.05);
      if(has(2,7,10,15)) mTone(t,1400,.05,'square',.018);
      break;
    case 'soft':
      if(s===0 && bar%2===0) mKick(t,.5,90);
      if(s%4===0) mNoise(t,.04,'highpass',9000,.02);
      if(has(2,10)) mNoise(t,.07,'highpass',8000,.03);
      break;
    case 'cave':
      if(s===0) mKick(t,1.1,70);
      if(s===10) mKick(t,.6,60);
      if(s===8 && bar%2===1) mNoise(t,.3,'bandpass',400,.05);
      break;
    case 'march':
      if(has(0,8)) mKick(t);
      if(has(4,12)) mNoise(t,.1,'bandpass',2200,.075);
      if(bar%4===3 && s>=12 && s%2===1) mNoise(t,.05,'bandpass',2200,.04);
      if(e2) mNoise(t,.03,'highpass',7500,.02);
      if(s===0 && bar%4===0) mNoise(t,.5,'highpass',6000,.05);
      break;
    case 'airy':
      if(has(0,8)) mKick(t,.6);
      if(has(4,12)) mNoise(t,.08,'bandpass',2600,.05);
      if(e2) mNoise(t,.04,'highpass',8000,.02);
      break;
    case 'ghost':
      if(bar%2===0 && has(0,3)) mKick(t,.8,80);
      if(s===12 && bar%2===1) mNoise(t,.15,'bandpass',4500,.03);
      break;
    case 'metal':
      if(has(0,4,8,10,12)) mKick(t,1,120);
      if(has(4,12)) mNoise(t,.1,'bandpass',1600,.09);
      if(s%2===1) mNoise(t,.03,'highpass',8000,.02);
      if(s===0 && bar%4===0) mNoise(t,.5,'highpass',5000,.06);
      break;
  }
}
function musicStep(step, t){
  const C=MU.cfg, sd=60/MU.bpm/4, s=step%16, bar=Math.floor(step/16)%8, ci=bar%4;
  const ch=C.prog[ci], notes=ch[1].map(i=>ch[0]+i), n=(bar<4?C.melA:C.melB)[ci][s];
  if(n!=null){
    mTone(t, mf(n), sd*C.lead.dur, C.lead.type, C.lead.vol, C.lead.vib);
    if(C.dbl) mTone(t, mf(n+C.dbl.off), sd*C.dbl.dur, C.dbl.type, C.dbl.vol);
  }
  if(C.arp && s%C.arp.every===0){
    const q=C.arp.seq[(s/C.arp.every)%C.arp.seq.length];
    mTone(t, mf(notes[q%3]+12*Math.floor(q/3)), sd*C.arp.dur, C.arp.type, C.arp.vol);
  }
  const B=C.bass;
  if(B.root.includes(s)) mTone(t, mf(ch[0]-24), sd*B.dur, B.type, B.vol);
  else if(B.fifth.includes(s)) mTone(t, mf(ch[0]-24+7), sd*1.8, B.type, B.vol*.85);
  if(C.drip && s%4===2 && Math.random()<.18) mTone(t, mf(C.drip[Math.floor(Math.random()*C.drip.length)]), .5, 'sine', .03);
  mDrums(C.drums, s, bar, t);
}
function applyEcho(){
  if(!MU.dly || !MU.cfg) return;
  const E=MU.cfg.echo||{t:.3,fb:.2,wet:0}, now=actx.currentTime;
  MU.dly.delayTime.setTargetAtTime(E.t, now, .05); MU.fb.gain.setTargetAtTime(E.fb, now, .05); MU.wet.gain.setTargetAtTime(E.wet, now, .05);
}
function setMusicTheme(i){
  if(MU.theme===i && MU.cfg) return;
  const cfg=MUSIC[i]; if(!cfg) return;             // tune missing: keep the current one
  MU.theme=i; MU.cfg=cfg; MU.bpm=cfg.bpm; MU.step=0;
  if(actx && MU.playing){ MU.next=actx.currentTime+.08; applyEcho(); }
}
function musicLevel(){ if(MU.gain) MU.gain.gain.setTargetAtTime(MU.on ? (MU.duck?.3:.9) : 0, actx.currentTime, .06); }
function startMusic(){
  try{
    if(!actx) actx = new (window.AudioContext||window.webkitAudioContext)();
    if(actx.state==='suspended') actx.resume();
    if(MU.playing) return;
    MU.gain = actx.createGain(); MU.gain.gain.value = MU.on?.9:0; MU.gain.connect(actx.destination);
    MU.dly = actx.createDelay(1); MU.fb = actx.createGain(); MU.wet = actx.createGain(); MU.wet.gain.value = 0; MU.fb.gain.value = 0;
    MU.gain.connect(MU.dly); MU.dly.connect(MU.fb); MU.fb.connect(MU.dly); MU.dly.connect(MU.wet); MU.wet.connect(actx.destination);
    if(!MU.cfg) setMusicTheme(0);
    const nb = actx.createBuffer(1, actx.sampleRate, actx.sampleRate), d = nb.getChannelData(0);
    for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
    MU.noise = nb; MU.playing = true; MU.next = actx.currentTime + .1; applyEcho();
    setInterval(()=>{
      if(!MU.playing) return;
      const sd = 60/MU.bpm/4;
      if(MU.next < actx.currentTime) MU.next = actx.currentTime + .05;   // catch up after a throttled tab
      while(MU.next < actx.currentTime + .18){ musicStep(MU.step++, MU.next); MU.next += sd; }
    }, 25);
  }catch(e){}
}
function toggleMute(){
  MU.on = !MU.on; musicLevel();
  $('mute').innerHTML = MU.on ? '&#9835; Music on' : '&#9835; Music off';
}
function duckMusic(d){ MU.duck = d; musicLevel(); }

