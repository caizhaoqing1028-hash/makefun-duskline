// The dusk line. It starts at one side of the picture and sweeps to the other over the level's
// daylight; a misclick pushes it forward. Everything behind the line is dark, except inside a
// lantern's circle. This module answers where the line is, what is dark, when a point goes dark and
// which unfound differences the dusk reaches in the next few seconds.
/** The picture's width in scene pixels (core/sceneSize.js holds the same number). */
const SCENE_W = 800;
import { WARNING_SECONDS } from '../levels/setsThatRaiseTheDifficulty.js';

/** The fraction of the picture the dusk covers at time t of a daylight of `dusk` seconds. */
export function duskFraction(t, dusk) {
  return Math.max(0, Math.min(1, t / dusk));
}

/** The x of the dusk line in scene pixels: dark lies west of it (from west) or east of it (from east). */
export function duskLineX(fraction, from) {
  return from === 'west' ? fraction * SCENE_W : SCENE_W * (1 - fraction);
}

/** True when the dusk covers scene x at this fraction (lanterns aside). */
export function behindLine(x, fraction, from) {
  const lx = duskLineX(fraction, from);
  return from === 'west' ? x < lx : x > lx;
}

/** True when point (x, y) is dark: behind the line and in no lantern's circle. */
export function isDark(x, y, fraction, from, lanterns) {
  if (!behindLine(x, fraction, from)) return false;
  return !lanterns.some((l) => Math.hypot(l.x - x, l.y - y) < l.r);
}

/** Seconds from time t until the line reaches scene x (0 if it already has). */
export function secondsUntilDark(x, t, dusk, from) {
  const at = from === 'west' ? (x / SCENE_W) * dusk : (1 - x / SCENE_W) * dusk;
  return Math.max(0, at - t);
}

/**
 * The warning the HUD shows: how many unfound differences the dusk reaches within the warning
 * window, how soon the first of them goes dark, and how many are already dark.
 */
export function duskWarning(hunt) {
  let soon = 0;
  let first = Infinity;
  let dark = 0;
  let next = Infinity;
  for (const d of hunt.diffs) {
    if (hunt.found.has(d.id)) continue;
    if (isDark(d.m.cx, d.m.cy, hunt.fraction, hunt.from, hunt.lanterns)) {
      dark += 1;
      continue;
    }
    if (hunt.lanterns.some((l) => Math.hypot(l.x - d.m.cx, l.y - d.m.cy) < l.r)) continue;
    const s = secondsUntilDark(d.m.cx, hunt.t, hunt.level.dusk, hunt.from);
    if (s <= WARNING_SECONDS) {
      soon += 1;
      first = Math.min(first, s);
    } else next = Math.min(next, s);
  }
  return { soon, first, dark, next };
}

/** The HUD sentence for the warning. */
export function warningText(w) {
  if (w.soon > 0) return `DUSK IN ${Math.max(1, Math.ceil(w.first))}s · ${w.soon} STILL HIDDEN IN ITS PATH`;
  if (w.dark > 0) return `${w.dark} SWALLOWED BY DUSK · HALF POINTS · LANTERN RESCUES`;
  if (Number.isFinite(w.next)) return `LIGHT HOLDS · NEXT HIDDEN ONE GOES DARK IN ${Math.ceil(w.next)}s`;
  return 'LIGHT HOLDS';
}
