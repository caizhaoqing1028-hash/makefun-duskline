// Scene 2, Fruit Market Lane, rendered in 3D: a town square of four tall painted houses with a
// clock, bunting across the square, two striped fruit stalls, crates, a barrel, a lamp, a cat,
// pigeons, potted plants and a balloon. art/render.py (DUSK_SCENE=market) renders the original
// and one picture per difference below into game/assets/market3d/.

export const fruitMarket3d = {
  id: 'market',
  name: 'Fruit Market Lane',
  images: { dir: 'assets/market3d/' },
  glow: [{ x: 383, y: 252, r: 50, unless: 'm3-lamp' }],
  pool: [
    { id: 'm3-roof', label: 'Roof colour', tier: 'bold', kind: 'set' },
    { id: 'm3-awning', label: 'Apple stall awning', tier: 'bold', kind: 'set' },
    { id: 'm3-balloon', label: 'Balloon drifted', tier: 'bold', kind: 'move' },
    { id: 'm3-lamp', label: 'Lamp post gone', tier: 'fair', kind: 'remove' },
    { id: 'm3-shutters', label: 'Shutter colour', tier: 'fair', kind: 'set' },
    { id: 'm3-door', label: 'Door colour', tier: 'fair', kind: 'set' },
    { id: 'm3-limes', label: 'Lemons became limes', tier: 'fair', kind: 'set' },
    { id: 'm3-crate', label: 'Plums became apples', tier: 'fair', kind: 'set' },
    { id: 'm3-cat', label: 'Cat moved', tier: 'fair', kind: 'move' },
    { id: 'm3-extra', label: 'Extra flower pot', tier: 'fair', kind: 'add' },
    { id: 'm3-colour', label: 'Balloon colour', tier: 'fair', kind: 'set' },
    { id: 'm3-window', label: 'A window gone', tier: 'subtle', kind: 'remove' },
    { id: 'm3-apples', label: 'Fewer apples', tier: 'subtle', kind: 'set' },
    { id: 'm3-pot', label: 'Flower colour', tier: 'subtle', kind: 'set' },
    { id: 'm3-pigeon', label: 'A pigeon flew off', tier: 'subtle', kind: 'remove' },
    { id: 'm3-chimney', label: 'Chimney gone', tier: 'subtle', kind: 'remove' },
    { id: 'm3-flag', label: 'Bunting flag colour', tier: 'subtle', kind: 'set' },
    { id: 'm3-hoop', label: 'Barrel hoop colour', tier: 'subtle', kind: 'set' },
    { id: 'm3-clock', label: 'Clock time', tier: 'subtle', kind: 'set' },
    { id: 'm3-tail', label: 'Cat tail down', tier: 'subtle', kind: 'set' },
  ],
};
