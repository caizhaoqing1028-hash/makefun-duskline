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

def build(p):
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

    # Light and camera.
    bpy.ops.object.light_add(type='SUN', rotation=(math.radians(48), math.radians(8), math.radians(-38)))
    sun = bpy.context.object
    sun.data.energy = 3.6
    sun.data.color = (1.0, 0.94, 0.84)
    sun.data.angle = math.radians(6)
    bpy.ops.object.empty_add(location=(-0.7, 1.5, 0.9))
    target = bpy.context.object
    bpy.ops.object.camera_add(location=(4.0, -17.0, 15.5))
    cam = bpy.context.object
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = 13.6
    c = cam.constraints.new('TRACK_TO')
    c.target = target
    c.track_axis = 'TRACK_NEGATIVE_Z'
    c.up_axis = 'UP_Y'
    sc.camera = cam

def render(name, p):
    build(p)
    sc = bpy.context.scene
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGB'
    sc.render.filepath = os.path.join(OUT, name + '.png')
    bpy.ops.render.render(write_still=True)
    print('RENDERED', name)

if ONLY in (None, 'base'):
    render('base', copy.deepcopy(BASE))
for k, change in POOL.items():
    if ONLY is None or ONLY == k:
        p = copy.deepcopy(BASE)
        change(p)
        render(k, p)
