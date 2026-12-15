// The lantern, the game's hint. It never points at a difference: it lights a circle that holds one
// unfound difference somewhere inside it, and the circle stays lit (no dusk) for the rest of the
// scene. It chooses the difference most in need: one already swallowed by the dusk first, else the
// one the dusk reaches soonest. It costs a lantern and resets the combo, and does nothing (no cost)
// when none are left or nothing is hidden.
import { isDark, secondsUntilDark } from '../pressure/timePressureInTheFrame.js';
import { LANTERN_RADIUS } from '../levels/setsThatRaiseTheDifficulty.js';

/** The unfound difference a lantern would light now, or null. */
export function lanternTarget(hunt) {
  let best = null;
  let bestKey = Infinity;
  for (const d of hunt.diffs) {
    if (hunt.found.has(d.id)) continue;
    if (hunt.lanterns.some((l) => Math.hypot(l.x - d.m.cx, l.y - d.m.cy) < l.r - d.m.r)) continue;
    const dark = isDark(d.m.cx, d.m.cy, hunt.fraction, hunt.from, hunt.lanterns);
    const key = dark ? -1000 + d.m.cx * 0.001 : secondsUntilDark(d.m.cx, hunt.t, hunt.level.dusk, hunt.from);
    if (key < bestKey) {
      bestKey = key;
      best = d;
    }
  }
  return best;
}

/**
 * Where the lantern's circle goes for difference d: off-centre by a fixed, seeded amount so the
 * difference is somewhere in the circle but not at its middle, and kept inside the picture.
 */
export function lanternCircle(d, rng) {
  const r = Math.max(LANTERN_RADIUS, d.m.r + 30);
  const reach = r - d.m.r - 6;
  const a = rng() * Math.PI * 2;
  const k = 0.35 + rng() * 0.45;
  const x = Math.max(r * 0.5, Math.min(800 - r * 0.5, d.m.cx + Math.cos(a) * reach * k));
  const y = Math.max(r * 0.5, Math.min(600 - r * 0.5, d.m.cy + Math.sin(a) * reach * k));
  return { x, y, r, target: d.id };
}
