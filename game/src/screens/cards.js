// The cards drawn over the hunt: the scene's opening card (what is hidden, where the dusk comes
// from, the costs), the pause card, and the end-of-scene result with stars and the scene path.
import { VIEW_W, VIEW_H } from '../render/layout.js';
import { LEVELS, secondsPerDifference } from '../levels/setsThatRaiseTheDifficulty.js';
import { DUSK_COLOUR, LIT_COLOUR } from '../feel/markThatSatisfies.js';

function card(ctx, w, h, y) {
  const x = (VIEW_W - w) / 2;
  ctx.save();
  ctx.fillStyle = 'rgba(20,14,48,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff8ec';
  ctx.strokeStyle = '#2c2342';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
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

/** The result card; `progress` is the saved stars per scene, to draw the path. */
export function drawResultCard(ctx, prep, hunt, progress) {
  const w = 600;
  const x = card(ctx, w, 384, 150);
  const cx = VIEW_W / 2;
  const clear = hunt.outcome === 'clear';
  text(ctx, clear ? 'SCENE CLEAR BEFORE NIGHT' : 'NIGHT FELL', cx, 186, 32, clear ? '#1a9a52' : '#5a3fb0');
  const st = hunt.stars;
  for (let i = 0; i < 3; i += 1) star(ctx, cx - 60 + i * 60, 236, 24, i < st.count);
  const rows = [
    ['FOUND', `${hunt.found.size} / ${hunt.diffs.length}`],
    ['IN DAYLIGHT  ×100', `${hunt.litFinds}`],
    ['AT DUSK  ×50', `${hunt.duskFinds}`],
    ['MISSES', `${hunt.misses.length}`],
    ['BEST COMBO', `×${hunt.bestCombo}`],
    ['DAYLIGHT LEFT', clear ? `${Math.round(hunt.level.dusk - hunt.t)}s  +${hunt.bonus}` : '0s'],
  ];
  rows.forEach(([k, v], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const rx = x + 40 + col * 270;
    const ry = 290 + row * 34;
    text(ctx, k, rx, ry, 17, '#6b5a7a', 'left');
    text(ctx, v, rx + 230, ry, 21, i === 1 ? '#1a9a52' : i === 2 ? '#c42aa8' : '#2c2342', 'right');
  });
  text(ctx, `SCORE ${hunt.score.toLocaleString('en-US')}`, cx, 408, 30, '#2c2342');
  const goals = [
    [st.all, 'all found'],
    [st.daylight, '70% in daylight'],
    [st.careful, '≤ 1 miss'],
  ];
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  goals.forEach(([ok, label], i) => text(ctx, `${ok ? '★' : '☆'} ${label}`, cx - 190 + i * 190, 440, 15, ok ? '#b07d00' : '#9a8fa6'));
  // The scene path: six stops, this one ringed.
  const n = LEVELS.length;
  for (let i = 0; i < n; i += 1) {
    const px = cx - ((n - 1) * 70) / 2 + i * 70;
    const py = 484;
    if (i < n - 1) {
      ctx.strokeStyle = '#2c2342';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px + 14, py);
      ctx.lineTo(px + 56, py);
      ctx.stroke();
    }
    const got = progress[i] ?? 0;
    ctx.beginPath();
    ctx.arc(px, py, 13, 0, Math.PI * 2);
    ctx.fillStyle = got > 0 ? LIT_COLOUR : '#e5dcf0';
    if (i === prep.index && !clear) ctx.fillStyle = DUSK_COLOUR;
    ctx.fill();
    ctx.lineWidth = i === prep.index ? 4 : 2;
    ctx.strokeStyle = '#2c2342';
    ctx.stroke();
    text(ctx, String(i + 1), px, py + 1, 14, '#2c2342');
  }
  text(ctx, clear ? 'ENTER next scene · R replay · ESC map' : 'R try again · ESC map', cx, 515, 17, '#e2601a');
}
