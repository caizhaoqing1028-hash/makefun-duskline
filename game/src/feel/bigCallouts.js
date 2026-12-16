// The big callout: for a moment after an event that changes the hunt (a lantern lit, a miss that
// feeds the dusk, the dusk swallowing a hidden difference, a high combo, a cleared scene) a wide
// ribbon with huge words crosses both pictures, then slides away. It says what just happened in
// two or three words, readable at a glance.

const SHOW = 1.6;

/** The callout for the latest event, or null. */
export function calloutFor(hunt) {
  const ev = [...hunt.events].reverse().find((e) => e.type !== 'again' && e.type !== 'swallowed-quiet');
  if (!ev) return null;
  const age = hunt.clock - ev.at;
  if (age > SHOW) return null;
  const prev = hunt.events[hunt.events.indexOf(ev) - 1];
  if (ev.type === 'lantern') return { age, big: 'LANTERN LIT', small: 'ONE HIDDEN DIFFERENCE IS INSIDE THE CIRCLE', colour: '#ffc44f' };
  if (ev.type === 'swallowed' && prev?.type === 'miss' && prev.at === ev.at) return { age, big: `MISS · DUSK +${prev.penalty}s`, small: 'THE SHADOW JUMPED AND SWALLOWED A HIDDEN ONE', colour: '#ff6b6b' };
  if (ev.type === 'miss') return { age, big: `MISS · DUSK +${ev.penalty}s`, small: 'A WILD CLICK FEEDS THE SHADOW', colour: '#ff6b6b' };
  if (ev.type === 'swallowed') return { age, big: 'SWALLOWED', small: 'A HIDDEN ONE SLIPPED INTO THE DUSK · HALF POINTS NOW', colour: '#d58cff' };
  if (ev.type === 'find' && ev.combo >= 3) return { age, big: `COMBO ×${ev.combo}`, small: `+${ev.points} ${ev.lit ? 'IN DAYLIGHT' : 'AT DUSK'}`, colour: '#3ddc84' };
  if (ev.type === 'clear') return { age, big: 'ALL FOUND', small: 'BEFORE NIGHT FELL', colour: '#3ddc84' };
  return null;
}

/** Draw the ribbon across the screen at height y (centre), sliding in and out. */
export function drawCallout(ctx, c, y, width) {
  if (!c) return;
  const t = c.age / SHOW;
  const slide = t < 0.12 ? (1 - t / 0.12) * -width : t > 0.85 ? ((t - 0.85) / 0.15) * width : 0;
  ctx.save();
  ctx.globalAlpha = t > 0.85 ? 1 - (t - 0.85) / 0.15 : 1;
  ctx.translate(slide, 0);
  ctx.fillStyle = 'rgba(28,20,60,0.88)';
  ctx.beginPath();
  ctx.moveTo(0, y - 62);
  ctx.lineTo(width, y - 74);
  ctx.lineTo(width, y + 58);
  ctx.lineTo(0, y + 70);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = c.colour;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 78px "Trebuchet MS", sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#1b1533';
  ctx.strokeText(c.big, width / 2, y - 14);
  ctx.fillStyle = c.colour;
  ctx.fillText(c.big, width / 2, y - 14);
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(c.small, width / 2, y + 40);
  ctx.restore();
}
