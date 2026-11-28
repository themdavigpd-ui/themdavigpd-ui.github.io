/* levels/generated.js - levels 2-99: seeded generator, harder as the number grows */
/* ---- levels 2-100: seeded generator, harder as n grows ---- */
function buildGenerated(n){
  const R = rng(n*7919+13), rr=(a,b)=>a+(b-a)*R();
  const d = Math.min(1,(n-1)/70);                 // difficulty 0..1
  const count = Math.round(7 + n*0.32);           // islands to cross
  const ext = (dx,dz,w,dd)=>Math.abs(dx)*w/2+Math.abs(dz)*dd/2;
  const first = plat(0,0,0,12,12);
  checkpoints.push({pos:new THREE.Vector3(0,1,-2), on:true, flag:null});
  deco(-4,0,-4,1.1); deco(4.5,0,-4.5,.9);
  let prev = {x:0,z:0,top:0,w:12,d:12}, heading = 0, sinceCp = 0;
  let minX=-8,maxX=8,minZ=-8,maxZ=8;
  if(n<=3) hints.push({x:0,z:0,r:9,y:0,text:'Reach the golden Warp Star at the end of the path.'});
  else if(n>1 && (n-1)%10===0 && TH.tip) hints.push({x:0,z:0,r:9,y:0,text:TH.tip});
  for(let i=1;i<=count;i++){
    const last = i===count;
    heading = clamp(heading + rr(-.55,.55), -1.1, 1.1);
    const dx=Math.sin(heading), dz=Math.cos(heading);
    let w = last?12:rr(3.8,8)*(1-d*.3), dd = last?12:rr(3.8,8)*(1-d*.3);
    const bigGap = !last && d>.12 && R() < .1+d*.3;
    let gap = bigGap ? rr(6, 8+d*8) : rr(1.6, 2.8+d*2.0);
    let rise = bigGap ? rr(-1,3+d*3) : rr(-1.6,1.4);
    const top = clamp(prev.top+rise, 0, 30);
    const mv = !last && !bigGap && d>.06 && R() < .1+d*.3;
    if(mv){ w=Math.min(w,5); dd=Math.min(dd,5); }
    const dist = ext(dx,dz,prev.w,prev.d) + gap + ext(dx,dz,w,dd);
    const cx = prev.x+dx*dist, cz = prev.z+dz*dist;
    const move = mv ? {axis:(Math.abs(dx)>Math.abs(dz)?'z':'x'), range:rr(2,3.4), speed:rr(.6,1.1)} : null;
    const p = plat(cx,top,cz,w,dd,{move});
    minX=Math.min(minX,cx-w); maxX=Math.max(maxX,cx+w); minZ=Math.min(minZ,cz-dd); maxZ=Math.max(maxZ,cz+dd);
    const hw=w/2, hd=dd/2;
    // gap content
    const mx=(prev.x+cx)/2, mz=(prev.z+cz)/2, my=Math.max(prev.top,top);
    for(let k=1;k<=3;k++){ const t=k/4; star(lerp(prev.x,cx,t), lerp(prev.top,top,t)+1.8+Math.sin(t*Math.PI)*(bigGap?2.5:1.1), lerp(prev.z,cz,t)); }
    if(!bigGap && R()<.12+d*.3) addEnemy('bronto',mx,my+2.6,mz,{axis:R()<.5?'x':'z',r:2.4,sp:1+R()*.6});
    if(bigGap && R()<.25+d*.6) addEnemy('gordo',mx,my+1.8,mz,{axis:'y',r:2,sp:1.2+R()*.6});
    // platform content
    if(!mv){
      if(hw>2.4 && R()<.18+d*.5) waddleOn(p,0,R()<.5?'x':'z');
      if(d>.15 && hw>2.6 && R()<.06+d*.3) addEnemy('gordo',cx,top+1.3,cz,{axis:R()<.5?'x':'z',r:Math.min(hw,hd)-.8,sp:1+R()});
      if(w>=5 && R()<.35) deco(cx+rr(-hw+1,hw-1), top, cz+rr(-hd+1,hd-1), rr(.7,1.2));
      star(cx, top+1.3, cz);
      sinceCp++;
      if(!last && sinceCp>=8){
        sinceCp=0; const cp={pos:new THREE.Vector3(cx,top+1.2,cz),on:false,flag:null}; checkpoints.push(cp); makeFlag(cp,top);
      }
    }
    if(last){
      waddleOn(p,-3,'z'); if(d>.2) waddleOn(p,3,'x');
      makeGoal(cx, top+2.3, cz);
    }
    prev = {x:cx,z:cz,top,w,d:dd};
  }
  backdrop(minX,maxX,minZ,maxZ);
  if(n===35) addSecretEntrance();
}
