/* js/themes.js - world themes, scenery props, backdrops, weather, sky */
/* ============ world themes: a new one every 10 levels ============ */
//@@LOGIC_START
const matRock = M(0x888888), matBlob = M(0x888888);
const mA = M(0xffffff), mB = M(0xffffff), mC = M(0xffffff);
const mGlow = new THREE.MeshStandardMaterial({color:0xffffff, emissive:0xffffff, emissiveIntensity:1.1, roughness:.4});
const matFloor = new THREE.MeshStandardMaterial({color:0x2a9fd6, roughness:.4, metalness:.05});

const THEMES = [
 { name:'Grassy Plains', ui:'#4fbf5a', ov:'rgba(143,211,255,.55)', tip:'',
   sky:['#5db4ff','#a6dcff','#fff2e0'], fog:[0xcfeaff,70,260], hemi:[0xffffff,0x9bd48a,1.7], sun:[0xfff3d6,2.4],
   top:0x7fe070, side:0xe0a468, trunk:0x9b6b43, leaf:0x53c46a, leaf2:0x7ddb7a, cloud:0xffffff, rock:0xb98a55, floor:0x7fe070,
   a:0xffffff, b:0xffffff, c:0xffffff, glow:0xffffff, deco:'grass', under:'clouds', wx:null, skyObj:null },
 { name:'Sunbaked Desert', ui:'#e0a23a', ov:'rgba(255,214,150,.55)', tip:'Heat shimmer ahead. Keep hopping!',
   sky:['#3aa0e8','#ffd9a0','#ffe8c0'], fog:[0xf6dca8,80,270], hemi:[0xfff2d0,0xe0b070,1.7], sun:[0xfff0c0,2.8],
   top:0xf0cf7a, side:0xcf9448, trunk:0xb98a4f, leaf:0x4fae5b, leaf2:0x6cc46c, cloud:0xfff4e0, rock:0xb97f43, floor:0xe9c577,
   a:0xd9a96a, b:0xc7743c, c:0xffe28a, glow:0xffe28a, deco:'desert', under:'dunes',
   wx:{c:0xf2d9a0, size:.24, op:.8, vx:7, vy:-.4, vz:1, sway:1.2, add:false},
   skyObj:{c:0xfff1b0, r:26, d:[-.6,.5,-.62]} },
 { name:'Sunny Seaside', ui:'#2fb2d6', ov:'rgba(150,230,255,.55)', tip:'Don\'t fall in the water!',
   sky:['#2aa4f0','#8fe0ff','#e6fbff'], fog:[0xbdf0ff,70,280], hemi:[0xffffff,0x5ec2d8,1.8], sun:[0xfff6e0,2.5],
   top:0xffe9a6, side:0x4fc3c9, trunk:0xa8794a, leaf:0x39b36a, leaf2:0x58d07e, cloud:0xffffff, rock:0x57a7b5, floor:0x1f9fd6,
   fOp:.93, fEm:0x0a5f9a, fEmI:.35,
   a:0xff6f61, b:0xffffff, c:0xff9ec8, glow:0xffffff, deco:'ocean', under:'water',
   wx:{c:0xffffff, size:.3, op:.7, vx:.4, vy:1.3, vz:0, sway:.7, add:false},
   skyObj:{c:0xfff0a0, r:20, d:[.5,.3,-.8]} },
 { name:'Jungle Canopy', ui:'#2f9e57', ov:'rgba(170,235,170,.55)', tip:'Thick jungle. Watch for sneaky Gordos.',
   sky:['#58b8a0','#a9e0a0','#f3ffd0'], fog:[0xbfe8b0,50,210], hemi:[0xe8ffe0,0x3f8a3f,1.5], sun:[0xffedb0,2.1],
   top:0x4fae4a, side:0x7a5230, trunk:0x6e4a2a, leaf:0x2f8a46, leaf2:0x5ec060, cloud:0xe8ffe0, rock:0x5b7a40, floor:0x2c7a3a,
   a:0xe8453c, b:0xffffff, c:0xffd84a, glow:0xd8ff6a, deco:'forest', under:'canopy',
   wx:{c:0xd8ff6a, size:.3, op:.9, vx:.3, vy:.15, vz:0, sway:1.3, add:true}, skyObj:null },
 { name:'Frosty Peaks', ui:'#4a9fd8', ov:'rgba(200,230,255,.6)', tip:'Brr! Crisp air, long jumps.',
   sky:['#8fb8e8','#cfe6fa','#ffffff'], fog:[0xe6f2ff,60,230], hemi:[0xe8f4ff,0xa8c8f0,1.9], sun:[0xf0f8ff,2.2],
   top:0xf4fbff, side:0x9fd0ee, trunk:0x7a5a3a, leaf:0x2f7a5a, leaf2:0x4a9a78, cloud:0xf4f8ff, rock:0xa8cce8, floor:0xe8f4ff,
   a:0xffffff, b:0xd8362f, c:0xbfefff, cEm:0x3a8ab0, glow:0x9fe8ff, deco:'snow', under:'snow',
   wx:{c:0xffffff, size:.26, op:.95, vx:.9, vy:-2.2, vz:.3, sway:.7, add:false},
   skyObj:{c:0xfffaf0, r:14, d:[-.4,.35,-.85]} },
 { name:'Crystal Caverns', ui:'#8a6bd1', ov:'rgba(120,100,200,.6)', tip:'Dark in here. Follow the glowing crystals.',
   sky:['#0b0a1c','#1c1740','#2c2260'], fog:[0x1a1438,30,150], hemi:[0x9a88e8,0x2a2050,1.25], sun:[0xb8b0ff,1.1],
   top:0x8a7fb8, side:0x4a3f72, trunk:0x5a4a7a, leaf:0x58c9b9, leaf2:0x8a7fe0, cloud:0x4a3f80, rock:0x3b3260, floor:0x2a2250,
   a:0x9a8fd0, b:0x58e6d9, c:0xb06bff, cEm:0x6a2bd0, glow:0x58e6d9, deco:'cave', under:'cave',
   wx:{c:0x58e6d9, size:.28, op:.9, vx:.2, vy:.5, vz:0, sway:1, add:true}, skyObj:null },
 { name:'Rocky Cliffs', ui:'#7b7f8f', ov:'rgba(190,205,225,.58)', tip:'Steep cliffs. Float carefully.',
   sky:['#4a7fc0','#9cc4e8','#e8f0f4'], fog:[0xd0dce8,80,380], hemi:[0xf0f6ff,0x8a8f98,1.7], sun:[0xfff6e8,2.5],
   top:0xb4b8b0, side:0x7d6a58, trunk:0x6a5040, leaf:0x2f6a4a, leaf2:0x3f8a5a, cloud:0xf8fbff, rock:0x6f7480, floor:0x8a8f98,
   a:0x9a9ea8, b:0xc8ccd4, c:0xe84a3a, glow:0xffffff, deco:'mountain', under:'peaks',
   wx:{c:0xffffff, size:.4, op:.35, vx:9, vy:-.2, vz:1, sway:1.5, add:false}, skyObj:null },
 { name:'Cloud Kingdom', ui:'#e58fc6', ov:'rgba(255,210,240,.55)', tip:'Almost heaven. Stay on the clouds!',
   sky:['#7aa8ff','#ffc2e8','#fff0c8'], fog:[0xffe0f0,80,280], hemi:[0xfff0ff,0xc8b0ff,1.9], sun:[0xfff0c8,2.4],
   top:0xffffff, side:0xffe3a8, trunk:0xffffff, leaf:0xffffff, leaf2:0xffe8f4, cloud:0xfff0f8, rock:0xe8d8ff, floor:0xffffff,
   a:0xffffff, b:0xffd84a, c:0xff9ad0, glow:0xffd84a, deco:'sky', under:'sky',
   wx:{c:0xffe08a, size:.3, op:.9, vx:.3, vy:.45, vz:0, sway:1.4, add:true},
   skyObj:{c:0xfff6c8, r:30, d:[.1,.45,-.9]} },
 { name:'Haunted Swamp', ui:'#6a4f9c', ov:'rgba(110,80,160,.6)', tip:'Spooky swamp. Keep moving.',
   sky:['#1a1033','#3a2060','#6a4a8a'], fog:[0x3a2a55,35,170], hemi:[0x9a88d8,0x3a2a55,1.15], sun:[0xb8c8ff,1.4],
   top:0x5a6a4a, side:0x3a3048, trunk:0x4a3a30, leaf:0x5a7a3a, leaf2:0x6a8a4a, cloud:0x5a4a7a, rock:0x2a2238, floor:0x3a5a3a,
   fEm:0x1a3a1a, fEmI:.4, fOp:.96,
   a:0x9a9aa8, b:0xff8a1a, c:0x9dff9a, glow:0x9dff9a, deco:'haunted', under:'swamp',
   wx:{c:0x9dff9a, size:.5, op:.55, vx:.3, vy:.35, vz:0, sway:.9, add:true},
   skyObj:{c:0xf4f0c0, r:20, d:[-.5,.55,-.7]} },
 { name:'Volcano Castle', ui:'#e8552e', ov:'rgba(255,140,80,.55)', tip:'The final world! Lava below. Reach the Warp Star!',
   sky:['#2a0a0a','#8a2a10','#ff9a3a'], fog:[0x6a2412,50,300], hemi:[0xffa070,0x4a1a10,1.35], sun:[0xffb070,2.0],
   top:0x5a4a52, side:0x32262e, trunk:0x2a2028, leaf:0x2a2028, leaf2:0x3a2a32, cloud:0x5a3a38, rock:0x241a22, floor:0xff5a14,
   fEm:0xff4400, fEmI:.9,
   a:0x6a5a72, b:0xa01c2a, c:0xffa01a, glow:0xff7a1a, deco:'castle', under:'lava',
   wx:{c:0xff9a3a, size:.3, op:.95, vx:.6, vy:2.4, vz:0, sway:.5, add:true},
   skyObj:{c:0xff6a2a, r:28, d:[.4,.4,-.8]} },
];

/* ---- scenery props (all decorative, no collision) ---- */
const CYL=(rt,rb,h,seg=10)=>new THREE.CylinderGeometry(rt,rb,h,seg), CON=(r,h,seg=10)=>new THREE.ConeGeometry(r,h,seg);
function dg(x,y,z,s){ const g=new THREE.Group(); g.position.set(x,y,z); g.scale.setScalar(s); levelGroup.add(g); return g; }
function dm(g,geo,mat,x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0){
  const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.scale.set(sx,sy,sz); m.rotation.set(rx,ry,rz); m.castShadow=true; g.add(m); return m;
}
const cactus=(x,y,z,s)=>{ const g=dg(x,y,z,s);
  dm(g,CYL(.28,.32,1.7),matLeaf,0,.85,0); dm(g,SPH,matLeaf,0,1.7,0,.28,.3,.28);
  dm(g,CYL(.14,.14,.7),matLeaf,.45,.9,0,1,1,1,0,0,Math.PI/2); dm(g,CYL(.14,.14,.6),matLeaf,.8,1.2,0); dm(g,SPH,matLeaf,.8,1.5,0,.14,.14,.14);
  dm(g,CYL(.12,.12,.55),matLeaf,-.4,1.05,0,1,1,1,0,0,Math.PI/2); dm(g,CYL(.12,.12,.45),matLeaf,-.65,1.3,0); dm(g,SPH,matLeaf,-.65,1.53,0,.12,.12,.12); };
const rockPillar=(x,y,z,s)=>{ const g=dg(x,y,z,s);
  dm(g,CYL(.55,.75,1.5,9),mA,0,.75,0); dm(g,CYL(.9,.6,.5,9),mA,0,1.7,0); dm(g,CYL(.93,.93,.12,9),mB,0,1.12,0); };
const palm=(x,y,z,s)=>{ const g=dg(x,y,z,s); let bx=0,by=0; const a=.2,h=.8;
  for(let i=0;i<4;i++){ dm(g,CYL(.15-.015*i,.19-.015*i,h,8),matTrunk,bx+Math.sin(a)*h/2,by+Math.cos(a)*h/2,0,1,1,1,0,0,-a); bx+=Math.sin(a)*h; by+=Math.cos(a)*h; }
  for(let i=0;i<6;i++){ const an=i/6*Math.PI*2; dm(g,SPH,matLeaf,bx+Math.cos(an)*.7,by-.05,Math.sin(an)*.7,.85,.09,.28,0,-an,0); }
  dm(g,SPH,matTrunk,bx,by-.2,.15,.14); dm(g,SPH,matTrunk,bx+.15,by-.2,-.1,.14); };
const coral=(x,y,z,s)=>{ const g=dg(x,y,z,s);
  [[-.3,.15,.6],[0,0,.9],[.3,-.15,.7],[.1,.25,.45]].forEach(([ox,t,h],i)=>{ dm(g,CON(.17,h*1.5,7),i%2?mC:mA,ox,h*.7,i*.12-.2,1,1,1,0,0,t); }); };
const umbrella=(x,y,z,s)=>{ const g=dg(x,y,z,s); dm(g,CYL(.04,.04,1.8,6),matTrunk,0,.9,0); dm(g,CON(1.0,.5,12),mA,0,1.9,0); dm(g,SPH,mB,0,2.17,0,.08,.08,.08); };
const pine=(x,y,z,s)=>{ const g=dg(x,y,z,s); dm(g,CYL(.2,.28,1.2,8),matTrunk,0,.6,0);
  for(let i=0;i<3;i++) dm(g,CON(1.1-.25*i,1.1,9),matLeaf,0,1.5+i*.7,0); };
const jungleTree=(x,y,z,s)=>{ const g=dg(x,y,z,s); dm(g,CYL(.25,.38,2.4,8),matTrunk,0,1.2,0);
  dm(g,SPH,matLeaf,0,2.7,0,1.5,.7,1.5); dm(g,SPH,matLeaf2,.5,3.2,.2,1,.5,1); dm(g,SPH,matLeaf2,-.6,2.9,-.4,.8,.4,.8); };
const mush=(x,y,z,s)=>{ const g=dg(x,y,z,s); dm(g,CYL(.18,.22,.6,8),mB,0,.3,0); dm(g,SPH,mA,0,.65,0,.65,.4,.65);
  [[0,1.05,0],[.3,.95,.2],[-.3,.95,-.1]].forEach(p=>dm(g,SPH,mB,p[0],p[1],p[2],.09,.09,.09)); };
const snowPine=(x,y,z,s)=>{ const g=dg(x,y,z,s); dm(g,CYL(.18,.26,1.0,8),matTrunk,0,.5,0);
  for(let i=0;i<3;i++){ const r=1.05-.27*i, yy=1.4+i*.65; dm(g,CON(r,1.0,9),matLeaf,0,yy,0); dm(g,CON(r*.8,.55,9),mA,0,yy+.3,0); } };
const snowman=(x,y,z,s)=>{ const g=dg(x,y,z,s);
  dm(g,SPH,mA,0,.5,0,.55); dm(g,SPH,mA,0,1.3,0,.42); dm(g,SPH,mA,0,1.85,0,.3);
  dm(g,CON(.05,.3,6),mB,0,1.85,.4,1,1,1,Math.PI/2); dm(g,SPH,matTrunk,-.1,1.95,.27,.04,.04,.04); dm(g,SPH,matTrunk,.1,1.95,.27,.04,.04,.04);
  dm(g,new THREE.TorusGeometry(.3,.07,6,14),mB,0,1.55,0,1,1,1,Math.PI/2); };
const iceCrystal=(x,y,z,s)=>{ const g=dg(x,y,z,s); const O=()=>new THREE.OctahedronGeometry(.4);
  dm(g,O(),mC,0,.7,0,.6,1.8,.6); dm(g,O(),mC,.4,.45,.1,.4,1.2,.4,0,0,-.3); dm(g,O(),mC,-.35,.4,-.1,.4,1.0,.4,0,0,.3); };
const stalagmite=(x,y,z,s)=>{ const g=dg(x,y,z,s); dm(g,CON(.5,1.6,7),matRock,0,.8,0); dm(g,CON(.3,1.0,7),matRock,.55,.5,.2); dm(g,CON(.25,.7,7),matRock,-.45,.35,-.2); };
const crystals=(x,y,z,s)=>{ const g=dg(x,y,z,s); const O=()=>new THREE.OctahedronGeometry(.4);
  dm(g,O(),mGlow,0,.7,0,.6,1.9,.6); dm(g,O(),mC,.4,.45,.1,.45,1.3,.45,0,0,-.3); dm(g,O(),mGlow,-.4,.4,-.1,.4,1.0,.4,0,0,.3); };
const glowShroom=(x,y,z,s)=>{ const g=dg(x,y,z,s); dm(g,CYL(.1,.14,.5,8),mA,0,.25,0); dm(g,SPH,mGlow,0,.55,0,.5,.3,.5); };
const boulder=(x,y,z,s)=>{ const g=dg(x,y,z,s); dm(g,new THREE.DodecahedronGeometry(.7,0),mA,0,.45,0,1.1,.8,1,0,Math.random()*3,0); dm(g,new THREE.DodecahedronGeometry(.4,0),mB,.8,.25,.3,1,.8,1); };
const cairn=(x,y,z,s)=>{ const g=dg(x,y,z,s); dm(g,SPH,mA,0,.2,0,.55,.22,.5); dm(g,SPH,mB,0,.55,0,.4,.2,.38); dm(g,SPH,mA,0,.85,0,.26,.18,.25); };
const flagPole=(x,y,z,s)=>{ const g=dg(x,y,z,s); dm(g,CYL(.04,.04,2.2,6),mB,0,1.1,0); dm(g,new THREE.BoxGeometry(.7,.4,.04),mC,.38,1.95,0); };
const puff=(x,y,z,s)=>{ const g=dg(x,y,z,s); [[0,.35,0,.6],[.5,.28,.1,.45],[-.5,.25,0,.4],[.1,.62,0,.4]].forEach(p=>dm(g,SPH,matCloud,p[0],p[1],p[2],p[3])); };
const column=(x,y,z,s)=>{ const g=dg(x,y,z,s); dm(g,new THREE.BoxGeometry(.9,.2,.9),mA,0,.1,0); dm(g,CYL(.3,.34,1.8,12),mA,0,1.1,0); dm(g,new THREE.BoxGeometry(1,.2,1),mA,0,2.1,0); };
const ring=(x,y,z,s)=>{ const g=dg(x,y,z,s); dm(g,new THREE.TorusGeometry(.7,.09,8,22),mGlow,0,1.1,0); dm(g,CYL(.05,.05,.5,6),mB,0,.25,0); };
const deadTree=(x,y,z,s)=>{ const g=dg(x,y,z,s); dm(g,CYL(.12,.25,2.2,6),matTrunk,0,1.1,0);
  dm(g,CYL(.06,.1,1.0,5),matTrunk,.35,1.7,0,1,1,1,0,0,-.9); dm(g,CYL(.06,.1,.9,5),matTrunk,-.3,1.9,0,1,1,1,0,0,.8); dm(g,CYL(.04,.07,.7,5),matTrunk,.1,2.4,.1,1,1,1,.4,0,-.3); };
const tomb=(x,y,z,s)=>{ const g=dg(x,y,z,s); dm(g,new THREE.BoxGeometry(.8,1.0,.22),mA,0,.5,0); dm(g,CYL(.4,.4,.22,12),mA,0,1.0,0,1,1,1,Math.PI/2); };
const cross=(x,y,z,s)=>{ const g=dg(x,y,z,s); dm(g,new THREE.BoxGeometry(.2,1.3,.2),mA,0,.65,0); dm(g,new THREE.BoxGeometry(.7,.2,.2),mA,0,.95,0); };
const pumpkin=(x,y,z,s)=>{ const g=dg(x,y,z,s); dm(g,SPH,mB,0,.4,0,.5,.4,.5); dm(g,CYL(.06,.08,.2,6),matLeaf,0,.82,0); };
const lantern=(x,y,z,s)=>{ const g=dg(x,y,z,s); dm(g,CYL(.05,.05,1.8,6),matRock,0,.9,0); dm(g,SPH,mGlow,0,1.95,0,.22); };
const tower=(x,y,z,s)=>{ const g=dg(x,y,z,s); dm(g,CYL(.7,.8,2.6,10),mA,0,1.3,0); dm(g,CYL(.85,.85,.25,10),mA,0,2.7,0);
  dm(g,CON(.95,1.2,10),mB,0,3.4,0); dm(g,new THREE.BoxGeometry(.18,.35,.1),mGlow,0,1.7,.74); };
const wall=(x,y,z,s)=>{ const g=dg(x,y,z,s); dm(g,new THREE.BoxGeometry(2.2,1.0,.5),mA,0,.5,0);
  [-.8,0,.8].forEach(px=>dm(g,new THREE.BoxGeometry(.4,.3,.5),mA,px,1.15,0)); };
const torch=(x,y,z,s)=>{ const g=dg(x,y,z,s); dm(g,new THREE.BoxGeometry(.14,1.1,.14),matRock,0,.55,0); dm(g,CON(.18,.5,6),mGlow,0,1.3,0); };
const spikes=(x,y,z,s)=>{ const g=dg(x,y,z,s); dm(g,CON(.3,1.4,6),matRock,0,.7,0); dm(g,CON(.22,1.0,6),matRock,.4,.5,.1,1,1,1,0,0,-.2); dm(g,CON(.2,.9,6),matRock,-.35,.45,-.1,1,1,1,0,0,.25); };

const DECOR = {
  grass:[(x,y,z,s)=>tree(x,y,z,s)],
  desert:[cactus,cactus,rockPillar],
  ocean:[palm,palm,coral,umbrella],
  forest:[jungleTree,pine,mush,mush],
  snow:[snowPine,snowPine,snowman,iceCrystal],
  cave:[stalagmite,crystals,crystals,glowShroom],
  mountain:[boulder,boulder,cairn,pine,pine,flagPole],
  sky:[puff,puff,column,ring],
  haunted:[deadTree,tomb,cross,pumpkin,lantern],
  castle:[tower,wall,torch,torch,spikes],
};
let TH = THEMES[0], themeIdx = 0, floorMesh = null;
function deco(x,y,z,s=1){ const k=DECOR[TH.deco]; k[Math.floor(Math.random()*k.length)](x,y,z,s); }

/* ---- far-away scenery under / around the course ---- */
function bg(geo,mat,x,y,z,sx=1,sy=sx,sz=sx){ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.scale.set(sx,sy,sz); levelGroup.add(m); return m; }
function backdrop(x0,x1,z0,z1){
  const bx=x1-x0, bz=z1-z0, cx=(x0+x1)/2, cz=(z0+z1)/2, U=TH.under;
  const R=(a,b)=>a+Math.random()*(b-a);
  const area=(bx+120)*(bz+120), cnt=d=>Math.round(clamp(area/d,24,110));
  const px=()=>R(x0-60,x1+60), pz=()=>R(z0-60,z1+60);
  const clouds=(nl,nh)=>{
    for(let i=0;i<nl;i++) cloud(x0-20+Math.random()*(bx+40), -10-Math.random()*22, z0-20+Math.random()*(bz+40), 1.5+Math.random()*2.5);
    for(let i=0;i<nh;i++) cloud(x0-10+Math.random()*(bx+20), 20+Math.random()*18, z0-10+Math.random()*(bz+20), 1+Math.random()*1.5);
  };
  const blobs=(mat,n,yLo,yHi,rLo,rHi,flat)=>{ for(let i=0;i<n;i++){ const r=R(rLo,rHi); bg(SPH,mat,px(),-R(yLo,yHi),pz(),r,r*flat,r); } };
  const sea=y=>{ const pl=new THREE.Mesh(new THREE.PlaneGeometry(1400,1400),matFloor); pl.rotation.x=-Math.PI/2; pl.position.set(cx,y,cz); levelGroup.add(pl); floorMesh={m:pl,y}; };
  const spire=(rLo,rHi,hLo,hHi,tipLo,tipHi,x,z,mat=matRock,seg=7)=>{ const r=R(rLo,rHi), h=R(hLo,hHi), tip=-R(tipLo,tipHi); return bg(new THREE.ConeGeometry(r,h,seg),mat,x,tip-h/2,z); };
  switch(U){
    case 'clouds': clouds(22,10); break;
    case 'sky':
      clouds(30,16);
      for(let i=0;i<14;i++){ const t=bg(new THREE.TorusGeometry(R(3,6),.35,8,28),mGlow,px(),R(-8,26),pz()); t.rotation.set(R(0,3),R(0,3),0); }
      break;
    case 'dunes':
      clouds(4,5); blobs(matBlob,cnt(700),30,40,16,32,.4);
      for(let i=0;i<4;i++) spire(12,18,14,20,12,16,px(),pz(),matRock,4).rotation.y=Math.PI/4;
      break;
    case 'water':
      sea(-17); clouds(0,10);
      for(let i=0;i<14;i++) spire(2,4.5,8,14,10,14,px(),pz());
      break;
    case 'canopy':
      clouds(0,6); blobs(matBlob,cnt(700),22,28,6,11,.7); blobs(matLeaf2,Math.round(cnt(700)/3),23,29,5,9,.6);
      break;
    case 'snow':
      clouds(8,8); blobs(matBlob,cnt(900),22,28,12,20,.5);
      for(let i=0;i<18;i++) spire(3,6,16,26,14,22,px(),pz(),matRock,6);
      break;
    case 'cave':
      for(let i=0;i<70;i++){ const r=R(1.5,4), h=R(10,26), tip=R(34,52); bg(new THREE.ConeGeometry(r,h,7),matRock,px(),tip+h/2,pz()).rotation.x=Math.PI; }
      for(let i=0;i<40;i++) spire(2,5,12,26,12,26,px(),pz());
      for(let i=0;i<45;i++){ const k=R(.5,1.1); bg(new THREE.OctahedronGeometry(1,0),i%2?mGlow:mC,px(),R(-18,30),pz(),.35*k,.8*k,.35*k); }
      break;
    case 'peaks': {
      clouds(10,10);
      for(let i=0;i<cnt(1100);i++){ const m=spire(9,17,26,42,12,26,px(),pz()), p=m.geometry.parameters, tip=m.position.y+p.height/2;
        bg(new THREE.ConeGeometry(p.radius*.34,p.height*.3,7),matCloud,m.position.x,tip-p.height*.15,m.position.z); }
      for(let i=0;i<8;i++){ const an=i/8*Math.PI*2+R(0,.5), rad=Math.max(bx,bz)/2+R(120,200), r=R(50,80), h=R(70,130);
        const X=cx+Math.cos(an)*rad, Z=cz+Math.sin(an)*rad;
        bg(new THREE.ConeGeometry(r,h,7),matRock,X,-50+h/2,Z); bg(new THREE.ConeGeometry(r*.34,h*.3,7),matCloud,X,-50+h*.85,Z); }
      break; }
    case 'swamp':
      sea(-17); clouds(0,8);
      for(let i=0;i<30;i++){ const h=R(8,14), tip=-R(9,14); bg(new THREE.CylinderGeometry(.25,.45,h,6),matTrunk,px(),tip-h/2,pz()); }
      break;
    case 'lava':
      sea(-17); clouds(0,12);
      for(let i=0;i<26;i++) spire(2,4,9,15,9,14,px(),pz(),matRock,6);
      for(let i=0;i<3;i++){ const an=i/3*Math.PI*2+R(0,1), rad=Math.max(bx,bz)/2+R(150,230), X=cx+Math.cos(an)*rad, Z=cz+Math.sin(an)*rad;
        bg(new THREE.ConeGeometry(70,110,10),matRock,X,-40+55,Z); bg(new THREE.ConeGeometry(9.4,14,10),mGlow,X,63,Z); }
      break;
  }
}
//@@LOGIC_END

const floorTex = (()=>{
  const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d');
  x.fillStyle='#d8d8d8'; x.fillRect(0,0,128,128); x.strokeStyle='#ffffff'; x.lineWidth=3; x.lineCap='round';
  for(let i=0;i<26;i++){ const px=Math.random()*128, py=Math.random()*128, w=8+Math.random()*16;
    for(const ox of [-128,0,128]) for(const oy of [-128,0,128]){ x.beginPath(); x.moveTo(px+ox-w,py+oy); x.quadraticCurveTo(px+ox,py+oy-5,px+ox+w,py+oy); x.stroke(); } }
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(130,130); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t;
})();
matFloor.map = floorTex; matFloor.emissiveMap = floorTex;

/* ---- ambient weather particles (snow, sand, embers, fireflies...) ---- */
const WN=220, wxA=new Float32Array(WN*3), wxP=new Float32Array(WN), HX=30, HY=18, HZ=30;
for(let i=0;i<WN;i++) wxP[i]=Math.random()*6.28;
const wxGeo=new THREE.BufferGeometry(); wxGeo.setAttribute('position', new THREE.BufferAttribute(wxA,3));
const dotTex=(()=>{ const c=document.createElement('canvas'); c.width=c.height=32; const x=c.getContext('2d'); const g=x.createRadialGradient(16,16,0,16,16,16);
  g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.5,'rgba(255,255,255,.7)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,32,32);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; })();
const wxMat=new THREE.PointsMaterial({map:dotTex,size:.3,transparent:true,depthWrite:false});
const wxPts=new THREE.Points(wxGeo,wxMat); wxPts.frustumCulled=false; wxPts.visible=false; scene.add(wxPts);
let wxT=0;
function scatterWeather(){
  for(let i=0;i<WN;i++){ wxA[i*3]=camT.x+(Math.random()*2-1)*HX; wxA[i*3+1]=camT.y+(Math.random()*2-1)*HY; wxA[i*3+2]=camT.z+(Math.random()*2-1)*HZ; }
  wxGeo.attributes.position.needsUpdate=true;
}
const skyGroup = new THREE.Group(); scene.add(skyGroup);
function applyTheme(n){
  themeIdx = clamp(Math.floor((n-1)/10), 0, THEMES.length-1); TH = THEMES[themeIdx];
  paintSky(TH.sky);
  scene.fog.color.setHex(TH.fog[0]); scene.fog.near=TH.fog[1]; scene.fog.far=TH.fog[2];
  hemi.color.setHex(TH.hemi[0]); hemi.groundColor.setHex(TH.hemi[1]); hemi.intensity=TH.hemi[2];
  sun.color.setHex(TH.sun[0]); sun.intensity=TH.sun[1];
  matGrass.color.setHex(TH.top); matDirt.color.setHex(TH.side); matTrunk.color.setHex(TH.trunk);
  matLeaf.color.setHex(TH.leaf); matLeaf2.color.setHex(TH.leaf2); matCloud.color.setHex(TH.cloud);
  matRock.color.setHex(TH.rock); matBlob.color.setHex(TH.floor);
  matFloor.color.setHex(TH.floor); matFloor.emissive.setHex(TH.fEm||0); matFloor.emissiveIntensity=TH.fEmI||0;
  matFloor.opacity=TH.fOp||1; matFloor.transparent=matFloor.opacity<1; matFloor.needsUpdate=true;
  mA.color.setHex(TH.a); mB.color.setHex(TH.b); mC.color.setHex(TH.c); mC.emissive.setHex(TH.cEm||0); mC.emissiveIntensity=TH.cEm?.7:0;
  mGlow.color.setHex(TH.glow); mGlow.emissive.setHex(TH.glow);
  document.documentElement.style.setProperty('--ov', TH.ov);
  const W=TH.wx; wxPts.visible=!!W;
  if(W){ wxMat.color.setHex(W.c); wxMat.size=W.size; wxMat.opacity=W.op;
    const bl=W.add?THREE.AdditiveBlending:THREE.NormalBlending; if(wxMat.blending!==bl){ wxMat.blending=bl; wxMat.needsUpdate=true; } }
  while(skyGroup.children.length){ const o=skyGroup.children[0]; skyGroup.remove(o); o.geometry.dispose(); o.material.dispose(); }
  if(TH.skyObj){ const S=TH.skyObj, d=new THREE.Vector3(...S.d).normalize().multiplyScalar(320);
    const core=new THREE.Mesh(new THREE.SphereGeometry(S.r,24,16), new THREE.MeshBasicMaterial({color:S.c, fog:false}));
    const halo=new THREE.Mesh(new THREE.SphereGeometry(S.r*1.9,24,16), new THREE.MeshBasicMaterial({color:S.c, fog:false, transparent:true, opacity:.22, depthWrite:false}));
    [core,halo].forEach(m=>{ m.position.copy(d); skyGroup.add(m); }); }
}
function updateWorld(dt){
  wxT+=dt; skyGroup.position.copy(camera.position);
  if(floorMesh){ floorMesh.m.position.y=floorMesh.y+Math.sin(wxT*.9)*.18; if(TH.under==='lava') matFloor.emissiveIntensity=.8+Math.sin(wxT*1.7)*.2; }
  const W=TH.wx; if(!W) return;
  const cx=camT.x, cy=camT.y, cz=camT.z, wr=(v,c,h)=>c+(((v-c+h)%(2*h))+2*h)%(2*h)-h;
  for(let i=0;i<WN;i++){
    const p=wxP[i];
    wxA[i*3]  = wr(wxA[i*3]  + (W.vx + Math.sin(wxT*.8+p)*W.sway)*dt, cx, HX);
    wxA[i*3+1]= wr(wxA[i*3+1]+ (W.vy + Math.cos(wxT*.6+p*1.7)*W.sway*.4)*dt, cy, HY);
    wxA[i*3+2]= wr(wxA[i*3+2]+ (W.vz + Math.cos(wxT*.7+p)*W.sway)*dt, cz, HZ);
  }
  wxGeo.attributes.position.needsUpdate=true;
}

