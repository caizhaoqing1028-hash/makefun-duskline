# DUSKLINE — design

A spot the difference game where **the sun sets across both pictures**. A line of dusk sweeps over the
scene; a difference the dusk has swallowed is still there but dim, harder to see and worth half.

## The one decision

> The dusk line moves toward the hidden differences. Do you hunt the strip the dusk reaches next
> (hard to find later), or take the easy finds in full light first?

- A marker on the panels shows where the dusk will be in 10 seconds. The HUD says
  `DUSK IN 9s · 2 STILL HIDDEN THERE`.
- **Lantern (hint)**: lights a circle around one unfound difference and keeps that circle lit for
  the rest of the level. It costs one lantern (2–3 per level) and resets the combo. Use it now on a
  hard one before dark, or save it to rescue one the dusk already swallowed.
- **Misclick**: the dusk jumps forward (`SHADOW +5s`) and the combo resets. Rapid guessing feeds the
  dark.
- Score: lit find 100 × combo, dusk find 50 × combo. Stars: all found, ≥ 70% found in daylight,
  ≤ 1 misclick.

When the strip about to go dark holds a subtle difference, hunt there first. When it holds only bold
ones (still visible at dusk), take the bright side first. The lantern changes the answer again.

## Scenes (procedural canvas, original)

Six hand-composed scenes drawn by our own prop library (gradients, soft shadows, outlines), each with
a pool of 12–16 differences; a seed picks the set for a run (no overlap).

1. Lighthouse Cove — 5 differences, 100 s dusk
2. Fruit Market Lane — 6
3. Glasshouse Garden — 7
4. Hilltop Station — 8
5. Toymaker's Attic — 9
6. Lantern Harbour Festival — 10

Difference kinds: missing object, colour change, moved, mirrored, resized, extra object, changed part
(stripes, clock hands, window open/closed, count of fruit). Each has a tier: bold / fair / subtle;
later scenes draw more subtle ones, have more differences, a faster dusk, fewer lanterns and a bigger
misclick penalty.

Fairness check (tests and at load): every difference's changed pixels are measured by rendering the
scene with and without it; minimum changed area, minimum colour contrast, hit circle from the
changed-pixel box, no two hit circles overlap, and the two panels differ only inside declared boxes.

## Controls

Mouse: click either picture. Keyboard: arrows/WASD move a crosshair, Space marks, H lantern,
P pause, Enter next, Esc menu, M mute. The cursor is mirrored on the other panel.

## Screenshots (each proves one thing)

1. Cover — the hunt mid-level: both panels large, 4 found rings, 4 left, dusk covering one side, the
   10-second dusk mark, `4 / 8 LEFT`, `DUSK IN 9s · 2 STILL HIDDEN THERE`, a fresh find with `+300`.
2. Lantern hint behaving: a lit circle in the dark rescuing a difference, `LANTERN −1 · COMBO RESET`.
3. Harder set: the festival scene, 10 differences, a misclick `SHADOW +6s`.
4. Level result: lit / dusk finds, misses, time, best combo, stars, and the six-scene path.
