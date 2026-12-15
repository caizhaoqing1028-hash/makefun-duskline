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
  ctx.font = '17px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#d9ccff';
  ctx.fillText('Hunt where the dark arrives next, or take the easy finds in the light? A miss feeds the dusk; a lantern lights a circle for good.', VIEW_W / 2, 150);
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
    ctx.restore();
  }
  ctx.textAlign = 'center';
  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffd23f';
  ctx.fillText('CLICK A SCENE · OR 1–6 / ARROWS + ENTER · M MUTE', VIEW_W / 2, VIEW_H - 24);
  ctx.restore();
}
