// The four screenshot moments, each played with the real rules from a fresh hunt (taps, misses,
// lanterns and the passing of time through huntState), so a frame shows what a real hunt looks
// like and the same seed always gives the same frame.
//   cover  - Lantern Harbour mid-hunt: finds in daylight and one at dusk, the dusk on the sea,
//            unfound differences in the strip it reaches next.
//   hint   - Fruit Market: a lantern just lit in the dark, rescuing a swallowed difference.
//   hard   - Toymaker's Attic, 9 differences: a misclick just pushed the shadow.
//   result - Hilltop Station cleared: stars, daylight and dusk finds, misses and the scene path.
//   map    - the six scenes, each set hiding more differences in less daylight.
import { advance, createHunt, tap, useLantern } from '../hunt/huntState.js';
import { prepareScene } from '../hunt/prepareScene.js';
import { drawPlay } from '../render/playView.js';
import { drawResultCard } from '../screens/cards.js';
import { drawSceneMap } from '../screens/sceneMap.js';
import { duskLineX, secondsUntilDark } from '../pressure/timePressureInTheFrame.js';

const STEP = 1 / 60;

function runTo(hunt, clock) {
  while (hunt.clock + STEP <= clock && !hunt.outcome) advance(hunt, STEP);
}

function tapDiff(hunt, d) {
  return tap(hunt, d.m.cx + 3, d.m.cy - 2);
}

/** A point at least `gap` scene pixels from every difference: where a careless click lands. */
function emptyPoint(hunt, nearX, gap = 95) {
  let best = { x: 400, y: 300 };
  let bestScore = -Infinity;
  for (let x = 40; x < 780; x += 20) {
    for (let y = 60; y < 560; y += 20) {
      const clear = Math.min(...hunt.diffs.map((d) => Math.hypot(d.m.cx - x, d.m.cy - y)));
      if (clear < gap) continue;
      const score = -Math.abs(x - nearX) - Math.abs(y - 300) * 0.3;
      if (score > bestScore) {
        bestScore = score;
        best = { x, y };
      }
    }
  }
  return best;
}

/** Unfound differences ordered from the lit side (farthest from the dusk) to the dark side. */
function lightFirst(hunt) {
  const left = hunt.diffs.filter((d) => !hunt.found.has(d.id));
  return left.sort((a, b) => (hunt.from === 'west' ? b.m.cx - a.m.cx : a.m.cx - b.m.cx));
}

/** Advance until the dusk clock (hunt.t, which misses push) reaches t. */
function runToDusk(hunt, t) {
  while (hunt.t + STEP <= t && !hunt.outcome) advance(hunt, STEP);
}

/**
 * The hunt at the moment of the main choice: two unfound differences in the strip the dusk reaches
 * within ten seconds, one more far off in the light. The others were found, most in daylight before
 * the line passed them, one after (at half points), with one misclick on the way.
 */
function cover(seed) {
  const prep = prepareScene(5, seed);
  const hunt = createHunt(prep.level, prep.diffs, prep.huntRng());
  const D = hunt.level.dusk;
  const darkAt = (d) => secondsUntilDark(d.m.cx, 0, D, hunt.from);
  const sorted = [...hunt.diffs].sort((a, b) => darkAt(a) - darkAt(b));
  let k = -1;
  let snap = 0;
  for (let i = 2; i < sorted.length - 2; i += 1) {
    const ts = darkAt(sorted[i]) - 5.5;
    if (darkAt(sorted[i + 1]) - ts > 9.5 || ts < 30 || ts > 80) continue;
    if (k < 0 || Math.abs(ts - 48) < Math.abs(snap - 48)) {
      k = i;
      snap = ts;
    }
  }
  if (k < 0) {
    k = Math.min(3, sorted.length - 3);
    snap = darkAt(sorted[k]) - 5.5;
  }
  const unfound = new Set([sorted[k], sorted[k + 1], sorted[sorted.length - 1]]);
  const dusked = sorted[0];
  const early = sorted.filter((d) => !unfound.has(d) && d !== dusked && darkAt(d) < snap);
  const late = sorted.filter((d) => !unfound.has(d) && d !== dusked && darkAt(d) >= snap);
  const lastLit = late.pop();
  const plan = [];
  let t = 3;
  for (const d of early) {
    plan.push({ t, d });
    t += 3.2;
    if (plan.length === 2) {
      plan.push({ t, miss: true });
      t += hunt.level.missPenalty + 2.5;
    }
  }
  for (const d of late) {
    plan.push({ t, d });
    t += 3.2;
  }
  if (!plan.some((p) => p.miss)) plan.push({ t: Math.min(t, snap - 6), miss: true });
  plan.push({ t: Math.max(darkAt(dusked) + 1, snap - 3), d: dusked });
  if (lastLit) plan.push({ t: snap - 0.35, d: lastLit });
  plan.sort((a, b) => a.t - b.t);
  for (const p of plan) {
    runToDusk(hunt, p.t);
    if (p.miss) {
      const e = emptyPoint(hunt, 200);
      tap(hunt, e.x, e.y);
    } else tapDiff(hunt, p.d);
  }
  runToDusk(hunt, snap);
  const target = sorted[k];
  const cursor = { x: target.m.cx - 60, y: target.m.cy + 40 };
  return { prep, hunt, view: { cursor, keyboard: false, noCallout: true } };
}

function hint(seed) {
  const prep = prepareScene(1, seed);
  const hunt = createHunt(prep.level, prep.diffs, prep.huntRng());
  const order = lightFirst(hunt);
  runTo(hunt, 7);
  tapDiff(hunt, order[0]);
  runTo(hunt, 15);
  tapDiff(hunt, order[1]);
  runTo(hunt, 26);
  tapDiff(hunt, order[2]);
  runTo(hunt, 52);
  useLantern(hunt);
  runTo(hunt, 53.1);
  const l = hunt.lanterns[0];
  return { prep, hunt, view: { cursor: l ? { x: l.x - 20, y: l.y + 10 } : null, keyboard: true } };
}

function hard(seed) {
  const prep = prepareScene(4, seed);
  const hunt = createHunt(prep.level, prep.diffs, prep.huntRng());
  const order = lightFirst(hunt);
  [6, 12, 17, 23, 30].forEach((t, i) => {
    runTo(hunt, t);
    tapDiff(hunt, order[i]);
  });
  runTo(hunt, 33);
  const p = emptyPoint(hunt, duskLineX(hunt.fraction, hunt.from) + (hunt.from === 'west' ? 120 : -120));
  tap(hunt, p.x, p.y);
  runTo(hunt, 33.45);
  return { prep, hunt, view: { cursor: p, keyboard: false } };
}

function result(seed) {
  const prep = prepareScene(3, seed);
  const hunt = createHunt(prep.level, prep.diffs, prep.huntRng());
  const order = lightFirst(hunt);
  const times = [5, 9, 14, 19, 26, 33, 41];
  order.slice(0, 7).forEach((d, i) => {
    runTo(hunt, times[i]);
    tapDiff(hunt, d);
    if (i === 3) {
      runTo(hunt, times[i] + 2);
      const p = emptyPoint(hunt, 400);
      tap(hunt, p.x, p.y);
    }
  });
  runTo(hunt, 62);
  const last = hunt.diffs.find((d) => !hunt.found.has(d.id));
  if (last) tapDiff(hunt, last);
  runTo(hunt, hunt.clock + 1.5);
  const progress = [3, 3, 2, hunt.stars.count];
  return { prep, hunt, view: { cursor: null, keyboard: false, noCallout: true }, progress };
}

/** The scene map after five scenes cleared: six sets side by side, each hiding more. */
function map() {
  return { mapOnly: true, stars: [3, 3, 2, 3, 2], unlocked: 5, selected: 5 };
}

const STAGES = { cover, hint, hard, result, map };

/** Stage the named moment; returns something with draw(ctx). */
export function stageShot(name, seed) {
  const s = (STAGES[name] ?? cover)(seed);
  return {
    ...s,
    draw(ctx) {
      if (s.mapOnly) {
        drawSceneMap(ctx, s.stars, s.unlocked, s.selected);
        return;
      }
      drawPlay(ctx, s.prep, s.hunt, s.view);
      if (name === 'result') drawResultCard(ctx, s.prep, s.hunt, s.progress);
    },
  };
}
