// The scene registry: six original scenes, two painted from props (the glasshouse and the station) and four rendered
// in 3D, each with a pool of differences designed into its objects. A level asks for its scene by id.
import { lighthouseCove3d } from './lighthouseCove3d.js';
import { fruitMarket3d } from './fruitMarket3d.js';
import { glasshouseGarden } from './glasshouseGarden.js';
import { hilltopStation } from './hilltopStation.js';
import { toymakersAttic3d } from './toymakersAttic3d.js';
import { lanternHarbour3d } from './lanternHarbour3d.js';

export const SCENES = [lighthouseCove3d, fruitMarket3d, glasshouseGarden, hilltopStation, toymakersAttic3d, lanternHarbour3d];

export function sceneById(id) {
  const s = SCENES.find((scene) => scene.id === id);
  if (!s) throw new Error(`no scene ${id}`);
  return s;
}
