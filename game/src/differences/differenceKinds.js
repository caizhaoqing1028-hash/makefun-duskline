// The seven ways a picture can differ, applied to a scene's item list without touching the
// original: remove an object, add one, change a colour or a part (set), move, mirror or resize it.

export const KINDS = ['remove', 'add', 'set', 'move', 'flip', 'resize'];

/** Short words the HUD shows for a found difference of each kind. */
export const KIND_WORDS = {
  remove: 'MISSING',
  add: 'EXTRA',
  set: 'CHANGED',
  move: 'MOVED',
  flip: 'MIRRORED',
  resize: 'RESIZED',
};

/** A copy of `items` with one difference applied. */
export function applyDifference(items, diff) {
  const out = items.map((it) => ({ ...it }));
  if (diff.kind === 'add') {
    const at = diff.after ? out.findIndex((it) => it.id === diff.after) + 1 : out.length;
    out.splice(at <= 0 ? out.length : at, 0, { ...diff.item, id: `${diff.id}-added` });
    return out;
  }
  const target = out.find((it) => it.id === diff.target);
  if (!target) throw new Error(`difference ${diff.id} names no item ${diff.target}`);
  if (diff.kind === 'remove') target.hidden = true;
  else if (diff.kind === 'set') Object.assign(target, diff.set);
  else if (diff.kind === 'move') {
    target.x = (target.x ?? 400) + (diff.dx ?? 0);
    target.y = (target.y ?? 0) + (diff.dy ?? 0);
  } else if (diff.kind === 'flip') target.flip = !target.flip;
  else if (diff.kind === 'resize') target.s = (target.s ?? 1) * diff.by;
  else throw new Error(`difference ${diff.id} has unknown kind ${diff.kind}`);
  return out;
}

/** A copy of `items` with every difference in the list applied, in order. */
export function applyDifferences(items, diffs) {
  return diffs.reduce((acc, d) => applyDifference(acc, d), items);
}
