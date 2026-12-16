// Scene 1, Lighthouse Cove, rendered in 3D: a green headland with a striped lighthouse, two
// cottages, a fence and flowers above a sandy beach with an umbrella, a sandcastle and beach toys,
// a pier, a sailboat and a balloon. art/render.py (DUSK_SCENE=cove) renders the original and one
// picture per difference below into game/assets/cove3d/.

export const lighthouseCove3d = {
  id: 'cove',
  name: 'Lighthouse Cove',
  images: { dir: 'assets/cove3d/' },
  glow: [
    { x: 118, y: 88, r: 56 },
    { x: 398, y: 246, r: 46, unless: 'c3-lamp' },
  ],
  pool: [
    { id: 'c3-hull', label: 'Boat hull colour', tier: 'bold', kind: 'set' },
    { id: 'c3-umbrella', label: 'Umbrella colour', tier: 'bold', kind: 'set' },
    { id: 'c3-roof', label: 'Cottage roof colour', tier: 'bold', kind: 'set' },
    { id: 'c3-light', label: 'Lighthouse stripes', tier: 'fair', kind: 'set' },
    { id: 'c3-stripe', label: 'Sail stripes colour', tier: 'fair', kind: 'set' },
    { id: 'c3-farboat', label: 'Far boat gone', tier: 'fair', kind: 'remove' },
    { id: 'c3-tree', label: 'Tree grew', tier: 'fair', kind: 'resize' },
    { id: 'c3-balloon', label: 'Balloon colour', tier: 'fair', kind: 'set' },
    { id: 'c3-mailbox', label: 'Mailbox gone', tier: 'fair', kind: 'remove' },
    { id: 'c3-towel', label: 'Towel colour', tier: 'fair', kind: 'set' },
    { id: 'c3-lamp', label: 'Lamp post gone', tier: 'fair', kind: 'remove' },
    { id: 'c3-door', label: 'Cottage door colour', tier: 'subtle', kind: 'set' },
    { id: 'c3-chimney', label: 'Chimney gone', tier: 'subtle', kind: 'remove' },
    { id: 'c3-ball', label: 'Beach ball rolled', tier: 'subtle', kind: 'move' },
    { id: 'c3-flag', label: 'Castle flag colour', tier: 'subtle', kind: 'set' },
    { id: 'c3-bucket', label: 'Bucket colour', tier: 'subtle', kind: 'set' },
    { id: 'c3-crab', label: 'Crab gone', tier: 'subtle', kind: 'remove' },
    { id: 'c3-buoy', label: 'Buoy colour', tier: 'subtle', kind: 'set' },
    { id: 'c3-flowers', label: 'Flower colour', tier: 'subtle', kind: 'set' },
    { id: 'c3-star', label: 'Starfish colour', tier: 'subtle', kind: 'set' },
    { id: 'c3-shell', label: 'Extra shell', tier: 'subtle', kind: 'add' },
  ],
};
