// The cards drawn over the hunt: the scene's opening card (what is hidden, where the dusk comes
// from, the costs), the pause card, and the end-of-scene result with stars and the scene path.
import { VIEW_W, VIEW_H } from '../render/layout.js';
import { LEVELS, secondsPerDifference } from '../levels/setsThatRaiseTheDifficulty.js';
import { DUSK_COLOUR, LIT_COLOUR } from '../feel/markThatSatisfies.js';

function card(ctx, w, h, y, dim = true) {
  const x = (VIEW_W - w) / 2;
  ctx.save();
  if (dim) {
    ctx.fillStyle = 'rgba(20,14,48,0.45)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  ctx.shadowColor = 'rgba(20,14,48,0.5)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#fff8ec';
  ctx.strokeStyle = '#2c2342';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.stroke();
  ctx.restore();
  return x;
}

function text(ctx, s, x, y, size, colour, align = 'center', weight = 'bold') {
  ctx.font = `${weight} ${size}px "Trebuchet MS", sans-serif`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export function drawIntroCard(ctx, prep) {
  const { level, scene } = prep;
  card(ctx, 660, 250, 200);
  const cx = VIEW_W / 2;
  text(ctx, `SCENE ${prep.index + 1} · ${scene.name.toUpperCase()}`, cx, 240, 30, '#2c2342');
  text(ctx, `${level.diffs} DIFFERENCES · THE DUSK SWEEPS IN FROM THE ${level.from.toUpperCase()}`, cx, 290, 20, '#5a3fb0');
  text(ctx, `${level.dusk}s OF DAYLIGHT (${secondsPerDifference(level).toFixed(1)}s A DIFFERENCE) · ${level.lanterns} LANTERNS · MISS = SHADOW +${level.missPenalty}s`, cx, 326, 17, '#2c2342');
  text(ctx, 'A find in daylight scores 100 × combo; once the dusk covers it, only 50.', cx, 362, 17, '#6b5a7a', 'center', 'normal');
  text(ctx, 'CLICK OR PRESS SPACE TO START', cx, 410, 22, '#e2601a');
}

export function drawPauseCard(ctx) {
  card(ctx, 460, 160, 280);
  text(ctx, 'PAUSED', VIEW_W / 2, 330, 40, '#2c2342');
  text(ctx, 'P or SPACE to go on · ESC for the scene map', VIEW_W / 2, 385, 18, '#5a3fb0');
}

function star(ctx, x, y, r, on) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fillStyle = on ? '#ffc83d' : '#e5dcf0';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#2c2342';
  ctx.stroke();
}

/**
 * The result card, compact and undimmed so every ring on both pictures stays in view; `progress`
 * is the saved stars per scene, to draw the six-scene path.
 */
export function drawResultCard(ctx, prep, hunt, progress) {
  const w = 460;
  const y0 = 196;
  const x = card(ctx, w, 318, y0, false);
  const cx = VIEW_W / 2;
  const clear = hunt.outcome === 'clear';
  text(ctx, clear ? 'SCENE CLEAR BEFORE NIGHT' : 'NIGHT FELL', cx, y0 + 30, 26, clear ? '#1a9a52' : '#5a3fb0');
  const st = hunt.stars;
  for (let i = 0; i < 3; i += 1) star(ctx, cx - 52 + i * 52, y0 + 72, 20, i < st.count);
  const rows = [
    ['FOUND', `${hunt.found.size} / ${hunt.diffs.length}`, '#2c2342'],
    ['IN DAYLIGHT', `${hunt.litFinds}`, '#1a9a52'],
    ['AT DUSK (HALF)', `${hunt.duskFinds}`, '#c42aa8'],
    ['MISSES', `${hunt.misses.length}`, '#2c2342'],
    ['BEST COMBO', `×${hunt.bestCombo}`, '#2c2342'],
    ['LIGHT LEFT', clear ? `${Math.round(hunt.level.dusk - hunt.t)}s` : '0s', '#2c2342'],
  ];
  rows.forEach(([k, v, c], i) => {
    const rx = x + 26 + (i % 2) * 214;
    const ry = y0 + 114 + Math.floor(i / 2) * 27;
    text(ctx, k, rx, ry, 14, '#6b5a7a', 'left');
    text(ctx, v, rx + 186, ry, 19, c, 'right');
  });
  text(ctx, `SCORE ${hunt.score.toLocaleString('en-US')}`, cx, y0 + 208, 26, '#2c2342');
  const goals = [
    [st.all, 'all found'],
    [st.daylight, '70% in daylight'],
    [st.careful, '≤ 1 miss'],
  ];
  goals.forEach(([ok, label], i) => text(ctx, `${ok ? '★' : '☆'} ${label}`, cx - 140 + i * 140, y0 + 236, 13, ok ? '#b07d00' : '#9a8fa6'));
  const n = LEVELS.length;
  for (let i = 0; i < n; i += 1) {
    const px = cx - ((n - 1) * 54) / 2 + i * 54;
    const py = y0 + 266;
    if (i < n - 1) {
      ctx.strokeStyle = '#2c2342';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px + 12, py);
      ctx.lineTo(px + 42, py);
      ctx.stroke();
    }
    const got = progress[i] ?? 0;
    ctx.beginPath();
    ctx.arc(px, py, 12, 0, Math.PI * 2);
    ctx.fillStyle = got > 0 ? LIT_COLOUR : '#e5dcf0';
    if (i === prep.index && !clear) ctx.fillStyle = DUSK_COLOUR;
    ctx.fill();
    ctx.lineWidth = i === prep.index ? 4 : 2;
    ctx.strokeStyle = '#2c2342';
    ctx.stroke();
    text(ctx, String(i + 1), px, py + 1, 13, '#2c2342');
  }
  text(ctx, clear ? 'ENTER next scene · R replay · ESC map' : 'R try again · ESC map', cx, y0 + 298, 15, '#e2601a');
}
