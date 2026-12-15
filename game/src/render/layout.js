// Where things sit on the 1280 × 720 screen: a top bar, the two pictures side by side as large as
// they fit (4:3 each), and the dusk bar beneath. Converts between screen and scene pixels.
// The pictures are 800 × 600 scene pixels (core/sceneSize.js).
const SCENE_W = 800;
const SCENE_H = 600;

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const PANEL_W = 620;
export const PANEL_H = 465;
export const PANEL_Y = 76;
export const PANEL_LEFT_X = 12;
export const PANEL_RIGHT_X = 648;
export const PANELS = [PANEL_LEFT_X, PANEL_RIGHT_X];
export const SCALE = PANEL_W / SCENE_W;
export const BAR_Y = PANEL_Y + PANEL_H + 8;

/** Screen point of scene point (x, y) in the panel whose left edge is px. */
export function toScreen(px, x, y) {
  return { x: px + x * SCALE, y: PANEL_Y + y * SCALE };
}

/** The scene point under screen point (sx, sy), with which panel it is in, or null off both. */
export function toScene(sx, sy) {
  for (const px of PANELS) {
    if (sx >= px && sx < px + PANEL_W && sy >= PANEL_Y && sy < PANEL_Y + PANEL_H) {
      return { panel: px === PANEL_LEFT_X ? 'left' : 'right', x: (sx - px) / SCALE, y: (sy - PANEL_Y) / SCALE };
    }
  }
  return null;
}

export function clampScene(p) {
  return { x: Math.max(0, Math.min(SCENE_W - 1, p.x)), y: Math.max(0, Math.min(SCENE_H - 1, p.y)) };
}
