"""The small reception lobby in the hallway: a niche in the right wall with a bench and plants.
lobby.py try <percent> <samples> <distance from the front doors>...      test pictures, as the page shows them
lobby.py bench <samples>      the cushions from the front and from above
lobby.py plants <samples>     the leaves of both plants, sorted into layers by their distance
lobby.py pack <out.png> [size]     everything in one picture for the page. The numbers it prints belong in door.ts

Needs kit.py, furniture.py and the downloads of ../office-tour-v1 in the same folder, and a folder "out".
Units are metres: x to the right, y the distance from the front doors, z up. In web/lib/room/door.ts the same
place is (x, z, -y). Sizes and light must match that file and bake.html."""
import sys; ARGS = sys.argv[1:]; sys.argv = sys.argv[:1]
import os, time, json, numpy as np
from kit import *
import furniture

WIDE, HIGH, END = 1.5, 3.4, 9.0
NEAR, FAR, TOP, DEPTH = 2.6, 8.2, 2.8, .62            # the niche
BACK = WIDE + DEPTH
SLAT, PITCH = (.045, .05), .09                         # width and depth of the oak slats, and their distance
BENCH = (3.52, 7.28)                                   # where the bench begins and ends
SEAT = ((1.57, 2.07), 0, (.27, .47, .045))              # the seat cushions: x from and to, z from and to, and how round
REST = ((1.925, 2.065), 0, (.44, .88, .05))            # the back cushions
TROUGH = .54                                           # height of the plant troughs
SUN = Vector((-.66, -.38, .50)).normalized()
SUNLIGHT = (1.12, 1.12 * .87, 1.12 * .70)


def glowing(name, color, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
    t.links.new(new(t, "Emission", {"Color": rgb(color), "Strength": strength}).outputs[0], new(t, "OutputMaterial").inputs[0]); M[name] = m


def materials():
    furniture.materials()
    limestone("lobbystone", (.70, .61, .498), (1.6, 1.7), "yz", rough=.5, shift=(1.0, 0))
    limestone("lobbyfloor", (.64, .57, .478), (1.0, 1.2), "xy", rough=.30, shift=(.5, .6))
    veneer("lobbyoak", "white_oak_veneer_col.jpg", .55, (1.12, 1.03, .90), boards=(0, .275))
    plain("lobbyplaster", (.84, .82, .78), .9); plain("bronze", (.030, .028, .026), .42, .6); plain("backing", (.10, .062, .036), .8);
    plain("outside", (.64, .57, .478), .9)
    # Close to the oak of the page.
    for name in ("oakslat", "lobbyoak", "oakboard"):
        tree = M[name].node_tree; b = tree.nodes["Principled BSDF"]; old = b.inputs["Base Color"].links[0].from_socket
        tree.links.new(blend(tree, old, (1.18, 1.0, .74), 1.0, "MULTIPLY"), b.inputs["Base Color"])
    glowing("line", (1, .82, .60), 5.0); glowing("wash", (1, .80, .56), 26.0); glowing("room", (.62, .61, .58), 1.0)


def lights():
    w = bpy.data.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True; t = w.node_tree; bg = t.nodes["Background"]
    up = math_(t, "POWER", math_(t, "MAXIMUM", new(t, "SeparateXYZ", {0: new(t, "TexCoord").outputs["Generated"]}).outputs[2], 0.0), .55)
    sky = blend(t, (1.02, .97, .90), (.60, .74, .98), up); t.links.new(sky, bg.inputs["Color"]); bg.inputs["Strength"].default_value = 1.05
    # The tree outside takes a fifth of the sun.
    l = bpy.data.lights.new("sun", "SUN"); l.energy = math.pi * .8; l.color = SUNLIGHT; l.angle = math.radians(1.2)
    o = bpy.data.objects.new("sun", l); bpy.context.scene.collection.objects.link(o); o.rotation_euler = SUN.to_track_quat("Z", "Y").to_euler(); return o


def hallway():
    box(-60, WIDE, -40, 60, -.3, 0, "lobbyfloor"); box(-1.8, BACK + .2, .2, END, HIGH, 3.6, "lobbyplaster"); box(-.025, .025, .6, 8.8, HIGH - .004, HIGH - .002, "line")
    # The right wall around the niche.
    box(WIDE, BACK + .2, .2, NEAR, 0, HIGH, "lobbystone"); box(WIDE, BACK + .2, FAR, END, 0, HIGH, "lobbystone"); box(WIDE, BACK + .2, NEAR, FAR, TOP, HIGH, "lobbystone")
    box(WIDE, BACK, NEAR, FAR, -.3, 0, "lobbyfloor"); box(BACK, BACK + .2, NEAR, FAR, -.3, TOP, "backing")
    # The left wall: oak fins with the garden behind.
    box(-1.8, -WIDE, .2, END, 3.0, HIGH, "lobbyplaster"); box(-1.8, -WIDE, .2, 1.1, 0, 3.0, "lobbystone"); box(-1.8, -WIDE, 8.3, END, 0, 3.0, "lobbystone")
    for i in range(1, 9): box(-1.8, -WIDE, 1.1 + .8 * i, 1.18 + .8 * i, 0, 3.0, "lobbyoak", .003)
    box(-1.8, BACK + .2, .2, .35, 0, HIGH, "lobbystone")
    # The end: oak, and the glass doors with the light of the office behind them.
    box(-1.8, -1.0, END, END + .3, 0, HIGH, "lobbyoak"); box(1.0, BACK + .2, END, END + .3, 0, HIGH, "lobbyoak"); box(-1.0, 1.0, END, END + .3, 2.85, HIGH, "lobbyoak")
    for a in (-1.0, .95): box(a, a + .05, END - .004, END + .3, 0, 2.85, "black")
    box(-1.0, 1.0, END - .004, END + .3, 2.80, 2.85, "black"); box(-.95, .95, END + .15, END + .2, 0, 2.8, "room"); box(-.012, .012, END + .13, END + .15, 0, 2.8, "black")


def cushions(mat="boucle"):
    """Four seats and four backs. They are plain rounded blocks, because door.ts works out the same shape."""
    long = (BENCH[1] - BENCH[0]) / 4
    for i in range(4):
        y0, y1 = BENCH[0] + long * i + .006, BENCH[0] + long * (i + 1) - .006
        for (x, y, z) in (SEAT, REST): box(x[0], x[1], y0, y1, z[0], z[1], mat, z[2] if len(z) > 2 else .045, 8)


def niche():
    frame = .03
    for x0, x1, m, f in ((WIDE - .006, WIDE + .02, "bronze", frame), (WIDE + .02, BACK, "lobbyoak", frame)):
        box(x0, x1, NEAR, NEAR + f, 0, TOP, m); box(x0, x1, FAR - f, FAR, 0, TOP, m); box(x0, x1, NEAR, FAR, TOP - f, TOP, m)
    n = int((FAR - NEAR - 2 * frame) / PITCH); start = NEAR + (FAR - NEAR - n * PITCH) / 2
    for i in range(n): box(BACK - SLAT[1], BACK, start + PITCH * i + (PITCH - SLAT[0]) / 2, start + PITCH * i + (PITCH + SLAT[0]) / 2, 0, TOP - frame, "oakslat", .003, 1)
    box(BACK - .10, BACK - .075, NEAR + .06, FAR - .06, TOP - frame - .004, TOP - frame, "wash")
    a, b = BENCH
    box(WIDE + .10, BACK - .06, a, b, .13, .27, "oakboard", .004); box(WIDE + .20, BACK - .06, a, b, 0, .13, "black")
    cushions()
    for y0, y1 in ((NEAR + frame, a - .02), (b + .02, FAR - frame)):
        box(WIDE + .03, BACK - .055, y0, y1, 0, TROUGH, "bronze", .004); box(WIDE + .045, BACK - .07, y0 + .015, y1 - .015, TROUGH - .05, TROUGH + .003, "soil")


LAYERS = 5
PLANTS = ((FAR - .46, 40, 4.0), (NEAR + .46, 200, 3.1))      # where they stand, their turn, and from how far they are pictured
LEAFBOX = (1.24, 2.12, .52, 2.06)                       # what a picture of a plant shows: x from and to, z from and to


def pieces(mesh):
    """A number for every face: faces that hang together get the same one."""
    n = len(mesh.vertices); e = np.empty(len(mesh.edges) * 2, np.int32); mesh.edges.foreach_get("vertices", e); e = e.reshape(-1, 2); label = np.arange(n)
    while True:
        low = np.minimum(label[e[:, 0]], label[e[:, 1]]); new_ = label.copy(); np.minimum.at(new_, e[:, 0], low); np.minimum.at(new_, e[:, 1], low); new_ = new_[new_]
        if (new_ == label).all(): break
        label = new_
    return np.array([label[f.vertices[0]] for f in mesh.polygons])


def plants():
    """Both plants. Every leaf stays whole and belongs to one layer, by its distance from the front doors."""
    model("pachira_aquatica_01", only=("_d",), key="pachira"); model("anthurium_botany_01", only=("_a",), key="leafA"); model("calathea_orbifolia_01", only=("_a",), key="leafB")
    x = WIDE + .27; out = []
    for number, (y, turn, _) in enumerate(PLANTS):
        parts = [put("pachira", x, y, TROUGH, turn, .78), put("leafA", x - .06, y - .20, TROUGH - .02, turn, .50), put("leafB", x - .02, y + .18, TROUGH - .02, turn + 70, .72), put("leafB", x - .10, y - .02, TROUGH - .02, turn + 190, .60)]
        bpy.context.view_layer.update(); found = []
        for o in parts:
            me = o.data; m = np.array(o.matrix_world); co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3) @ m[:3, :3].T + m[:3, 3]
            which = pieces(me); corner = [f.vertices[:] for f in me.polygons]
            for k in np.unique(which):
                faces = np.flatnonzero(which == k); at = co[np.unique(np.concatenate([corner[f] for f in faces]))]; lo, hi = at.min(0), at.max(0)
                # Leaves that would stand in a wall are left out.
                if hi[0] > BACK - SLAT[1] - .005 or hi[1] > FAR - .035 or (hi[0] > WIDE and lo[1] < NEAR + .035) or lo[0] < LEAFBOX[0] + .02 or hi[2] > LEAFBOX[3] - .02: continue
                if hi[2] < TROUGH: continue
                found.append((o, faces, at.mean(0)[1], len(faces), lo, hi))
        order = sorted(found, key=lambda f: f[2]); total = sum(f[3] for f in order); layers = [[] for _ in range(LAYERS)]; run = 0
        for f in order: layers[min(LAYERS - 1, int(run / total * LAYERS))].append(f); run += f[3]
        for i, layer in enumerate(layers):
            middle = sum(f[2] * f[3] for f in layer) / sum(f[3] for f in layer)
            for o in parts:
                keep = np.zeros(len(o.data.polygons), bool)
                for f in layer:
                    if f[0] is o: keep[f[1]] = True
                if not keep.any(): continue
                c = o.copy(); c.data = o.data.copy(); bpy.context.scene.collection.objects.link(c); bm = bmesh.new(); bm.from_mesh(c.data); bm.faces.ensure_lookup_table()
                bmesh.ops.delete(bm, geom=[bm.faces[j] for j in np.flatnonzero(~keep)], context="FACES"); bm.to_mesh(c.data); bm.free(); out.append((number, i, middle, c))
        lo, hi = np.min([f[4] for f in found], 0), np.max([f[5] for f in found], 0); print("plant", number, len(found), "pieces of", sum(len(np.unique(pieces(o.data))) for o in parts),  lo.round(2), hi.round(2), "layers at", [round(m, 3) for m in sorted({q[2] for q in out if q[0] == number})])
        for o in parts: bpy.data.objects.remove(o)
    return out


def tone(c, v=None):
    """The camera response of door.ts, from light to a picture."""
    h, w = c.shape[:2]; y, x = np.mgrid[0:h, 0:w]; d = ((x + .5) / w - .5) ** 2 + ((y + .5) / h - .5) ** 2
    c = c * 1.10 * (1 - .10 * d * 2)[..., None]; s = np.clip((c - .45) / .85, 0, 1); s = s * s * (3 - 2 * s)
    return np.clip(c * (1 - s) + (1 - np.exp(-c * 1.45)) * s, 0, 1) ** (1 / 2.2)


def settings(samples, noise=.02):
    s = bpy.context.scene; s.render.engine = "CYCLES"; p = bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type = "METAL"; p.get_devices()
    for d in p.devices: d.use = d.type == "METAL"
    c = s.cycles; c.device = "GPU"; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = noise; c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    c.max_bounces = 8; c.diffuse_bounces = 6; c.glossy_bounces = 3; c.transparent_max_bounces = 24; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 6; c.use_light_tree = True; s.render.use_persistent_data = True
    s.view_settings.view_transform = "Raw"; s.render.image_settings.file_format = "OPEN_EXR"; s.render.image_settings.color_depth = "16"


def camera(width, height, lens, aim=.47):
    s = bpy.context.scene; c = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", c); s.collection.objects.link(o); s.camera = o
    s.render.resolution_x, s.render.resolution_y = width, height; c.sensor_fit = "VERTICAL"; c.sensor_height = 24; c.lens = 24 / lens; c.shift_y = -(.5 - aim); c.clip_start = .02
    return o


def shoot(file):
    """Renders and returns the light in the picture."""
    import OpenEXR
    r = bpy.context.scene.render; r.filepath = file; bpy.ops.render.render(write_still=True)
    c = OpenEXR.File(file).channels(); px = next(iter(c.values())).pixels if len(c) == 1 else np.stack([c[k].pixels for k in "RGB"], -1); return px[..., :3].astype(np.float32)


def still(scale, width, height, right, up, at, clear=False):
    """A camera without perspective: "right" and "up" are its directions, "at" its middle. Sizes are metres."""
    s = bpy.context.scene; c = bpy.data.cameras.new("s"); o = bpy.data.objects.new("s", c); s.collection.objects.link(o); s.camera = o
    r, u = Vector(right), Vector(up); m = Matrix((r, u, r.cross(u))).transposed().to_4x4(); m.translation = at; o.matrix_world = m
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = round(width * scale[0]), round(height * scale[1]), 100
    c.type = "ORTHO"; c.sensor_fit = "HORIZONTAL"; c.ortho_scale = width; c.clip_start = .001; s.render.pixel_aspect_x, s.render.pixel_aspect_y = (1, scale[0] / scale[1]) if scale[0] >= scale[1] else (scale[1] / scale[0], 1)
    return o


FRONT = (.13, .89)          # heights that the picture of the bench from the front shows
ALONG, ACROSS = 300, 420    # pixels for a metre of the bench


SOFT = 1.55                 # the page shows soft light this much stronger, and the sun as it is


def twice(name):
    """All light, and then only what comes straight from the sun."""
    s = bpy.context.scene; every = shoot(f"{HERE}/out/lobby.exr"); c = s.cycles; bg = s.world.node_tree.nodes["Background"].inputs["Strength"]; lamps = [n.inputs["Strength"] for m in ("line", "wash", "room") for n in M[m].node_tree.nodes if n.type == "EMISSION"]
    old = bg.default_value, [l.default_value for l in lamps], c.max_bounces; bg.default_value = 0; c.max_bounces = 0
    for l in lamps: l.default_value = 0
    sun = shoot(f"{HERE}/out/lobby.exr"); bg.default_value, c.max_bounces = old[0], old[2]
    for l, v in zip(lamps, old[1]): l.default_value = v
    np.save(f"{HERE}/out/bench-{name}.npy", np.maximum(every - sun, 0) * SOFT + sun)


def bench(samples):
    settings(samples, .01)
    for *_, o in LEAVES: o.visible_camera = False
    a, b = BENCH; y = (a + b) / 2
    still((ALONG, ACROSS), b - a, FRONT[1] - FRONT[0], (0, -1, 0), (0, 0, 1), (WIDE - .05, y, sum(FRONT) / 2)); twice("front")
    still((ALONG, ACROSS), b - a, SEAT[0][1] - SEAT[0][0], (0, -1, 0), (1, 0, 0), (sum(SEAT[0]) / 2, y, 1.1)); twice("top")


LEAF = 460                  # pixels for a metre of a plant


def layers(samples):
    """Every layer from the visitor's eyes, on the upright plane in its middle."""
    import OpenEXR
    settings(samples, .02); s = bpy.context.scene; s.render.film_transparent = True; s.render.image_settings.color_mode = "RGBA"; s.render.pixel_aspect_x = s.render.pixel_aspect_y = 1
    for o in bpy.data.objects: o.visible_camera = False
    x0, x1, z0, z1 = LEAFBOX; c = bpy.data.cameras.new("p"); cam = bpy.data.objects.new("p", c); s.collection.objects.link(cam); s.camera = cam; cam.rotation_euler = (math.radians(90), 0, 0)
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = round((x1 - x0) * LEAF), round((z1 - z0) * LEAF), 100; places = []
    for number, (_, _, away) in enumerate(PLANTS):
        for i in range(LAYERS):
            mine = [q for q in LEAVES if q[:2] == (number, i)]; y = float(mine[0][2]); places.append(y)
            for *_, o in mine: o.visible_camera = True
            c.sensor_fit = "HORIZONTAL"; c.sensor_width = (x1 - x0) * 10; c.lens = away * 10; c.shift_x = (x0 + x1) / 2 / (x1 - x0); c.shift_y = ((z0 + z1) / 2 - 1.6) / (x1 - x0); c.clip_start = .05; cam.location = (0, y - away, 1.6)
            s.render.filepath = f"{HERE}/out/lobby.exr"; bpy.ops.render.render(write_still=True); ch = OpenEXR.File(s.render.filepath).channels()
            px = next(iter(ch.values())).pixels if len(ch) == 1 else np.stack([ch[k].pixels for k in "RGBA"], -1); np.save(f"{HERE}/out/leaves-{number}{i}.npy", px.astype(np.float32))
            for *_, o in mine: o.visible_camera = False
    json.dump(places, open(f"{HERE}/out/leaves.json", "w")); print("layers at", [round(p, 3) for p in places])


SHEET, CELL, GAP = 2048, 409, 8      # width of the whole picture, of one plant layer in it, and the space between parts


def stored(light):
    """Light as the page stores it: the square root, with 2 as the maximum."""
    return np.sqrt(np.clip(light, 0, 2) / 2)


def pack(out, size, leaves=1.7):
    """Everything in one picture. "leaves" makes the plants lighter, like those in the office."""
    import cv2
    tiles = [np.load(f"{HERE}/out/leaves-{n}{i}.npy") for n in range(2) for i in range(LAYERS)]; h, w = tiles[0].shape[:2]; front, top = (np.load(f"{HERE}/out/bench-{k}.npy") for k in ("front", "top"))
    assert w <= CELL - 4; low = 2 * (h + GAP); im = np.zeros((low + front.shape[0] + GAP + top.shape[0], SHEET, 4), np.float32)
    for k, t in enumerate(tiles):
        a = np.clip(t[..., 3], 0, 1); c = stored(leaves * t[..., :3] / np.maximum(a, 1e-3)[..., None])
        # Around the leaves their colour goes on, so that their edges stay clean.
        sure = (a > .35).astype(np.float32); soft, much, far = c * sure[..., None], sure, np.zeros_like(c)
        for blur in (1.5, 4, 12, 60):
            b, m = cv2.GaussianBlur(soft, (0, 0), blur), cv2.GaussianBlur(much, (0, 0), blur); far = np.where(m[..., None] > .02, b / np.maximum(m, 1e-4)[..., None], far) if blur == 60 else far
            if blur != 60: fill = m > .02; near = b / np.maximum(m, 1e-4)[..., None]; c = np.where((fill & (sure < .5))[..., None], near, c); sure = np.maximum(sure, fill)
        c = np.where((sure < .5)[..., None], far, c); y, x = (k // LAYERS) * (h + GAP), (k % LAYERS) * CELL; im[y:y + h, x:x + w] = np.dstack([c, a])
    for y, t in ((low, front), (low + front.shape[0] + GAP, top)): im[y:y + t.shape[0], :t.shape[1]] = np.dstack([stored(t), np.ones(t.shape[:2])]); im[y:y + t.shape[0], t.shape[1]:t.shape[1] + 4] = im[y:y + t.shape[0], t.shape[1] - 1:t.shape[1]]
    print("sheet", im.shape[1], im.shape[0], "| layer", w, h, "| bench from", low, "size", front.shape[1::-1], "and", top.shape[1::-1], "|", json.load(open(f"{HERE}/out/leaves.json")))
    if size < SHEET: im[..., :3] *= im[..., 3:]; im = cv2.resize(im, (size, round(im.shape[0] * size / SHEET)), interpolation=cv2.INTER_AREA); im[..., :3] /= np.maximum(im[..., 3:], 1e-3)
    cv2.imwrite(out, np.rint(np.clip(im[..., [2, 1, 0, 3]], 0, 1) * 255).astype(np.uint8))


def build():
    global LEAVES
    materials(); hallway(); niche(); LEAVES = plants(); return lights()


if __name__ == "__main__":
    import cv2
    t = time.time()
    if ARGS[0] == "pack": pack(ARGS[1], int(ARGS[2]) if len(ARGS) > 2 else SHEET, float(os.environ.get("LEAVES", "1.7"))); sys.exit()
    build(); print("built", round(time.time() - t, 1), flush=True)
    if ARGS[0] == "try":
        settings(int(ARGS[2])); shape = (390, 844, 1.23) if os.environ.get("TALL") else (1440, 900, .936); cam = camera(*shape); bpy.context.scene.render.resolution_percentage = int(ARGS[1])
        for y in ARGS[3:]:
            t = time.time(); cam.location = (0, float(y), 1.6); cam.rotation_euler = (math.radians(90), 0, 0); im = tone(shoot(f"{HERE}/out/lobby.exr"))
            cv2.imwrite(f"{HERE}/out/lobby-{'t' if os.environ.get('TALL') else 'w'}{y}.png", np.rint(im[..., ::-1] * 255).astype(np.uint8)); print(y, round(time.time() - t, 1), "s", flush=True)
    elif ARGS[0] == "bench": bench(int(ARGS[1])); print("bench", round(time.time() - t, 1), "s")
    elif ARGS[0] == "plants": layers(int(ARGS[1])); print("plants", round(time.time() - t, 1), "s")
