// Stars and best scores per scene, kept in localStorage when it works (a private window may
// refuse it; then progress lasts the visit).
const KEY = 'duskline-progress-v1';

export function loadProgress() {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) ?? 'null');
    if (raw && Array.isArray(raw.stars)) return { stars: raw.stars, best: raw.best ?? [] };
  } catch {
    // Unreadable storage: start fresh.
  }
  return { stars: [], best: [] };
}

export function saveProgress(p) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // Storage refused: progress lasts this visit only.
  }
}

/** Record a finished hunt; returns the updated progress. */
export function recordResult(p, index, hunt) {
  const stars = [...p.stars];
  const best = [...p.best];
  if (hunt.outcome === 'clear') stars[index] = Math.max(stars[index] ?? 0, hunt.stars.count);
  best[index] = Math.max(best[index] ?? 0, hunt.score);
  return { stars, best };
}

/** The highest scene index open to play: the first not yet cleared. */
export function unlockedUpTo(p) {
  let i = 0;
  while ((p.stars[i] ?? 0) > 0) i += 1;
  return i;
}
