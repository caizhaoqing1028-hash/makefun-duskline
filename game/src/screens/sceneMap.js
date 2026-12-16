// The title screen and scene map: the name, the one rule in a line, and six scene cards with a
// thumbnail of each picture, its difference count and the stars won. Locked scenes open as the
// one before is cleared.
import { VIEW_W, VIEW_H } from '../render/layout.js';
import { drawBackdrop } from '../render/playView.js';
import { drawLogo } from '../hud/topBar.js';
import { LEVELS } from '../levels/setsThatRaiseTheDifficulty.js';
import { sceneById } from '../scenes/scenesWorthStudying.js';
import { renderSceneCanvas } from '../art/drawScene.js';
import { makeCanvas } from '../hunt/prepareScene.js';

const thumbs = new Map();
const CARD_W = 380;
const CARD_H = 226;

function thumb(id) {
  if (!thumbs.has(id)) thumbs.set(id, renderSceneCanvas(sceneById(id).items, makeCanvas));
  return thumbs.get(id);
}

/** Screen rectangle of scene card i. */
export function cardRect(i) {
  const col = i % 3;
  const row = Math.floor(i / 3);
  return { x: 40 + col * (CARD_W + 20), y: 186 + row * (CARD_H + 22), w: CARD_W, h: CARD_H };
}

export function cardAt(x, y) {
  for (let i = 0; i < LEVELS.length; i += 1) {
    const r = cardRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

export function drawSceneMap(ctx, progress, unlocked, selected) {
  drawBackdrop(ctx);
  const w = drawLogo(ctx, 0, -100, 64);
  drawLogo(ctx, (VIEW_W - w) / 2, 58, 64);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffe9c4';
  ctx.fillText('Spot the differences before the dusk sweeps across both pictures.', VIEW_W / 2, 118);
  ctx.font = '900 30px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffab2e';
  ctx.fillText('EACH SET HIDES MORE · IN LESS DAYLIGHT', VIEW_W / 2, 154);
  for (let i = 0; i < LEVELS.length; i += 1) {
    const r = cardRect(i);
    const lv = LEVELS[i];
    const open = i <= unlocked;
    ctx.save();
    ctx.fillStyle = '#2c2342';
    ctx.beginPath();
    ctx.roundRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8, 14);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 10);
    ctx.clip();
    ctx.drawImage(thumb(lv.scene), r.x, r.y - 10, r.w, r.w * 0.75);
    if (!open) {
      ctx.fillStyle = 'rgba(20,16,60,0.7)';
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }
    ctx.fillStyle = 'rgba(28,20,60,0.82)';
    ctx.fillRect(r.x, r.y + r.h - 52, r.w, 52);
    ctx.restore();
    ctx.save();
    ctx.lineWidth = i === selected ? 5 : 2;
    ctx.strokeStyle = i === selected ? '#ffd23f' : '#fff1d6';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 10);
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 19px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${i + 1} · ${sceneById(lv.scene).name}`, r.x + 12, r.y + r.h - 36);
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffd38a';
    ctx.fillText(`${lv.diffs} differences · ${lv.dusk}s daylight · ${lv.lanterns} lanterns`, r.x + 12, r.y + r.h - 14);
    ctx.textAlign = 'right';
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    const stars = progress[i] ?? 0;
    ctx.fillStyle = '#ffc83d';
    ctx.fillText('★'.repeat(stars) + '☆'.repeat(3 - stars), r.x + r.w - 12, r.y + r.h - 26);
    if (!open) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('CLEAR THE SCENE BEFORE', r.x + r.w / 2, r.y + r.h / 2 - 26);
    }
    // The set's size as a big badge: 5 to 10 differences, warmer as the sets get harder.
    const heat = ['#3ddc84', '#9ee35a', '#ffd23f', '#ffab2e', '#ff7a45', '#ff4f6d'][i];
    const bx = r.x + 46;
    const by = r.y + 44;
    ctx.beginPath();
    ctx.arc(bx, by, 36, 0, Math.PI * 2);
    ctx.fillStyle = heat;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#2c2342';
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = '900 40px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#2c2342';
    ctx.fillText(String(lv.diffs), bx, by + 2);
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    const per = `${(lv.dusk / lv.diffs).toFixed(0)}s EACH`;
    const pw = ctx.measureText(per).width + 16;
    ctx.fillStyle = '#2c2342';
    ctx.beginPath();
    ctx.roundRect(bx + 40, by - 12, pw, 24, 12);
    ctx.fill();
    ctx.fillStyle = heat;
    ctx.fillText(per, bx + 40 + pw / 2, by + 1);
    ctx.restore();
  }
  ctx.textAlign = 'center';
  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffd23f';
  ctx.fillText('CLICK A SCENE · OR 1–6 / ARROWS + ENTER · M MUTE', VIEW_W / 2, VIEW_H - 24);
  ctx.restore();
}
