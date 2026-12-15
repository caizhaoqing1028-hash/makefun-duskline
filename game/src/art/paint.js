// Small drawing helpers every prop shares: one outline colour, soft ground shadows, gradients and
// colour shading, so both panels and all six scenes carry one storybook style.

export const INK = '#2c2342';

/** Lighten (amount > 0) or darken (amount < 0) a #rrggbb colour by a fraction 0..1. */
export function shade(hex, amount) {
  const n = Number.parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  if (amount >= 0) {
    r += (255 - r) * amount;
    g += (255 - g) * amount;
    b += (255 - b) * amount;
  } else {
    r *= 1 + amount;
    g *= 1 + amount;
    b *= 1 + amount;
  }
  const h = (v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

/** A vertical gradient between y0 and y1 through the given colours, evenly spaced. */
export function vgrad(ctx, y0, y1, colours) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  colours.forEach((c, i) => g.addColorStop(i / Math.max(1, colours.length - 1), c));
  return g;
}

/** A horizontal gradient between x0 and x1. */
export function hgrad(ctx, x0, x1, colours) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  colours.forEach((c, i) => g.addColorStop(i / Math.max(1, colours.length - 1), c));
  return g;
}

/** Fill the current path, then stroke it with the ink outline. */
export function fillInk(ctx, fill, width = 2) {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = width;
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function rect(ctx, x, y, w, h, fill, width = 2) {
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  fillInk(ctx, fill, width);
}

export function rrect(ctx, x, y, w, h, r, fill, width = 2) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  fillInk(ctx, fill, width);
}

export function circle(ctx, x, y, r, fill, width = 2) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  fillInk(ctx, fill, width);
}

export function ellipse(ctx, x, y, rx, ry, fill, width = 2) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  fillInk(ctx, fill, width);
}

/** A closed polygon from a flat list of x, y pairs. */
export function poly(ctx, points, fill, width = 2) {
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
  fillInk(ctx, fill, width);
}

/** A soft contact shadow on the ground under a prop. */
export function groundShadow(ctx, w, alpha = 0.22) {
  ctx.save();
  ctx.fillStyle = `rgba(30,20,60,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(0, 0, w, w * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A thin white gloss stroke for highlights on rounded things. */
export function gloss(ctx, x, y, r, a0, a1, alpha = 0.6) {
  ctx.save();
  ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
  ctx.lineWidth = Math.max(1.5, r * 0.18);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y, r, a0, a1);
  ctx.stroke();
  ctx.restore();
}

/** A line in ink. */
export function line(ctx, x0, y0, x1, y1, width = 2, colour = INK) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.lineWidth = width;
  ctx.strokeStyle = colour;
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** A tiny deterministic hash for per-prop variation (leaf jitter, plank grain) that never uses Math.random. */
export function jitter(seed, i) {
  const x = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
  return x - Math.floor(x);
}
