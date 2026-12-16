// Measures each difference from the pixels themselves: paint the scene with and without it and
// compare. The changed pixels give the difference's box, size and contrast, and its hit circle; a
// difference is fair when it is big enough to see, contrasty enough to notice and its circle is not
// so large that a lazy click finds it. Its extent (faint shadow edges included) is the region the
// changed picture takes from the changed render; outside every extent the two pictures are one.

/** A pixel counts as changed when its red, green and blue moved by this much in all. */
export const PIXEL_DELTA = 36;
/** A pixel belongs to a difference's extent (shadow and edges included) above this change. */
export const EXTENT_DELTA = 8;
/** The fairness bars, in scene pixels (800 × 600). */
export const FAIR = {
  minChanged: 110,
  minContrast: 60,
  maxRadius: 74,
  minRadius: 24,
  pad: 10,
};

/** Compare two RGBA buffers of the same size and return what changed. */
export function measureChange(a, b, width, height) {
  let count = 0;
  let sum = 0;
  let x0 = width;
  let y0 = height;
  let x1 = -1;
  let y1 = -1;
  const ext = { x0: width, y0: height, x1: -1, y1: -1 };
  for (let y = 0; y < height; y += 1) {
    let row = y * width * 4;
    for (let x = 0; x < width; x += 1, row += 4) {
      const d = Math.abs(a[row] - b[row]) + Math.abs(a[row + 1] - b[row + 1]) + Math.abs(a[row + 2] - b[row + 2]);
      if (d > EXTENT_DELTA) {
        if (x < ext.x0) ext.x0 = x;
        if (x > ext.x1) ext.x1 = x;
        if (y < ext.y0) ext.y0 = y;
        if (y > ext.y1) ext.y1 = y;
      }
      if (d > PIXEL_DELTA) {
        count += 1;
        sum += d;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (count === 0) return { count: 0, contrast: 0, box: null, extent: null, cx: 0, cy: 0, r: 0 };
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const half = Math.hypot(x1 - x0, y1 - y0) / 2;
  const r = Math.max(FAIR.minRadius, Math.min(FAIR.maxRadius, half + FAIR.pad));
  const pad = 3;
  const extent = { x0: Math.max(0, ext.x0 - pad), y0: Math.max(0, ext.y0 - pad), x1: Math.min(width - 1, ext.x1 + pad), y1: Math.min(height - 1, ext.y1 + pad) };
  return { count, contrast: sum / count, box: { x0, y0, x1, y1 }, extent, cx, cy, r };
}

/** Why a measured difference is unfair, or null when it passes every bar. */
export function unfairReason(m) {
  if (m.count < FAIR.minChanged) return `too small (${m.count} px changed)`;
  if (m.contrast < FAIR.minContrast) return `too faint (contrast ${m.contrast.toFixed(0)})`;
  const half = Math.hypot(m.box.x1 - m.box.x0, m.box.y1 - m.box.y0) / 2;
  if (half + FAIR.pad > FAIR.maxRadius + 40) return `too spread out (${half.toFixed(0)} px)`;
  return null;
}

/** True when two measured differences' hit circles keep clear of each other. */
export function circlesApart(a, b, gap = 6) {
  return Math.hypot(a.cx - b.cx, a.cy - b.cy) > a.r + b.r + gap;
}

/** Which tier the pixels say a difference is: bold, fair or subtle by its changed area. */
export function measuredTier(m) {
  if (m.count > 2600) return 'bold';
  if (m.count > 900) return 'fair';
  return 'subtle';
}
