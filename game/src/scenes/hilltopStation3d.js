// Scene 4, Hilltop Station, rendered in 3D: a platform under a green canopy, brick arches onto
// green hills, a red carriage on the track, a signal, luggage, posters, a clock, lamps, a bench,
// pigeons, a plant and a mailbox. art/render.py (DUSK_SCENE=station) renders the original and one
// picture per difference below into game/assets/station3d/.

export const hilltopStation3d = {
  id: 'station',
  name: 'Hilltop Station',
  images: { dir: 'assets/station3d/' },
  glow: [
    { x: 168, y: 175, r: 50 },
    { x: 652, y: 213, r: 50 },
  ],
  pool: [
    { id: 's3-poster', label: 'Poster gone', tier: 'bold', kind: 'remove' },
    { id: 's3-cat', label: 'Cat on the bench', tier: 'bold', kind: 'add' },
    { id: 's3-balloon', label: 'Balloon gone', tier: 'bold', kind: 'remove' },
    { id: 's3-signal', label: 'Signal turned red', tier: 'fair', kind: 'set' },
    { id: 's3-poster1', label: 'Poster colour', tier: 'fair', kind: 'set' },
    { id: 's3-lamp', label: 'Lamp shade colour', tier: 'fair', kind: 'set' },
    { id: 's3-case', label: 'Suitcase moved', tier: 'fair', kind: 'move' },
    { id: 's3-pigeon', label: 'A pigeon flew off', tier: 'fair', kind: 'remove' },
    { id: 's3-bin', label: 'Bin lid colour', tier: 'fair', kind: 'set' },
    { id: 's3-mailbox', label: 'Mailbox colour', tier: 'fair', kind: 'set' },
    { id: 's3-kite', label: 'Kite gone', tier: 'fair', kind: 'remove' },
    { id: 's3-clock', label: 'Clock time', tier: 'subtle', kind: 'set' },
    { id: 's3-strap', label: 'Strap gone', tier: 'subtle', kind: 'remove' },
    { id: 's3-sticker', label: 'Sticker colour', tier: 'subtle', kind: 'set' },
    { id: 's3-flower', label: 'Flower gone', tier: 'subtle', kind: 'remove' },
    { id: 's3-tree', label: 'Far tree gone', tier: 'subtle', kind: 'remove' },
    { id: 's3-bench', label: 'Bench moved', tier: 'subtle', kind: 'move' },
    { id: 's3-sign', label: 'Sign colour', tier: 'subtle', kind: 'set' },
  ],
};
