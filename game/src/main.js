// DUSKLINE boot and loop. The rules come first: the dusk's time pressure, the lantern hint, the
// hunt, the find marks, the fairness of each difference and the sets of levels; then the scenes,
// the screens and the input. Screens: map → intro → play ⇄ paused → result.
//
// ?shot=cover|hint|hard|result&seed=N stages that moment with the real rules (shots/stagedShots.js)
// instead of running the game, paints it and sets window.__shotReady for a screenshot.
import { duskWarning } from './pressure/timePressureInTheFrame.js';
import { lanternTarget } from './hints/hintThatBehaves.js';
import { advance, createHunt, tap, useLantern } from './hunt/huntState.js';
import { unfairReason } from './differences/fairButNotObvious.js';
import { pickDifferences } from './differences/differencesHiddenByDesign.js';
import { drawDusk } from './pressure/duskLayer.js';
import { drawFoundMarks } from './feel/markThatSatisfies.js';
import { drawRemainingCounter } from './hud/remainingCounter.js';
import { LEVELS } from './levels/setsThatRaiseTheDifficulty.js';
import { SCENES } from './scenes/scenesWorthStudying.js';
import { prepareScene } from './hunt/prepareScene.js';
import { drawPlay } from './render/playView.js';
import { VIEW_H, VIEW_W } from './render/layout.js';
import { drawIntroCard, drawPauseCard, drawResultCard } from './screens/cards.js';
import { cardAt, drawSceneMap } from './screens/sceneMap.js';
import { createInput } from './input/mouseAndKeys.js';
import { sound, toggleMute } from './feel/sound.js';
import { loadProgress, recordResult, saveProgress, unlockedUpTo } from './save/progress.js';
import { stageShot } from './shots/stagedShots.js';
import { loadRenderedScenes } from './art/renderedScenes.js';

// Kept reachable for the outline and for console checks (window.duskline).
const rules = { duskWarning, lanternTarget, drawDusk, drawFoundMarks, unfairReason, pickDifferences, drawRemainingCounter, SCENES };

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function announce(text) {
  status.textContent = text;
}

function runShot(name, seed) {
  fitCanvas();
  const staged = stageShot(name, seed);
  const paint = () => {
    staged.draw(ctx);
    window.__shotReady = true;
  };
  requestAnimationFrame(() => requestAnimationFrame(paint));
}

function runGame(seedParam) {
  fitCanvas();
  window.addEventListener('resize', fitCanvas);
  const input = createInput(canvas);
  let progress = loadProgress();
  let screen = 'map';
  let selected = Math.min(unlockedUpTo(progress), LEVELS.length - 1);
  let prep = null;
  let hunt = null;
  let runSeed = seedParam;
  let last = performance.now();
  window.duskline = { rules, get hunt() { return hunt; }, get prep() { return prep; } };

  function startScene(index) {
    if (index > unlockedUpTo(progress) || index >= LEVELS.length) return;
    selected = index;
    runSeed = seedParam ?? Math.floor(Math.random() * 1e9);
    prep = prepareScene(index, runSeed);
    hunt = createHunt(prep.level, prep.diffs, prep.huntRng());
    screen = 'intro';
    announce(`Scene ${index + 1}, ${prep.scene.name}: ${prep.diffs.length} differences. Click or press Space to start.`);
  }

  function handleTap(sceneX, sceneY) {
    const ev = tap(hunt, sceneX, sceneY);
    if (!ev) return;
    if (ev.type === 'find') {
      sound.find(ev.combo, ev.lit);
      announce(`Found: ${ev.label}. ${hunt.diffs.length - hunt.found.size} left.`);
    } else if (ev.type === 'miss') {
      sound.miss();
      announce(`Miss. The dusk moves ${ev.penalty} seconds on.`);
    }
    checkEnd();
  }

  function checkEnd() {
    if (!hunt.outcome || screen === 'result') return;
    screen = 'result';
    progress = recordResult(progress, prep.index, hunt);
    saveProgress(progress);
    if (hunt.outcome === 'clear') sound.clear();
    else sound.night();
    announce(hunt.outcome === 'clear' ? `Scene clear. ${hunt.stars.count} stars. Score ${hunt.score}.` : `Night fell. ${hunt.found.size} of ${hunt.diffs.length} found.`);
  }

  function handle(actions) {
    for (const a of actions) {
      if (a.type === 'mute') toggleMute();
      if (screen === 'map') {
        if (a.type === 'point') {
          const i = cardAt(a.x, a.y);
          if (i >= 0) startScene(i);
        } else if (a.type === 'scene') startScene(a.index);
        else if (a.type === 'move') selected = Math.max(0, Math.min(LEVELS.length - 1, selected + a.dx + a.dy * 3));
        else if (a.type === 'confirm' || a.type === 'tap') startScene(selected);
      } else if (screen === 'intro') {
        if (a.type === 'point' || a.type === 'tap' || a.type === 'confirm') screen = 'play';
        else if (a.type === 'back') screen = 'map';
      } else if (screen === 'play') {
        if (a.type === 'point' && a.scene) handleTap(a.scene.x, a.scene.y);
        else if (a.type === 'tap' && input.state.cursor) handleTap(input.state.cursor.x, input.state.cursor.y);
        else if (a.type === 'lantern') {
          const ev = useLantern(hunt);
          if (ev?.type === 'lantern') {
            sound.lantern();
            announce('Lantern lit: one difference is inside the circle.');
          }
        } else if (a.type === 'pause' || a.type === 'back') screen = 'paused';
      } else if (screen === 'paused') {
        if (a.type === 'pause' || a.type === 'tap' || a.type === 'confirm' || a.type === 'point') screen = 'play';
        else if (a.type === 'back') screen = 'map';
      } else if (screen === 'result') {
        if (a.type === 'confirm' && hunt.outcome === 'clear' && prep.index + 1 < LEVELS.length) startScene(prep.index + 1);
        else if (a.type === 'replay' || (a.type === 'confirm' && hunt.outcome !== 'clear')) startScene(prep.index);
        else if (a.type === 'back' || (a.type === 'confirm' && prep.index + 1 >= LEVELS.length)) {
          selected = Math.min(unlockedUpTo(progress), LEVELS.length - 1);
          screen = 'map';
        }
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    handle(input.take());
    if (screen === 'play' || screen === 'result') {
      advance(hunt, screen === 'play' ? dt : 0);
      if (screen === 'result') hunt.clock += dt;
      checkEnd();
    }
    if (screen === 'map') drawSceneMap(ctx, progress.stars, unlockedUpTo(progress), selected);
    else {
      drawPlay(ctx, prep, hunt, input.state);
      if (screen === 'intro') drawIntroCard(ctx, prep);
      else if (screen === 'paused') drawPauseCard(ctx);
      else if (screen === 'result') drawResultCard(ctx, prep, hunt, progress.stars);
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === 'play') screen = 'paused';
  });
  announce('DUSKLINE. Pick a scene: click a card or press 1 to 6.');
  requestAnimationFrame(frame);
}

const params = new URLSearchParams(window.location.search);
const seedArg = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedArg) ? seedArg : null;
const shot = params.get('shot');
// The 3D scene's pictures load first; then the game (or the staged screenshot) starts.
loadRenderedScenes(SCENES).then(() => {
  if (shot) runShot(shot, seed ?? 1);
  else runGame(seed);
});
