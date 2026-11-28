/* js/engine.js - renderer, scene, materials, star geometry.
   Every file in js/, levels/, audio/ and scenes/ shares this one global scope. */
// seeded random numbers (used by the music and the level generator)
function rng(seed){ let a=seed>>>0; return ()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; }
function b64ToBuffer(b64){ const bin=atob(b64.trim()); const u8=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u8[i]=bin.charCodeAt(i); return u8.buffer; }

const $ = id => document.getElementById(id);
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
const lerp = (a,b,t)=>a+(b-a)*t;

/* ============ renderer / scene ============ */
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio||1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const skyCan = document.createElement('canvas'); skyCan.width = 4; skyCan.height = 256;
const skyTex = new THREE.CanvasTexture(skyCan); skyTex.colorSpace = THREE.SRGBColorSpace;
function paintSky(c){
  const x = skyCan.getContext('2d'), g = x.createLinearGradient(0,0,0,256);
  g.addColorStop(0,c[0]); g.addColorStop(.55,c[1]); g.addColorStop(1,c[2]);
  x.fillStyle = g; x.fillRect(0,0,4,256); skyTex.needsUpdate = true;
}
paintSky(['#5db4ff','#a6dcff','#fff2e0']);
scene.background = skyTex;
scene.fog = new THREE.Fog(0xcfeaff, 70, 260);
const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 500);

const hemi = new THREE.HemisphereLight(0xffffff, 0x9bd48a, 1.7);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff3d6, 2.4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:120});
sun.shadow.bias = -0.0004;
scene.add(sun, sun.target);

function resize(){
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w,h,false);
  camera.aspect = w/h; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

/* ============ materials / helpers ============ */
const M = c => new THREE.MeshStandardMaterial({color:c, roughness:.75});
const matGrass=M(0x7fe070), matDirt=M(0xe0a468), matTrunk=M(0x9b6b43), matLeaf=M(0x53c46a), matLeaf2=M(0x7ddb7a), matCloud=new THREE.MeshLambertMaterial({color:0xffffff});
const SPH = new THREE.SphereGeometry(1,24,16);

function starGeo(R,r,depth){
  const s = new THREE.Shape();
  for(let i=0;i<10;i++){
    const a = Math.PI/2 + i*Math.PI/5, rad = i%2 ? r : R;
    const x = Math.cos(a)*rad, y = Math.sin(a)*rad;
    if(i) s.lineTo(x,y); else s.moveTo(x,y);
  }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:R*.08,bevelThickness:depth*.4,bevelSegments:2});
  g.center(); return g;
}
const STAR_SMALL = starGeo(.38,.17,.14);
const STAR_BIG = starGeo(1.1,.5,.4);
const matStar = new THREE.MeshStandardMaterial({color:0xffd84a, emissive:0xffa800, emissiveIntensity:.55, roughness:.4});
const matDarkStar = new THREE.MeshStandardMaterial({color:0x8a5cff, emissive:0x6a2aff, emissiveIntensity:.9, roughness:.4});
const secretBg = new THREE.Color(0x030208);

