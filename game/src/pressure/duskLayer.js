// Paints the dusk over a picture: a deep blue shade behind the line with a warm sunset edge,
// lanterns' circles cut out of it and ringed, the scene's own lamps glowing where it is dark, and a
// dashed line where the dusk will be in ten seconds.
import { PANEL_H, PANEL_W, PANEL_Y, SCALE } from '../render/layout.js';
import { duskFraction, duskLineX } from './timePressureInTheFrame.js';
import { WARNING_SECONDS } from '../levels/setsThatRaiseTheDifficulty.js';

let shadeCanvas = null;

function shadeLayer() {
  if (!shadeCanvas) {
    shadeCanvas = document.createElement('canvas');
    shadeCanvas.width = PANEL_W;
    shadeCanvas.height = PANEL_H;
  }
  return shadeCanvas;
}

/** Draw the dusk over the panel at px for this hunt; `glows` are that panel's lamps. */
export function drawDusk(ctx, px, hunt, glows) {
  const from = hunt.from;
  const lx = duskLineX(hunt.fraction, from) * SCALE;
  const layer = shadeLayer();
  const g = layer.getContext('2d');
  g.clearRect(0, 0, PANEL_W, PANEL_H);
  const feather = 26;
  const grad = from === 'west' ? g.createLinearGradient(lx - feather, 0, lx + 2, 0) : g.createLinearGradient(lx + feather, 0, lx - 2, 0);
  grad.addColorStop(0, 'rgba(26,18,84,0.48)');
  grad.addColorStop(1, 'rgba(26,18,84,0)');
  g.fillStyle = 'rgba(26,18,84,0.48)';
  if (from === 'west') g.fillRect(0, 0, Math.max(0, lx - feather), PANEL_H);
  else g.fillRect(lx + feather, 0, PANEL_W, PANEL_H);
  g.fillStyle = grad;
  if (from === 'west') g.fillRect(lx - feather, 0, feather + 2, PANEL_H);
  else g.fillRect(lx - 2, 0, feather + 2, PANEL_H);
  g.globalCompositeOperation = 'destination-out';
  for (const l of hunt.lanterns) {
    const age = hunt.clock - l.at;
    const grow = Math.min(1, age / 0.45);
    const r = l.r * SCALE * (0.4 + 0.6 * grow);
    const hole = g.createRadialGradient(l.x * SCALE, l.y * SCALE, r * 0.7, l.x * SCALE, l.y * SCALE, r);
    hole.addColorStop(0, 'rgba(0,0,0,1)');
    hole.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = hole;
    g.beginPath();
    g.arc(l.x * SCALE, l.y * SCALE, r, 0, Math.PI * 2);
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  ctx.drawImage(layer, px, PANEL_Y);

  ctx.save();
  ctx.beginPath();
  ctx.rect(px, PANEL_Y, PANEL_W, PANEL_H);
  ctx.clip();
  // The sun's last light along the line.
  if (hunt.fraction > 0 && hunt.fraction < 1) {
    const x = px + lx;
    const band = ctx.createLinearGradient(x - 14, 0, x + 14, 0);
    band.addColorStop(0, 'rgba(255,140,60,0)');
    band.addColorStop(0.5, 'rgba(255,150,70,0.55)');
    band.addColorStop(1, 'rgba(255,140,60,0)');
    ctx.fillStyle = band;
    ctx.fillRect(x - 14, PANEL_Y, 28, PANEL_H);
  }
  // Lamps glow in the dark part.
  ctx.globalCompositeOperation = 'lighter';
  for (const p of glows) {
    const dark = from === 'west' ? p.x * SCALE < lx : p.x * SCALE > lx;
    if (!dark) continue;
    const cx = px + p.x * SCALE;
    const cy = PANEL_Y + p.y * SCALE;
    const r = p.r * SCALE;
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    glow.addColorStop(0, 'rgba(255,214,120,0.85)');
    glow.addColorStop(0.35, 'rgba(255,170,70,0.35)');
    glow.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  ctx.globalCompositeOperation = 'source-over';
  // Lantern rims.
  for (const l of hunt.lanterns) {
    const age = hunt.clock - l.at;
    const r = l.r * SCALE * (0.4 + 0.6 * Math.min(1, age / 0.45));
    const cx = px + l.x * SCALE;
    const cy = PANEL_Y + l.y * SCALE;
    const warm = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
    warm.addColorStop(0, 'rgba(255,214,120,0.0)');
    warm.addColorStop(0.75, 'rgba(255,200,90,0.10)');
    warm.addColorStop(1, 'rgba(255,190,80,0.32)');
    ctx.fillStyle = warm;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = 'rgba(44,35,66,0.6)';
    ctx.stroke();
    ctx.setLineDash([10, 6]);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffc44f';
    ctx.stroke();
    ctx.setLineDash([]);
    const found = hunt.found.has(l.target);
    const tag = found ? 'LANTERN · FOUND' : 'LANTERN · 1 HIDDEN INSIDE';
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    const tw = ctx.measureText(tag).width + 16;
    const tx = Math.max(px + 4, Math.min(px + PANEL_W - tw - 4, cx - tw / 2));
    const ty = cy - r - 26 < PANEL_Y + 34 ? cy + r + 6 : cy - r - 26;
    ctx.fillStyle = '#ffc44f';
    ctx.beginPath();
    ctx.roundRect(tx, ty, tw, 20, 10);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#2c2342';
    ctx.stroke();
    ctx.fillStyle = '#2c2342';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, tx + tw / 2, ty + 10.5);
  }
  // Where the dusk will be in ten seconds.
  if (!hunt.outcome) {
    const future = duskLineX(duskFraction(hunt.t + WARNING_SECONDS, hunt.level.dusk), from) * SCALE;
    if (Math.abs(future - lx) > 2) {
      const x0 = Math.min(lx, future);
      ctx.fillStyle = 'rgba(255,170,60,0.12)';
      ctx.fillRect(px + x0, PANEL_Y, Math.abs(future - lx), PANEL_H);
      ctx.setLineDash([10, 8]);
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(255,170,50,0.95)';
      ctx.beginPath();
      ctx.moveTo(px + future, PANEL_Y);
      ctx.lineTo(px + future, PANEL_Y + PANEL_H);
      ctx.stroke();
      ctx.setLineDash([]);
      const tag = `DUSK IN ${WARNING_SECONDS}s`;
      ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
      const tw = ctx.measureText(tag).width + 14;
      const tx = Math.max(px + 4, Math.min(px + PANEL_W - tw - 4, px + future - tw / 2));
      // The tag sits at the picture's foot, or at its head when a ring is already there.
      const covers = (top) => hunt.diffs.some((d) => {
        if (!hunt.found.has(d.id)) return false;
        const cx = px + d.m.cx * SCALE;
        const cy = PANEL_Y + d.m.cy * SCALE;
        const r = d.m.r * SCALE + 12;
        return cx + r > tx && cx - r < tx + tw && cy + r > top && cy - r < top + 22;
      });
      const foot = PANEL_Y + PANEL_H - 30;
      const ty = covers(foot) && !covers(PANEL_Y + 8) ? PANEL_Y + 8 : foot;
      ctx.fillStyle = '#ffab2e';
      ctx.beginPath();
      ctx.roundRect(tx, ty, tw, 22, 11);
      ctx.fill();
      ctx.fillStyle = '#2c2342';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tag, tx + tw / 2, ty + 12);
    }
  }
  ctx.restore();
}
