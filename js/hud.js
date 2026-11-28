/* js/hud.js - HUD and toasts */
/* ============ HUD ============ */
const heartsEl=$('hearts');
for(let i=0;i<MAXHP;i++){ const d=document.createElement('div'); d.className='heart'; heartsEl.appendChild(d); }
function hud(){
  [...heartsEl.children].forEach((h,i)=>h.classList.toggle('off', i>=P.hp));
  $('starN').textContent = stars+' / '+starTotal;
  const a=$('ability');
  a.classList.toggle('on', !!P.full || P.floating);
  a.textContent = P.full ? 'Full! K = spit star · L = swallow' : (P.floating ? 'Floating · K = puff air' : '');
}
let toastT=0;
function toast(t){ const el=$('toast'); el.textContent=t; el.classList.add('on'); toastT=1.6; }
function setHint(t){ const el=$('hint'); if(t){ el.textContent=t; el.classList.add('on'); } else el.classList.remove('on'); }

