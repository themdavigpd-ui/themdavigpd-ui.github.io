/* js/kirby.js - Kirby model, rig and idle animation */
/* ============ Kirby ============ */
const KS = 0.46;           // model scale
const root = new THREE.Group();      // collision-centre origin
const yawG = new THREE.Group();      // facing
const inflG = new THREE.Group();     // balloon inflation
root.add(yawG); yawG.add(inflG); scene.add(root);
const K = {bones:null, t:0, phase:0, k:1, sq:0, sqv:0, flapT:0, ready:false};
const FOOT_OFFSET = -0.45 + 0.38*KS; // feet bottom sits on hitbox bottom

const blob = new THREE.Mesh(new THREE.CircleGeometry(.5,20), new THREE.MeshBasicMaterial({color:0x2a2050, transparent:true, opacity:.35, depthWrite:false}));
blob.rotation.x = -Math.PI/2; scene.add(blob);

const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qc = new THREE.Quaternion();
const AX = new THREE.Vector3(1,0,0), AY = new THREE.Vector3(0,1,0), AZ = new THREE.Vector3(0,0,1);
function setBone(b, delta){
  // delta is expressed in model space; convert into bone-local space using rest pose
  qa.copy(b.userData.pInv).multiply(delta).multiply(b.userData.pRest).multiply(b.userData.rest);
  b.quaternion.copy(qa);
}
function rot(axis, ang, out){ return out.setFromAxisAngle(axis, ang); }
const dA = new THREE.Quaternion(), dB = new THREE.Quaternion();

function animKirby(dt){
  if(!K.ready) return;
  K.t += dt;
  const sp = Math.hypot(P.vel.x, P.vel.z);
  if(P.grounded) K.phase += sp*dt*1.7;
  K.flapT = Math.max(0, K.flapT - dt);

  // footL/footR = how far each foot swings forward (negative = tucked back); swingL/R = arm forward amount
  let raise = -0.95, swingL = 0, swingR = 0, footL = 0, footR = 0, sx = 1, sy = 1, lean = 0, target = 1;
  const breath = Math.sin(K.t*2.4);
  if(P.riding){
    raise = 1.15; swingL = swingR = 0.15; footL = footR = -0.1; sy = 1.04;
  } else if(P.floating){
    target = 1.85;
    raise = 1.05 + Math.sin(K.t*(K.flapT>0?26:6))*(K.flapT>0?0.55:0.15);
    swingL = swingR = 0.1; footL = footR = -0.55; lean = Math.sin(K.t*3)*0.05;
  } else if(P.inhaling && !P.full){
    raise = 1.0 + Math.sin(K.t*30)*0.05; swingL = swingR = 0.85; lean = -0.18; sx = 1.06; sy = 1.04;
    footL = footR = 0.1;
  } else if(!P.grounded){
    if(P.vel.y > 0){ raise = 0.55; footL = footR = -0.35; sy = 1.12; sx = .94; }
    else { raise = 0.2; footL = footR = 0.25; sy = 1.04; }
  } else if(sp > 0.4){
    const s = Math.sin(K.phase), amp = Math.min(1, sp/5);
    raise = -0.75; swingL = -0.7*s*amp; swingR = 0.7*s*amp;
    footL = 0.9*s*amp; footR = -0.9*s*amp;
    lean = 0.14*Math.min(1,sp/6);
    sy = 1 + 0.05*Math.abs(Math.cos(K.phase))*amp;
  } else {
    raise = -0.95 + breath*0.06; sy = 1 + breath*0.025; sx = 1 - breath*0.012;
  }
  if(P.full){ target = Math.max(target, 1.28); }
  // squash spring (landing / take-off)
  K.sqv += (-90*K.sq - 11*K.sqv)*dt; K.sq += K.sqv*dt;
  sy *= 1 + K.sq; sx *= 1 - K.sq*0.55;

  K.k = lerp(K.k, target, Math.min(1, dt*9));
  const wob = P.floating ? 1 + Math.sin(K.t*5)*0.03 : 1;
  inflG.scale.setScalar(K.k*wob);
  inflG.position.y = 0.11*(1-K.k*wob);
  inflG.visible = !(P.inv > 0 && Math.floor(P.inv*14)%2 === 0);

  const B = K.bones;
  // arms: left raises with +z, right mirrors; forward swing is -angle about Y for left, +angle for right
  rot(AZ, raise, dA);  rot(AY, -swingL, dB); dA.premultiply(dB); setBone(B.armL, dA);
  rot(AZ, -raise, dA); rot(AY,  swingR, dB); dA.premultiply(dB); setBone(B.armR, dA);
  rot(AX, -footL, dA); setBone(B.footL, dA);
  rot(AX, -footR, dA); setBone(B.footR, dA);
  // spine: lean + squash anchored at the base
  rot(AX, lean, qc); B.spine.quaternion.copy(qc);
  B.spine.scale.set(sx, sy, sx);
}

function loadKirby(){
  return new Promise((res, rej)=>{
    try{ new GLTFLoader().parse(b64ToBuffer(KIRBY_B64), '', onModel, rej); }catch(e){ rej(e); }
    function onModel(gltf){
      const model = gltf.scene;
      let skinned = null;
      model.traverse(o=>{
        if(o.isSkinnedMesh){ skinned = o; }
        if(o.isMesh){ o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false; }
      });
      if(!skinned) return rej(new Error('No skinned mesh in model'));
      const bones = skinned.skeleton.bones;
      if(bones.length < 10) return rej(new Error('Unexpected rig: '+bones.length+' bones'));
      // joint order from the file: rootJoint, spine, shoulder.l, arm.l, shoulder.r, arm.r, hip.l, foot.l, hip.r, foot.r
      const names = bones.map(b=>b.name.toLowerCase());
      const find = (re, fb)=>{ const i = names.findIndex(n=>re.test(n)); return bones[i>=0?i:fb]; };
      const B = {
        spine: find(/spine/,1),
        shL: find(/shoulder.?l/,2), armL: find(/^arm.?l/,3),
        shR: find(/shoulder.?r/,4), armR: find(/^arm.?r/,5),
        hipL: find(/hip.?l/,6), footL: find(/foot.?l/,7),
        hipR: find(/hip.?r/,8), footR: find(/foot.?r/,9),
      };
      const link = (b, parent)=>{
        b.userData.rest = b.quaternion.clone();
        b.userData.pRest = parent.quaternion.clone();
        b.userData.pInv = parent.quaternion.clone().invert();
      };
      link(B.armL,B.shL); link(B.armR,B.shR); link(B.footL,B.hipL); link(B.footR,B.hipR);
      K.bones = B;
      model.scale.setScalar(KS);
      model.position.y = FOOT_OFFSET;
      inflG.add(model);
      K.ready = true;
      Loader.tick('Kirby model');
      res();
    }
  });
}

