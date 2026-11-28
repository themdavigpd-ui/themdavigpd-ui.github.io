/* levels/level1.js - level 1: the hand-built tutorial */
/* ---- level 1: hand-built tutorial ---- */
function buildLevel1(){
  const START = plat(0,0,0,16,16);
  plat(0,1,14,6,6); plat(0,2.5,22,5,5); plat(6,4,28,5,5);
  const S4 = plat(14,5,30,7,7);
  plat(24.5,5,30,4,4,{move:{axis:'x',range:2.5,speed:.8}});
  const S5 = plat(33,6,30,6,6);
  plat(40.5,9.5,30,4,4);
  const S7 = plat(48,12,30,9,9);
  const S8 = plat(68,12,30,8,8);
  const S9 = plat(84,10,30,8,8);
  const GP = plat(98,14,30,12,12);
  [[-5,0,-5,1.1],[6,0,-6,1],[-6,0,6,.9],[7,0,5,1.2]].forEach(a=>deco(...a));
  deco(2,1,16,.8); deco(-1.5,2.5,23.5,.7); deco(16,5,32,1); deco(34.5,6,32,.9); deco(46,12,33,1.1);
  deco(92,14,26,1.2); deco(103,14,35,1.1); deco(86,10,33,.9);
  backdrop(0,110,-10,50);
  checkpoints.push({pos:new THREE.Vector3(0,1,-3), on:true, flag:null},
                   {pos:new THREE.Vector3(14,6.2,30), on:false, flag:null},
                   {pos:new THREE.Vector3(48,13.2,30), on:false, flag:null});
  makeFlag(checkpoints[1], 5); makeFlag(checkpoints[2], 12);
  hints.push({x:0,z:0,r:9,y:0,text:'WASD to move. Space to jump.'},
    {x:33,z:30,r:6,y:6,text:'Tap Space again in mid-air to float up like a balloon!'},
    {x:48,z:30,r:6,y:12,text:'Hold J or Shift to inhale enemies. Then K spits a star.'},
    {x:68,z:30,r:6,y:12,text:'Float across the gap. Dodge the spiky Gordos!'});
  waddleOn(START,0,'x');
  addEnemy('waddle',-4,.42,6,{axis:'z',min:2,max:7});
  addEnemy('waddle',4,.42,-2,{axis:'x',min:2,max:7});
  waddleOn(S4,0,'x'); waddleOn(S5,0,'x');
  addEnemy('bronto',36.5,9.5,30,{axis:'z',r:3,sp:1.2});
  waddleOn(S7,-1.5,'x'); waddleOn(S7,2,'z');
  addEnemy('gordo',48,14,28,{axis:'z',r:5,sp:1.1});
  addEnemy('bronto',57,14.5,28,{axis:'x',r:3,sp:1.3});
  addEnemy('bronto',60.5,16.5,32,{axis:'z',r:3,sp:1.0});
  addEnemy('gordo',62,14.5,30,{axis:'y',r:2.4,sp:1.4});
  addEnemy('gordo',55,13.5,31,{axis:'y',r:1.8,sp:1.8});
  waddleOn(S8,0,'z'); waddleOn(S9,0,'x');
  addEnemy('bronto',90,13,30,{axis:'z',r:4,sp:1.1});
  waddleOn(GP,-3,'z'); waddleOn(GP,3,'x');
  for(let i=0;i<5;i++) star(-4+i*2,1.2,i<3?-1:-6+i);
  [[0,2.3,14],[0,3.9,22],[6,5.4,28],[14,6.4,28],[24.5,6.4,30],[33,7.4,32],[40.5,11,30],[48,13.5,26],[46,13.5,33]].forEach(a=>star(...a));
  for(let i=0;i<8;i++){ const t=i/7; star(56+t*8, 14.5+Math.sin(t*Math.PI)*3.2, 30); }
  [[68,13.4,28],[68,13.4,32],[84,11.4,30],[90,15.4,28],[96,15.4,36],[102,15.4,26]].forEach(a=>star(...a));
  makeGoal(100,16.3,30);
}

