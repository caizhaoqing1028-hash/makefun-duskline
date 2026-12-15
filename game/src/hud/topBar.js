// The top bar: the game's name and the scene on the left, the remaining counter in the middle,
// the score and the combo on the right.
import { drawRemainingCounter } from './remainingCounter.js';
import { VIEW_W } from '../render/layout.js';

export function drawLogo(ctx, x, y, size) {
  ctx.save();
  ctx.font = `900 ${size}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const sun = ctx.createLinearGradient(0, y - size / 2, 0, y + size / 2);
  sun.addColorStop(0, '#ffe27a');
  sun.addColorStop(1, '#ff8a3d');
  ctx.lineWidth = size * 0.16;
  ctx.strokeStyle = '#2c2342';
  ctx.strokeText('DUSK', x, y);
  ctx.fillStyle = sun;
  ctx.fillText('DUSK', x, y);
  const w = ctx.measureText('DUSK').width;
  const night = ctx.createLinearGradient(0, y - size / 2, 0, y + size / 2);
  night.addColorStop(0, '#9fa8ff');
  night.addColorStop(1, '#5a4fd6');
  ctx.strokeText('LINE', x + w, y);
  ctx.fillStyle = night;
  ctx.fillText('LINE', x + w, y);
  ctx.restore();
  return w + ctx.measureText('LINE').width;
}

export function drawTopBar(ctx, hunt, sceneName, sceneNumber, sceneCount) {
  ctx.save();
  drawLogo(ctx, 16, 26, 30);
  ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffe9c4';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCENE ${sceneNumber}/${sceneCount} · ${sceneName.toUpperCase()}`, 18, 58);
  drawRemainingCounter(ctx, hunt, VIEW_W / 2);
  ctx.textAlign = 'right';
  ctx.font = 'bold 28px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(hunt.score.toLocaleString('en-US'), VIEW_W - 16, 26);
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffe9c4';
  const scoreW = 120;
  ctx.fillText('SCORE', VIEW_W - 22 - scoreW, 27);
  const combo = hunt.combo;
  const chip = combo > 0 ? `COMBO ×${combo}` : 'COMBO —';
  ctx.font = 'bold 17px "Trebuchet MS", sans-serif';
  const cw = ctx.measureText(chip).width + 22;
  ctx.fillStyle = combo >= 3 ? '#ffd23f' : combo > 0 ? '#ffffff' : 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.roundRect(VIEW_W - 16 - cw, 46, cw, 24, 12);
  ctx.fill();
  ctx.fillStyle = '#2c2342';
  ctx.textAlign = 'center';
  ctx.fillText(chip, VIEW_W - 16 - cw / 2, 58.5);
  ctx.restore();
}
