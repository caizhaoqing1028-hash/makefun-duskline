// The mark on each find: a thick ring pops onto both pictures (overshoot, then settles), a burst
// of sparks flies out, and the points float up from it. Green for a find in daylight, magenta for
// one rescued from the dusk; a numbered badge keeps the order of finds.
import { toScreen, SCALE, PANEL_W } from '../render/layout.js';

const POP = 0.32;
const SPARK = 0.7;
const FLOAT = 1.3;
export const LIT_COLOUR = '#1fd66b';
export const DUSK_COLOUR = '#ff4fd8';

function popScale(age) {
  if (age >= POP) return 1;
  const t = age / POP;
  return t < 0.6 ? (t / 0.6) * 1.3 : 1.3 - ((t - 0.6) / 0.4) * 0.3;
}

/** Draw every found difference's ring on the panel at px; points float on the right panel only. */
export function drawFoundMarks(ctx, px, hunt, showPoints) {
  for (const d of hunt.diffs) {
    const f = hunt.found.get(d.id);
    if (!f) continue;
    const age = hunt.clock - f.at;
    const c = toScreen(px, d.m.cx, d.m.cy);
    const r = Math.max(15, d.m.r * SCALE) * popScale(age);
    const colour = f.lit ? LIT_COLOUR : DUSK_COLOUR;
    ctx.save();
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#2c2342';
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = colour;
    ctx.stroke();
    const bx = c.x + r * 0.72;
    const by = c.y - r * 0.72;
    ctx.fillStyle = colour;
    ctx.strokeStyle = '#2c2342';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bx, by, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(f.order), bx, by + 1);
    if (age < SPARK) drawSparks(ctx, c.x, c.y, r, age / SPARK, colour);
    if (showPoints && age < FLOAT) drawPoints(ctx, px, c.x, Math.max(96, c.y - r - 10 - (age / FLOAT) * 34), f, 1 - Math.max(0, (age - FLOAT * 0.6) / (FLOAT * 0.4)));
    ctx.restore();
  }
}

function drawSparks(ctx, x, y, r, t, colour) {
  ctx.save();
  ctx.globalAlpha = 1 - t;
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    const d = r + 6 + t * 34;
    const sx = x + Math.cos(a) * d;
    const sy = y + Math.sin(a) * d;
    ctx.fillStyle = i % 2 ? '#fff6a8' : colour;
    ctx.beginPath();
    for (let k = 0; k < 8; k += 1) {
      const rr = k % 2 ? 2 : 6 * (1 - t * 0.5);
      const aa = (k / 8) * Math.PI * 2;
      ctx.lineTo(sx + Math.cos(aa) * rr, sy + Math.sin(aa) * rr);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** The points rising from a find, kept wholly inside the picture at px. */
function drawPoints(ctx, px, cx, y, f, alpha) {
  const text = f.lit ? `+${f.points} LIT${f.combo > 1 ? ` ×${f.combo}` : ''}` : `+${f.points} DUSK${f.combo > 1 ? ` ×${f.combo}` : ''}`;
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
  const half = ctx.measureText(text).width / 2 + 6;
  const x = Math.max(px + half, Math.min(px + PANEL_W - half, cx));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#2c2342';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = f.lit ? '#b8ffcf' : '#ffc4f3';
  ctx.fillText(text, x, y);
  ctx.restore();
}
