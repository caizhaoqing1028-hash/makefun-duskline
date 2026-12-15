// The six scenes in order. Each later set hides more differences, more of them subtle, gives the
// dusk less time per difference, fewer lanterns and a bigger misclick penalty.

export const LEVELS = [
  { scene: 'cove', diffs: 5, dusk: 100, lanterns: 3, missPenalty: 4, from: 'west', quota: { bold: 2, fair: 2, subtle: 1 } },
  { scene: 'market', diffs: 6, dusk: 102, lanterns: 3, missPenalty: 5, from: 'east', quota: { bold: 2, fair: 3, subtle: 1 } },
  { scene: 'glasshouse', diffs: 7, dusk: 106, lanterns: 3, missPenalty: 5, from: 'west', quota: { bold: 2, fair: 3, subtle: 2 } },
  { scene: 'station', diffs: 8, dusk: 110, lanterns: 2, missPenalty: 6, from: 'east', quota: { bold: 2, fair: 3, subtle: 3 } },
  { scene: 'attic', diffs: 9, dusk: 115, lanterns: 2, missPenalty: 6, from: 'west', quota: { bold: 1, fair: 4, subtle: 4 } },
  { scene: 'festival', diffs: 10, dusk: 120, lanterns: 2, missPenalty: 7, from: 'east', quota: { bold: 1, fair: 4, subtle: 5 } },
];

/** Seconds of daylight per difference: the number the sets lower one by one. */
export function secondsPerDifference(level) {
  return level.dusk / level.diffs;
}

/** Points for a find: full in daylight, half once the dusk has swallowed it, times the combo. */
export const POINTS_LIT = 100;
export const POINTS_DUSK = 50;
export const COMBO_MAX = 5;
/** Points for every second of daylight left when the last difference is found. */
export const POINTS_PER_SECOND_LEFT = 10;
/** A lantern lights a circle of this radius, in scene pixels. */
export const LANTERN_RADIUS = 86;
/** The warning window: the HUD counts unfound differences the dusk reaches within this many seconds. */
export const WARNING_SECONDS = 10;
