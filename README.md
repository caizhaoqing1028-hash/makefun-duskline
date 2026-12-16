# DUSKLINE

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/caizhaoqing1028-hash/makefun-duskline/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/caizhaoqing1028-hash/makefun-duskline/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot the difference game where **the sun sets across both pictures**. A line of dusk sweeps over
the two near-identical scenes; a difference the dusk has swallowed is still there but dim, and worth
half. Hunt the strip the dusk reaches next, or take the easy finds in the light?

- **Six original 3D scenes**: Lighthouse Cove, Fruit Market Lane, Glasshouse Garden, Hilltop
  Station, Toymaker's Attic and Lantern Harbour Festival, each built from primitives and rendered
  by our own Blender script (`art/render.py`: materials, sun and soft shadows; it renders the
  original picture and one picture per difference). No downloaded models or textures.
- **Differences hidden by design** in the scenes' own objects (a missing chimney, a sail stripe, a
  clock hand, a lemon turned lime, a mirrored wheelbarrow): 108 designed into the pools, 5 to 10 picked a run
  by seed. Every one is measured from the pixels (size, contrast, hit circle) and dropped if unfair.
- **Sets that raise the difficulty**: more differences, more subtle ones, less daylight per
  difference, fewer lanterns and a bigger misclick penalty, scene by scene.
- **Lantern hint**: lights a circle that holds one unfound difference and keeps it lit for good;
  costs a lantern and the combo.
- **Misclick**: the dusk jumps forward (`SHADOW +5s`) and the combo breaks.
- Rings pop on both pictures with sparks and points; green in daylight, magenta at dusk.

## Play

Open `game/index.html` from any static server (`node tools/serve.mjs`, then
http://localhost:8137/game/). Mouse: click a difference on either picture. Keyboard: arrows/WASD
move the cursor (Shift for big steps), Space marks, H lantern, P pause, Enter next, Esc map, R replay,
M mute, 1–6 pick a scene. No build step, no network.

## Layout

```
game/src/main.js                       boot, screens and loop
game/src/pressure/                     the dusk line (timePressureInTheFrame.js) and its drawing (duskLayer.js)
game/src/hints/hintThatBehaves.js      the lantern
game/src/hunt/                         a level's rules (huntState.js) and setup (prepareScene.js)
game/src/differences/                  kinds, fairness measure, seeded picking
game/src/levels/setsThatRaiseTheDifficulty.js
game/src/feel/                         find mark, miss feedback, synthesized sound
game/src/hud/                          counter, top bar, dusk bar, messages
game/src/scenes/                       the six scenes and their difference pools
game/src/art/                          rendered-scene loading, plus the painted prop library
art/render.py                          the Blender script that builds and renders the 3D scenes
game/src/screens/  input/  save/  shots/  render/  core/
```

## Tests

- `node --test tests/rules.test.mjs`: hunt rules, dusk geometry, lantern, levels, pools, picking.
- `node tools/run-pixel-tests.mjs` (with the dev server on): for every scene and six seeds, the set
  size, fairness, no overlapping hit circles, the panels differ only inside declared differences,
  seeded repeatability, and that tapping every difference clears the scene.
- `node tools/shoot.mjs`: the four screenshots, real headless-Chrome renders of `?shot=` scenes.

## Hand-in

`main.ts` copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the kit's
`vendor/makefun-game.ts` (unchanged). MIT licensed.

## Run it

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
