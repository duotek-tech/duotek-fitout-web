"""Building blocks for the office: materials, simple shapes and furniture. Units are metres."""
import math, random, os
import bpy, bmesh
from mathutils import Matrix, Vector, Euler

HERE = os.path.dirname(os.path.abspath(__file__))
rnd = random.Random(7)
M = {}


# ---- Materials -----------------------------------------------------------------------
def nodes(name):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    tree = mat.node_tree
    M[name] = mat
    return tree, tree.nodes["Principled BSDF"]


def new(tree, kind, inputs=None, **props):
    n = tree.nodes.new("ShaderNode" + kind)
    for k, v in props.items():
        setattr(n, k, v)
    for k, v in (inputs or {}).items():
        sock = n.inputs[k]
        if isinstance(v, bpy.types.NodeSocket):
            tree.links.new(v, sock)
        else:
            sock.default_value = v
    return n


def rgb(c):
    return (*c, 1.0)


def plain(name, color, rough=0.5, metal=0.0, **extra):
    tree, b = nodes(name)
    b.inputs["Base Color"].default_value = rgb(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    for k, v in extra.items():
        b.inputs[k.replace("_", " ")].default_value = v
    return M[name]


def math_(tree, op, a, b=0.0, c=0.0, clamp=False):
    n = tree.nodes.new("ShaderNodeMath"); n.operation = op; n.use_clamp = clamp
    for i, v in enumerate((a, b, c)):
        if isinstance(v, bpy.types.NodeSocket): tree.links.new(v, n.inputs[i])
        else: n.inputs[i].default_value = v
    return n.outputs[0]


def blend(tree, a, b, factor, mode="MIX"):
    n = tree.nodes.new("ShaderNodeMix"); n.data_type = "RGBA"; n.blend_type = mode
    for sock, v in ((n.inputs[0], factor), (n.inputs[6], a), (n.inputs[7], b)):
        if isinstance(v, bpy.types.NodeSocket): tree.links.new(v, sock)
        else: sock.default_value = v if isinstance(v, (int, float)) else rgb(v)
    return n.outputs[2]


def picture(tree, file, coord, scale, turn=(0, 0, 0), spread=True, data=False):
    """An image wrapped around the object from all sides. Every object starts elsewhere in it."""
    m = new(tree, "Mapping", {"Vector": coord, "Scale": (scale, scale, scale), "Rotation": turn})
    if spread:
        info = new(tree, "ObjectInfo")
        off = new(tree, "VectorMath", {0: (7.3, 3.7, 5.1)}, operation="SCALE"); tree.links.new(info.outputs["Random"], off.inputs["Scale"])
        tree.links.new(off.outputs[0], m.inputs["Location"])
    img = bpy.data.images.load(os.path.join(HERE, "tex", file), check_existing=True)
    if data: img.colorspace_settings.name = "Non-Color"
    return new(tree, "TexImage", {"Vector": m.outputs[0]}, image=img, projection="BOX", projection_blend=0.15).outputs["Color"]


def woven(name, file, scale, tint, rough=0.85, bump=0.4, sheen=0.3, flat=0.6, turn=(0, 0, 0), dist=0.002):
    """Fabric, veneer or leather: the structure of a photo, in a colour of our own."""
    tree, b = nodes(name)
    coord = new(tree, "TexCoord").outputs["Object"]
    pic = picture(tree, file, coord, scale, turn)
    grey = new(tree, "RGBToBW", {"Color": pic}).outputs[0]
    mean = MEANS[file]
    rel = math_(tree, "ADD", math_(tree, "MULTIPLY", math_(tree, "SUBTRACT", math_(tree, "DIVIDE", grey, mean), 1.0), 1 - flat), 1.0)
    col = new(tree, "VectorMath", {0: tint}, operation="SCALE"); tree.links.new(rel, col.inputs["Scale"])
    tree.links.new(col.outputs[0], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    if sheen: b.inputs["Sheen Weight"].default_value = sheen
    n = new(tree, "Bump", {"Height": grey, "Strength": bump, "Distance": dist})
    tree.links.new(n.outputs[0], b.inputs["Normal"])
    return M[name]


def veneer(name, file, scale, gain=(1, 1, 1), rough=0.42, turn=(0, 0, 0), boards=None, sat=0.80):
    tree, b = nodes(name)
    coord = new(tree, "TexCoord").outputs["Object"]
    pic = picture(tree, file, coord, scale, turn)
    calm = new(tree, "HueSaturation", {"Color": pic, "Saturation": sat, "Value": 1.06}).outputs[0]
    col = blend(tree, calm, gain, 1.0, "MULTIPLY")
    if boards:  # tone changes from board to board
        geo = new(tree, "TexCoord").outputs["Object"]
        sep = new(tree, "SeparateXYZ", {0: geo})
        cell = math_(tree, "FLOOR", math_(tree, "DIVIDE", sep.outputs[boards[0]], boards[1]))
        white = new(tree, "TexWhiteNoise", {"W": cell}, noise_dimensions="1D").outputs["Value"]
        col = blend(tree, col, (0.72, 0.70, 0.68), math_(tree, "MULTIPLY", white, 0.5), "MULTIPLY")
    tree.links.new(col, b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    grey = new(tree, "RGBToBW", {"Color": pic}).outputs[0]
    tree.links.new(new(tree, "Bump", {"Height": grey, "Strength": 0.12, "Distance": 0.001}).outputs[0], b.inputs["Normal"])
    return M[name]


def limestone(name, tone, tile=None, axes="xy", rough=0.38, shift=(0, 0), joint=0.0022):
    """Honed limestone: soft clouds, fine grain and small shell marks, with optional joints."""
    tree, b = nodes(name)
    pos = new(tree, "NewGeometry").outputs["Position"]
    sep = new(tree, "SeparateXYZ", {0: pos}); ax = {"x": 0, "y": 1, "z": 2}
    base = pos
    mask = None
    tint = None
    if tile:
        u = math_(tree, "ADD", sep.outputs[ax[axes[0]]], shift[0] + 40 * tile[0]); v = math_(tree, "ADD", sep.outputs[ax[axes[1]]], shift[1] + 40 * tile[1])
        flat = new(tree, "CombineXYZ", {0: u, 1: v, 2: 0.0}).outputs[0]
        cu, cv = math_(tree, "FLOOR", math_(tree, "DIVIDE", u, tile[0])), math_(tree, "FLOOR", math_(tree, "DIVIDE", v, tile[1]))
        cell = new(tree, "CombineXYZ", {0: cu, 1: cv, 2: 0.0}).outputs[0]
        white = new(tree, "TexWhiteNoise", {"Vector": cell}, noise_dimensions="3D")
        tint = white.outputs["Value"]
        jump = new(tree, "VectorMath", {0: white.outputs["Color"], "Scale": 9.0}, operation="SCALE").outputs[0]
        base = new(tree, "VectorMath", {0: pos, 1: jump}, operation="ADD").outputs[0]
        def edge(c, size):
            f = math_(tree, "FRACT", math_(tree, "DIVIDE", c, size))
            return math_(tree, "MULTIPLY", math_(tree, "MINIMUM", f, math_(tree, "SUBTRACT", 1.0, f)), size)
        near = math_(tree, "MINIMUM", edge(u, tile[0]), edge(v, tile[1]))
        mask = math_(tree, "LESS_THAN", near, joint / 2)
    clouds = new(tree, "TexNoise", {"Vector": base, "Scale": 1.1, "Detail": 7.0, "Roughness": 0.58, "Distortion": 0.35}).outputs[0]
    grain = new(tree, "TexNoise", {"Vector": base, "Scale": 34.0, "Detail": 5.0, "Roughness": 0.7}).outputs[0]
    shells = new(tree, "TexVoronoi", {"Vector": base, "Scale": 26.0, "Randomness": 1.0}, feature="F1").outputs["Distance"]
    flecks = math_(tree, "SUBTRACT", 1.0, math_(tree, "SMOOTHSTEP" if False else "MULTIPLY", shells, 4.5, clamp=True), clamp=True)
    k = math_(tree, "ADD", math_(tree, "MULTIPLY", math_(tree, "SUBTRACT", clouds, 0.5), 0.34), math_(tree, "MULTIPLY", math_(tree, "SUBTRACT", grain, 0.5), 0.30))
    k = math_(tree, "SUBTRACT", k, math_(tree, "MULTIPLY", flecks, 0.10))
    if tint: k = math_(tree, "ADD", k, math_(tree, "MULTIPLY", math_(tree, "SUBTRACT", tint, 0.5), 0.10))
    scale = math_(tree, "ADD", 1.0, k)
    col = new(tree, "VectorMath", {0: tone, "Scale": scale}, operation="SCALE").outputs[0]
    if mask: col = blend(tree, col, tuple(c * 0.36 for c in tone), mask)
    tree.links.new(col, b.inputs["Base Color"])
    r = math_(tree, "ADD", rough, math_(tree, "MULTIPLY", math_(tree, "SUBTRACT", grain, 0.5), 0.22))
    tree.links.new(math_(tree, "MAXIMUM", r, math_(tree, "MULTIPLY", mask, 0.8)) if mask else r, b.inputs["Roughness"])
    h = math_(tree, "SUBTRACT", math_(tree, "MULTIPLY", grain, 0.12), mask) if mask else math_(tree, "MULTIPLY", grain, 0.12)
    tree.links.new(new(tree, "Bump", {"Height": h, "Strength": 0.35, "Distance": 0.0015}).outputs[0], b.inputs["Normal"])
    return M[name]


def carpet(name, tone, tile=0.5):
    tree, b = nodes(name)
    pos = new(tree, "NewGeometry").outputs["Position"]; sep = new(tree, "SeparateXYZ", {0: pos})
    fine = new(tree, "TexNoise", {"Vector": pos, "Scale": 420.0, "Detail": 2.0}).outputs[0]
    soft = new(tree, "TexNoise", {"Vector": pos, "Scale": 3.0, "Detail": 5.0}).outputs[0]
    # Fine stripes along the walk, like a tufted loop carpet.
    stripe = new(tree, "TexNoise", {"Vector": new(tree, "CombineXYZ", {0: math_(tree, "MULTIPLY", sep.outputs[0], 160.0), 1: math_(tree, "MULTIPLY", sep.outputs[1], 9.0), 2: 0.0}).outputs[0], "Scale": 1.0, "Detail": 2.0}).outputs[0]
    k = math_(tree, "ADD", 0.52, math_(tree, "ADD", math_(tree, "MULTIPLY", fine, 0.35), math_(tree, "ADD", math_(tree, "MULTIPLY", stripe, 0.42), math_(tree, "MULTIPLY", soft, 0.18))))
    tree.links.new(new(tree, "VectorMath", {0: tone, "Scale": k}, operation="SCALE").outputs[0], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.95; b.inputs["Sheen Weight"].default_value = 0.25
    tree.links.new(new(tree, "Bump", {"Height": math_(tree, "ADD", fine, stripe), "Strength": 0.6, "Distance": 0.003}).outputs[0], b.inputs["Normal"])
    return M[name]


def glass(name, tint=(0.93, 0.965, 0.95), ior=1.45, gloss=1.0):
    """A thin pane: light goes straight through, with a reflection on top. A reflection moves in its own
    way when the visitor walks, which fill.py cannot follow, so the panes inside have none."""
    mat = bpy.data.materials.new(name); mat.use_nodes = True; M[name] = mat
    tree = mat.node_tree; tree.nodes.clear()
    out = new(tree, "OutputMaterial")
    clear = new(tree, "BsdfTransparent", {"Color": rgb(tint)})
    shine = new(tree, "BsdfGlossy", {"Roughness": 0.0, "Color": rgb((1, 1, 1))})
    fres = new(tree, "Fresnel", {"IOR": ior}).outputs[0]
    # Only camera rays see the reflection, which keeps the light in the room free of noise.
    path = new(tree, "LightPath")
    f = math_(tree, "MULTIPLY", math_(tree, "MULTIPLY", fres, gloss), path.outputs["Is Camera Ray"])
    mix = new(tree, "MixShader", {0: f, 1: clear.outputs[0], 2: shine.outputs[0]})
    tree.links.new(mix.outputs[0], out.inputs[0])
    return mat


def glow(name, color, strength):
    mat = bpy.data.materials.new(name); mat.use_nodes = True; M[name] = mat
    tree = mat.node_tree; tree.nodes.clear()
    e = new(tree, "Emission", {"Color": rgb(color), "Strength": strength})
    tree.links.new(e.outputs[0], new(tree, "OutputMaterial").inputs[0])
    mat.cycles.emission_sampling = "NONE"
    return mat


def screen(name, file, strength=1.0):
    tree, b = nodes(name)
    img = bpy.data.images.load(os.path.join(HERE, "tex", file), check_existing=True)
    t = new(tree, "TexImage", {"Vector": new(tree, "TexCoord").outputs["UV"]}, image=img, extension="EXTEND")
    b.inputs["Base Color"].default_value = rgb((0.01, 0.01, 0.012)); b.inputs["Roughness"].default_value = 0.12
    tree.links.new(t.outputs["Color"], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = strength
    M[name].cycles.emission_sampling = "NONE"
    return M[name]


def art(name, file):
    tree, b = nodes(name)
    img = bpy.data.images.load(os.path.join(HERE, "tex", file), check_existing=True)
    t = new(tree, "TexImage", {"Vector": new(tree, "TexCoord").outputs["UV"]}, image=img, extension="EXTEND")
    tree.links.new(t.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 0.7
    return M[name]


MEANS = {}


def measure(files):
    import numpy as np
    for f in files:
        img = bpy.data.images.load(os.path.join(HERE, "tex", f), check_existing=True)
        small = img.copy(); small.scale(64, 64); a = np.array(small.pixels[:]).reshape(-1, 4)[:, :3]
        lin = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
        MEANS[f] = float((lin @ [0.2126, 0.7152, 0.0722]).mean()); bpy.data.images.remove(small)


# ---- Shapes --------------------------------------------------------------------------
def add(name, mesh, mat=None, smooth=None):
    o = bpy.data.objects.new(name, mesh); bpy.context.scene.collection.objects.link(o)
    if mat: mesh.materials.append(M[mat] if isinstance(mat, str) else mat)
    if smooth is not None:
        for p in mesh.polygons: p.use_smooth = True
        mesh.set_sharp_from_angle(angle=math.radians(smooth))
    return o


def from_bm(name, bm, mat=None, smooth=None):
    me = bpy.data.meshes.new(name); bm.normal_update(); bm.to_mesh(me); bm.free()
    return add(name, me, mat, smooth)


def box(x0, x1, y0, y1, z0, z1, mat, bevel=0.0, seg=2, name="box"):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    c = Vector(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); s = Vector((abs(x1 - x0), abs(y1 - y0), abs(z1 - z0)))
    for v in bm.verts: v.co = Vector((v.co.x * s.x, v.co.y * s.y, v.co.z * s.z))
    if bevel: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bevel, min(s) * 0.49), segments=seg, affect="EDGES", profile=0.5)
    o = from_bm(name, bm, mat, 25 if seg <= 2 else 80); o.location = c
    return o


def prism(points, z0, z1, mat, bevel=0.0, seg=3, name="prism", smooth=35):
    """A flat outline raised from z0 to z1."""
    bm = bmesh.new(); vs = [bm.verts.new((x, y, z0)) for x, y in points]
    f = bm.faces.new(vs)
    if f.normal.z > 0: pass
    r = bmesh.ops.extrude_face_region(bm, geom=[f]); top = [g for g in r["geom"] if isinstance(g, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=top, vec=(0, 0, z1 - z0)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if bevel:
        es = [e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-6]
        bmesh.ops.bevel(bm, geom=es, offset=bevel, segments=seg, affect="EDGES", profile=0.5)
    return from_bm(name, bm, mat, smooth)


def rounded(x0, x1, y0, y1, r, n=10):
    pts = []
    for cx, cy, a in ((x1 - r, y1 - r, 0), (x0 + r, y1 - r, 90), (x0 + r, y0 + r, 180), (x1 - r, y0 + r, 270)):
        for i in range(n + 1):
            t = math.radians(a + 90 * i / n); pts.append((cx + r * math.cos(t), cy + r * math.sin(t)))
    return pts


def circle(r, n=48, cx=0, cy=0):
    return [(cx + r * math.cos(2 * math.pi * i / n), cy + r * math.sin(2 * math.pi * i / n)) for i in range(n)]


def cylinder(r, z0, z1, mat, at=(0, 0), n=32, bevel=0.0, r2=None):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=z1 - z0)
    if bevel:
        es = [e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-6]
        bmesh.ops.bevel(bm, geom=es, offset=bevel, segments=3, affect="EDGES", profile=0.5)
    o = from_bm("cyl", bm, mat, 35); o.location = (at[0], at[1], (z0 + z1) / 2)
    return o


def lathe(profile, mat, n=48, at=(0, 0, 0), smooth=40):
    """Turns a list of (radius, height) around the vertical axis."""
    bm = bmesh.new(); rings = []
    for r, z in profile:
        rings.append([bm.verts.new((r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z)) for i in range(n)] if r > 1e-5 else [bm.verts.new((0, 0, z))])
    for a, b in zip(rings, rings[1:]):
        for i in range(n):
            q = [a[i % len(a)], a[(i + 1) % len(a)], b[(i + 1) % len(b)], b[i % len(b)]]
            q = list(dict.fromkeys(q))
            if len(q) > 2: bm.faces.new(q)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    o = from_bm("lathe", bm, mat, smooth); o.location = at
    return o


def tube(points, r, mat, closed=False, res=8, smooth=True, profile=None):
    """A round bar, or a bar with the given outline, along points."""
    cu = bpy.data.curves.new("tube", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0 if profile else r; cu.bevel_resolution = 4; cu.resolution_u = res; cu.use_fill_caps = True
    sp = cu.splines.new("NURBS" if smooth else "POLY"); sp.points.add(len(points) - 1)
    for p, c in zip(sp.points, points): p.co = (*c, 1.0)
    if smooth: sp.order_u = min(4, len(points)); sp.use_endpoint_u = True
    sp.use_cyclic_u = closed
    if profile:
        pc = bpy.data.curves.new("profile", "CURVE"); pc.dimensions = "2D"; ps = pc.splines.new("POLY"); ps.points.add(len(profile) - 1)
        for p, c in zip(ps.points, profile): p.co = (c[0], c[1], 0, 1)
        ps.use_cyclic_u = True
        po = bpy.data.objects.new("profile", pc); cu.bevel_mode = "OBJECT"; cu.bevel_object = po
    o = bpy.data.objects.new("tube", cu); bpy.context.scene.collection.objects.link(o)
    cu.materials.append(M[mat])
    return o


def surface(fn, nu, nv, mat, thick=0.0, sub=1, name="surface"):
    bm = bmesh.new(); g = [[bm.verts.new(fn(-1 + 2 * i / nu, j / nv)) for i in range(nu + 1)] for j in range(nv + 1)]
    for j in range(nv):
        for i in range(nu): bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]))
    o = from_bm(name, bm, mat, 180)
    if thick:
        s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = thick; s.offset = 0; s.use_even_offset = True
    if sub:
        s = o.modifiers.new("d", "SUBSURF"); s.levels = s.render_levels = sub
    return o


def cushion(sx, sy, sz, mat, puff=0.35, at=(0, 0, 0), power=5.0, sub=5):
    """A soft block: flat in the middle, round at the edges, slightly full."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2.0); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=2 ** (sub - 1) + 5, use_grid_fill=True)
    for v in bm.verts:
        p = v.co; n = (abs(p.x) ** power + abs(p.y) ** power + abs(p.z) ** power) ** (1 / power)
        q = p / n; full = 1 + puff * 0.12 * (1 - min(1, q.x * q.x)) * (1 - min(1, q.y * q.y))
        v.co = Vector((q.x * sx / 2, q.y * sy / 2, q.z * sz / 2 * full))
    o = from_bm("cushion", bm, mat, 180); o.location = at
    return o


def join(objs, name):
    """Makes one object out of many, so that it can be placed several times."""
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); mats = []; bm = bmesh.new()
    for o in objs:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); me.transform(o.matrix_world)
        table = []
        for m in me.materials:
            if m not in mats: mats.append(m)
            table.append(mats.index(m))
        for p in me.polygons: p.material_index = table[p.material_index] if table else 0
        bm.from_mesh(me); bpy.data.meshes.remove(me)
    out = bpy.data.meshes.new(name); bm.to_mesh(out); bm.free()
    for m in mats: out.materials.append(m)
    for o in objs: bpy.data.objects.remove(o)
    return out


KIT = {}


def put(name, x, y, z=0.0, turn=0.0, size=1.0, mirror=False):
    o = bpy.data.objects.new(name, KIT[name]); bpy.context.scene.collection.objects.link(o)
    o.location = (x, y, z); o.rotation_euler = (0, 0, math.radians(turn)); o.scale = (-size if mirror else size, size, size)
    return o


def define(name):
    def wrap(fn): KIT[name] = join(fn(), name); return fn
    return wrap


def model(name, only=None, key=None, drop=False, size=1.0):
    """Loads a Poly Haven model as one placeable thing standing on the floor."""
    before = set(bpy.data.objects); path = os.path.join(HERE, "models", name, name)
    if os.path.exists(path + ".gltf"): bpy.ops.import_scene.gltf(filepath=path + ".gltf")
    else:
        with bpy.data.libraries.load(path + ".blend") as (src, dst): dst.objects = src.objects
        for o in dst.objects:
            if o: bpy.context.scene.collection.objects.link(o)
    new_ = [o for o in bpy.data.objects if o not in before]
    use = [o for o in new_ if o.type == "MESH" and (only is None or any(k in o.name for k in only))]
    if only is None or key is None: groups = {key or name: use}
    bpy.context.view_layer.update()
    lo = Vector((1e9,) * 3); hi = -lo
    for o in use:
        for c in o.bound_box: p = o.matrix_world @ Vector(c); lo = Vector(map(min, lo, p)); hi = Vector(map(max, hi, p))
    shift = Matrix.Scale(size, 4) @ Matrix.Translation((-(lo.x + hi.x) / 2, -(lo.y + hi.y) / 2, -lo.z))
    names = [o.name for o in use]
    for o in use:
        mw = o.matrix_world.copy(); o.parent = None; o.matrix_world = shift @ mw
    KIT[key or name] = join(use, key or name)
    for o in new_:
        try:
            if o.name in bpy.data.objects: bpy.data.objects.remove(o)
        except ReferenceError: pass
    print("model", key or name, [round(v * size, 2) for v in hi - lo], len(KIT[key or name].polygons), names[:8])


def thin(key, ratio):
    """Fewer triangles for a model that is only seen from afar. The outdoor tree has two million."""
    old = KIT[key]; o = bpy.data.objects.new("thin", old); bpy.context.scene.collection.objects.link(o); d = o.modifiers.new("thin", "DECIMATE"); d.ratio = ratio
    dg = bpy.context.evaluated_depsgraph_get(); KIT[key] = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
    bpy.data.objects.remove(o); bpy.data.meshes.remove(old); KIT[key].name = key
