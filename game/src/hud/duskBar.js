// The bar under the pictures: the daylight track from sun to moon with the sun at the dusk's
// progress and a red notch for every misclick that pushed it, the big message line, the lanterns
// left, the misses and the controls.
import { BAR_Y, VIEW_W } from '../render/layout.js';
import { currentMessage } from './huntMessages.js';

function drawSun(ctx, x, y, r) {
  ctx.fillStyle = '#ffd23f';
  ctx.strokeStyle = '#2c2342';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r + 3), y + Math.sin(a) * (r + 3));
    ctx.lineTo(x + Math.cos(a) * (r + 8), y + Math.sin(a) * (r + 8));
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawMoon(ctx, x, y, r) {
  ctx.fillStyle = '#e8e6ff';
  ctx.strokeStyle = '#2c2342';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, y, r, 0.6, Math.PI * 2 - 0.6);
  ctx.arc(x + r * 0.55, y, r * 0.75, Math.PI * 2 - 1.1, 1.1, true);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

export function drawLantern(ctx, x, y, lit) {
  ctx.save();
  ctx.globalAlpha = lit ? 1 : 0.28;
  if (lit) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, 20);
    g.addColorStop(0, 'rgba(255,200,90,0.7)');
    g.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 20, y - 20, 40, 40);
  }
  ctx.strokeStyle = '#2c2342';
  ctx.lineWidth = 2;
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 9, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2c2342';
  ctx.fillRect(x - 6, y - 12, 12, 4);
  ctx.fillRect(x - 5, y + 11, 10, 4);
  ctx.beginPath();
  ctx.arc(x, y - 14, 4, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
}

export function drawDuskBar(ctx, hunt) {
  const y = BAR_Y + 18;
  const x0 = 84;
  const x1 = VIEW_W - 170;
  ctx.save();
  const track = ctx.createLinearGradient(x0, 0, x1, 0);
  track.addColorStop(0, '#ffe082');
  track.addColorStop(0.55, '#ff8a65');
  track.addColorStop(0.8, '#7e57c2');
  track.addColorStop(1, '#1a237e');
  ctx.fillStyle = track;
  ctx.beginPath();
  ctx.roundRect(x0, y - 9, x1 - x0, 18, 9);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#2c2342';
  ctx.stroke();
  const fx = x0 + (x1 - x0) * hunt.fraction;
  ctx.fillStyle = 'rgba(20,16,60,0.55)';
  ctx.beginPath();
  ctx.roundRect(x0, y - 9, Math.max(0, fx - x0), 18, 9);
  ctx.fill();
  for (const m of hunt.misses) {
    const mx = x0 + (x1 - x0) * Math.min(1, m.t / hunt.level.dusk);
    ctx.fillStyle = '#ff3b3b';
    ctx.fillRect(mx - 2.5, y - 14, 5, 28);
  }
  drawSun(ctx, fx, y, 11);
  drawMoon(ctx, x1 + 22, y, 12);
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9c4';
  ctx.fillText('DAY', 18, y + 1);
  const left = Math.max(0, hunt.level.dusk - hunt.t);
  const mm = Math.floor(left / 60);
  const ss = Math.floor(left % 60);
  ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
  ctx.fillStyle = left < 15 ? '#ff8a8a' : '#ffffff';
  ctx.textAlign = 'right';
  ctx.fillText(`NIGHT ${mm}:${String(ss).padStart(2, '0')}`, VIEW_W - 16, y + 1);

  const msg = currentMessage(hunt);
  ctx.textAlign = 'center';
  ctx.font = `bold ${msg.text.length > 46 ? 25 : 30}px "Trebuchet MS", sans-serif`;
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#1b1533';
  ctx.strokeText(msg.text, VIEW_W / 2, y + 48);
  ctx.fillStyle = msg.colour;
  ctx.fillText(msg.text, VIEW_W / 2, y + 48);

  const by = y + 98;
  ctx.textAlign = 'left';
  for (let i = 0; i < hunt.level.lanterns; i += 1) drawLantern(ctx, 30 + i * 30, by, i < hunt.lanternsLeft);
  ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffd38a';
  ctx.fillText(`H · LANTERN (${hunt.lanternsLeft} LEFT)`, 30 + hunt.level.lanterns * 30, by + 1);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`MISSES ${hunt.misses.length}   ·   DAYLIGHT FINDS ${hunt.litFinds}   ·   DUSK FINDS ${hunt.duskFinds}   ·   BEST COMBO ×${hunt.bestCombo}`, VIEW_W / 2 + 40, by + 1);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,233,196,0.8)';
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.fillText('CLICK / SPACE MARK · P PAUSE', VIEW_W - 16, by + 1);
  ctx.restore();
}
