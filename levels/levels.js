/* levels/levels.js - picks the builder for each level */
// level 1 = tutorial, level 100 = King Dedede's arena, the rest = generated
function buildLevel(n){ clearLevel(); if(n===1) buildLevel1(); else if(n===100) buildBossArena(); else buildGenerated(n); }


