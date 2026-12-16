// Scene 5, Toymaker's Attic, rendered in 3D: a plank room with a round window, two shelves of
// books, jars and toys, hanging lamps, a wall clock and kite, and a rug with a rocking horse, a
// chest, a teddy, a toy train, blocks, a drum and a ball. art/render.py (DUSK_SCENE=attic) renders
// the original and one picture per difference below into game/assets/attic3d/.

export const toymakersAttic3d = {
  id: 'attic',
  name: "Toymaker's Attic",
  images: { dir: 'assets/attic3d/' },
  glow: [
    { x: 285, y: 128, r: 56, unless: 'a3-lamp' },
    { x: 535, y: 140, r: 56 },
  ],
  pool: [
    { id: 'a3-chest', label: 'Chest opened', tier: 'bold', kind: 'set' },
    { id: 'a3-horse', label: 'Horse turned round', tier: 'bold', kind: 'flip' },
    { id: 'a3-lamp', label: 'Lamp gone', tier: 'bold', kind: 'remove' },
    { id: 'a3-saddle', label: 'Saddle colour', tier: 'fair', kind: 'set' },
    { id: 'a3-wagon', label: 'A wagon gone', tier: 'fair', kind: 'remove' },
    { id: 'a3-top', label: 'Spinning top gone', tier: 'fair', kind: 'remove' },
    { id: 'a3-ball', label: 'Ball rolled', tier: 'fair', kind: 'move' },
    { id: 'a3-teddy', label: 'Teddy moved', tier: 'fair', kind: 'move' },
    { id: 'a3-kite', label: 'Kite colour', tier: 'fair', kind: 'set' },
    { id: 'a3-sticks', label: 'Drumsticks gone', tier: 'fair', kind: 'remove' },
    { id: 'a3-book', label: 'Book colour', tier: 'fair', kind: 'set' },
    { id: 'a3-bear', label: 'Small bear gone', tier: 'subtle', kind: 'remove' },
    { id: 'a3-bow', label: 'Bow colour', tier: 'subtle', kind: 'set' },
    { id: 'a3-moon', label: 'Moon in the window', tier: 'subtle', kind: 'add' },
    { id: 'a3-block', label: 'Block colour', tier: 'subtle', kind: 'set' },
    { id: 'a3-antenna', label: 'Robot antenna gone', tier: 'subtle', kind: 'remove' },
    { id: 'a3-eyes', label: 'Robot eyes', tier: 'subtle', kind: 'set' },
    { id: 'a3-sun', label: 'Painted sun gone', tier: 'subtle', kind: 'remove' },
    { id: 'a3-clock', label: 'Clock time', tier: 'subtle', kind: 'set' },
    { id: 'a3-jar', label: 'Jar colour', tier: 'subtle', kind: 'set' },
  ],
};
