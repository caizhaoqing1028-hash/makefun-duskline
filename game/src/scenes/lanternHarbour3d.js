// Scene 6, Lantern Harbour Festival, rendered in 3D: a lit diorama of a quay with four painted
// houses, a string of paper lanterns, two striped stalls, barrels and crates, three boats and a
// lighthouse on its rock. art/render.py builds it in Blender and renders the original and one
// picture per difference below (same ids), into game/assets/harbour3d/.

export const lanternHarbour3d = {
  id: 'festival',
  name: 'Lantern Harbour Festival',
  images: { dir: 'assets/harbour3d/' },
  // Lights that glow when the dusk reaches them (scene pixels); `unless` names the difference that
  // removes that light, so it never glows on one side only.
  glow: [
    { x: 30, y: 210, r: 46, unless: null },
    { x: 438, y: 270, r: 46, unless: 'r-lamp' },
    { x: 85, y: 97, r: 34 },
    { x: 148, y: 110, r: 34 },
    { x: 213, y: 123, r: 34 },
    { x: 277, y: 133, r: 34 },
    { x: 340, y: 140, r: 34 },
    { x: 404, y: 146, r: 34 },
    { x: 762, y: 118, r: 52 },
  ],
  pool: [
    { id: 'r-roof', label: 'Roof colour', tier: 'bold', kind: 'set' },
    { id: 'r-hull', label: 'Yacht hull colour', tier: 'bold', kind: 'set' },
    { id: 'r-awning', label: 'Stall awning colour', tier: 'bold', kind: 'set' },
    { id: 'r-barrel', label: 'A barrel gone', tier: 'fair', kind: 'remove' },
    { id: 'r-crate', label: 'Orange crate moved', tier: 'fair', kind: 'move' },
    { id: 'r-lamp', label: 'Lamp post gone', tier: 'fair', kind: 'remove' },
    { id: 'r-tree', label: 'Tree grew', tier: 'fair', kind: 'resize' },
    { id: 'r-light', label: 'Lighthouse stripes', tier: 'fair', kind: 'set' },
    { id: 'r-sail', label: 'Sail colour', tier: 'fair', kind: 'set' },
    { id: 'r-extra', label: 'Extra crate', tier: 'fair', kind: 'add' },
    { id: 'r-rowboat', label: 'Rowing boat colour', tier: 'fair', kind: 'set' },
    { id: 'r-stripes', label: 'Sail stripes colour', tier: 'fair', kind: 'set' },
    { id: 'r-buoy', label: 'Buoy colour', tier: 'subtle', kind: 'set' },
    { id: 'r-window', label: 'A window gone', tier: 'subtle', kind: 'remove' },
    { id: 'r-door', label: 'Door colour', tier: 'subtle', kind: 'set' },
    { id: 'r-lantern', label: 'Lantern colour', tier: 'subtle', kind: 'set' },
    { id: 'r-chimney', label: 'Chimney gone', tier: 'subtle', kind: 'remove' },
    { id: 'r-gull', label: 'A gull flew off', tier: 'subtle', kind: 'remove' },
    { id: 'r-flag', label: 'Flag colour', tier: 'subtle', kind: 'set' },
    { id: 'r-bench', label: 'Bench moved', tier: 'subtle', kind: 'move' },
    { id: 'r-cat', label: 'Cat patch gone', tier: 'subtle', kind: 'set' },
    { id: 'r-fish', label: 'Leaping fish gone', tier: 'subtle', kind: 'remove' },
  ],
};
