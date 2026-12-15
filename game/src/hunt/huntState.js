// One scene's hunt: the rules of a level from first click to dawn or night. Taps find differences
// or miss; a miss pushes the dusk forward and breaks the combo; a lantern lights a circle and
// breaks the combo; the level ends when every difference is found (clear) or the dusk covers the
// whole picture (night). Pure state and numbers: no drawing, so tests run it in Node.
import { duskFraction, isDark } from '../pressure/timePressureInTheFrame.js';
import { lanternCircle, lanternTarget } from '../hints/hintThatBehaves.js';
import { COMBO_MAX, POINTS_DUSK, POINTS_LIT, POINTS_PER_SECOND_LEFT } from '../levels/setsThatRaiseTheDifficulty.js';

export const OUTCOME_CLEAR = 'clear';
export const OUTCOME_NIGHT = 'night';

/** A new hunt over `diffs` (each measured, with m.cx, m.cy, m.r) for `level`; `rng` places lantern circles. */
export function createHunt(level, diffs, rng) {
  return {
    level,
    diffs,
    from: level.from,
    t: 0,
    clock: 0,
    fraction: 0,
    found: new Map(),
    misses: [],
    lanterns: [],
    lanternsLeft: level.lanterns,
    combo: 0,
    bestCombo: 0,
    score: 0,
    litFinds: 0,
    duskFinds: 0,
    events: [],
    outcome: null,
    rng,
  };
}

export function remaining(hunt) {
  return hunt.diffs.length - hunt.found.size;
}

/** How many unfound differences the dusk has swallowed (dark, outside every lantern). */
export function swallowedCount(hunt) {
  let n = 0;
  for (const d of hunt.diffs) if (!hunt.found.has(d.id) && isDark(d.m.cx, d.m.cy, hunt.fraction, hunt.from, hunt.lanterns)) n += 1;
  return n;
}

/**
 * Let `dt` real seconds pass: the dusk advances, an event marks each moment it swallows another
 * unfound difference (never saying where), and night ends the hunt.
 */
export function advance(hunt, dt) {
  hunt.clock += dt;
  if (hunt.outcome) return;
  hunt.t += dt;
  hunt.fraction = duskFraction(hunt.t, hunt.level.dusk);
  noteSwallowed(hunt);
  if (hunt.fraction >= 1) finish(hunt, OUTCOME_NIGHT);
}

function noteSwallowed(hunt) {
  const n = swallowedCount(hunt);
  if (n > (hunt.swallowed ?? 0)) hunt.events.push({ type: 'swallowed', at: hunt.clock, count: n });
  hunt.swallowed = n;
}

/** The unfound difference whose hit circle holds scene point (x, y), nearest first, or null. */
export function differenceAt(hunt, x, y) {
  let best = null;
  let bestD = Infinity;
  for (const d of hunt.diffs) {
    if (hunt.found.has(d.id)) continue;
    const dist = Math.hypot(d.m.cx - x, d.m.cy - y);
    if (dist <= d.m.r && dist < bestD) {
      best = d;
      bestD = dist;
    }
  }
  return best;
}

/** A tap at scene point (x, y) on either picture. Returns the event it made. */
export function tap(hunt, x, y) {
  if (hunt.outcome) return null;
  const d = differenceAt(hunt, x, y);
  if (d) {
    const lit = !isDark(d.m.cx, d.m.cy, hunt.fraction, hunt.from, hunt.lanterns);
    hunt.combo = Math.min(COMBO_MAX, hunt.combo + 1);
    hunt.bestCombo = Math.max(hunt.bestCombo, hunt.combo);
    const points = (lit ? POINTS_LIT : POINTS_DUSK) * hunt.combo;
    hunt.score += points;
    if (lit) hunt.litFinds += 1;
    else hunt.duskFinds += 1;
    hunt.found.set(d.id, { at: hunt.clock, lit, points, combo: hunt.combo, order: hunt.found.size + 1 });
    const ev = { type: 'find', at: hunt.clock, x: d.m.cx, y: d.m.cy, r: d.m.r, lit, points, combo: hunt.combo, id: d.id, label: d.label };
    hunt.events.push(ev);
    hunt.swallowed = swallowedCount(hunt);
    if (remaining(hunt) === 0) finish(hunt, OUTCOME_CLEAR);
    return ev;
  }
  const near = hunt.diffs.find((f) => hunt.found.has(f.id) && Math.hypot(f.m.cx - x, f.m.cy - y) <= f.m.r);
  if (near) {
    const ev = { type: 'again', at: hunt.clock, x, y };
    hunt.events.push(ev);
    return ev;
  }
  const penalty = hunt.level.missPenalty;
  hunt.t += penalty;
  hunt.fraction = duskFraction(hunt.t, hunt.level.dusk);
  hunt.combo = 0;
  hunt.misses.push({ x, y, at: hunt.clock, t: hunt.t });
  const ev = { type: 'miss', at: hunt.clock, x, y, penalty };
  hunt.events.push(ev);
  noteSwallowed(hunt);
  if (hunt.fraction >= 1) finish(hunt, OUTCOME_NIGHT);
  return ev;
}

/** Light a lantern. Returns its event, or a refusal event (no lanterns, nothing to light). */
export function useLantern(hunt) {
  if (hunt.outcome) return null;
  if (hunt.lanternsLeft <= 0) {
    const ev = { type: 'noLantern', at: hunt.clock };
    hunt.events.push(ev);
    return ev;
  }
  const d = lanternTarget(hunt);
  if (!d) return null;
  const circle = lanternCircle(d, hunt.rng);
  hunt.lanterns.push({ ...circle, at: hunt.clock });
  hunt.lanternsLeft -= 1;
  hunt.combo = 0;
  const ev = { type: 'lantern', at: hunt.clock, ...circle };
  hunt.events.push(ev);
  hunt.swallowed = swallowedCount(hunt);
  return ev;
}

function finish(hunt, outcome) {
  hunt.outcome = outcome;
  hunt.fraction = Math.min(1, hunt.fraction);
  const left = Math.max(0, hunt.level.dusk - hunt.t);
  hunt.bonus = outcome === OUTCOME_CLEAR ? Math.round(left) * POINTS_PER_SECOND_LEFT : 0;
  hunt.score += hunt.bonus;
  hunt.stars = starsFor(hunt);
  hunt.events.push({ type: outcome, at: hunt.clock });
}

/**
 * Three stars, one each for: every difference found before night; at least 70% of them found in
 * daylight; at most one misclick.
 */
export function starsFor(hunt) {
  const all = remaining(hunt) === 0;
  const daylight = hunt.litFinds >= Math.ceil(hunt.diffs.length * 0.7);
  const careful = hunt.misses.length <= 1;
  return { all, daylight, careful, count: (all ? 1 : 0) + (all && daylight ? 1 : 0) + (all && careful ? 1 : 0) };
}
