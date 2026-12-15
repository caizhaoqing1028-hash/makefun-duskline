// Picks a run's differences from a scene's hand-made pool. Each pool entry is designed into the
// picture (a lamp gone from the pier, a shutter colour, a clock hand), carries a tier, and is kept
// only when its measured pixels pass the fairness bars. The seed shuffles the pool, the level's
// quota says how many bold, fair and subtle ones to take, and no two hit circles may touch.
import { circlesApart, unfairReason } from './fairButNotObvious.js';

/**
 * Choose `level.diffs` differences from `pool` (each already measured as `m`), filling the tier
 * quota first and then any tier, never two that overlap. Returns them in pool order.
 */
export function pickDifferences(pool, level, rng) {
  const fair = pool.filter((d) => d.m && !unfairReason(d.m));
  const order = fair.map((d) => ({ d, k: rng() })).sort((a, b) => a.k - b.k).map((e) => e.d);
  const chosen = [];
  const quota = { ...level.quota };
  const fits = (d) => chosen.every((c) => circlesApart(c.m, d.m));
  for (const d of order) {
    if (chosen.length >= level.diffs) break;
    if ((quota[d.tier] ?? 0) > 0 && fits(d)) {
      chosen.push(d);
      quota[d.tier] -= 1;
    }
  }
  for (const d of order) {
    if (chosen.length >= level.diffs) break;
    if (!chosen.includes(d) && fits(d)) chosen.push(d);
  }
  return pool.filter((d) => chosen.includes(d));
}
