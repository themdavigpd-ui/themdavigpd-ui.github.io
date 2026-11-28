/* scenes/intro.js - the opening cutscene, played once before level 1.
   Scene 1: Kirby opens the fridge and finds no food.
   Scene 2: King Dedede carries all the food off to his castle.
   Scene 3: Kirby gets angry (custom angry texture) and leaps into the Warp Star. */
window.Intro = (function(){
  const TL = { s2:6.5, s3:13.5, end:19.2 };   // scene start times, in seconds
  const CAPTIONS = [
    'Kirby opened the fridge... and there was no food!',
    'King Dedede stole all the food in Dream Land!',
    'Kirby is ANGRY! Time to save the day!'
  ];
  const ease = u => { u = Math.min(Math.max(u,0),1); return u*u*(3-2*u); };
  const lerp = (a,b,u) => a + (b-a)*u;
  let running = false, raf = 0, cleanupFn = null;

  function buildFridge(){
    const g = new THREE.Group();
    const white = new THREE.MeshStandardMaterial({color:0xf2f5f8, roughness:.4});
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.6,2.6,1.4), white); body.position.y = 1.3; g.add(body);
    const inside = new THREE.Mesh(new THREE.BoxGeometry(1.4,2.4,.02), new THREE.MeshStandardMaterial({color:0x2a3340}));
    inside.position.set(0,1.3,.71); g.add(inside);
    const pivot = new THREE.Group(); pivot.position.set(-.8,0,.78); g.add(pivot);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.6,2.6,.1), white); door.position.set(.8,1.3,0); pivot.add(door);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(.08,.6,.08), new THREE.MeshStandardMaterial({color:0x9aa4b0}));
    handle.position.set(1.45,1.5,.1); pivot.add(handle);
    g.userData.door = pivot;
    return g;
  }

  function buildCastle(){
    const g = new THREE.Group();
    const stone = new THREE.MeshStandardMaterial({color:0xd9c8b0, roughness:.9});
    const roof = new THREE.MeshStandardMaterial({color:0x6a3fa0, roughness:.6});
    const keep = new THREE.Mesh(new THREE.BoxGeometry(14,14,10), stone); keep.position.y = 7; g.add(keep);
    for(const x of [-8,8]){
      const t = new THREE.Mesh(new THREE.CylinderGeometry(2,2.2,20,12), stone); t.position.set(x,10,0); g.add(t);
      const r = new THREE.Mesh(new THREE.ConeGeometry(2.6,5,12), roof); r.position.set(x,22.5,0); g.add(r);
    }
    const gate = new THREE.Mesh(new THREE.BoxGeometry(4,5,.4), new THREE.MeshStandardMaterial({color:0x5a3a22}));
    gate.position.set(0,2.5,5.1); g.add(gate);
    return g;
  }

  function kirbyCopy(){
    return new Promise((res, rej)=>{
      try{ new GLTFLoader().parse(b64ToBuffer(KIRBY_B64), '', gltf=>res(gltf.scene), rej); }
      catch(e){ rej(e); }
    });
  }

  // which white fade is showing at time T (0..1)
  function whiteAt(T){
    if(T >= 5.5 && T < 6.5)  return 1 - Math.abs(T-6.0)/0.5;
    if(T >= 12.0 && T < 13.5) return 1 - Math.abs(T-12.75)/0.75;
    if(T >= 18.0 && T <= TL.end) return ease((T-18.0)/(TL.end-18.0));
    return 0;
  }

  function play(done){
    if(running) return;
    running = true; window.INTRO_ACTIVE = true;
    kirbyCopy().then(model=>start(model, done)).catch(err=>{ console.error(err); finish(done); });
  }

  function finish(done){
    if(!running) return;
    running = false; window.INTRO_ACTIVE = false;
    if(raf) cancelAnimationFrame(raf);
    if(cleanupFn) cleanupFn();
    if(done) done();
  }

  function start(kirbyModel, done){
    // ---- the set ----
    const sc = new THREE.Scene();
    sc.background = new THREE.Color(0xbfe6ff);
    sc.fog = new THREE.Fog(0xbfe6ff, 40, 140);
    sc.add(new THREE.HemisphereLight(0xffffff, 0x9bd48a, 1.6));
    const sun = new THREE.DirectionalLight(0xfff3d6, 2.2); sun.position.set(6,12,8); sc.add(sun);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(260,260), new THREE.MeshStandardMaterial({color:0x7fe070, roughness:.8}));
    ground.rotation.x = -Math.PI/2; sc.add(ground);

    const fridge = buildFridge(); fridge.position.set(-3.6,0,-3.4); fridge.rotation.y = -.2; sc.add(fridge);
    const castle = buildCastle(); castle.position.set(0,0,-46); sc.add(castle);
    const star = new THREE.Mesh(STAR_BIG, matStar); star.position.set(0,5.2,-1.2); star.scale.setScalar(.01); sc.add(star);

    // ---- Kirby (the same model as in the game, with a copy of the skin texture to swap) ----
    kirbyModel.traverse(o=>{ if(o.isMesh){ o.castShadow = true; } });
    kirbyModel.scale.setScalar(KS);
    kirbyModel.position.y = FOOT_OFFSET;
    const kirby = new THREE.Group(); kirby.add(kirbyModel); kirby.scale.setScalar(2.0);
    kirby.position.set(-1.6,0,-1.2); sc.add(kirby);
    const skinMats = [];
    kirbyModel.traverse(o=>{
      if(!o.isMesh) return;
      (Array.isArray(o.material) ? o.material : [o.material]).forEach(m=>{ if(m.map && !skinMats.includes(m)) skinMats.push(m); });
    });
    const angry = new THREE.TextureLoader().load('assets/images/kirby_angry.png');
    angry.flipY = false; angry.colorSpace = THREE.SRGBColorSpace;

    // ---- King Dedede with the food sack ----
    const dd = makeDedede();
    dd.g.position.set(-9,0,-14); dd.g.visible = false; sc.add(dd.g);
    const sack = new THREE.Mesh(new THREE.SphereGeometry(.7,16,12), new THREE.MeshStandardMaterial({color:0x9b6b43, roughness:.9}));
    sack.position.set(1.1,1.1,.5); dd.g.add(sack);
    [0xff5a5a,0xffd84a,0x58c96a,0xff9ad0].forEach((c,i)=>{
      const f = new THREE.Mesh(new THREE.BoxGeometry(.25,.25,.25), new THREE.MeshStandardMaterial({color:c}));
      f.position.set(.95 + (i%2)*.3, 1.65 + Math.floor(i/2)*.25, .5); dd.g.add(f);
    });
    let ddStarted = false;

    // ---- overlays ----
    const white = document.createElement('div');
    white.style.cssText = 'position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:60';
    const cap = document.createElement('div');
    cap.style.cssText = 'position:fixed;left:0;right:0;bottom:12%;text-align:center;color:#fff;font:700 clamp(16px,3vw,28px) system-ui,sans-serif;text-shadow:0 2px 8px rgba(0,0,0,.7);padding:0 16px;pointer-events:none;z-index:61;transition:opacity .4s';
    const skipHint = document.createElement('div');
    skipHint.textContent = 'Click or press any key to skip';
    skipHint.style.cssText = 'position:fixed;left:12px;bottom:10px;color:#fff;font:13px system-ui,sans-serif;opacity:.7;pointer-events:none;z-index:61';
    document.body.append(white, cap, skipHint);
    const onSkip = ()=> finish(done);
    window.addEventListener('keydown', onSkip);
    window.addEventListener('pointerdown', onSkip);
    cleanupFn = ()=>{
      window.removeEventListener('keydown', onSkip);
      window.removeEventListener('pointerdown', onSkip);
      white.remove(); cap.remove(); skipHint.remove();
    };

    // ---- timeline ----
    let T = 0, last = performance.now(), capIdx = -1;
    const sceneOf = t => t < TL.s2 ? 0 : (t < TL.s3 ? 1 : 2);
    const setCap = i => {
      if(i === capIdx) return; capIdx = i;
      cap.style.opacity = 0;
      setTimeout(()=>{ cap.textContent = CAPTIONS[i]; cap.style.opacity = 1; }, 300);
    };

    function update(t, dt){
      setCap(sceneOf(t));
      dd.mixer.update(dt);

      if(t < TL.s2){                                   // scene 1: the empty fridge
        kirby.visible = true; dd.g.visible = false;
        fridge.userData.door.rotation.y = -1.5*ease((t-1.2)/1.3);   // door swings open
        const k = ease(t/TL.s2);
        sc.fog.near = 40;
        cam.position.set(lerp(.3,-.6,k), lerp(1.8,1.6,k), lerp(3.6,1.4,k));
        cam.lookAt(-2.6,1.2,-2.8);
        kirby.rotation.y = Math.atan2(-3.6-kirby.position.x, -3.4-kirby.position.z);  // Kirby looks at the fridge
        kirby.scale.y = 2.0*(1 - .06*ease((t-3.0)/1.5));                             // then droops
      }
      else if(t < TL.s3){                              // scene 2: Dedede runs off with the food
        kirby.visible = false; dd.g.visible = true;
        if(!ddStarted){ if(dd.acts.walk) dd.acts.walk.reset().fadeIn(.2).play(); ddStarted = true; }
        const u = (t - TL.s2) / 5.5;
        const x = lerp(-9,-.5,ease(u)), z = lerp(-14,-37,ease(u));
        dd.g.position.set(x, 0, z);
        dd.g.rotation.y = Math.atan2(8.5, -23);   // faces the direction of travel (toward the castle)
        dd.g.scale.setScalar(1 - ease((t - 11.8)/0.6));       // slips into the castle gate
        cam.position.set(x-6, 2.6, z+5);
        cam.lookAt(x, 1.2, z);
      }
      else {                                           // scene 3: angry Kirby
        dd.g.visible = false; kirby.visible = true;
        if(t > TL.s3 + .1 && skinMats[0] && skinMats[0].map !== angry){
          skinMats.forEach(m=>{ m.map = angry; m.needsUpdate = true; });
        }
        cam.position.set(0, 2.6, 9); cam.lookAt(0, 2.6, 0);
        kirby.rotation.y = Math.PI;
        const shake = t > 13.6 && t < 14.8 ? Math.sin((t-13.6)*40) * .05 * (1-(t-13.6)/1.2) : 0;
        kirby.position.set(shake, 0, 4);
        star.scale.setScalar(Math.max(.01, ease((t-14.6)/0.6) * 1.6));
        star.rotation.y += dt*2;
        if(t >= 15.2 && t < 16.8){                     // leap toward the star
          const k = (t-15.2)/1.6;
          kirby.position.set(0, lerp(0,4.4,k) + 2.2*Math.sin(Math.PI*k), lerp(4,-.6,k));
          kirby.rotation.y = Math.PI + k*Math.PI*2;
        }
        if(t >= 16.8){                                 // swallowed by the star
          kirby.position.set(0, 4.4, -.6);
          kirby.scale.setScalar(2.0*(1 - ease((t-16.8)/0.6)));
          star.scale.setScalar(1.6 + ease((t-16.8)/0.8)*1.2);
        }
      }
      white.style.opacity = whiteAt(t).toFixed(3);
    }

    function tick(now){
      const dt = Math.min(.05, (now-last)/1000); last = now;
      T += dt;
      update(T, dt);
      cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
      renderer.render(sc, cam);
      if(T >= TL.end){ finish(done); return; }
      raf = requestAnimationFrame(tick);
    }
    const cam = new THREE.PerspectiveCamera(50, innerWidth/innerHeight, .1, 400);
    raf = requestAnimationFrame(tick);
  }

  return { play, buildFridge, buildCastle };
})();
