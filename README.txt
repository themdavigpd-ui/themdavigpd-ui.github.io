PUFFBALL SKY RUN - project layout

index.html            page + loader (loads the game files in order)
savedata.js           save data (progress, secret found, intro seen)

assets/
  images/             textures: kirby_tex0.png (Kirby atlas), kirby_angry.png (angry Kirby),
                      dedede_tex0-3.png (King Dedede textures)
  models/             kirby_b64.js, king_dedede_b64.js (rigged model, base64 glTF)
  animations/         King Dedede clips, JSON in .animation format:
                      idle, walk, hammer_swing, jump, hurt, inhale, defeat

audio/
  music.js            synthesized music, one tune per world
  sounds.js           sound effect synthesizer

js/                   engine, world, themes, Kirby, player, HUD, enemies, collectibles,
                      effects, physics/update, warp cinematic, loop, menu, flow, Dedede
levels/
  level1.js           level 1 (hand-built tutorial)
  generated.js        levels 2-99 (seeded generator)
  levels.js           picks the builder for each level
  level35_starfield.js  secret: the Starfield (hidden under level 35's start)
  level100_boss.js    level 100: King Dedede boss arena
scenes/
  intro.js            opening cutscene (plays once before level 1)

HOW TO RUN
The animation files are loaded with fetch(), so open the game through a local web server,
not by double-clicking index.html:
    cd puffball
    python3 -m http.server 8000
then open http://localhost:8000
