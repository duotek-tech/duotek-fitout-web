"""model.py try|film|glass <folder> <width> <samples> [frames...]
The same office as in the walk, seen from above as a model that is built in four phases:
the bare shell with a survey line, the design as a white model, the fit-out, and the finished office.
"glass" makes only the panes of the outside windows, which mpage.py lays over the film."""
import sys; ARGS = sys.argv[1:]; sys.argv = sys.argv[:1]
from office import *
import office
CUT = 2.62                                               # everything above is taken away
Y0, Y1 = -.2, 35.1
REST = (54, 118, 206, 270)                               # frames where a phase is complete; 30 per second
LAST = REST[-1]
env = lambda n, d: float(os.environ.get(n, d))
ease = lambda t: (lambda c: c * c * (3 - 2 * c))(min(1.0, max(0.0, t)))
out3 = lambda t: 1 - (1 - min(1.0, max(0.0, t))) ** 3
span = lambda f, a, b: min(1.0, max(0.0, (f - a) / (b - a)))


# ---- What belongs to which phase -----------------------------------------------------------
DECOR = {"vase1", "vase2", "vase4", "stack", "pachira", "pot4", "leafA", "leafB", "laptop", "cup", "tumbler", "pad", "frameA", "booksA", "booksB", "booksC", "desklamp", "floorlamp", "planter", "planterdark"}
GONE = {"pendant", "disc", "tree", "shrubA", "shrubB"}
FLOORS = {"floor", "carpet", "carpetwarm", "oakfloor"}
FRONT = ((.5, 9.0), (9.3, 22.0), (22.06, 28.2), (28.4, 34.8))       # the outside windows, from and to


def kind(o):
    if o.type == "LIGHT": return "light"
    name = o.name.split(".")[0]; mats = [m.name for m in o.data.materials]; m = mats[0] if mats else ""
    lo = min((o.matrix_world @ Vector(c)).z for c in o.bound_box); hi = max((o.matrix_world @ Vector(c)).z for c in o.bound_box)
    mid = sum(((o.matrix_world @ Vector(c)) for c in o.bound_box), Vector()) / 8
    if name == "letters": return "decor"
    if name in GONE or lo > 2.02: return "gone"
    if name in DECOR: return "decor"
    if name in KIT: return "furniture"
    if m in FLOORS or (hi < .02 and m == "blacksoft"): return "finish"
    if m in ("sheer", "led", "cove", "plan-dark", "plan-light", "soil") or m.startswith("art-"): return "decor"
    if m == "rug": return "furniture"
    if abs(mid.x + 2.35) < 1.2 and 22.9 < mid.y < 27.2 and hi < .8: return "furniture"          # the meeting table
    if abs(mid.x + 3.0) < 1.4 and 17.9 < mid.y < 18.4 and hi < .7: return "furniture"            # the planter between the desks
    if m == "blacksoft" and mid.y > 28 and abs(mid.x + 2.35) < 1.3 and lo > .9: return "decor"   # the screen
    if m == "black" and hi - lo < 1.6 and min(o.dimensions[:]) < .04 and max(o.dimensions[:]) < 1.9 and lo > .9: return "decor"   # picture frames
    if 9.3 < mid.y < 10.9 and lo > .85 and max(o.dimensions[:]) < .5: return "decor"             # what stands on the coffee point
    if o.get("shell"): return "shell"
    return "wall"


def cut(o):
    """Takes away what stands above the cut, and closes the walls there."""
    me = o.data; bm = bmesh.new(); bm.from_mesh(me); inv = o.matrix_world.inverted(); n = (o.matrix_world.to_3x3().transposed() @ Vector((0, 0, 1))).normalized()
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=inv @ Vector((0, 0, CUT)), plane_no=n, clear_outer=True)
    edges = [e for e in bm.edges if e.is_boundary and all(abs((o.matrix_world @ v.co).z - CUT) < 1e-3 for v in e.verts)]
    if edges and len(me.polygons) > 4: bmesh.ops.holes_fill(bm, edges=edges, sides=0)
    bm.normal_update(); bm.to_mesh(me); bm.free()


def stage():
    """The model on its base, with the parts that the walk does not show."""
    plain("concrete", (.56, .545, .52), .85); plain("base", (.80, .785, .755), .7); plain("zinc", (.70, .71, .72), .34, .85); plain("tray", (.30, .31, .32), .45, .6); plain("copper", (.68, .40, .26), .35, .8)
    for n, c in (("zoneA", (.80, .56, .30)), ("zoneB", (.42, .54, .38)), ("zoneC", (.72, .40, .25)), ("zoneD", (.46, .52, .58))): plain(n, c, .8)
    glow("beam", (1.0, .22, .10), 9.0)
    # The concrete gets a little life: soft clouds, like a poured slab.
    t = M["concrete"].node_tree; b = t.nodes["Principled BSDF"]; pos = new(t, "NewGeometry").outputs["Position"]
    k = math_(t, "ADD", .80, math_(t, "MULTIPLY", new(t, "TexNoise", {"Vector": pos, "Scale": .7, "Detail": 8.0, "Roughness": .62}).outputs[0], .42)); t.links.new(new(t, "VectorMath", {0: (.56, .545, .52), "Scale": k}, operation="SCALE").outputs[0], b.inputs["Base Color"])
    shell = [box(-5.35, 5.35, Y0 - .05, Y1 + .05, -.42, -.012, "concrete", .02),
             box(2.16, 5.2, 22.1, 28.2, 0, CUT, "concrete", .01), box(3.36, 5.2, 28.2, 34.9, 0, CUT, "concrete", .01), box(5.12, 5.22, 9.3, 22.1, 0, CUT, "concrete", .005), box(3.90, 5.2, .05, 9.0, 0, CUT, "concrete", .01)]
    for y0, y1 in FRONT:
        n = max(1, round((y1 - y0) / 1.55)); frame("y", -5.0, y0, y1, 0, CUT, [y0 + (y1 - y0) * i / n for i in range(n + 1)], .055, .16)
    for x0, x1 in ((-5.1, -1.1), (1.1, 3.9)): shell.append(box(x0, x1, .05, .35, -.02, .34, "concrete", .01))     # the front wall, cut low
    for y in (9.45, 15.6, 21.9, 28.3, 34.75): shell.append(box(-4.99, -4.55, y - .22, y + .22, 0, CUT, "concrete", .01))
    zones = [prism(rounded(*z, .12, 5), 0, .035, "zone" + m, .008, 2) for z, m in (((-4.4, 1.2, 9.7, 14.1), "A"), ((-4.4, 1.2, 14.6, 21.7), "D"), ((2.0, 4.9, 14.9, 18.1), "B"), ((2.0, 4.9, 18.5, 21.7), "B"), ((2.0, 4.9, 11.2, 14.4), "B"), ((-4.4, 3.2, .8, 8.6), "A"), ((-4.6, 1.7, 22.4, 27.9), "C"), ((-4.6, 2.9, 28.7, 34.4), "D"))]
    beam = [box(-5.2, 5.2, -.02, .02, .0, .05, "beam"), box(5.08, 5.12, -.02, .02, 0, CUT, "beam"), box(-5.16, -5.12, -.02, .02, 0, CUT, "beam")]
    # Building services: a main duct with branches, a cable tray and pipes.
    ducts = []
    def duct(x0, x1, y0, y1, z0, z1, m="zinc"): ducts.append(box(x0, x1, y0, y1, z0, z1, m, .012))
    for i in range(22): duct(.42, 1.02, .9 + i * 1.5, .9 + i * 1.5 + 1.47, 2.72, 3.10)
    for i in range(23): ducts.append(box(.38, 1.06, .86 + i * 1.5, .90 + i * 1.5, 2.69, 3.13, "zinc", .004))
    for y in (4.6, 12.0, 16.4, 20.0, 25.1, 31.6):
        for i in range(3): duct(-3.9 + i * 1.44, -3.9 + i * 1.44 + 1.41, y - .17, y + .17, 2.78, 3.04)
        for x in (-3.6, -1.6): ducts.append(prism(rounded(x - .30, x + .30, y - .30, y + .30, .03, 3), 2.62, 2.78, "tray", .006, 2))
    for y in (12.9, 16.5, 20.1):
        for i in range(2): duct(1.02 + i * 1.44, 1.02 + i * 1.44 + 1.41, y - .15, y + .15, 2.78, 3.02)
        ducts.append(prism(rounded(3.1, 3.7, y - .30, y + .30, .03, 3), 2.62, 2.78, "tray", .006, 2))
    for x in (1.36, 1.66): duct(x - .012, x + .012, 0.8, 34.2, 2.84, 2.92, "tray")
    for i in range(112): duct(1.36, 1.66, .85 + i * .3, .89 + i * .3, 2.84, 2.86, "tray")
    for x, m in ((-.05, "copper"), (.12, "copper"), (.27, "tray")): ducts.append(tube([(x, .8, 2.94), (x, 34.2, 2.94)], .038, m, smooth=False))
    return shell, zones, beam, ducts


def sweeping():
    """Every material can be white card (or bare concrete on the floor) up to a line across the model,
    and itself behind that line. The colour of an object tells where its line is."""
    for m in list(bpy.data.materials):
        t = m.node_tree
        if not t or m.name in ("concrete", "base", "zinc", "tray", "copper", "beam", "catcher") or m.name.startswith("zone"): continue
        end = next((n for n in t.nodes if n.type == "OUTPUT_MATERIAL"), None)
        if not end or not end.inputs[0].is_linked: continue
        real = end.inputs[0].links[0].from_socket; info = new(t, "ObjectInfo"); c = new(t, "SeparateColor", {0: info.outputs["Color"]})
        y = new(t, "SeparateXYZ", {0: new(t, "NewGeometry").outputs["Position"]}).outputs[1]
        f = math_(t, "MULTIPLY", math_(t, "SUBTRACT", math_(t, "MULTIPLY", c.outputs[0], 50.0), y), 1.6, clamp=True)
        card = blend(t, (.80, .79, .765), (.50, .485, .46), c.outputs[1]); white = new(t, "BsdfDiffuse", {"Color": card}).outputs[0]
        if m.name in ("glass", "window"): white = new(t, "MixShader", {0: .34, 1: new(t, "BsdfTransparent").outputs[0], 2: white}).outputs[0]
        t.links.new(new(t, "MixShader", {0: f, 1: white, 2: real}).outputs[0], end.inputs[0])


class Part:
    def __init__(self, o, k):
        self.o, self.k = o, k; self.at = o.location.copy(); self.size = o.scale.copy(); self.power = o.data.energy if k == "light" else 0
        p = [o.matrix_world @ Vector(c) for c in o.bound_box] if k != "light" else [o.location]; self.y = sum(v.y for v in p) / len(p); self.low = min(v.z for v in p); self.x = sum(v.x for v in p) / len(p)
        self.far = max(v.y for v in p)
    def show(self, on): self.o.hide_render = not on
    def rise(self, t):
        """Grows out of the floor."""
        self.show(t > .002); self.o.scale = (self.size.x, self.size.y, self.size.z * max(t, .002)); self.o.location.z = self.at.z * max(t, .002)
    def drop(self, t, high):
        self.show(t > .002); g = min(1, .55 + .45 * t); self.o.scale = self.size * g; self.o.location = self.at + Vector((0, 0, high * (1 - t)))


along = lambda y: (y - Y0) / (Y1 - Y0)


def pose(parts, beam, f):
    """The whole model at one frame."""
    a, b, c, d = REST; line = Y0 - .6 + (Y1 - Y0 + 1.2) * ease(span(f, 6, 46)); fit = Y0 - 1 + (Y1 - Y0 + 8) * (lambda t: t * t * (3 - 2 * t) * .5 + t * .5)(span(f, b + 6, c - 4))
    for o in beam: o.location.y = line; o.hide_render = not 6 < f < 46
    for p in parts:
        s, k = along(p.y), p.k
        if k == "zone": p.rise(ease(span(f, 6 + 40 * s + 2, 6 + 40 * s + 12)) if f < b else 1.0 if p.far > fit else 0)
        elif k == "finish": p.o.color = (fit / 50, 1, 0, 1); p.show(f > b)
        elif k == "wall": p.o.color = (fit / 50, 0, 0, 1); p.rise(out3(span(f, a + 2 + 34 * s, a + 22 + 34 * s)))
        elif k == "furniture":
            if f <= c: p.o.color = (0, 0, 0, 1); p.rise(out3(span(f, a + 14 + 34 * s, a + 30 + 34 * s)) * (1 - ease((fit - p.y + 3.2) / 2.2)))
            else: p.o.color = (1, 0, 0, 1); p.drop(out3(span(f, c + 10 + 30 * s, c + 32 + 30 * s)), 1.5)
        elif k == "decor": p.o.color = (1, 0, 0, 1); p.drop(out3(span(f, c + 18 + 30 * s, c + 34 + 30 * s)), 1.0)
        elif k == "duct":
            come = out3((fit - p.y - .5) / 5.0); go = ease(span(f, c + 2 + 14 * s, c + 20 + 14 * s)); p.show(come > .002 and go < .998)
            p.o.location = p.at + Vector((0, 0, 2.6 * (1 - come) + 3.4 * go)); g = min(1, come * 3) * (1 - go) ** .5; p.o.scale = p.size * max(g, .01)
        elif k == "light": p.o.data.energy = p.power * .6 * ease(span(f, d - 34 + 14 * s, d - 14 + 14 * s)); p.show(p.o.data.energy > .01)


def view(f, cam):
    """A slow turn around the model. It stands still while a phase is on show."""
    turn = 0
    for (p, q), size in zip(((0, REST[0]), (REST[0], REST[1]), (REST[1], REST[2]), (REST[2], REST[3])), (5, 6, 7, 6)): turn += size * ease(span(f, p, q))
    a = math.radians(-142 + turn); up = math.radians(43); far = 70; at = Vector((-1, 15.0, .55))
    cam.location = at + far * Vector((math.cos(a) * math.cos(up), math.sin(a) * math.cos(up), math.sin(up))); cam.rotation_euler = (at - cam.location).to_track_quat("-Z", "Y").to_euler()


def centre(o):
    """Puts the origin of a part at the middle of its foot, so that it grows from there."""
    p = [Vector(c) for c in o.bound_box]; mid = Vector(((min(v.x for v in p) + max(v.x for v in p)) / 2, (min(v.y for v in p) + max(v.y for v in p)) / 2, min(v.z for v in p)))
    o.data.transform(Matrix.Translation(-mid)); o.location += o.rotation_euler.to_matrix() @ mid


def warm():
    """Calmer, warmer light than in the walk, for a model on a light page."""
    bpy.data.lights["sun"].angle = math.radians(2.5); bpy.data.lights["sun"].color = (1.0, .90, .78)
    w = bpy.context.scene.world.node_tree; bg = w.nodes["Background"]; calm = new(w, "HueSaturation", {"Saturation": .22, "Color": bg.inputs["Color"].links[0].from_socket}).outputs[0]; w.links.new(new(w, "VectorMath", {0: calm, 1: (1.05, 1.0, .93)}, operation="MULTIPLY").outputs[0], bg.inputs["Color"])
    for n, c in (("zoneA", (.70, .55, .36)), ("zoneB", (.46, .49, .38)), ("zoneC", (.62, .40, .27)), ("zoneD", (.50, .46, .40))): bpy.data.materials[n].node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = rgb(c)


def only_glass():
    """The outside windows belong to the building, so their glass is there from the first phase. Its colour tells
    where on a pane a pixel is: red from left to right, green from the bottom up. Everything in front leaves a hole."""
    s = bpy.context.scene
    for o in s.objects:
        if o.type != "CAMERA": o.hide_render = o.type != "MESH" or bool(o.get("part")) or o.is_shadow_catcher; o.is_holdout = True
    m = bpy.data.materials.new("place"); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); M["place"] = m; at = new(t, "SeparateXYZ", {0: new(t, "TexCoord").outputs["Generated"]})
    where = new(t, "CombineColor", {0: at.outputs[1], 1: at.outputs[2], 2: 0.0}).outputs[0]
    t.links.new(new(t, "Emission", {"Color": where}).outputs[0], new(t, "OutputMaterial").inputs[0])
    for y0, y1 in FRONT:
        n = round((y1 - y0) / 1.55); w = (y1 - y0) / n
        for i in range(n): pane("y", -5.0, y0 + w * i, y0 + w * (i + 1), .02, CUT - .02, "place")
    s.cycles.use_denoising = False; s.cycles.use_adaptive_sampling = False; s.view_settings.view_transform = "Raw"; s.view_settings.look = "None"; s.view_settings.exposure = 0; s.render.image_settings.color_depth = "16"


def save(file):
    office.outdoors = office.garden = lambda: None; office.windows = lambda *a: None; build(); office.front(); bpy.context.view_layer.update()
    for o in [o for o in bpy.data.objects if (o.type == "LIGHT" and o.data.cycles.is_portal) or not o.visible_camera and o.type != "LIGHT"]: bpy.data.objects.remove(o)
    for o in office.GO: bpy.data.objects.remove(o)
    for o in list(bpy.data.objects):
        k = kind(o)
        if k == "gone": bpy.data.objects.remove(o); continue
        if k in ("wall", "decor") and o.type == "MESH" and o.name.split(".")[0] not in KIT and max((o.matrix_world @ Vector(c)).z for c in o.bound_box) > CUT: cut(o)
        o["part"] = k
    shell, zones, beam, ducts = stage()
    for k, group in (("zone", zones), ("duct", ducts), ("beam", beam)):
        for o in group: o["part"] = k
    for o in bpy.data.objects:
        if o.type == "MESH" and o.data.users == 1 and o.get("part") not in (None, "beam"): centre(o)
    sweeping()
    # A soft shadow on the page itself.
    ground = box(-60, 70, -50, 90, -.44, -.42, "base"); ground.is_shadow_catcher = True
    bpy.ops.wm.save_as_mainfile(filepath=file)


if __name__ == "__main__":
    mode, folder, width, samples = ARGS[0], ARGS[1], int(ARGS[2]), int(ARGS[3]); t = time.time(); blend_file = os.path.join(HERE, "out", "model.blend")
    if mode == "save" or not os.path.exists(blend_file): save(blend_file)
    if mode == "save": print("saved", round(time.time() - t, 1)); sys.exit()
    bpy.ops.wm.open_mainfile(filepath=blend_file); bpy.context.view_layer.update(); s = bpy.context.scene
    beam = [o for o in s.objects if o.get("part") == "beam"]; parts = [Part(o, o["part"]) for o in s.objects if o.get("part") and o["part"] != "beam"]
    office.SUN = Vector((-.62, -.36, .70)).normalized(); sky(0, env("SKY", 1.5), env("SUNP", 6)); warm()
    settings(samples, .06, 100, env("EV", -.3)); s.render.film_transparent = True
    s.view_settings.look = os.environ.get("LOOK", "AgX - High Contrast"); c = bpy.data.cameras.new("c"); cam = bpy.data.objects.new("c", c); s.collection.objects.link(cam); s.camera = cam; s.render.resolution_x, s.render.resolution_y = width, round(width * .8 / 2) * 2
    c.sensor_fit = "HORIZONTAL"; c.sensor_width = 36; c.lens = 36 * 70 / env("WIDE", 36); c.clip_start = 1; c.clip_end = 300; s.render.image_settings.color_mode = "RGBA"
    s.cycles.max_bounces = 5; s.cycles.diffuse_bounces = 3; os.makedirs(folder, exist_ok=True)
    if mode == "glass": only_glass(); parts = beam = []
    print("ready", round(time.time() - t, 1), {k: sum(p.k == k for p in parts) for k in sorted({p.k for p in parts})}, flush=True); t0 = time.time()
    for f in ([int(x) for x in ARGS[4:]] or range(LAST + 1)):
        file = f"{folder}/{f:03d}.png"
        if mode != "try" and os.path.exists(file): continue
        t = time.time(); pose(parts, beam, f); view(f, cam); s.render.filepath = file; bpy.ops.render.render(write_still=True)
        if mode == "try" or f % 10 == 0: print("frame", f, round(time.time() - t, 1), "s, total", round(time.time() - t0), flush=True)
