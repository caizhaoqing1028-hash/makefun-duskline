# DUSKLINE 3D scene: Lantern Harbour as a lit diorama, rendered by Blender from primitives (no
# downloaded assets). Renders the original picture and one picture per pool difference into
# game/assets/harbour3d/. Run: blender -b -P art/render.py -- <repo>/game/assets/harbour3d [only-id]
import bpy, math, os, sys, copy

OUT = sys.argv[sys.argv.index('--') + 1]
ONLY = sys.argv[sys.argv.index('--') + 2] if len(sys.argv) > sys.argv.index('--') + 2 else None
os.makedirs(OUT, exist_ok=True)

def hexc(h, a=1.0):
    h = h.lstrip('#')
    srgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb]
    return (*lin, a)

# The scene's parameters: every difference changes one of these.
BASE = {
    'roofs': ['#d84a3a', '#2f6fd6', '#1f9e8a', '#8e44c9'],
    'walls': ['#ffd9a8', '#fff0a6', '#bfe8e0', '#ffc4d0'],
    'doors': ['#6b3b2a', '#1e7a6e', '#c0392b', '#3b4fb0'],
    'chimneys': [True, False, True, True],
    'windows': [True] * 8,
    'awning1': ['#e53935', '#ffffff'],
    'awning2': ['#1e88e5', '#ffffff'],
    'hull1': '#1e6fd9', 'hull2': '#f5b018', 'hull3': '#9b3fc9',
    'sail2': '#ffffff', 'stripes1': '#e53935',
    'barrels': [True, True, True],
    'crate1': (-1.2, -0.35), 'extraCrate': False,
    'lamps': [True, True],
    'trees': [1.0, 1.0],
    'lightStripe': '#e53935',
    'buoys': ['#ff5a36', '#2fae55'],
    'lanterns': ['#ff7a3d', '#ffcf3d', '#ff4f8b', '#ff7a3d', '#ffcf3d', '#ff4f8b'],
    'flag': '#e53935', 'gulls': [True, True, True],
    'catSpot': True, 'fish': True, 'bench': (-5.9, -0.2),
}

# The pool: id -> change. Labels and tiers live in the game's scene file.
POOL = {
    'r-roof': lambda p: p['roofs'].__setitem__(1, '#2fae55'),
    'r-hull': lambda p: p.__setitem__('hull2', '#e53935'),
    'r-barrel': lambda p: p['barrels'].__setitem__(1, False),
    'r-crate': lambda p: p.__setitem__('crate1', (-0.55, -0.35)),
    'r-lamp': lambda p: p['lamps'].__setitem__(1, False),
    'r-tree': lambda p: p['trees'].__setitem__(0, 1.35),
    'r-light': lambda p: p.__setitem__('lightStripe', '#1e6fd9'),
    'r-buoy': lambda p: p['buoys'].__setitem__(1, '#ff5a36'),
    'r-window': lambda p: p['windows'].__setitem__(6, False),
    'r-door': lambda p: p['doors'].__setitem__(3, '#e53935'),
    'r-lantern': lambda p: p['lanterns'].__setitem__(2, '#7e57c2'),
    'r-sail': lambda p: p.__setitem__('sail2', '#ffd23f'),
    'r-chimney': lambda p: p['chimneys'].__setitem__(3, False),
    'r-extra': lambda p: p.__setitem__('extraCrate', True),
    'r-gull': lambda p: p['gulls'].__setitem__(2, False),
    'r-flag': lambda p: p.__setitem__('flag', '#1e88e5'),
    'r-awning': lambda p: p.__setitem__('awning2', ['#43a047', '#ffffff']),
    'r-bench': lambda p: p.__setitem__('bench', (-5.2, -0.2)),
    'r-stripes': lambda p: p.__setitem__('stripes1', '#ffd23f'),
    'r-rowboat': lambda p: p.__setitem__('hull3', '#2fae55'),
    'r-cat': lambda p: p.__setitem__('catSpot', False),
    'r-fish': lambda p: p.__setitem__('fish', False),
}

MATS = {}
def mat(color, emit=0.0, rough=0.55):
    key = (color, emit, rough)
    if key in MATS:
        return MATS[key]
    m = bpy.data.materials.new(f'm{len(MATS)}')
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = hexc(color)
    b.inputs['Roughness'].default_value = rough
    if emit:
        b.inputs['Emission Color'].default_value = hexc(color)
        b.inputs['Emission Strength'].default_value = emit
    MATS[key] = m
    return m

def finish(o, color, emit=0.0, bevel=0.0, rough=0.55):
    o.data.materials.append(mat(color, emit, rough))
    if bevel:
        bm = o.modifiers.new('bev', 'BEVEL')
        bm.width = bevel
        bm.segments = 2
    for f in o.data.polygons:
        f.use_smooth = bevel > 0 or len(o.data.polygons) > 12
    return o

def box(loc, size, color, bevel=0.04, rot=0.0, rough=0.55):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=(0, 0, rot))
    o = bpy.context.object
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    return finish(o, color, bevel=bevel, rough=rough)

def cyl(loc, r, h, color, verts=28, emit=0.0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot)
    return finish(bpy.context.object, color, emit=emit, bevel=0.02)

def cone(loc, r1, r2, h, color, verts=28):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=h, location=loc)
    return finish(bpy.context.object, color)

def ball(loc, r, color, emit=0.0, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=16, radius=r, location=loc)
    o = bpy.context.object
    o.scale = scale
    return finish(o, color, emit=emit)

def mesh(verts, faces, color, emit=0.0):
    me = bpy.data.meshes.new('m')
    me.from_pydata(verts, [], faces)
    o = bpy.data.objects.new('o', me)
    bpy.context.collection.objects.link(o)
    o.data.materials.append(mat(color, emit))
    return o

def roof(x, y, z, w, d, h, color):
    v = [(x - w / 2, y - d / 2, z), (x + w / 2, y - d / 2, z), (x + w / 2, y + d / 2, z), (x - w / 2, y + d / 2, z), (x - w / 2, y, z + h), (x + w / 2, y, z + h)]
    o = mesh(v, [(0, 1, 5, 4), (3, 2, 5, 4), (0, 3, 4), (1, 2, 5)], color)
    sol = o.modifiers.new('s', 'SOLIDIFY')
    sol.thickness = 0.08
    return o

def setup(sky='#bcd8ff'):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear()
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_EEVEE'
    sc.render.resolution_x, sc.render.resolution_y = 800, 600
    sc.render.film_transparent = False
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    sc.view_settings.exposure = 0.15
    try:
        sc.eevee.taa_render_samples = 48
    except Exception:
        pass
    world = bpy.data.worlds.new('w')
    sc.world = world
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs['Color'].default_value = hexc('#bcd8ff')
    world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.85


def light_and_camera(target, cam_loc, ortho):
    bpy.ops.object.light_add(type='SUN', rotation=(math.radians(48), math.radians(8), math.radians(-38)))
    sun = bpy.context.object
    sun.data.energy = 3.6
    sun.data.color = (1.0, 0.94, 0.84)
    sun.data.angle = math.radians(6)
    bpy.ops.object.empty_add(location=target)
    tgt = bpy.context.object
    bpy.ops.object.camera_add(location=cam_loc)
    cam = bpy.context.object
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = ortho
    c = cam.constraints.new('TRACK_TO')
    c.target = tgt
    c.track_axis = 'TRACK_NEGATIVE_Z'
    c.up_axis = 'UP_Y'
    bpy.context.scene.camera = cam


def house(x, y, w, h, wall, roof_c, door, chimney=False, windows=(True, True, True, True), shutters=None, rows=1):
    box((x, y, 0.6 + h / 2), (w, 1.6, h), wall, bevel=0.05)
    roof(x, y, 0.6 + h, w + 0.25, 1.85, 0.8, roof_c)
    if chimney:
        box((x + 0.45, y + 0.2, 0.6 + h + 0.55), (0.25, 0.25, 0.7), '#8d6e63', bevel=0.02)
    box((x, y - 0.82, 0.6 + 0.42), (0.42, 0.06, 0.84), door, bevel=0.02)
    k = 0
    for r in range(rows):
        for wx in (-w * 0.28, w * 0.28):
            if windows[k]:
                z = 0.6 + h - 0.6 - r * 0.9
                box((x + wx, y - 0.82, z), (0.34, 0.06, 0.42), '#9fd4ff', bevel=0.01, rough=0.1)
                box((x + wx, y - 0.84, z), (0.06, 0.07, 0.42), '#ffffff', bevel=0)
                if shutters:
                    for sx in (-0.24, 0.24):
                        box((x + wx + sx, y - 0.82, z), (0.12, 0.07, 0.44), shutters, bevel=0.01)
            k += 1


def build(p):
    setup()

    # Sea and quay.
    box((2, 2, -0.15), (30, 24, 0.3), '#3aa8cf', bevel=0, rough=0.25)
    box((-3.4, 2.6, 0.2), (8.4, 6.2, 0.8), '#d9c4a8', bevel=0.06)
    for i in range(9):
        box((-7.2 + i * 0.95, -0.52, 0.62), (0.88, 0.12, 0.06), '#c3a98a', bevel=0.01)
    # Little waves.
    for i, (x, y) in enumerate([(2.6, -2.9), (4.6, -1.0), (1.4, -3.4), (5.9, 2.2), (3.4, 0.6), (5.8, -2.8), (2.2, 4.8), (4.2, 2.6)]):
        box((x, y, 0.02), (0.5, 0.05, 0.02), '#d9f3ff', bevel=0)

    # Houses along the back of the quay.
    hx = [-6.4, -4.6, -2.8, -1.0]
    hh = [2.2, 2.7, 2.35, 2.55]
    for i in range(4):
        x, h = hx[i], hh[i]
        box((x, 4.0, 0.6 + h / 2), (1.6, 1.6, h), p['walls'][i], bevel=0.05)
        roof(x, 4.0, 0.6 + h, 1.85, 1.85, 0.8, p['roofs'][i])
        if p['chimneys'][i]:
            box((x + 0.45, 4.2, 0.6 + h + 0.55), (0.25, 0.25, 0.7), '#8d6e63', bevel=0.02)
        box((x, 3.18, 0.6 + 0.42), (0.42, 0.06, 0.84), p['doors'][i], bevel=0.02)
        for k, wx in enumerate((-0.45, 0.45)):
            idx = i * 2 + k
            if p['windows'][idx]:
                box((x + wx, 3.18, 0.6 + h - 0.6), (0.34, 0.06, 0.42), '#9fd4ff', bevel=0.01, rough=0.1)
                box((x + wx, 3.16, 0.6 + h - 0.6), (0.06, 0.07, 0.42), '#ffffff', bevel=0)
    # Strings of lanterns between the houses.
    for i, c in enumerate(p['lanterns']):
        x = -6.6 + i * 1.12
        z = 3.05 - 0.18 * math.sin((i + 0.5) / 6 * math.pi)
        ball((x, 3.0, z), 0.17, c, emit=1.6, scale=(1, 1, 1.15))
    for i in range(6):
        cyl((-6.6 + i * 1.12 + 0.56, 3.0, 3.05), 0.012, 1.12, '#3a2c4a', verts=6, rot=(0, math.pi / 2, 0))

    # Market stalls with striped awnings and fruit.
    for sx, aw in ((-5.4, p['awning1']), (-2.6, p['awning2'])):
        box((sx, 1.4, 0.95), (1.8, 0.8, 0.7), '#a1785a', bevel=0.04)
        for post in (-0.82, 0.82):
            cyl((sx + post, 1.05, 1.55), 0.05, 1.9, '#6d4c41', verts=10)
        for k in range(6):
            box((sx - 0.75 + k * 0.3, 1.25, 2.45), (0.3, 1.1, 0.06), aw[k % 2], bevel=0.0, rot=0)
        for k in range(5):
            ball((sx - 0.6 + k * 0.3, 1.25, 1.42), 0.14, ['#e53935', '#ff9800', '#fdd835', '#8bc34a', '#e53935'][k])
    # Crates, barrels, bench, lamps, trees, flag, cat.
    cx, cy = p['crate1']
    box((cx, cy + 1.0, 0.85), (0.5, 0.5, 0.5), '#c8a165', bevel=0.03)
    for k in range(3):
        ball((cx - 0.15 + k * 0.15, cy + 1.0, 1.15), 0.1, '#ff9800')
    if p['extraCrate']:
        box((-3.9, 0.35, 0.85), (0.5, 0.5, 0.5), '#c8a165', bevel=0.03)
    for i, on in enumerate(p['barrels']):
        if on:
            bx = -0.6 + i * 0.55
            cyl((bx, 1.9, 0.95), 0.24, 0.7, '#8d5a35')
            cyl((bx, 1.9, 0.75), 0.255, 0.07, '#4a4a55')
            cyl((bx, 1.9, 1.15), 0.255, 0.07, '#4a4a55')
    bx, by = p['bench']
    box((bx, by + 0.9, 0.85), (0.9, 0.3, 0.08), '#8d6e63', bevel=0.02)
    box((bx, by + 1.05, 1.05), (0.9, 0.06, 0.3), '#8d6e63', bevel=0.02)
    for i, on in enumerate(p['lamps']):
        if on:
            lx = [-6.9, 0.3][i]
            cyl((lx, 0.3, 1.5), 0.05, 1.8, '#37474f', verts=10)
            ball((lx, 0.3, 2.45), 0.15, '#fff1b0', emit=2.0)
            cone((lx, 0.3, 2.65), 0.2, 0.02, 0.2, '#37474f')
    for i, s in enumerate(p['trees']):
        tx = [-7.4, 0.55][i]
        cyl((tx, 3.6, 1.0), 0.09 * s, 0.9 * s, '#7a4a2e', verts=10)
        ball((tx, 3.6, 1.0 + 0.75 * s), 0.55 * s, '#3fae55')
    cyl((-3.6, 0.25, 1.6), 0.03, 2.0, '#cfd8dc', verts=8)
    flag = mesh([(-3.6, 0.25, 2.55), (-2.95, 0.25, 2.4), (-3.6, 0.25, 2.2)], [(0, 1, 2)], p['flag'])
    flag.modifiers.new('s', 'SOLIDIFY').thickness = 0.02
    ball((-4.7, 0.2, 0.82), 0.2, '#546e7a', scale=(1, 1, 0.8))
    ball((-4.7, 0.2, 1.08), 0.13, '#546e7a')
    if p['catSpot']:
        ball((-4.62, 0.05, 0.86), 0.08, '#ffffff')

    # Boats.
    def boat(x, y, s, hull, sail=None, stripes=None):
        box((x, y, 0.15 * s), (1.9 * s, 0.75 * s, 0.38 * s), hull, bevel=0.12 * s)
        box((x, y, 0.36 * s), (1.95 * s, 0.8 * s, 0.06 * s), '#fff8e1', bevel=0.02)
        if sail:
            cyl((x - 0.1 * s, y, 1.4 * s), 0.035 * s, 2.2 * s, '#6d4c41', verts=8)
            sl = mesh([(x - 0.05 * s, y, 0.55 * s), (x + 0.95 * s, y, 0.55 * s), (x - 0.05 * s, y, 2.4 * s)], [(0, 1, 2)], sail)
            sl.modifiers.new('s', 'SOLIDIFY').thickness = 0.02
            if stripes:
                for k in range(2):
                    z0 = 0.8 * s + k * 0.55 * s
                    w0 = 0.95 * s * (1 - (z0 - 0.55 * s) / (1.85 * s))
                    st = mesh([(x - 0.04 * s, y - 0.015, z0), (x - 0.04 * s + w0, y - 0.015, z0), (x - 0.04 * s + w0 * 0.85, y - 0.015, z0 + 0.22 * s), (x - 0.04 * s, y - 0.015, z0 + 0.22 * s)], [(0, 1, 2, 3)], stripes)
    boat(2.7, -1.5, 1.0, p['hull1'], '#ffffff', p['stripes1'])
    boat(5.0, 1.0, 0.75, p['hull2'], p['sail2'])
    boat(3.2, 3.4, 0.6, p['hull3'])
    for i, c in enumerate(p['buoys']):
        x, y = [(1.5, -0.2), (5.4, -2.0)][i]
        ball((x, y, 0.15), 0.2, c)
        ball((x, y, 0.38), 0.07, '#ffffff', emit=0.5)
    if p['fish']:
        ball((4.0, -2.9, 0.35), 0.16, '#ffa726', scale=(1.6, 0.6, 0.8))
    # Lighthouse on a rock.
    ball((4.7, 5.2, 0.0), 1.0, '#8e89a3', scale=(1.2, 1.0, 0.6))
    for k in range(4):
        cyl((4.7, 5.2, 0.75 + k * 0.6), 0.42 - k * 0.04, 0.6, '#ffffff' if k % 2 == 0 else p['lightStripe'])
    cyl((4.7, 5.2, 3.25), 0.32, 0.4, '#fff3b0', emit=1.5)
    cone((4.7, 5.2, 3.65), 0.42, 0.05, 0.45, '#e53935')
    # Gulls.
    for i, on in enumerate(p['gulls']):
        if on:
            x, y, z = [(1.8, 0.8, 3.4), (2.6, 1.4, 3.8), (4.2, 2.2, 3.6)][i]
            w = mesh([(x - 0.3, y, z + 0.08), (x, y, z), (x + 0.3, y, z + 0.08), (x, y + 0.08, z + 0.02)], [(0, 1, 3), (1, 2, 3)], '#ffffff')
            w.modifiers.new('s', 'SOLIDIFY').thickness = 0.03

    light_and_camera((-0.7, 1.5, 0.9), (4.0, -17.0, 15.5), 13.6)

# ---- Fruit Market Lane: a town square with four tall houses, two fruit stalls, crates, a lamp,
# a cat, pigeons, potted plants, bunting and a balloon. Rendered when DUSK_SCENE=market.
MARKET = {
    'roofs': ['#c62828', '#5d4037', '#00897b', '#5e35b1'],
    'walls': ['#ffcc80', '#b3e5fc', '#f8bbd0', '#dcedc8'],
    'doors': ['#6d4c41', '#00897b', '#6a1b9a', '#c62828'],
    'shutters': ['#3949ab', None, '#fdd835', None],
    'windows': [[True] * 4 for _ in range(4)],
    'chimneys': [False, True, False, True],
    'awning1': ['#e53935', '#ffffff'], 'awning2': ['#1e88e5', '#ffffff'],
    'apples': 6, 'lemons': '#fdd835', 'crateFruit': '#7b1fa2',
    'lamp': True, 'cat': (0.9, -2.2), 'catTail': True,
    'pots': ['#ec407a', '#fdd835'], 'extraPot': False,
    'balloon': '#ffeb3b', 'balloonAt': (1.0, 1.0),
    'pigeons': [True, True], 'flags': ['#e53935', '#fdd835', '#1e88e5', '#43a047', '#ab47bc', '#e53935', '#fdd835', '#1e88e5'],
    'barrelHoop': '#546e7a', 'clock': 10,
}
MARKET_POOL = {
    'm3-roof': lambda p: p['roofs'].__setitem__(2, '#ef6c00'),
    'm3-awning': lambda p: p.__setitem__('awning1', ['#43a047', '#ffffff']),
    'm3-balloon': lambda p: p.__setitem__('balloonAt', (2.0, 1.2)),
    'm3-lamp': lambda p: p.__setitem__('lamp', False),
    'm3-shutters': lambda p: p['shutters'].__setitem__(2, '#29b6f6'),
    'm3-window': lambda p: p['windows'][0].__setitem__(1, False),
    'm3-door': lambda p: p['doors'].__setitem__(1, '#e53935'),
    'm3-apples': lambda p: p.__setitem__('apples', 4),
    'm3-limes': lambda p: p.__setitem__('lemons', '#7cb342'),
    'm3-crate': lambda p: p.__setitem__('crateFruit', '#e53935'),
    'm3-cat': lambda p: p.__setitem__('cat', (1.5, -2.2)),
    'm3-pot': lambda p: p['pots'].__setitem__(1, '#42a5f5'),
    'm3-extra': lambda p: p.__setitem__('extraPot', True),
    'm3-pigeon': lambda p: p['pigeons'].__setitem__(1, False),
    'm3-chimney': lambda p: p['chimneys'].__setitem__(3, False),
    'm3-flag': lambda p: p['flags'].__setitem__(4, '#ff7043'),
    'm3-hoop': lambda p: p.__setitem__('barrelHoop', '#fdd835'),
    'm3-clock': lambda p: p.__setitem__('clock', 2),
    'm3-colour': lambda p: p.__setitem__('balloon', '#e53935'),
    'm3-tail': lambda p: p.__setitem__('catTail', False),
}

def build_market(p):
    setup('#cfe6ff')
    box((0, 0, -0.2), (40, 30, 0.4), '#cbb59c', bevel=0)
    for i in range(14):
        for j in range(8):
            if (i + j) % 3 == 0:
                box((-6.5 + i * 1.0, -4.2 + j * 1.0, 0.01), (0.9, 0.9, 0.02), '#b99f84', bevel=0)
    hx = [-4.2, -1.4, 1.4, 4.2]
    hh = [3.2, 3.5, 3.1, 3.4]
    for i in range(4):
        house(hx[i], 3.2, 2.6, hh[i], p['walls'][i], p['roofs'][i], p['doors'][i], chimney=p['chimneys'][i],
              windows=p['windows'][i], shutters=p['shutters'][i], rows=2)
    # Clock on the blue house.
    cyl((-1.4, 2.36, 3.95), 0.36, 0.08, '#fffaf0', rot=(math.pi / 2, 0, 0))
    a = (p['clock'] / 12) * 2 * math.pi
    box((-1.4 + math.sin(a) * 0.12, 2.3, 3.95 + math.cos(a) * 0.12), (0.05, 0.03, 0.26), '#2c2342', bevel=0, rot=0)
    box((-1.4, 2.3, 4.05), (0.04, 0.03, 0.22), '#2c2342', bevel=0)
    # Bunting across the square.
    for i, c in enumerate(p['flags']):
        x = -5.6 + i * 1.6
        z = 4.3 - 0.35 * math.sin((i + 0.5) / len(p['flags']) * math.pi)
        f = mesh([(x - 0.25, 1.6, z), (x + 0.25, 1.6, z), (x, 1.6, z - 0.45)], [(0, 1, 2)], c)
        f.modifiers.new('s', 'SOLIDIFY').thickness = 0.03
    cyl((0, 1.6, 4.25), 0.012, 13, '#3a2c4a', verts=6, rot=(0, math.pi / 2, 0))
    # Stalls.
    for sx, aw in ((-3.0, p['awning1']), (2.6, p['awning2'])):
        box((sx, -0.2, 0.4), (2.4, 0.9, 0.8), '#a1785a', bevel=0.04)
        for post in (-1.1, 1.1):
            cyl((sx + post, -0.6, 1.0), 0.06, 2.0, '#6d4c41', verts=10)
        for k in range(8):
            box((sx - 1.05 + k * 0.3, -0.35, 2.0), (0.3, 1.3, 0.06), aw[k % 2], bevel=0.0)
    for k in range(p['apples']):
        ball((-3.6 + (k % 3) * 0.28, -0.25 + (k // 3) * 0.22, 0.95 + (k // 3) * 0.1), 0.14, '#e53935')
    for k in range(6):
        ball((-2.6 + (k % 3) * 0.28, -0.25 + (k // 3) * 0.22, 0.95 + (k // 3) * 0.1), 0.14, '#9ccc65')
    for k in range(6):
        ball((2.0 + (k % 3) * 0.28, -0.25 + (k // 3) * 0.22, 0.95 + (k // 3) * 0.1), 0.14, '#ff9800')
    for k in range(6):
        ball((3.0 + (k % 3) * 0.28, -0.25 + (k // 3) * 0.22, 0.95 + (k // 3) * 0.1), 0.13, p['lemons'], scale=(1.2, 1, 1))
    # Crates, barrel, lamp, cat, pots, pigeons, balloon.
    for cx, fruit in ((-4.6, '#e53935'), (-1.0, p['crateFruit']), (4.6, '#ff9800')):
        box((cx, -1.9, 0.3), (0.7, 0.6, 0.6), '#c8a165', bevel=0.03)
        for k in range(3):
            ball((cx - 0.2 + k * 0.2, -1.9, 0.66), 0.12, fruit)
    cyl((1.2, -0.6, 0.45), 0.32, 0.9, '#8d5a35')
    for z in (0.2, 0.7):
        cyl((1.2, -0.6, z), 0.335, 0.08, p['barrelHoop'])
    if p['lamp']:
        cyl((-0.2, 0.0, 1.3), 0.06, 2.6, '#37474f', verts=10)
        ball((-0.2, 0.0, 2.65), 0.18, '#fff1b0', emit=2.0)
        cone((-0.2, 0.0, 2.9), 0.24, 0.02, 0.24, '#37474f')
    cx, cy = p['cat']
    ball((cx, cy, 0.3), 0.3, '#ff9800', scale=(1, 0.9, 1.0))
    ball((cx, cy - 0.05, 0.75), 0.2, '#ff9800')
    for ex in (-0.1, 0.1):
        cone((cx + ex, cy - 0.05, 0.98), 0.07, 0.0, 0.14, '#ff9800')
    if p['catTail']:
        cyl((cx + 0.32, cy + 0.05, 0.55), 0.05, 0.6, '#ff9800', verts=8, rot=(0, 0.4, 0))
    else:
        cyl((cx + 0.45, cy + 0.05, 0.08), 0.05, 0.6, '#ff9800', verts=8, rot=(0, math.pi / 2, 0))
    for i, c in enumerate(p['pots']):
        px = [-5.6, 5.6][i]
        cone((px, 2.1, 0.25), 0.22, 0.3, 0.5, '#d0703c')
        ball((px, 2.1, 0.7), 0.3, '#43a047')
        ball((px, 2.0, 0.98), 0.12, c)
    if p['extraPot']:
        cone((0.3, 2.1, 0.25), 0.22, 0.3, 0.5, '#d0703c')
        ball((0.3, 2.1, 0.7), 0.3, '#43a047')
        ball((0.3, 2.0, 0.98), 0.12, '#ab47bc')
    for i, on in enumerate(p['pigeons']):
        if on:
            px, py = [(-2.0, -2.6), (3.6, -3.0)][i]
            ball((px, py, 0.18), 0.18, '#9fa8da', scale=(1.3, 0.9, 0.9))
            ball((px + 0.18, py, 0.36), 0.1, '#7986cb')
    bx, bz = p['balloonAt']
    ball((bx, 1.0, 5.4 + bz * 0), 0.55, p['balloon'])
    box((bx, 1.0, 4.65), (0.22, 0.22, 0.18), '#a1703f', bevel=0.02)
    light_and_camera((0.0, 0.4, 1.6), (3.5, -16.0, 12.0), 13.4)


def render(name, p):
    BUILD(p)
    sc = bpy.context.scene
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGB'
    sc.render.filepath = os.path.join(OUT, name + '.png')
    bpy.ops.render.render(write_still=True)
    print('RENDERED', name)

SCENE = os.environ.get('DUSK_SCENE', 'harbour')
BUILD, START, CHANGES = (build_market, MARKET, MARKET_POOL) if SCENE == 'market' else (build, BASE, POOL)
if ONLY in (None, 'base'):
    render('base', copy.deepcopy(START))
for k, change in CHANGES.items():
    if ONLY is None or ONLY == k:
        q = copy.deepcopy(START)
        change(q)
        render(k, q)
