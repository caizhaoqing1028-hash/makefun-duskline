// Composes the hunt screen: backdrop, the two pictures in frames (shaken on a miss), the dusk over
// both, rings on the finds, crosses on misses, the mirrored cursor, then the bars. At the end of a
// scene the unfound differences are shown with dashed rings.
import { BAR_Y, PANEL_H, PANEL_LEFT_X, PANEL_RIGHT_X, PANEL_W, PANEL_Y, SCALE, VIEW_H, VIEW_W, toScreen } from './layout.js';
import { drawDusk } from '../pressure/duskLayer.js';
import { drawFoundMarks } from '../feel/markThatSatisfies.js';
import { drawMisses, shakeOffset } from '../feel/missFeedback.js';
import { drawTopBar } from '../hud/topBar.js';
import { drawDuskBar } from '../hud/duskBar.js';
import { LEVELS } from '../levels/setsThatRaiseTheDifficulty.js';
import { calloutFor, drawCallout } from '../feel/bigCallouts.js';

export function drawBackdrop(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#4b3a91');
  g.addColorStop(0.55, '#33276b');
  g.addColorStop(1, '#221a4a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function drawFrame(ctx, px) {
  ctx.save();
  ctx.fillStyle = '#2c2342';
  ctx.beginPath();
  ctx.roundRect(px - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 10);
  ctx.fill();
  ctx.restore();
}

function drawFrameEdge(ctx, px) {
  ctx.save();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#fff1d6';
  ctx.beginPath();
  ctx.roundRect(px - 2, PANEL_Y - 2, PANEL_W + 4, PANEL_H + 4, 8);
  ctx.stroke();
  ctx.restore();
}

function drawCursor(ctx, px, cursor, keyboard) {
  if (!cursor) return;
  const c = toScreen(px, cursor.x, cursor.y);
  ctx.save();
  ctx.lineWidth = keyboard ? 3 : 2;
  ctx.strokeStyle = keyboard ? '#ffd23f' : 'rgba(255,255,255,0.9)';
  ctx.setLineDash(keyboard ? [] : [4, 4]);
  ctx.beginPath();
  ctx.arc(c.x, c.y, 16, 0, Math.PI * 2);
  ctx.moveTo(c.x - 24, c.y);
  ctx.lineTo(c.x - 10, c.y);
  ctx.moveTo(c.x + 10, c.y);
  ctx.lineTo(c.x + 24, c.y);
  ctx.moveTo(c.x, c.y - 24);
  ctx.lineTo(c.x, c.y - 10);
  ctx.moveTo(c.x, c.y + 10);
  ctx.lineTo(c.x, c.y + 24);
  ctx.stroke();
  ctx.restore();
}

function drawUnfound(ctx, px, hunt) {
  for (const d of hunt.diffs) {
    if (hunt.found.has(d.id)) continue;
    const c = toScreen(px, d.m.cx, d.m.cy);
    ctx.save();
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ff5a5a';
    ctx.beginPath();
    ctx.arc(c.x, c.y, Math.max(15, d.m.r * SCALE), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

/** Draw the whole hunt screen for prepared scene `prep` and its hunt. */
export function drawPlay(ctx, prep, hunt, view) {
  drawBackdrop(ctx);
  const shake = shakeOffset(hunt);
  const sides = [
    { px: PANEL_LEFT_X + shake, image: prep.left, glows: prep.glowLeft, text: false },
    { px: PANEL_RIGHT_X + shake, image: prep.right, glows: prep.glowRight, text: true },
  ];
  for (const s of sides) {
    drawFrame(ctx, s.px);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(s.px, PANEL_Y, PANEL_W, PANEL_H, 6);
    ctx.clip();
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(s.image, s.px, PANEL_Y, PANEL_W, PANEL_H);
    drawDusk(ctx, s.px, hunt, s.glows);
    if (hunt.outcome) drawUnfound(ctx, s.px, hunt);
    drawFoundMarks(ctx, s.px, hunt, s.text);
    drawMisses(ctx, s.px, hunt, s.text);
    if (!hunt.outcome && view.cursor) drawCursor(ctx, s.px, view.cursor, view.keyboard);
    ctx.restore();
    drawFrameEdge(ctx, s.px);
  }
  drawTopBar(ctx, hunt, prep.scene.name, prep.index + 1, LEVELS.length);
  ctx.save();
  ctx.fillStyle = 'rgba(20,14,48,0.55)';
  ctx.fillRect(0, BAR_Y - 2, VIEW_W, VIEW_H - BAR_Y + 2);
  ctx.restore();
  drawDuskBar(ctx, hunt);
  if (!view.noCallout) drawCallout(ctx, calloutFor(hunt), PANEL_Y + 124, VIEW_W);
}
