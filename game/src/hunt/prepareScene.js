// Sets a level up: paints the scene's original picture (or takes its 3D render), measures every
// difference in its pool against it, picks this run's set with the seed, and makes the changed
// picture with exactly that set applied. The two canvases and the measured differences are what a
// hunt plays on.
import { glowPoints, renderSceneCanvas, SCENE_H, SCENE_W } from '../art/drawScene.js';
import { renderedCanvas } from '../art/renderedScenes.js';
import { applyDifference, applyDifferences } from '../differences/differenceKinds.js';
import { measureChange } from '../differences/fairButNotObvious.js';
import { pickDifferences } from '../differences/differencesHiddenByDesign.js';
import { LEVELS } from '../levels/setsThatRaiseTheDifficulty.js';
import { sceneById } from '../scenes/scenesWorthStudying.js';
import { createRandom } from '../core/random.js';

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function pixels(canvas) {
  return canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, SCENE_W, SCENE_H).data;
}

/** The original picture of a scene: painted from its items, or its 3D render. */
export function originalPicture(scene) {
  return scene.images ? renderedCanvas(scene, 'base', makeCanvas) : renderSceneCanvas(scene.items, makeCanvas);
}

/** The picture of a scene with one difference applied. */
function pictureWith(scene, d) {
  return scene.images ? renderedCanvas(scene, d.id, makeCanvas) : renderSceneCanvas(applyDifference(scene.items, d), makeCanvas);
}

/** Measure every pool difference of a scene against its original picture. */
export function measurePool(scene, base) {
  const baseData = pixels(base);
  return scene.pool.map((d) => ({ ...d, m: measureChange(baseData, pixels(pictureWith(scene, d)), SCENE_W, SCENE_H) }));
}

const poolCache = new Map();

/** Everything level `index` needs for a run with `seed`. */
export function prepareScene(index, seed) {
  const level = LEVELS[index];
  const scene = sceneById(level.scene);
  const left = originalPicture(scene);
  if (!poolCache.has(scene.id)) poolCache.set(scene.id, measurePool(scene, left));
  const pool = poolCache.get(scene.id);
  const diffs = pickDifferences(pool, level, createRandom((seed >>> 0) + index * 7919));
  // The changed picture is the original with each difference's own region taken from a picture of
  // that change, so outside the declared differences the two pictures are the same pixels.
  const right = makeCanvas(SCENE_W, SCENE_H);
  const rc = right.getContext('2d', { willReadFrequently: true });
  rc.drawImage(left, 0, 0);
  const rightItems = scene.images ? null : applyDifferences(scene.items, diffs);
  const changedAll = scene.images ? null : renderSceneCanvas(rightItems, makeCanvas);
  for (const d of diffs) {
    const e = d.m.extent;
    const from = changedAll ?? pictureWith(scene, d);
    rc.drawImage(from, e.x0, e.y0, e.x1 - e.x0 + 1, e.y1 - e.y0 + 1, e.x0, e.y0, e.x1 - e.x0 + 1, e.y1 - e.y0 + 1);
  }
  // The hunt's own random source (where lantern circles fall), fresh for each hunt on this run's seed.
  const huntRng = () => createRandom(((seed >>> 0) ^ 0x5a17) >>> 0);
  // Lamps glow at dusk only where the same lamp stands in both pictures, so a lamp that is itself a
  // difference never lights up on one side and gives itself away.
  let glow;
  if (scene.images) {
    const chosen = new Set(diffs.map((d) => d.id));
    glow = (scene.glow ?? []).filter((g) => !chosen.has(g.unless));
  } else {
    const rightGlow = glowPoints(rightItems);
    glow = glowPoints(scene.items).filter((g) => rightGlow.some((h) => h.id === g.id && h.x === g.x && h.y === g.y && h.r === g.r));
  }
  return { index, level, scene, left, right, diffs, glowLeft: glow, glowRight: glow, seed, huntRng };
}
