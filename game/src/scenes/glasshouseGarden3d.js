// Scene 3, Glasshouse Garden, rendered in 3D: white-framed glass walls, a potting bench of plants
// and cacti, a shelf, hanging baskets, a citrus tree, butterflies, a watering can, a wheelbarrow, a
// birdhouse, a cat and a row of flowers. art/render.py (DUSK_SCENE=glasshouse) renders the original
// and one picture per difference below into game/assets/glasshouse3d/.

export const glasshouseGarden3d = {
  id: 'glasshouse',
  name: 'Glasshouse Garden',
  images: { dir: 'assets/glasshouse3d/' },
  glow: [],
  pool: [
    { id: 'g3-can', label: 'Watering can colour', tier: 'bold', kind: 'set' },
    { id: 'g3-barrow', label: 'Wheelbarrow turned', tier: 'bold', kind: 'flip' },
    { id: 'g3-basket', label: 'Basket blooms colour', tier: 'bold', kind: 'set' },
    { id: 'g3-fly', label: 'Butterfly colour', tier: 'fair', kind: 'set' },
    { id: 'g3-pot', label: 'Pot colour', tier: 'fair', kind: 'set' },
    { id: 'g3-oranges', label: 'Fewer oranges', tier: 'fair', kind: 'set' },
    { id: 'g3-cat', label: 'Cat moved', tier: 'fair', kind: 'move' },
    { id: 'g3-flowers', label: 'Flowers missing', tier: 'fair', kind: 'set' },
    { id: 'g3-cactus', label: 'Extra cactus', tier: 'fair', kind: 'add' },
    { id: 'g3-shelfjar', label: 'Jar gone', tier: 'fair', kind: 'remove' },
    { id: 'g3-fly3', label: 'Butterfly gone', tier: 'subtle', kind: 'remove' },
    { id: 'g3-blooms', label: 'Fewer blooms', tier: 'subtle', kind: 'set' },
    { id: 'g3-leaves', label: 'Fewer leaves', tier: 'subtle', kind: 'set' },
    { id: 'g3-cflower', label: 'Cactus flower gone', tier: 'subtle', kind: 'remove' },
    { id: 'g3-jar', label: 'Jar level', tier: 'subtle', kind: 'set' },
    { id: 'g3-bird', label: 'Bird flew off', tier: 'subtle', kind: 'remove' },
    { id: 'g3-clock', label: 'Clock time', tier: 'subtle', kind: 'set' },
  ],
};
