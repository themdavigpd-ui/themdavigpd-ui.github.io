/* js/dedede.js - King Dedede: the auto-rigged model and his animation clips.
   Clips are read from assets/animations/dedede_*.animation (JSON).
   Animations are optional: if a clip can't load (for example when the page is opened
   straight from disk), Dedede still appears and moves, just without the clip. */
const DEDEDE = { gltf:null, clips:{}, missing:[] };
const DEDEDE_ANIMS = ['idle','walk','hammer_swing','jump','hurt','inhale','defeat'];
const DEDEDE_LOOPS = ['idle','walk','inhale'];

function loadDedede(){
  return new Promise((res, rej)=>{
    try{
      new GLTFLoader().parse(b64ToBuffer(KING_DEDEDE_B64), '', gltf=>{
        gltf.scene.traverse(o=>{ if(o.isMesh){ o.castShadow = true; o.frustumCulled = false; } });
        DEDEDE.gltf = gltf;
        Loader.tick('King Dedede model');
        Loader.add(DEDEDE_ANIMS.length);
        const jobs = DEDEDE_ANIMS.map(n => fetchAnimClip(n)
          .then(clip => { DEDEDE.clips[n] = clip; Loader.tick('animation: '+n); })
          .catch(err => { DEDEDE.missing.push(n); console.warn(err.message); Loader.tick('animation missing: '+n); }));
        Promise.all(jobs).then(()=>{
          if(DEDEDE.missing.length) Loader.warn('Some animations did not load. Run the game from a local server (see README).');
          res();
        });
      }, rej);
    }catch(e){ rej(e); }
  });
}

// .animation file -> three.js AnimationClip
function fetchAnimClip(name){
  return fetch('assets/animations/dedede_'+name+'.animation').then(r=>{
    if(!r.ok) throw new Error('Missing animation file: dedede_'+name+'.animation');
    return r.json();
  }).then(doc=>{
    const tracks = doc.tracks.map(t => t.type==='position'
      ? new THREE.VectorKeyframeTrack(t.bone+'.position', t.times, t.values)
      : new THREE.QuaternionKeyframeTrack(t.bone+'.quaternion', t.times, t.values));
    return new THREE.AnimationClip(name, doc.duration, tracks);
  });
}

// A fresh, independently animated copy of Dedede. Returns null if the model isn't loaded yet.
function makeDedede(){
  if(!DEDEDE.gltf) return null;
  const model = SkeletonUtils.clone(DEDEDE.gltf.scene);
  model.scale.setScalar(0.9);
  const g = new THREE.Group(); g.add(model);
  const mixer = new THREE.AnimationMixer(model);
  const acts = {};
  for(const n of DEDEDE_ANIMS){
    if(!DEDEDE.clips[n]) continue;
    const a = mixer.clipAction(DEDEDE.clips[n]);
    const loops = DEDEDE_LOOPS.includes(n);
    a.setLoop(loops ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
    a.clampWhenFinished = !loops;
    acts[n] = a;
  }
  return { g, model, mixer, acts };
}
