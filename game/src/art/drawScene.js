// Paints a scene's item list onto a canvas, in order: each item is one prop placed at (x, y),
// scaled by s, mirrored by flip, turned by rot. A hidden item is skipped. The same function paints
// both panels, so the two pictures differ only where an item differs.
import { natureProps } from './propsNature.js';
import { townProps } from './propsTown.js';
import { marketProps } from './propsMarket.js';
import { indoorProps } from './propsIndoor.js';

import { SCENE_W, SCENE_H } from '../core/sceneSize.js';

export { SCENE_W, SCENE_H };

export const PROPS = { ...natureProps, ...townProps, ...marketProps, ...indoorProps };

export function drawItem(ctx, it) {
  const paint = PROPS[it.type];
  if (!paint) throw new Error(`no prop named ${it.type}`);
  ctx.save();
  ctx.translate(it.x ?? 400, it.y ?? 0);
  if (it.rot) ctx.rotate(it.rot);
  const s = it.s ?? 1;
  ctx.scale(it.flip ? -s : s, s);
  paint(ctx, it);
  ctx.restore();
}

/** Paint every visible item onto ctx, which is SCENE_W × SCENE_H in scene units. */
export function drawScene(ctx, items) {
  ctx.save();
  ctx.lineCap = 'round';
  for (const it of items) if (!it.hidden) drawItem(ctx, it);
  ctx.restore();
}

/** The lamps that light up when the dusk reaches them: {x, y, r, colour} in scene units. */
export function glowPoints(items) {
  const out = [];
  for (const it of items) {
    if (it.hidden || !it.glow) continue;
    const s = it.s ?? 1;
    out.push({ id: it.id, x: (it.x ?? 400) + (it.glow.dx ?? 0) * s * (it.flip ? -1 : 1), y: (it.y ?? 0) + it.glow.dy * s, r: (it.glow.r ?? 40) * s, colour: it.glow.colour ?? '#ffcf6b' });
  }
  return out;
}

/** A fresh canvas of the scene size with the items painted on it. */
export function renderSceneCanvas(items, makeCanvas) {
  const canvas = makeCanvas(SCENE_W, SCENE_H);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  drawScene(ctx, items);
  return canvas;
}
