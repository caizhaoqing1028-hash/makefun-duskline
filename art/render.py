# DUSKLINE 3D scene: Lantern Harbour as a lit diorama, rendered by Blender from primitives (no
# downloaded assets). Renders the original picture and one picture per pool difference into
# game/assets/<scene>3d/ as JPEG. Run: DUSK_SCENE=<scene> blender -b -P art/render.py -- <repo>/game/assets/<scene>3d [only-id]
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
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rough
    if emit:
        b.inputs['Base Color'].default_value = hexc(color)
        b.inputs['Emission Color'].default_value = hexc(color)
        b.inputs['Emission Strength'].default_value = emit
    else:
        # A painted surface is never one flat colour: darken it gently where a noise texture dips.
        noise = nt.nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value = 7.0
        noise.inputs['Detail'].default_value = 5.0
        ramp = nt.nodes.new('ShaderNodeValToRGB')
        ramp.color_ramp.elements[0].color = (0.72, 0.72, 0.72, 1)
        ramp.color_ramp.elements[1].color = (1, 1, 1, 1)
        mix = nt.nodes.new('ShaderNodeMix')
        mix.data_type = 'RGBA'
        mix.blend_type = 'MULTIPLY'
        fac = [i for i in mix.inputs if i.type == 'VALUE'][0]
        a_in, b_in = [i for i in mix.inputs if i.type == 'RGBA'][:2]
        fac.default_value = 1.0
        a_in.default_value = hexc(color)
        nt.links.new(noise.outputs['Fac'], ramp.inputs['Fac'])
        nt.links.new(ramp.outputs['Color'], b_in)
        nt.links.new([o for o in mix.outputs if o.type == 'RGBA'][0], b.inputs['Base Color'])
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

def box(loc, size, color, bevel=0.04, rot=0.0, rough=0.55, rx=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=(rx, 0, rot))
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
    # Rows of tiles on the front slope, each a little darker strip.
    ang = math.atan2(h, d / 2)
    slope = math.hypot(h, d / 2)
    for k in range(1, 5):
        t = k / 5
        box((x, y - d / 2 + (d / 2) * t - 0.02, z + h * t + 0.03), (w + 0.04, slope / 5 * 0.35, 0.05), color, bevel=0.01, rx=ang)
    box((x, y, z + h + 0.03), (w + 0.1, 0.16, 0.12), color, bevel=0.03)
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
    box((x, y - 0.81, 0.6 + 0.46), (0.54, 0.05, 0.94), '#ffffff', bevel=0.01)
    box((x, y - 0.83, 0.6 + 0.42), (0.42, 0.06, 0.84), door, bevel=0.02)
    box((x, y - 0.8, 0.66), (w + 0.02, 0.04, 0.12), '#a08a74', bevel=0.01)
    k = 0
    for r in range(rows):
        for wx in (-w * 0.28, w * 0.28):
            if windows[k]:
                z = 0.6 + h - 0.6 - r * 0.9
                box((x + wx, y - 0.81, z), (0.42, 0.05, 0.5), '#ffffff', bevel=0.01)
                box((x + wx, y - 0.86, z - 0.28), (0.5, 0.14, 0.05), '#ffffff', bevel=0.01)
                box((x + wx, y - 0.83, z), (0.34, 0.06, 0.42), '#9fd4ff', bevel=0.01, rough=0.1)
                box((x + wx, y - 0.84, z), (0.06, 0.07, 0.42), '#ffffff', bevel=0)
                if shutters:
                    for sx in (-0.24, 0.24):
                        box((x + wx + sx, y - 0.82, z), (0.12, 0.07, 0.44), shutters, bevel=0.01)
            k += 1


def wavy_sea(color):
    """A wide sea of gentle waves: a fine grid displaced by a cloud texture, glossy."""
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=160, y_subdivisions=130, size=1, location=(2, 2, 0.0))
    o = bpy.context.object
    o.scale = (30, 24, 1)
    bpy.ops.object.transform_apply(scale=True)
    tex = bpy.data.textures.new('waves', 'CLOUDS')
    tex.noise_scale = 0.22
    dsp = o.modifiers.new('d', 'DISPLACE')
    dsp.texture = tex
    dsp.strength = 0.2
    finish(o, color, rough=0.12)
    for f in o.data.polygons:
        f.use_smooth = True


def build(p):
    setup()

    # Sea with gentle waves and quay.
    wavy_sea('#2f9fca')
    box((-3.4, 2.6, 0.2), (8.4, 6.2, 0.8), '#d9c4a8', bevel=0.06)
    for k in range(17):
        box((-7.35 + k * 0.5, -0.5, 0.25), (0.46, 0.14, 0.7), '#b9a184', bevel=0.03)
    for k in range(4):
        bx_ = -6.4 + k * 2.2
        cyl((bx_, -0.25, 0.78), 0.1, 0.32, '#3e3a45', verts=12)
        cyl((bx_, -0.25, 0.96), 0.13, 0.06, '#3e3a45', verts=12)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.18, minor_radius=0.04, location=(-5.3, -0.15, 0.64))
    finish(bpy.context.object, '#d7b98a')
    for (px_, py_, c) in [(-4.0, 0.7, '#e53935'), (-1.6, 0.6, '#3949ab'), (-0.2, 0.9, '#43a047'), (-6.0, 1.9, '#fb8c00')]:
        cyl((px_, py_, 0.95), 0.14, 0.5, c, verts=14)
        ball((px_, py_, 1.32), 0.13, '#f1c27d')
        ball((px_, py_, 1.4), 0.135, '#5d4037', scale=(1, 1, 0.55))
    for (cx_, cy_, cz_) in [(0.6, 2.6, 0.85), (0.6, 2.6, 1.35), (0.95, 2.1, 0.85)]:
        box((cx_, cy_, cz_), (0.5, 0.5, 0.5), '#c8a165', bevel=0.03)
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
        box((x, 3.19, 0.6 + 0.46), (0.54, 0.05, 0.94), '#ffffff', bevel=0.01)
        box((x, 3.17, 0.6 + 0.42), (0.42, 0.06, 0.84), p['doors'][i], bevel=0.02)
        box((x, 3.2, 0.66), (1.62, 0.04, 0.12), '#a08a74', bevel=0.01)
        for k, wx in enumerate((-0.45, 0.45)):
            idx = i * 2 + k
            if p['windows'][idx]:
                box((x + wx, 3.19, 0.6 + h - 0.6), (0.42, 0.05, 0.5), '#ffffff', bevel=0.01)
                box((x + wx, 3.17, 0.6 + h - 0.6), (0.34, 0.06, 0.42), '#9fd4ff', bevel=0.01, rough=0.1)
                box((x + wx, 3.15, 0.6 + h - 0.6), (0.05, 0.07, 0.42), '#ffffff', bevel=0)
                box((x + wx, 3.12, 0.6 + h - 0.88), (0.5, 0.14, 0.05), '#ffffff', bevel=0.01)
                if i in (0, 3):
                    box((x + wx, 3.08, 0.6 + h - 0.96), (0.44, 0.14, 0.12), '#8d5a35', bevel=0.02)
                    for fk in range(3):
                        ball((x + wx - 0.14 + fk * 0.14, 3.07, 0.6 + h - 0.86), 0.06, ['#ff4081', '#ffeb3b', '#ff4081'][fk])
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
        ball((tx, 3.6, 1.0 + 0.75 * s), 0.5 * s, '#3fae55')
        ball((tx - 0.3 * s, 3.5, 1.0 + 0.6 * s), 0.34 * s, '#4cbb5f')
        ball((tx + 0.28 * s, 3.5, 1.0 + 0.62 * s), 0.32 * s, '#35a04b')
        ball((tx + 0.05 * s, 3.45, 1.0 + 1.05 * s), 0.3 * s, '#5cc86c')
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
    box((2.1, -1.5, 0.62), (0.6, 0.5, 0.4), '#fff8e1', bevel=0.05)
    box((2.1, -1.76, 0.66), (0.36, 0.03, 0.16), '#9fd4ff', bevel=0)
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
    cyl((4.7, 5.2, 3.03), 0.5, 0.06, '#37474f')
    bpy.ops.mesh.primitive_torus_add(major_radius=0.48, minor_radius=0.025, location=(4.7, 5.2, 3.2))
    finish(bpy.context.object, '#37474f')
    for zz in (1.4, 2.4):
        box((4.7, 4.8, zz), (0.14, 0.06, 0.22), '#37474f', bevel=0.01)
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


# ---- Toymaker's Attic: a plank room under the roof with a round window, shelves of books, jars
# and toys, hanging lamps, a rug with a rocking horse, a chest, a teddy, a toy train, blocks, a
# drum and a ball. Rendered when DUSK_SCENE=attic.
ATTIC = {
    'saddle': '#1e88e5', 'chestOpen': False, 'lamps': [True, True], 'bow': '#e53935', 'sticks': True,
    'wagons': 3, 'moon': False, 'top': True, 'ball': (3.4, -1.6), 'block2': '#42a5f5', 'antenna': True,
    'eyes': '#4fc3f7', 'book3': '#fdd835', 'kite': '#ab47bc', 'sun': True, 'clock': 8, 'jar': '#7e57c2',
    'horseTurn': 0.0, 'teddy': (0.2, -0.9), 'smallBear': True,
}
ATTIC_POOL = {
    'a3-saddle': lambda p: p.__setitem__('saddle', '#e53935'),
    'a3-chest': lambda p: p.__setitem__('chestOpen', True),
    'a3-lamp': lambda p: p['lamps'].__setitem__(0, False),
    'a3-bow': lambda p: p.__setitem__('bow', '#1e88e5'),
    'a3-sticks': lambda p: p.__setitem__('sticks', False),
    'a3-wagon': lambda p: p.__setitem__('wagons', 2),
    'a3-moon': lambda p: p.__setitem__('moon', True),
    'a3-top': lambda p: p.__setitem__('top', False),
    'a3-ball': lambda p: p.__setitem__('ball', (2.7, -1.6)),
    'a3-block': lambda p: p.__setitem__('block2', '#ab47bc'),
    'a3-antenna': lambda p: p.__setitem__('antenna', False),
    'a3-eyes': lambda p: p.__setitem__('eyes', '#ef5350'),
    'a3-book': lambda p: p.__setitem__('book3', '#43a047'),
    'a3-kite': lambda p: p.__setitem__('kite', '#ff7043'),
    'a3-sun': lambda p: p.__setitem__('sun', False),
    'a3-clock': lambda p: p.__setitem__('clock', 3),
    'a3-jar': lambda p: p.__setitem__('jar', '#43a047'),
    'a3-horse': lambda p: p.__setitem__('horseTurn', math.pi),
    'a3-teddy': lambda p: p.__setitem__('teddy', (0.8, -0.9)),
    'a3-bear': lambda p: p.__setitem__('smallBear', False),
}

def build_attic(p):
    setup('#f3d9b8')
    box((0, -3, -0.1), (30, 20, 0.2), '#b07a52', bevel=0)
    for i in range(24):
        box((-11.5 + i, -3, 0.005), (0.04, 20, 0.01), '#8a5a3b', bevel=0)
    box((0, 3.0, 5.0), (30, 0.3, 10.0), '#eab98a', bevel=0)
    for i in range(20):
        box((-11.4 + i * 1.2, 2.84, 5.0), (0.04, 0.04, 10.0), '#c9956a', bevel=0)
    # Round window.
    cyl((0, 2.82, 3.6), 1.05, 0.12, '#7b4a2d', rot=(math.pi / 2, 0, 0))
    cyl((0, 2.75, 3.6), 0.9, 0.08, '#8fd3ff', emit=0.6, rot=(math.pi / 2, 0, 0))
    box((0, 2.7, 3.6), (1.8, 0.05, 0.08), '#7b4a2d', bevel=0)
    box((0, 2.7, 3.6), (0.08, 0.05, 1.8), '#7b4a2d', bevel=0)
    if p['moon']:
        ball((0.4, 2.66, 4.0), 0.16, '#fffde7', emit=0.8)
    # Shelves.
    for sx in (-3.8, 3.8):
        box((sx, 2.6, 3.1), (3.2, 0.6, 0.12), '#8d5a3b', bevel=0.02)
        box((sx, 2.6, 1.9), (3.2, 0.6, 0.12), '#8d5a3b', bevel=0.02)
    books = ['#e53935', '#1e88e5', p['book3'], '#43a047', '#8e24aa']
    for k, c in enumerate(books):
        box((-4.9 + k * 0.26, 2.55, 3.5), (0.22, 0.4, 0.7 - (k % 2) * 0.12), c, bevel=0.01)
    cyl((-3.3, 2.55, 3.4), 0.18, 0.5, '#ef6c00')
    cyl((-2.85, 2.55, 3.4), 0.18, 0.5, p['jar'])
    for k, c in enumerate(['#00897b', '#ff7043', '#5c6bc0', '#fdd835', '#e53935']):
        box((-4.8 + k * 0.26, 2.55, 2.3), (0.22, 0.4, 0.66), c, bevel=0.01)
    if p['smallBear']:
        ball((-3.0, 2.5, 2.2), 0.2, '#f48fb1')
        ball((-3.0, 2.45, 2.5), 0.15, '#f48fb1')
    # Toys on the right shelves.
    box((2.8, 2.55, 3.4), (0.4, 0.4, 0.4), '#ef5350', bevel=0.03)
    box((2.85, 2.55, 3.8), (0.4, 0.4, 0.4), p['block2'], bevel=0.03)
    box((3.8, 2.5, 3.55), (0.5, 0.4, 0.6), '#90a4ae', bevel=0.04)
    box((3.8, 2.5, 4.05), (0.4, 0.36, 0.36), '#90a4ae', bevel=0.04)
    for ex in (-0.09, 0.09):
        ball((3.8 + ex, 2.3, 4.08), 0.05, p['eyes'], emit=0.8)
    if p['antenna']:
        cyl((3.8, 2.5, 4.38), 0.02, 0.3, '#455a64', verts=6)
        ball((3.8, 2.5, 4.55), 0.06, '#ffeb3b', emit=0.6)
    if p['top']:
        cone((4.8, 2.5, 3.45), 0.02, 0.32, 0.5, '#26a69a')
    if p['sun']:
        ball((4.25, 2.55, 2.45), 0.11, '#ffd54f')
    box((3.8, 2.6, 2.3), (1.4, 0.08, 0.6), '#c79a4a', bevel=0.02)
    box((3.8, 2.55, 2.3), (1.2, 0.05, 0.45), '#9ad4ff', bevel=0)
    # Hanging lamps, kite, clock.
    for i, on in enumerate(p['lamps']):
        if on:
            lx = [-2.0, 2.0][i]
            cyl((lx, 1.6, 5.3), 0.012, 1.4, '#2c2342', verts=6)
            cone((lx, 1.6, 4.55), 0.38, 0.08, 0.3, '#ab47bc')
            ball((lx, 1.6, 4.38), 0.14, '#fff3b0', emit=2.2)
    k = mesh([(5.6, 2.7, 5.6), (6.0, 2.7, 4.9), (5.6, 2.7, 4.2), (5.2, 2.7, 4.9)], [(0, 1, 2, 3)], p['kite'])
    k.modifiers.new('s', 'SOLIDIFY').thickness = 0.03
    cyl((-5.0, 2.78, 4.7), 0.45, 0.08, '#fffaf0', rot=(math.pi / 2, 0, 0))
    cyl((-5.0, 2.82, 4.7), 0.52, 0.06, '#6d4c41', rot=(math.pi / 2, 0, 0))
    a = (p['clock'] / 12) * 2 * math.pi
    box((-5.0 + math.sin(a) * 0.14, 2.7, 4.7 + math.cos(a) * 0.14), (0.06, 0.03, 0.3), '#2c2342', bevel=0, rot=0)
    box((-5.0, 2.7, 4.82), (0.05, 0.03, 0.26), '#2c2342', bevel=0)
    # Rug and toys on the floor.
    cyl((0, -0.6, 0.03), 3.0, 0.04, '#5c6bc0', verts=48)
    cyl((0, -0.6, 0.05), 2.5, 0.04, '#ffca28', verts=48)
    cyl((0, -0.6, 0.07), 2.3, 0.04, '#5c6bc0', verts=48)
    hx, hy, t = -2.6, -0.6, p['horseTurn']
    ct, st_ = math.cos(t), math.sin(t)
    def at(dx, dy):
        return (hx + dx * ct - dy * st_, hy + dx * st_ + dy * ct)
    box((*at(0, 0), 0.12), (1.6, 0.5, 0.1), '#c62828', bevel=0.04, rot=t)
    for dx in (-0.45, 0.45):
        box((*at(dx, 0), 0.5), (0.12, 0.12, 0.7), '#fafafa', bevel=0.03, rot=t)
    ball((*at(0, 0), 0.95), 0.45, '#fafafa', scale=(1.5, 0.75, 0.75))
    ball((*at(0.7, 0), 1.35), 0.25, '#fafafa', scale=(1.2, 0.8, 1.0))
    box((*at(0, 0), 1.25), (0.5, 0.5, 0.08), p['saddle'], bevel=0.02, rot=t)
    box((2.6, -0.2, 0.45), (1.6, 0.9, 0.9), '#8d5a35', bevel=0.05)
    if p['chestOpen']:
        lid = box((2.6, 0.3, 1.3), (1.6, 0.12, 0.8), '#6d4127', bevel=0.04)
        for k2 in range(4):
            ball((2.1 + k2 * 0.33, -0.2, 0.95), 0.14, '#fdd835', emit=0.3)
    else:
        box((2.6, -0.2, 0.98), (1.65, 0.95, 0.18), '#6d4127', bevel=0.05)
    box((2.6, -0.67, 0.65), (0.25, 0.05, 0.3), '#ffd54f', bevel=0.01)
    tx, ty = p['teddy']
    ball((tx, ty, 0.4), 0.38, '#a1663a')
    ball((tx, ty - 0.05, 0.95), 0.3, '#a1663a')
    for ex in (-0.22, 0.22):
        ball((tx + ex, ty, 1.2), 0.1, '#a1663a')
    ball((tx, ty - 0.3, 0.72), 0.1, p['bow'], scale=(1.6, 0.6, 0.8))
    for w in range(p['wagons'] + 1):
        c = ['#e53935', '#1e88e5', '#fdd835', '#43a047'][w]
        x0 = 1.2 + w * 0.75
        box((x0, -2.4, 0.3), (0.65, 0.45, 0.4 if w else 0.6), c, bevel=0.04)
        for wx in (-0.2, 0.2):
            cyl((x0 + wx, -2.65, 0.12), 0.12, 0.06, '#37474f', rot=(math.pi / 2, 0, 0))
    for k3, c in enumerate(['#ef5350', '#42a5f5', '#66bb6a']):
        box((-1.0 + (k3 % 2) * 0.1, -2.2, 0.22 + k3 * 0.42), (0.4, 0.4, 0.4), c, bevel=0.03)
    cyl((-4.4, -2.0, 0.35), 0.4, 0.6, '#e53935')
    if p['sticks']:
        for sx in (-0.15, 0.15):
            cyl((-4.4 + sx, -2.0, 0.85), 0.025, 0.7, '#8d6e63', verts=6, rot=(0, sx * 3, 0))
    bx, by = p['ball']
    ball((bx, by, 0.3), 0.3, '#29b6f6')
    light_and_camera((0.0, 0.6, 1.9), (2.5, -15.0, 8.0), 12.6)


# ---- Lighthouse Cove: a sandy beach under a green headland with a striped lighthouse, two
# cottages, a fence, a pier, sailboats, umbrellas, a sandcastle and beach toys. DUSK_SCENE=cove.
COVE = {
    'lightStripe': '#e53935', 'roofs': ['#5c6bc0', '#ef6c00'], 'walls': ['#ffe0b2', '#f8bbd0'],
    'door': '#c62828', 'chimney': True, 'hull': '#e53935', 'sail': '#ffffff', 'stripe': '#1e88e5',
    'umbrella': '#ef5350', 'towel': '#29b6f6', 'ball': (1.6, -3.2), 'castleFlag': '#e53935',
    'bucket': '#ffca28', 'crab': True, 'buoy': '#ff7043', 'mailbox': True, 'farBoat': True,
    'tree': 1.0, 'flowers': '#ff80ab', 'lamp': True, 'starfish': '#ff8a65', 'balloon': '#ab47bc',
    'extraShell': False, 'kite': '#ef5350',
}
COVE_POOL = {
    'c3-light': lambda p: p.__setitem__('lightStripe', '#1e88e5'),
    'c3-roof': lambda p: p['roofs'].__setitem__(1, '#43a047'),
    'c3-door': lambda p: p.__setitem__('door', '#1e88e5'),
    'c3-chimney': lambda p: p.__setitem__('chimney', False),
    'c3-hull': lambda p: p.__setitem__('hull', '#43a047'),
    'c3-stripe': lambda p: p.__setitem__('stripe', '#fdd835'),
    'c3-umbrella': lambda p: p.__setitem__('umbrella', '#43a047'),
    'c3-towel': lambda p: p.__setitem__('towel', '#ff7043'),
    'c3-ball': lambda p: p.__setitem__('ball', (2.4, -3.2)),
    'c3-flag': lambda p: p.__setitem__('castleFlag', '#1e88e5'),
    'c3-bucket': lambda p: p.__setitem__('bucket', '#ab47bc'),
    'c3-crab': lambda p: p.__setitem__('crab', False),
    'c3-buoy': lambda p: p.__setitem__('buoy', '#43a047'),
    'c3-mailbox': lambda p: p.__setitem__('mailbox', False),
    'c3-farboat': lambda p: p.__setitem__('farBoat', False),
    'c3-tree': lambda p: p.__setitem__('tree', 1.4),
    'c3-flowers': lambda p: p.__setitem__('flowers', '#fff176'),
    'c3-lamp': lambda p: p.__setitem__('lamp', False),
    'c3-star': lambda p: p.__setitem__('starfish', '#7e57c2'),
    'c3-balloon': lambda p: p.__setitem__('balloon', '#ff9800'),
    'c3-shell': lambda p: p.__setitem__('extraShell', True),
}

def build_cove(p):
    setup('#bfe3ff')
    box((2, 2, -0.15), (30, 24, 0.3), '#3aa8cf', bevel=0, rough=0.2)
    box((-1.5, -3.0, 0.1), (16, 4.0, 0.5), '#f2d39a', bevel=0.08)
    box((-4.0, 2.6, 0.4), (7.0, 5.0, 1.0), '#7ccf6a', bevel=0.12)
    for i, (x, y) in enumerate([(3.4, 0.6), (5.6, -0.4), (2.2, 2.6), (6.4, 2.4), (4.6, 3.8), (1.6, 0.0)]):
        box((x, y, 0.02), (0.5, 0.05, 0.02), '#d9f3ff', bevel=0)
    # Lighthouse.
    for k in range(5):
        cyl((-6.2, 3.6, 1.15 + k * 0.5), 0.5 - k * 0.04, 0.5, '#ffffff' if k % 2 == 0 else p['lightStripe'])
    cyl((-6.2, 3.6, 3.6), 0.34, 0.45, '#fff3b0', emit=1.5)
    cone((-6.2, 3.6, 4.05), 0.46, 0.05, 0.45, '#e53935')
    # Cottages, fence, flowers, mailbox, tree, lamp.
    for i in range(2):
        x = [-3.6, -1.6][i]
        box((x, 3.4, 1.6), (1.6, 1.4, 1.4), p['walls'][i], bevel=0.05)
        roof(x, 3.4, 2.3, 1.85, 1.65, 0.7, p['roofs'][i])
        for wx in (-0.42, 0.42):
            box((x + wx, 2.68, 1.75), (0.32, 0.06, 0.36), '#9fd4ff', bevel=0.01, rough=0.1)
    box((-3.6, 2.68, 1.3), (0.38, 0.06, 0.6), p['door'], bevel=0.02)
    box((-1.6, 2.68, 1.3), (0.38, 0.06, 0.6), '#6d4c41', bevel=0.02)
    if p['chimney']:
        box((-1.2, 3.6, 3.0), (0.22, 0.22, 0.6), '#8d6e63', bevel=0.02)
    for k in range(9):
        box((-4.6 + k * 0.42, 1.6, 1.12), (0.08, 0.08, 0.5), '#ffffff', bevel=0.01)
    box((-2.9, 1.6, 1.25), (3.6, 0.05, 0.06), '#ffffff', bevel=0)
    for k in range(6):
        ball((-4.4 + k * 0.5, 1.2, 1.0), 0.12, [p['flowers'], '#fff176', '#ffffff'][k % 3])
    if p['mailbox']:
        cyl((-5.4, 1.2, 1.2), 0.04, 0.6, '#6d4c41', verts=8)
        box((-5.4, 1.2, 1.55), (0.3, 0.4, 0.25), '#1e88e5', bevel=0.04)
    s_ = p['tree']
    cyl((-5.4, 3.0, 1.3), 0.1 * s_, 0.8 * s_, '#7a4a2e', verts=10)
    ball((-5.4, 3.0, 1.3 + 0.7 * s_), 0.5 * s_, '#3fae55')
    if p['lamp']:
        cyl((-0.5, 1.2, 1.7), 0.05, 1.6, '#37474f', verts=10)
        ball((-0.5, 1.2, 2.55), 0.14, '#fff1b0', emit=2.0)
    # Pier and boats.
    box((4.4, -0.4, 0.35), (0.9, 3.6, 0.1), '#a1887f', bevel=0.02)
    for k in range(4):
        cyl((4.4, -1.8 + k * 0.95, 0.1), 0.07, 0.6, '#6d4c41', verts=8)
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
                    mesh([(x - 0.04 * s, y - 0.015, z0), (x - 0.04 * s + w0, y - 0.015, z0), (x - 0.04 * s + w0 * 0.85, y - 0.015, z0 + 0.22 * s), (x - 0.04 * s, y - 0.015, z0 + 0.22 * s)], [(0, 1, 2, 3)], stripes)
    boat(4.0, 1.2, 1.0, p['hull'], p['sail'], p['stripe'])
    if p['farBoat']:
        boat(5.0, 3.2, 0.55, '#1e88e5', '#fff59d')
    ball((2.0, 0.6, 0.15), 0.2, p['buoy'])
    ball((2.0, 0.6, 0.38), 0.07, '#ffffff', emit=0.5)
    ball((1.6, 3.6, 3.9), 0.4, p['balloon'])
    box((1.6, 3.6, 3.35), (0.16, 0.16, 0.14), '#a1703f', bevel=0.02)
    k = mesh([(-2.2, 1.0, 4.4), (-1.9, 1.0, 3.9), (-2.2, 1.0, 3.4), (-2.5, 1.0, 3.9)], [(0, 1, 2, 3)], p['kite'])
    k.modifiers.new('s', 'SOLIDIFY').thickness = 0.03
    # Beach: umbrella, towel, castle, bucket, ball, crab, starfish, shells.
    cyl((-0.4, -2.8, 1.0), 0.04, 1.6, '#795548', verts=8)
    cone((-0.4, -2.8, 1.85), 0.9, 0.05, 0.4, p['umbrella'])
    box((1.0, -3.2, 0.38), (0.9, 0.5, 0.03), p['towel'], bevel=0)
    bx, by = p['ball']
    ball((bx, by, 0.55), 0.2, '#ffffff')
    box((-3.4, -2.6, 0.55), (0.8, 0.6, 0.4), '#e9c27a', bevel=0.03)
    for tx in (-3.7, -3.1):
        cyl((tx, -2.6, 0.9), 0.14, 0.35, '#e9c27a', verts=12)
    cyl((-3.4, -2.6, 1.1), 0.02, 0.4, '#5d4037', verts=6)
    fl = mesh([(-3.4, -2.6, 1.3), (-3.1, -2.6, 1.22), (-3.4, -2.6, 1.14)], [(0, 1, 2)], p['castleFlag'])
    fl.modifiers.new('s', 'SOLIDIFY').thickness = 0.02
    cyl((-2.2, -3.6, 0.5), 0.18, 0.3, p['bucket'], verts=16)
    if p['crab']:
        ball((3.6, -3.4, 0.42), 0.18, '#ef5350', scale=(1.4, 1.0, 0.6))
    ball((-1.2, -3.8, 0.36), 0.16, p['starfish'], scale=(1.4, 1.4, 0.35))
    ball((-5.0, -3.4, 0.36), 0.12, '#ffe0f0', scale=(1.2, 1, 0.5))
    if p['extraShell']:
        ball((-4.4, -3.8, 0.36), 0.12, '#fff3e0', scale=(1.2, 1, 0.5))
    light_and_camera((-0.4, 0.9, 1.6), (3.0, -16.0, 11.0), 14.6)


# ---- Hilltop Station: a brick platform under a green canopy with arches onto green hills, a red
# carriage, a signal, luggage, posters, a clock, lamps, a bench, pigeons and a plant. DUSK_SCENE=station.
STATION = {
    'poster1': '#ef5350', 'poster2': True, 'signal': 'green', 'sign': '#fffbe6', 'lamps': ['#2e7d6b', '#2e7d6b'],
    'case1': (-2.4, -0.4), 'strap': True, 'sticker': '#ff7043', 'pigeons': [True, True], 'flower': True,
    'bin': '#43a047', 'mailbox': '#e53935', 'cat': False, 'clock': 4, 'tree': True, 'carriage': '#c62828',
    'balloon': True, 'kite': True, 'bench': (-4.6, -0.2),
}
STATION_POOL = {
    's3-poster': lambda p: p.__setitem__('poster2', False),
    's3-cat': lambda p: p.__setitem__('cat', True),
    's3-balloon': lambda p: p.__setitem__('balloon', False),
    's3-signal': lambda p: p.__setitem__('signal', 'red'),
    's3-poster1': lambda p: p.__setitem__('poster1', '#43a047'),
    's3-lamp': lambda p: p['lamps'].__setitem__(1, '#c62828'),
    's3-case': lambda p: p.__setitem__('case1', (-1.8, -0.4)),
    's3-pigeon': lambda p: p['pigeons'].__setitem__(1, False),
    's3-bin': lambda p: p.__setitem__('bin', '#e53935'),
    's3-mailbox': lambda p: p.__setitem__('mailbox', '#1e88e5'),
    's3-kite': lambda p: p.__setitem__('kite', False),
    's3-clock': lambda p: p.__setitem__('clock', 9),
    's3-strap': lambda p: p.__setitem__('strap', False),
    's3-sticker': lambda p: p.__setitem__('sticker', '#7e57c2'),
    's3-flower': lambda p: p.__setitem__('flower', False),
    's3-tree': lambda p: p.__setitem__('tree', False),
    's3-bench': lambda p: p.__setitem__('bench', (-4.0, -0.2)),
    's3-sign': lambda p: p.__setitem__('sign', '#ffcc80'),
}

def build_station(p):
    setup('#9fd8ff')
    box((0, 6, -0.2), (40, 20, 0.4), '#86c97a', bevel=0)
    for (hx, hy, r) in [(-5, 9, 3.0), (2, 10, 3.6), (7, 8, 2.6)]:
        ball((hx, hy, -0.6), r, '#74b866', scale=(1.6, 1.0, 0.8))
    if p['tree']:
        cyl((5.2, 6.0, 1.0), 0.12, 1.6, '#7a4a2e', verts=10)
        ball((5.2, 6.0, 2.2), 0.8, '#3fae55')
    if p['balloon']:
        ball((-1.8, 6.0, 4.0), 0.45, '#ef5350')
        box((-1.8, 6.0, 3.4), (0.18, 0.18, 0.16), '#a1703f', bevel=0.02)
    if p['kite']:
        k = mesh([(-5.0, 5.0, 4.4), (-4.7, 5.0, 3.9), (-5.0, 5.0, 3.4), (-5.3, 5.0, 3.9)], [(0, 1, 2, 3)], '#fdd835')
        k.modifiers.new('s', 'SOLIDIFY').thickness = 0.03
    # Platform, edge, tracks.
    box((0, 0.6, 0.3), (16, 4.4, 0.6), '#cfc6b8', bevel=0.04)
    box((0, -1.55, 0.62), (16, 0.2, 0.04), '#ffd54f', bevel=0)
    box((0, -3.4, 0.02), (16, 3.2, 0.04), '#5d5048', bevel=0)
    for k in range(18):
        box((-7.6 + k * 0.9, -3.4, 0.07), (0.35, 2.6, 0.08), '#7a5a40', bevel=0.01)
    for ry in (-2.7, -4.1):
        box((0, ry, 0.16), (16, 0.12, 0.1), '#b0bec5', bevel=0)
    # Back wall with arches (pillars and lintel) and canopy.
    for k in range(5):
        box((-6.0 + k * 3.0, 2.5, 2.2), (0.8, 0.5, 3.4), '#d98b5f', bevel=0.03)
    box((0, 2.5, 4.2), (16, 0.5, 0.8), '#d98b5f', bevel=0.03)
    box((0, 1.2, 4.75), (16, 3.0, 0.2), '#2e7d6b', bevel=0.03)
    for k in range(4):
        x = -4.5 + k * 3.0
        box((x, 2.55, 1.2), (2.2, 0.3, 1.2), '#d98b5f', bevel=0.02)
    # Posters on the pillars, clock and sign on the lintel.
    box((-3.0, 2.2, 2.4), (0.6, 0.06, 0.85), '#fff3e0', bevel=0.01)
    ball((-3.0, 2.15, 2.55), 0.18, p['poster1'], scale=(1, 0.3, 1))
    if p['poster2']:
        box((3.0, 2.2, 2.4), (0.6, 0.06, 0.85), '#fffde7', bevel=0.01)
        ball((3.0, 2.15, 2.55), 0.18, '#29b6f6', scale=(1, 0.3, 1))
    cyl((0, 2.2, 4.2), 0.36, 0.08, '#fffaf0', rot=(math.pi / 2, 0, 0))
    a = (p['clock'] / 12) * 2 * math.pi
    box((math.sin(a) * 0.12, 2.12, 4.2 + math.cos(a) * 0.12), (0.05, 0.03, 0.26), '#2c2342', bevel=0)
    box((0, 2.12, 4.32), (0.04, 0.03, 0.22), '#2c2342', bevel=0)
    box((-3.0, 2.2, 4.2), (1.6, 0.06, 0.45), p['sign'], bevel=0.02)
    for i, c in enumerate(p['lamps']):
        lx = [-4.5, 4.5][i]
        cyl((lx, 0.8, 4.2), 0.012, 1.0, '#2c2342', verts=6)
        cone((lx, 0.8, 3.65), 0.32, 0.08, 0.25, c)
        ball((lx, 0.8, 3.5), 0.12, '#fff3b0', emit=2.0)
    # Platform things.
    bx, by = p['bench']
    box((bx, by + 1.2, 0.9), (1.3, 0.4, 0.1), '#8d6e63', bevel=0.02)
    box((bx, by + 1.4, 1.15), (1.3, 0.06, 0.4), '#8d6e63', bevel=0.02)
    if p['cat']:
        ball((bx + 0.3, by + 1.15, 1.15), 0.2, '#ffb74d', scale=(1, 0.9, 1))
        ball((bx + 0.3, by + 1.1, 1.45), 0.14, '#ffb74d')
    cyl((-6.6, 1.0, 1.0), 0.28, 0.8, '#78909c')
    cyl((-6.6, 1.0, 1.45), 0.3, 0.08, p['bin'])
    cx, cy = p['case1']
    box((cx, cy + 1.0, 0.95), (0.8, 0.3, 0.6), '#8e24aa', bevel=0.05)
    if p['strap']:
        box((cx, cy + 1.0, 0.95), (0.82, 0.32, 0.08), '#ffca28', bevel=0)
    box((-0.9, 0.6, 0.88), (0.6, 0.25, 0.48), '#00897b', bevel=0.04)
    ball((-0.75, 0.47, 0.9), 0.09, p['sticker'], scale=(1, 0.3, 1))
    for i, on in enumerate(p['pigeons']):
        if on:
            px = [0.6, 2.0][i]
            ball((px, 0.2, 0.75), 0.16, '#9fa8da', scale=(1.3, 0.9, 0.9))
            ball((px + 0.16, 0.2, 0.92), 0.09, '#7986cb')
    cone((3.6, 1.2, 0.85), 0.26, 0.32, 0.5, '#d0703c')
    ball((3.6, 1.2, 1.3), 0.32, '#43a047')
    if p['flower']:
        ball((3.6, 1.1, 1.62), 0.13, '#e53935')
    cyl((5.2, 0.8, 1.0), 0.04, 0.8, '#6d4c41', verts=8)
    box((5.2, 0.8, 1.55), (0.36, 0.4, 0.3), p['mailbox'], bevel=0.04)
    cyl((7.0, -1.0, 1.7), 0.06, 2.6, '#455a64', verts=10)
    box((7.0, -1.0, 3.1), (0.36, 0.3, 0.7), '#263238', bevel=0.05)
    ball((7.0, -1.16, 3.25), 0.1, '#ff3d3d' if p['signal'] == 'red' else '#5d1a1a', emit=1.5 if p['signal'] == 'red' else 0)
    ball((7.0, -1.16, 2.95), 0.1, '#3dff7a' if p['signal'] == 'green' else '#1a4d2a', emit=1.5 if p['signal'] == 'green' else 0)
    # Carriage on the track.
    box((1.0, -3.4, 1.0), (7.0, 1.4, 1.5), p['carriage'], bevel=0.12)
    box((1.0, -4.12, 0.8), (7.02, 0.04, 0.12), '#ffd54f', bevel=0)
    for k in range(6):
        box((-1.9 + k * 1.15, -4.12, 1.35), (0.8, 0.04, 0.5), '#e3f6ff', bevel=0.02, rough=0.1)
    for wx in (-1.6, -0.9, 2.9, 3.6):
        cyl((wx, -4.1, 0.25), 0.25, 0.1, '#37474f', rot=(math.pi / 2, 0, 0))
    light_and_camera((0.0, -0.2, 1.8), (3.0, -16.0, 10.0), 14.6)


# ---- Glasshouse Garden: white-framed glass walls, a potting bench of plants and cacti, hanging
# baskets, a citrus tree, butterflies, a watering can, a wheelbarrow and a birdhouse. DUSK_SCENE=glasshouse.
GLASS = {
    'can': '#26a69a', 'barrowTurn': 0.0, 'basket2': '#ab47bc', 'fly1': '#ff9800', 'pot3': '#5c6bc0',
    'oranges': 6, 'cat': (5.6, -2.4), 'flowers': 7, 'extraCactus': False, 'fly3': True, 'blooms': 5,
    'leaves': 7, 'cactusFlower': True, 'jar': 0.7, 'bird': True, 'shelfJar': True, 'clock': 2,
}
GLASS_POOL = {
    'g3-can': lambda p: p.__setitem__('can', '#fdd835'),
    'g3-barrow': lambda p: p.__setitem__('barrowTurn', math.pi),
    'g3-basket': lambda p: p.__setitem__('basket2', '#e53935'),
    'g3-fly': lambda p: p.__setitem__('fly1', '#ec407a'),
    'g3-pot': lambda p: p.__setitem__('pot3', '#d0703c'),
    'g3-oranges': lambda p: p.__setitem__('oranges', 3),
    'g3-cat': lambda p: p.__setitem__('cat', (4.8, -2.4)),
    'g3-flowers': lambda p: p.__setitem__('flowers', 5),
    'g3-cactus': lambda p: p.__setitem__('extraCactus', True),
    'g3-fly3': lambda p: p.__setitem__('fly3', False),
    'g3-blooms': lambda p: p.__setitem__('blooms', 3),
    'g3-leaves': lambda p: p.__setitem__('leaves', 4),
    'g3-cflower': lambda p: p.__setitem__('cactusFlower', False),
    'g3-jar': lambda p: p.__setitem__('jar', 0.3),
    'g3-bird': lambda p: p.__setitem__('bird', False),
    'g3-shelfjar': lambda p: p.__setitem__('shelfJar', False),
    'g3-clock': lambda p: p.__setitem__('clock', 7),
}

def build_glasshouse(p):
    setup('#e6f7ff')
    box((0, -1, -0.1), (30, 20, 0.2), '#c98b62', bevel=0)
    for k in range(20):
        box((-9.5 + k, -1, 0.005), (0.04, 20, 0.01), '#a86f4c', bevel=0)
    box((0, 3.2, 3.5), (18, 0.1, 7.0), '#d6f2ff', bevel=0, rough=0.05)
    for k in range(10):
        box((-8.1 + k * 1.8, 3.1, 3.5), (0.12, 0.12, 7.0), '#ffffff', bevel=0.02)
    for z in (1.6, 3.4, 5.2):
        box((0, 3.1, z), (18, 0.12, 0.12), '#ffffff', bevel=0.02)
    # Bench with pots.
    box((0, 1.2, 1.4), (6.4, 1.2, 0.18), '#8d6e63', bevel=0.03)
    for lx in (-2.9, 2.9):
        box((lx, 1.2, 0.7), (0.18, 1.0, 1.4), '#6d4c41', bevel=0.02)
    def pot(x, y, z, c, leaves=5, flower=None):
        cone((x, y, z + 0.22), 0.2, 0.26, 0.44, c)
        for k in range(leaves):
            a = (k / leaves) * 2 * math.pi
            ball((x + math.cos(a) * 0.16, y + math.sin(a) * 0.1, z + 0.62), 0.12, '#43a047', scale=(0.8, 0.8, 1.6))
        if flower:
            ball((x, y, z + 0.92), 0.12, flower)
    pot(-2.2, 1.2, 1.5, '#d0703c', 5, '#ec407a')
    pot(-1.2, 1.2, 1.5, '#d0703c', p['leaves'])
    cyl((-0.2, 1.2, 1.95), 0.18, 0.7, '#66bb6a')
    if p['cactusFlower']:
        ball((-0.2, 1.2, 2.36), 0.1, '#ff4081')
    pot(0.8, 1.2, 1.5, p['pot3'], 4, '#ffeb3b')
    cyl((1.7, 1.2, 1.75), 0.18, 0.5 * p['jar'] + 0.05, '#66bb6a')
    cyl((1.7, 1.2, 1.75), 0.2, 0.5, '#dff3ff')
    if p['extraCactus']:
        cyl((2.5, 1.2, 1.85), 0.14, 0.5, '#81c784')
    # Shelf.
    box((-3.8, 2.8, 3.0), (3.0, 0.5, 0.1), '#8d6e63', bevel=0.02)
    pot(-4.6, 2.8, 3.05, '#ab47bc', 4, '#ff7043')
    if p['shelfJar']:
        cyl((-3.6, 2.8, 3.3), 0.16, 0.42, '#ffca28')
    cyl((3.4, 3.0, 4.2), 0.4, 0.08, '#fffaf0', rot=(math.pi / 2, 0, 0))
    a = (p['clock'] / 12) * 2 * math.pi
    box((3.4 + math.sin(a) * 0.12, 2.92, 4.2 + math.cos(a) * 0.12), (0.05, 0.03, 0.26), '#2c2342', bevel=0)
    box((3.4, 2.92, 4.32), (0.04, 0.03, 0.22), '#2c2342', bevel=0)
    # Hanging baskets.
    for i, (hx, c) in enumerate(((-4.0, '#ec407a'), (0.0, p['basket2']), (4.0, '#ffa726'))):
        cyl((hx, 1.8, 5.6), 0.012, 1.2, '#2c2342', verts=6)
        ball((hx, 1.8, 4.9), 0.42, '#a1703f', scale=(1, 1, 0.55))
        n = p['blooms'] if i == 2 else 5
        for k in range(n):
            a = (k / n) * 2 * math.pi
            ball((hx + math.cos(a) * 0.32, 1.8 + math.sin(a) * 0.2, 5.12), 0.1, c)
    # Citrus tree.
    cyl((5.6, 1.6, 1.0), 0.14, 2.0, '#7a4a2e', verts=10)
    ball((5.6, 1.6, 2.6), 1.1, '#3fae55')
    for k in range(p['oranges']):
        a = (k / 6) * 2 * math.pi
        ball((5.6 + math.cos(a) * 0.8, 1.6 - 0.75 + math.sin(a) * 0.1, 2.6 + math.sin(a) * 0.6), 0.13, '#ff9800')
    # Butterflies.
    for (fx, fz, c, on) in ((-2.6, 3.8, p['fly1'], True), (1.8, 3.6, '#42a5f5', True), (-0.8, 5.9, '#fdd835', p['fly3'])):
        if on:
            for sx in (-0.12, 0.12):
                ball((fx + sx, 1.0, fz), 0.12, c, scale=(1, 0.3, 1.3))
    # Floor things.
    box((-4.8, -1.4, 0.3), (0.7, 0.5, 0.6), p['can'], bevel=0.08)
    cyl((-4.3, -1.4, 0.55), 0.06, 0.7, p['can'], verts=8, rot=(0, 0.9, 0))
    t = p['barrowTurn']
    ct, st_ = math.cos(t), math.sin(t)
    bx, by = 2.6, -1.6
    box((bx, by, 0.55), (1.2, 0.7, 0.4), '#e53935', bevel=0.06, rot=t)
    cyl((bx + 0.75 * ct, by + 0.75 * st_, 0.25), 0.25, 0.1, '#455a64', rot=(math.pi / 2, 0, t))
    for k in range(4):
        ball((bx - 0.3 + k * 0.2, by, 0.82), 0.13, '#8d6e63')
    box((bx - 0.9 * ct, by - 0.9 * st_, 0.45), (0.8, 0.08, 0.08), '#455a64', bevel=0, rot=t)
    cyl((6.6, -1.0, 0.6), 0.05, 1.2, '#6d4c41', verts=8)
    box((6.6, -1.0, 1.45), (0.5, 0.5, 0.5), '#64b5f6', bevel=0.03)
    cone((6.6, -1.0, 1.9), 0.42, 0.02, 0.4, '#ef5350', verts=4)
    if p['bird']:
        ball((6.9, -1.0, 2.2), 0.11, '#e53935')
    cx, cy = p['cat']
    ball((cx, cy, 0.3), 0.28, '#90a4ae')
    ball((cx, cy - 0.05, 0.7), 0.18, '#90a4ae')
    for k in range(p['flowers']):
        ball((-3.6 + k * 0.35, -2.8, 0.25), 0.12, ['#ec407a', '#ffffff', '#ab47bc'][k % 3])
        cyl((-3.6 + k * 0.35, -2.8, 0.1), 0.02, 0.2, '#3e8e41', verts=6)
    light_and_camera((0.0, 0.5, 2.2), (3.0, -16.0, 9.0), 14.2)


def render(name, p):
    BUILD(p)
    sc = bpy.context.scene
    sc.render.image_settings.file_format = 'JPEG'
    sc.render.image_settings.color_mode = 'RGB'
    sc.render.image_settings.quality = 92
    sc.render.filepath = os.path.join(OUT, name + '.jpg')
    bpy.ops.render.render(write_still=True)
    print('RENDERED', name)

SCENE = os.environ.get('DUSK_SCENE', 'harbour')
BUILD, START, CHANGES = {'market': (build_market, MARKET, MARKET_POOL), 'attic': (build_attic, ATTIC, ATTIC_POOL), 'cove': (build_cove, COVE, COVE_POOL), 'station': (build_station, STATION, STATION_POOL), 'glasshouse': (build_glasshouse, GLASS, GLASS_POOL)}.get(SCENE, (build, BASE, POOL))
if ONLY in (None, 'base'):
    render('base', copy.deepcopy(START))
for k, change in CHANGES.items():
    if ONLY is None or ONLY == k:
        q = copy.deepcopy(START)
        change(q)
        render(k, q)
