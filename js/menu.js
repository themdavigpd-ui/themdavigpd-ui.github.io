/* js/menu.js - save slot, level select, star ratings and admin mode */
/* ============ save + level select ============ */
let save = SaveData.load();                  // from savedata.js
function persist(){ SaveData.save(save); }

// Admin passcode. Change this to your own. It is only a convenience gate in the page:
// anyone who can read the source code can see it.
const ADMIN_PASSCODE = 'puffball-admin';

let levelsFrom = 'start';

// Star rating for a level: 1 star for finishing, 2 for half the stars, 3 for all of them.
function ratingFor(c, t){ return t <= 0 ? 1 : (c >= t ? 3 : (c / t >= .5 ? 2 : 1)); }

// Called when a level is completed. Keeps the best result for that level.
function recordBest(n, c, t){
  const r = ratingFor(c, t);
  const prev = save.best[n];
  save.best[n] = { c: Math.max(c, prev ? prev.c : 0), t: t, r: Math.max(r, prev ? prev.r : 0) };
  persist();
}

// ★★☆ style rating for a level cell
function starsText(r){ return '★'.repeat(r) + '☆'.repeat(3 - r); }

function refreshAdminUI(){
  $('adminUnlockBtn').hidden = !save.admin;
  $('adminBtn').textContent = save.admin ? '🔑 Admin sign out' : '🔑 Admin sign in';
}

function unlockAllLevels(){
  save.unlocked = 100;
  persist();
  buildLevelGrid();
}

function toggleAdmin(){
  if(save.admin){
    if(confirm('Sign out of admin mode?')){ save.admin = false; persist(); }
  } else {
    const code = prompt('Admin passcode:');
    if(code === null) return;
    if(code === ADMIN_PASSCODE){ save.admin = true; persist(); }
    else alert('Wrong passcode.');
  }
  refreshAdminUI();
}

function buildLevelGrid(){
  const grid=$('grid'); grid.innerHTML='';
  // 📖 before Level 1: replays the opening intro, then returns to this list
  const book=document.createElement('button'); book.type='button'; book.className='lv';
  book.style.setProperty('--lvc', '#ff8fb8');
  book.innerHTML='<span>📖</span>'; book.title='Watch the intro';
  book.setAttribute('aria-label','Watch the intro');
  book.addEventListener('click', ()=>{
    $('levels').hidden=true;
    Intro.play(()=>{ $('levels').hidden=false; });
  });
  grid.appendChild(book);
  for(let i=1;i<=100;i++){
    const b=document.createElement('button'); b.type='button'; b.className='lv';
    const un = i<=save.unlocked;
    b.disabled = !un;
    const best = save.best[i];
    const rating = best ? best.r : 0;
    b.innerHTML = un
      ? '<span>'+i+'</span><small class="rate" title="Best stars">'+(starsText(rating))+'</small>'
      : '<span class="lock"></span>';
    const th = THEMES[Math.floor((i-1)/10)];
    b.style.setProperty('--lvc', th.ui); b.title = th.name + (best ? ' · best '+best.c+'/'+best.t+' stars' : '');
    b.setAttribute('aria-label', un ? 'Level '+i+', '+th.name+', '+rating+' stars' : 'Level '+i+', '+th.name+', locked');
    if(i===curLevel) b.classList.add('cur');
    b.addEventListener('click', ()=>chooseLevel(i));
    grid.appendChild(b);
  }
  $('unlockedN').textContent = save.unlocked;
  // total stars collected across all levels
  let total = 0, rated = 0;
  for(const k of Object.keys(save.best)){ total += save.best[k].c; rated++; }
  $('starSummary').textContent = '★ '+total+' stars collected · '+rated+' of 100 levels played';
  refreshAdminUI();
  const lg=$('legend');
  if(!lg.children.length) THEMES.forEach((t,k)=>{ const d=document.createElement('span'); d.innerHTML='<i style="background:'+t.ui+'"></i>'+(k*10+1)+'–'+(k*10+10)+' '+t.name; lg.appendChild(d); });
}
function openLevels(from){ levelsFrom=from; buildLevelGrid(); $(from).hidden=true; $('levels').hidden=false; }
function chooseLevel(i){
  if(i>save.unlocked) return;
  $('levels').hidden=true; $('start').hidden=true; $('pause').hidden=true;
  paused=false; duckMusic(false); started=true; startMusic();
  enterLevel(i, true);
}
function playLabel(){ $('playBtn').textContent = save.last>1 ? 'Continue · Level '+save.last : 'Play'; }

$('adminUnlockBtn').addEventListener('click', unlockAllLevels);
$('adminBtn').addEventListener('click', toggleAdmin);
window.addEventListener('keydown', e=>{
  if(e.ctrlKey && e.shiftKey && (e.key==='A' || e.key==='a')){ e.preventDefault(); toggleAdmin(); }
});
