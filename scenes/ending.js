/* scenes/ending.js - the ending, played after level 100.
   Scene 1: Kirby gets all the food back from the fridge and eats it all.
   Scene 2: Kirby sits on a throne as the King of the Foods.
   Then "THE END" appears. Tap or click to play again (all levels stay unlocked). */
window.Ending = (function(){
  const TL = { s2:7.5, end:14.5 };
  const ease = u => { u = Math.min(Math.max(u,0),1); return u*u*(3-2*u); };
  const lerp = (a,b,u) => a + (b-a)*u;
  let running = false, raf = 0, cleanupFn = null;

  function kirbyCopy(){
    return new Promise((res, rej)=>{
      try{ new GLTFLoader().parse(b64ToBuffer(KIRBY_B64), '', gltf=>res(gltf.scene), rej); }
      catch(e){ rej(e); }
    });
  }

  function buildFridge(){ return Intro.buildFridge(); }

  function play(){
    if(running) return;
    running = true; window.INTRO_ACTIVE = true;       // stops the game's own frames while this plays
    kirbyCopy().then(m=>start(m)).catch(err=>{ console.error(err); restart(); });
  }

  // back to the title screen; every level stays unlocked
  function restart(){
    running = false; window.INTRO_ACTIVE = false;
    if(raf) cancelAnimationFrame(raf);
    if(cleanupFn) cleanupFn();
    save.unlocked = 100; persist();
    started = false;
    enterLevel(1, false);
    $('start').hidden = false;
    playLabel();
  }

  function start(kirbyModel){
    const sc = new THREE.Scene();
    sc.background = new THREE.Color(0xbfe6ff);
    sc.add(new THREE.HemisphereLight(0xffffff, 0x9bd48a, 1.6));
    const sun = new THREE.DirectionalLight(0xfff3d6, 2.2); sun.position.set(6,12,8); sc.add(sun);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(260,260), new THREE.MeshStandardMaterial({color:0x7fe070, roughness:.8}));
    ground.rotation.x = -Math.PI/2; sc.add(ground);

    // ---- scene 1 set: the fridge, now full of food again ----
    const fridge = buildFridge(); fridge.position.set(-3.6,0,-3.4); fridge.rotation.y = -.2; sc.add(fridge);

    // ---- Kirby ----
    kirbyModel.traverse(o=>{ if(o.isMesh) o.castShadow = true; });
    kirbyModel.scale.setScalar(KS);
    kirbyModel.position.y = FOOT_OFFSET;
    const kirby = new THREE.Group(); kirby.add(kirbyModel); kirby.scale.setScalar(2.0);
    kirby.position.set(-1.6,0,-1.2); sc.add(kirby);

    // ---- food: the pieces fly from the fridge into Kirby's mouth ----
    const FOODS = [0xff5a5a,0xffd84a,0x58c96a,0xff9ad0,0xffa23a,0x7fd3ff,0xf4f0c0,0xc86bff];
    const foods = FOODS.map((c,i)=>{
      const f = new THREE.Mesh(new THREE.SphereGeometry(.22,12,10), new THREE.MeshStandardMaterial({color:c}));
      f.userData = { delay: .9 + i*.28 };
      sc.add(f); return f;
    });
    let eaten = 0;

    // ---- scene 2 set: a throne with food piled around it ----
    const throne = new THREE.Group(); throne.position.set(0,0,-7); sc.add(throne);
    const gold = new THREE.MeshStandardMaterial({color:0xf2c14e, roughness:.4, metalness:.3});
    const velvet = new THREE.MeshStandardMaterial({color:0x8a2a6a, roughness:.8});
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.6,.8,2.4), velvet); seat.position.y = .4; throne.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.6,3.2,.4), gold); back.position.set(0,2.2,-1.0); throne.add(back);
    for(const x of [-1.4,1.4]){ const arm = new THREE.Mesh(new THREE.BoxGeometry(.4,.5,2.2), gold); arm.position.set(x,1.1,0); throne.add(arm); }
    const pile = [];
    for(let i=0;i<22;i++){
      const a = i/22*Math.PI*2, r = 3.2 + (i%3)*.5;
      const p = new THREE.Mesh(new THREE.SphereGeometry(.3+(i%3)*.08,10,8), new THREE.MeshStandardMaterial({color:FOODS[i%FOODS.length]}));
      p.position.set(Math.cos(a)*r, .25, -7 + Math.sin(a)*r);
      sc.add(p); pile.push(p);
    }
    const crown = new THREE.Group();
    const band = new THREE.Mesh(new THREE.TorusGeometry(.42,.07,8,24), gold); band.rotation.x = Math.PI/2; crown.add(band);
    for(let i=0;i<5;i++){
      const a = i/5*Math.PI*2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(.12,.38,6), gold);
      spike.position.set(Math.cos(a)*.42, .25, Math.sin(a)*.42); crown.add(spike);
    }
    crown.visible = false; sc.add(crown);

    const endCard = document.createElement('div');
    endCard.style.cssText = 'position:fixed;inset:0;display:none;align-items:center;justify-content:center;flex-direction:column;background:rgba(20,10,30,.35);color:#fff;text-align:center;font-family:system-ui,sans-serif;z-index:62;cursor:pointer;user-select:none';
    endCard.innerHTML = '<div style="font:800 clamp(48px,11vw,120px)/1 system-ui,sans-serif;text-shadow:0 4px 18px rgba(0,0,0,.6)">THE END</div>'
                      + '<div style="margin-top:18px;font-size:clamp(14px,2.4vw,20px);opacity:.9;text-shadow:0 2px 8px rgba(0,0,0,.6)">Tap or click to play again</div>';
    const cap = document.createElement('div');
    cap.style.cssText = 'position:fixed;left:0;right:0;bottom:12%;text-align:center;color:#fff;font:700 clamp(16px,3vw,28px) system-ui,sans-serif;text-shadow:0 2px 8px rgba(0,0,0,.7);padding:0 16px;pointer-events:none;z-index:61;transition:opacity .4s';
    const white = document.createElement('div');
    white.style.cssText = 'position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:60';
    document.body.append(white, cap, endCard);

    let T = 0, last = performance.now(), capIdx = -1, endShown = false;
    const CAPS = ['Kirby got all the food back... and ate it all!', 'Kirby is the King of the Foods!'];
    const setCap = i => { if(i===capIdx) return; capIdx=i; cap.style.opacity=0; setTimeout(()=>{ cap.textContent = CAPS[i]; cap.style.opacity = 1; }, 300); };
    const whiteAt = t => (t >= 6.8 && t < TL.s2) ? 1-Math.abs(t-7.1)/0.4 : 0;

    function update(t, dt){
      if(t < TL.s2){                                  // scene 1
        setCap(0);
        const k = ease(t/1.5);
        kirby.position.set(lerp(-1.6,-2.2,k), 0, lerp(-1.2,-2.0,k));
        kirby.rotation.y = Math.atan2(-3.6-kirby.position.x, -3.4-kirby.position.z);
        fridge.userData.door.rotation.y = -1.5*ease((t-.2)/1.0);
        const cam2 = [lerp(.3,-.6,ease(t/TL.s2)), lerp(1.8,1.6,ease(t/TL.s2)), lerp(3.6,1.4,ease(t/TL.s2))];
        cam.position.set(cam2[0], cam2[1], cam2[2]); cam.lookAt(-2.6,1.2,-2.8);
        // food flies from the fridge to Kirby's mouth, one piece at a time
        const mouth = { x: kirby.position.x + .3, y: 1.4, z: kirby.position.z + .6 };
        foods.forEach(f=>{
          const u = (t - f.userData.delay)/0.7;
          if(u < 0){ f.position.set(-3.6, 1.2, -3.0); f.scale.setScalar(1); f.visible = true; }
          else if(u < 1){ const e=ease(u); f.position.set(lerp(-3.6,mouth.x,e), lerp(1.2,mouth.y,e)+Math.sin(e*Math.PI)*.8, lerp(-3.0,mouth.z,e)); f.scale.setScalar(1-e*.6); }
          else if(f.visible){ f.visible = false; eaten++; kirby.scale.setScalar(2.0 + .08*Math.sin(eaten)); }
        });
        kirby.scale.y = 2.0 + Math.max(0, Math.sin((t-1)*4)) * .02;
      }
      else {                                          // scene 2: King of the Foods
        setCap(1);
        foods.forEach(f=>f.visible=false);
        fridge.userData.door.rotation.y = -1.5;
        const ang = (t - TL.s2) * .18;
        cam.position.set(7*Math.sin(ang), 3.4, -7 + 7*Math.cos(ang));
        cam.lookAt(0, 2.0, -7);
        // Kirby sits on the throne; the crown appears on his head
        kirby.visible = true; kirby.scale.setScalar(2.0);
        kirby.position.set(0, 1.0, -7.2); kirby.rotation.y = Math.PI;
        crown.visible = true;
        crown.position.set(0, 1.0 + topOf(kirby) + .2, -7.2);
        crown.rotation.y += dt*1.2;
        if(t > TL.end && !endShown){ endShown = true; endCard.style.display = 'flex'; cap.style.opacity = 0; }
      }
      white.style.opacity = whiteAt(t).toFixed(3);
    }

    // height of Kirby's head, measured from the model
    function topOf(obj){
      obj.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(obj);
      return box.max.y - obj.position.y;
    }

    const cam = new THREE.PerspectiveCamera(50, innerWidth/innerHeight, .1, 400);
    function tick(now){
      const dt = Math.min(.05, (now-last)/1000); last = now;
      if(!endShown) T += dt;
      update(T, dt);
      cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
      renderer.render(sc, cam);
      raf = requestAnimationFrame(tick);
    }

    // a tap during the scenes skips to the end card; a tap on the end card restarts
    const onTap = ()=>{
      if(!endShown){ T = TL.end + .01; return; }
      window.removeEventListener('keydown', onTap); window.removeEventListener('pointerdown', onTap);
      restart();
    };
    window.addEventListener('keydown', onTap);
    window.addEventListener('pointerdown', onTap);
    cleanupFn = ()=>{
      window.removeEventListener('keydown', onTap); window.removeEventListener('pointerdown', onTap);
      white.remove(); cap.remove(); endCard.remove();
    };
    raf = requestAnimationFrame(tick);
  }

  return { play };
})();
