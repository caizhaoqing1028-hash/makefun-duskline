// Scenes rendered in 3D (Blender, art/render.py): the original picture and one picture per pool
// difference, as files under game/assets/. They are loaded once at start; a rendered scene then
// plays exactly like a painted one, measured from its pixels.
import { SCENE_H, SCENE_W } from '../core/sceneSize.js';

const images = new Map();

function load(path) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`could not load ${path}`));
    img.src = path;
  });
}

/** Load every picture the rendered scenes need. */
export async function loadRenderedScenes(scenes) {
  const jobs = [];
  for (const s of scenes) {
    if (!s.images) continue;
    for (const name of ['base', ...s.pool.map((d) => d.id)]) {
      const path = `${s.images.dir}${name}.png`;
      if (!images.has(path)) jobs.push(load(path).then((img) => images.set(path, img)));
    }
  }
  await Promise.all(jobs);
}

/** A canvas holding one rendered picture of a scene: 'base' or a difference's id. */
export function renderedCanvas(scene, name, makeCanvas) {
  const img = images.get(`${scene.images.dir}${name}.png`);
  if (!img) throw new Error(`picture ${name} of ${scene.id} is not loaded`);
  const c = makeCanvas(SCENE_W, SCENE_H);
  c.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0, SCENE_W, SCENE_H);
  return c;
}
