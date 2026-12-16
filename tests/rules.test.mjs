// Rule tests that need no canvas: run with `node --test tests/`.
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { advance, createHunt, differenceAt, remaining, starsFor, tap, useLantern } from '../game/src/hunt/huntState.js';
import { behindLine, duskFraction, duskLineX, duskWarning, isDark, secondsUntilDark } from '../game/src/pressure/timePressureInTheFrame.js';
import { lanternTarget } from '../game/src/hints/hintThatBehaves.js';
import { LEVELS, secondsPerDifference } from '../game/src/levels/setsThatRaiseTheDifficulty.js';
import { applyDifference, KINDS } from '../game/src/differences/differenceKinds.js';
import { pickDifferences } from '../game/src/differences/differencesHiddenByDesign.js';
import { createRandom } from '../game/src/core/random.js';
import { SCENES } from '../game/src/scenes/scenesWorthStudying.js';

const level = { ...LEVELS[0], diffs: 3, dusk: 100, lanterns: 2, missPenalty: 5, from: 'west' };
const diffs = [
  { id: 'a', label: 'A', kind: 'set', m: { cx: 100, cy: 100, r: 30 } },
  { id: 'b', label: 'B', kind: 'set', m: { cx: 400, cy: 300, r: 30 } },
  { id: 'c', label: 'C', kind: 'set', m: { cx: 700, cy: 500, r: 30 } },
];
const fresh = () => createHunt(level, diffs, createRandom(7));

test('a tap inside a hit circle finds it; a far tap misses and pushes the dusk', () => {
  const h = fresh();
  assert.equal(tap(h, 410, 290).type, 'find');
  assert.equal(remaining(h), 2);
  assert.equal(h.score, 100);
  const t0 = h.t;
  assert.equal(tap(h, 250, 450).type, 'miss');
  assert.equal(h.t, t0 + 5);
  assert.equal(h.combo, 0);
  assert.equal(h.misses.length, 1);
});

test('tapping a found difference again costs nothing', () => {
  const h = fresh();
  tap(h, 400, 300);
  const t0 = h.t;
  assert.equal(tap(h, 402, 302).type, 'again');
  assert.equal(h.t, t0);
  assert.equal(h.misses.length, 0);
});

test('the combo multiplies points and a find behind the dusk scores half', () => {
  const h = fresh();
  tap(h, 700, 500);
  tap(h, 400, 300);
  assert.equal(h.score, 100 + 200);
  advance(h, 20);
  assert.ok(isDark(100, 100, h.fraction, 'west', []));
  tap(h, 100, 100);
  assert.equal(h.duskFinds, 1);
  assert.equal(h.outcome, 'clear');
  assert.equal(h.bonus, 80 * 10);
  assert.equal(h.score, 300 + 50 * 3 + h.bonus);
});

test('the level ends at night when the dusk covers the picture', () => {
  const h = fresh();
  advance(h, 99);
  assert.equal(h.outcome, null);
  advance(h, 2);
  assert.equal(h.outcome, 'night');
  assert.equal(h.stars.count, 0);
});

test('misses can bring the night on', () => {
  const h = fresh();
  for (let i = 0; i < 20 && !h.outcome; i += 1) tap(h, 250, 450);
  assert.equal(h.outcome, 'night');
});

test('stars: all found, 70% in daylight, at most one miss', () => {
  const h = fresh();
  tap(h, 100, 100);
  tap(h, 400, 300);
  tap(h, 700, 500);
  assert.deepEqual(starsFor(h), { all: true, daylight: true, careful: true, count: 3 });
});

test('the dusk line sweeps from its side and says when a point goes dark', () => {
  assert.equal(duskLineX(0.25, 'west'), 200);
  assert.equal(duskLineX(0.25, 'east'), 600);
  assert.ok(behindLine(100, 0.25, 'west'));
  assert.ok(!behindLine(100, 0.25, 'east'));
  assert.equal(secondsUntilDark(400, 10, 100, 'west'), 40);
  assert.equal(secondsUntilDark(600, 10, 100, 'east'), 15);
  assert.equal(duskFraction(150, 100), 1);
});

test('the warning counts unfound differences the dusk reaches within ten seconds', () => {
  const h = fresh();
  advance(h, 6);
  const w = duskWarning(h);
  assert.equal(w.soon, 1);
  assert.ok(w.first > 6 && w.first <= 7);
});

test('a lantern lights a circle around the most urgent unfound difference, keeps it lit, resets the combo', () => {
  const h = fresh();
  tap(h, 400, 300);
  advance(h, 20);
  assert.equal(lanternTarget(h).id, 'a');
  const ev = useLantern(h);
  assert.equal(ev.type, 'lantern');
  assert.ok(Math.hypot(ev.x - 100, ev.y - 100) < ev.r - 30);
  assert.equal(h.combo, 0);
  assert.equal(h.lanternsLeft, 1);
  assert.ok(!isDark(100, 100, h.fraction, 'west', h.lanterns));
  tap(h, 100, 100);
  assert.equal(h.litFinds, 2);
});

test('no lanterns left is refused without cost', () => {
  const h = fresh();
  useLantern(h);
  useLantern(h);
  const t0 = h.t;
  assert.equal(useLantern(h).type, 'noLantern');
  assert.equal(h.t, t0);
});

test('the same seed places the same lantern circles', () => {
  const a = fresh();
  const b = fresh();
  assert.deepEqual(useLantern(a), useLantern(b));
});

test('the sets raise the difficulty one by one', () => {
  for (let i = 1; i < LEVELS.length; i += 1) {
    const a = LEVELS[i - 1];
    const b = LEVELS[i];
    assert.ok(b.diffs > a.diffs, `level ${i + 1} hides more`);
    assert.ok(secondsPerDifference(b) < secondsPerDifference(a), `level ${i + 1} gives less time a difference`);
    assert.ok(b.lanterns <= a.lanterns && b.missPenalty >= a.missPenalty);
    assert.ok((b.quota.subtle ?? 0) >= (a.quota.subtle ?? 0));
  }
});

test('every scene pool names real items and valid kinds, with unique ids', () => {
  for (const s of SCENES) {
    if (s.images) {
      for (const name of ['base', ...s.pool.map((d) => d.id)]) assert.ok(existsSync(new URL(`../game/${s.images.dir}${name}.jpg`, import.meta.url)), `${s.id} has ${name}.jpg`);
      const level = LEVELS.find((l) => l.scene === s.id);
      assert.ok(s.pool.length >= level.diffs + 4, `${s.id} pool is larger than its set`);
      assert.equal(new Set(s.pool.map((d) => d.id)).size, s.pool.length);
      continue;
    }
    const ids = new Set(s.items.map((it) => it.id));
    assert.equal(ids.size, s.items.length, `${s.id} item ids unique`);
    const poolIds = new Set(s.pool.map((d) => d.id));
    assert.equal(poolIds.size, s.pool.length, `${s.id} pool ids unique`);
    for (const d of s.pool) {
      assert.ok(KINDS.includes(d.kind), d.id);
      assert.ok(['bold', 'fair', 'subtle'].includes(d.tier), d.id);
      if (d.kind !== 'add') assert.ok(ids.has(d.target), `${d.id} targets ${d.target}`);
      const changed = applyDifference(s.items, d);
      assert.notDeepEqual(changed, s.items, `${d.id} changes something`);
    }
    const level = LEVELS.find((l) => l.scene === s.id);
    assert.ok(s.pool.length >= level.diffs + 4, `${s.id} pool is larger than its set`);
  }
});

test('picking keeps hit circles apart, fills the count and repeats with the seed', () => {
  const pool = Array.from({ length: 14 }, (_, i) => ({ id: `d${i}`, tier: ['bold', 'fair', 'subtle'][i % 3], m: { count: 500, contrast: 200, box: { x0: 0, y0: 0, x1: 20, y1: 20 }, cx: 60 + (i % 7) * 100, cy: 120 + Math.floor(i / 7) * 250, r: 30 } }));
  const lv = { diffs: 8, quota: { bold: 2, fair: 3, subtle: 3 } };
  const a = pickDifferences(pool, lv, createRandom(3));
  const b = pickDifferences(pool, lv, createRandom(3));
  assert.equal(a.length, 8);
  assert.deepEqual(a.map((d) => d.id), b.map((d) => d.id));
  for (const x of a) for (const y of a) if (x !== y) assert.ok(Math.hypot(x.m.cx - y.m.cx, x.m.cy - y.m.cy) > 60);
});

test('the dusk swallowing an unfound difference is an event that names no place', () => {
  const h = fresh();
  advance(h, 10);
  assert.equal(h.events.filter((e) => e.type === 'swallowed').length, 0);
  advance(h, 5);
  const ev = h.events.filter((e) => e.type === 'swallowed');
  assert.equal(ev.length, 1);
  assert.equal(ev[0].x, undefined);
  assert.equal(h.swallowed, 1);
  useLantern(h);
  assert.equal(h.swallowed, 0);
});

test('differenceAt picks the nearest unfound circle', () => {
  const h = fresh();
  assert.equal(differenceAt(h, 95, 105).id, 'a');
  assert.equal(differenceAt(h, 250, 250), null);
});
