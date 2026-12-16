// The scene registry: six original scenes, five painted from props and one (the harbour) rendered
// in 3D, each with a pool of differences designed into its objects. A level asks for its scene by id.
import { lighthouseCove } from './lighthouseCove.js';
import { fruitMarket } from './fruitMarket.js';
import { glasshouseGarden } from './glasshouseGarden.js';
import { hilltopStation } from './hilltopStation.js';
import { toymakersAttic } from './toymakersAttic.js';
import { lanternHarbour3d } from './lanternHarbour3d.js';

export const SCENES = [lighthouseCove, fruitMarket, glasshouseGarden, hilltopStation, toymakersAttic, lanternHarbour3d];

export function sceneById(id) {
  const s = SCENES.find((scene) => scene.id === id);
  if (!s) throw new Error(`no scene ${id}`);
  return s;
}
