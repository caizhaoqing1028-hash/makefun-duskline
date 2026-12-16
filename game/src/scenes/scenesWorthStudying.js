// The scene registry: six original scenes, each built and rendered in 3D by our own Blender script
// (art/render.py) with a pool of differences designed into its objects. A level asks for its scene
// by id. (The painted prop library in art/ still draws any scene given as a list of items.)
import { lighthouseCove3d } from './lighthouseCove3d.js';
import { fruitMarket3d } from './fruitMarket3d.js';
import { glasshouseGarden3d } from './glasshouseGarden3d.js';
import { hilltopStation3d } from './hilltopStation3d.js';
import { toymakersAttic3d } from './toymakersAttic3d.js';
import { lanternHarbour3d } from './lanternHarbour3d.js';

export const SCENES = [lighthouseCove3d, fruitMarket3d, glasshouseGarden3d, hilltopStation3d, toymakersAttic3d, lanternHarbour3d];

export function sceneById(id) {
  const s = SCENES.find((scene) => scene.id === id);
  if (!s) throw new Error(`no scene ${id}`);
  return s;
}
