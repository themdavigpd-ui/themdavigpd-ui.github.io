/* savedata.js - progress saving for Puffball Sky Run.
   index.html loads this before the game scripts and uses window.SaveData.
   Progress is stored in this browser's localStorage. */
(function(){
  const KEY = 'puffballSkyRun.v1';
  const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
  const defaults = () => ({ unlocked:1, last:1, secret:false, introSeen:false, admin:false, best:{} });

  // Returns a clean save object, falling back to defaults on any problem.
  function load(){
    const d = defaults();
    try{
      const sv = JSON.parse(localStorage.getItem(KEY) || 'null');
      if(sv && Number.isFinite(sv.unlocked)){
        d.unlocked = clamp(Math.floor(sv.unlocked), 1, 100);
        d.last = clamp(Math.floor(sv.last || 1), 1, d.unlocked);
        d.secret = !!sv.secret;          // true once the Starfield has been found
        d.introSeen = !!sv.introSeen;    // true once the opening cutscene has played
        d.admin = !!sv.admin;            // admin mode (see js/menu.js)
        if(sv.best && typeof sv.best === 'object'){
          for(const k of Object.keys(sv.best)){
            const n = +k, v = sv.best[k];
            if(Number.isInteger(n) && n >= 1 && n <= 100 && v && Number.isFinite(v.c)){
              d.best[n] = { c: Math.max(0, v.c|0), t: Math.max(0, (v.t|0)), r: clamp(v.r|0, 0, 3) };
            }
          }
        }
      }
    }catch(e){}
    return d;
  }

  function save(data){
    try{ localStorage.setItem(KEY, JSON.stringify(data)); }catch(e){}
  }

  function reset(){
    try{ localStorage.removeItem(KEY); }catch(e){}
    return defaults();
  }

  window.SaveData = { KEY, load, save, reset };
})();
