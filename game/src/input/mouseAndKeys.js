// Mouse and keyboard, turned into game actions. The mouse taps either picture and points the
// mirrored cursor; the keyboard moves the same cursor (arrows or WASD, Shift for big steps) and
// taps with Space. H lights a lantern, P pauses, Enter confirms, Esc goes back, R replays, M mutes,
// and 1–6 pick a scene on the map.
import { VIEW_H, VIEW_W, clampScene, toScene } from '../render/layout.js';

export function createInput(canvas) {
  const queue = [];
  const state = { mouse: null, cursor: null, keyboard: false };

  function toView(e) {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * VIEW_W, y: ((e.clientY - r.top) / r.height) * VIEW_H };
  }

  canvas.addEventListener('pointermove', (e) => {
    const p = toView(e);
    state.mouse = p;
    const s = toScene(p.x, p.y);
    if (s) {
      state.cursor = { x: s.x, y: s.y };
      state.keyboard = false;
    }
  });
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const p = toView(e);
    const s = toScene(p.x, p.y);
    if (s) {
      state.cursor = { x: s.x, y: s.y };
      state.keyboard = false;
    }
    queue.push({ type: 'point', x: p.x, y: p.y, scene: s });
  });

  const MOVES = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] };
  window.addEventListener('keydown', (e) => {
    if (MOVES[e.code]) {
      const [dx, dy] = MOVES[e.code];
      const step = e.shiftKey ? 48 : 14;
      const c = state.cursor ?? { x: 400, y: 300 };
      state.cursor = clampScene({ x: c.x + dx * step, y: c.y + dy * step });
      state.keyboard = true;
      queue.push({ type: 'move', dx, dy });
      e.preventDefault();
      return;
    }
    const map = { Space: 'tap', Enter: 'confirm', NumpadEnter: 'confirm', KeyH: 'lantern', KeyP: 'pause', Escape: 'back', KeyR: 'replay', KeyM: 'mute' };
    if (map[e.code]) {
      queue.push({ type: map[e.code] });
      e.preventDefault();
      return;
    }
    const digit = /^Digit([1-6])$/.exec(e.code);
    if (digit) queue.push({ type: 'scene', index: Number(digit[1]) - 1 });
  });

  return {
    state,
    take() {
      return queue.splice(0, queue.length);
    },
  };
}
