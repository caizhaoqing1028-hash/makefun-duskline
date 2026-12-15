// What a misclick looks like: a red cross where you clicked on both pictures, a shake of the frame
// and the cost in words (SHADOW +5s) rising from it, so a wild guess is felt.
import { toScreen } from '../render/layout.js';

const SHOW = 1.4;

/** Horizontal shake in screen pixels for the latest miss. */
export function shakeOffset(hunt) {
  const last = hunt.misses[hunt.misses.length - 1];
  if (!last) return 0;
  const age = hunt.clock - last.at;
  if (age > 0.3) return 0;
  return Math.sin(age * 70) * 7 * (1 - age / 0.3);
}

export function drawMisses(ctx, px, hunt, showText) {
  for (const m of hunt.misses) {
    const age = hunt.clock - m.at;
    if (age > SHOW) continue;
    const c = toScreen(px, m.x, m.y);
    const a = 1 - Math.max(0, (age - SHOW * 0.6) / (SHOW * 0.4));
    ctx.save();
    ctx.globalAlpha = a;
    const s = 13;
    for (const [w, col] of [[9, '#2c2342'], [5, '#ff3b3b']]) {
      ctx.lineWidth = w;
      ctx.strokeStyle = col;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(c.x - s, c.y - s);
      ctx.lineTo(c.x + s, c.y + s);
      ctx.moveTo(c.x + s, c.y - s);
      ctx.lineTo(c.x - s, c.y + s);
      ctx.stroke();
    }
    if (showText) {
      const text = `SHADOW +${hunt.level.missPenalty}s`;
      const y = c.y - 26 - age * 22;
      ctx.font = 'bold 21px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#2c2342';
      ctx.strokeText(text, c.x, y);
      ctx.fillStyle = '#ff8a8a';
      ctx.fillText(text, c.x, y);
    }
    ctx.restore();
  }
}
