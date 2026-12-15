// The counter at the top centre: how many differences are still hidden out of the scene's total,
// as big words (4 / 8 LEFT) and a row of dots: each find in its find colour, then the hidden ones,
// white while in daylight and dusk-purple once the dusk has swallowed them.
import { DUSK_COLOUR, LIT_COLOUR } from '../feel/markThatSatisfies.js';

export function drawRemainingCounter(ctx, hunt, cx) {
  const total = hunt.diffs.length;
  const left = total - hunt.found.size;
  const text = left === 0 ? 'ALL FOUND' : `${left} / ${total} LEFT`;
  ctx.save();
  ctx.font = 'bold 32px "Trebuchet MS", sans-serif';
  const w = Math.max(230, ctx.measureText(text).width + 50);
  ctx.fillStyle = '#2c2342';
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, 6, w, 46, 23);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#ffd23f';
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, 30);
  const gap = 18;
  const x0 = cx - ((total - 1) * gap) / 2;
  const order = [...hunt.found.values()].sort((a, b) => a.order - b.order);
  for (let i = 0; i < total; i += 1) {
    const f = order[i];
    ctx.beginPath();
    ctx.arc(x0 + i * gap, 63, 6, 0, Math.PI * 2);
    const dark = !f && i >= total - (hunt.swallowed ?? 0);
    ctx.fillStyle = f ? (f.lit ? LIT_COLOUR : DUSK_COLOUR) : dark ? '#5a3fb0' : '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#2c2342';
    ctx.stroke();
  }
  ctx.restore();
}
