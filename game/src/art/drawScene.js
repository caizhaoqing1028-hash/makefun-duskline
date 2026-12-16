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

/** Backdrop props: they lie flat and cast no shadow; everything else stands on them. */
const FLAT = new Set(['sky', 'sun', 'cloud', 'hills', 'sea', 'sand', 'land', 'grass', 'glassHouse', 'attic', 'station', 'cobbles', 'rug']);

let layer = null;

function standingLayer(ctx) {
  const doc = typeof document !== 'undefined' ? document : null;
  if (!layer && doc) {
    layer = doc.createElement('canvas');
    layer.width = SCENE_W;
    layer.height = SCENE_H;
  }
  return layer;
}

/** Draw the standing props gathered on the layer onto ctx, casting one soft shadow down-right. */
function flushStanding(ctx, l) {
  ctx.save();
  ctx.shadowColor = 'rgba(40,22,70,0.32)';
  ctx.shadowOffsetX = 5;
  ctx.shadowOffsetY = 6;
  ctx.shadowBlur = 7;
  ctx.drawImage(l, 0, 0);
  ctx.restore();
  l.getContext('2d').clearRect(0, 0, SCENE_W, SCENE_H);
}

/** A warm light from the upper left and a soft vignette, the same over both pictures. */
function lightTheScene(ctx) {
  ctx.save();
  const warm = ctx.createRadialGradient(SCENE_W * 0.2, SCENE_H * 0.1, 40, SCENE_W * 0.2, SCENE_H * 0.1, SCENE_W * 0.9);
  warm.addColorStop(0, 'rgba(255,236,190,0.16)');
  warm.addColorStop(1, 'rgba(255,236,190,0)');
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  const vig = ctx.createRadialGradient(SCENE_W / 2, SCENE_H / 2, SCENE_H * 0.45, SCENE_W / 2, SCENE_H / 2, SCENE_W * 0.62);
  vig.addColorStop(0, 'rgba(30,16,60,0)');
  vig.addColorStop(1, 'rgba(30,16,60,0.22)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  ctx.restore();
}

/**
 * Paint every visible item onto ctx, which is SCENE_W × SCENE_H in scene units. Standing props are
 * gathered on a layer between backdrops so each run of them casts a soft shadow on what lies
 * beneath; then the scene is lit.
 */
export function drawScene(ctx, items) {
  const l = standingLayer(ctx);
  const lc = l ? l.getContext('2d') : null;
  let pending = false;
  ctx.save();
  ctx.lineCap = 'round';
  for (const it of items) {
    if (it.hidden) continue;
    if (!lc || FLAT.has(it.type)) {
      if (pending) {
        flushStanding(ctx, l);
        pending = false;
      }
      drawItem(ctx, it);
    } else {
      lc.lineCap = 'round';
      drawItem(lc, it);
      pending = true;
    }
  }
  if (pending) flushStanding(ctx, l);
  lightTheScene(ctx);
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
