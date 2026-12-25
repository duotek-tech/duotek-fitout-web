import sys, os, json, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
from kit import *
import furniture, path

SUN = Vector((-.66, -.38, .50)).normalized()          # the same sun as in the hallway
H, HM, HS = 3.7, 3.1, 3.1                              # ceilings: hall, meeting room, senior office


def frame(axis, at, a0, a1, z0, z1, posts, t=.045, d=.07, mat="black", rails=()):
    """A slim metal frame. axis "x": it stands across the walk at y = at; "y": along it at x = at."""
    def bar(p0, p1, q0, q1):
        if axis == "x": box(p0, p1, at - d / 2, at + d / 2, q0, q1, mat, .003)
        else: box(at - d / 2, at + d / 2, p0, p1, q0, q1, mat, .003)
    bar(a0, a1, z0, z0 + t); bar(a0, a1, z1 - t, z1)
    for p in posts: bar(p - t / 2, p + t / 2, z0 + t, z1 - t)
    for z in rails: bar(a0, a1, z - t / 2, z + t / 2)


def pane(axis, at, a0, a1, z0, z1, mat="glass"):
    pts = [(a0, at, z0), (a1, at, z0), (a1, at, z1), (a0, at, z1)] if axis == "x" else [(at, a0, z0), (at, a1, z0), (at, a1, z1), (at, a0, z1)]
    me = bpy.data.meshes.new("pane"); me.from_pydata(pts, [], [(0, 1, 2, 3)]); return add("pane", me, mat)


def lamp(kind, at, size, power, color, turn=(0, 0, 0), name="lamp", spread=None):
    l = bpy.data.lights.new(name, "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = size; l.energy = power; l.color = color
    if spread: l.spread = math.radians(spread)
    o = bpy.data.objects.new(name, l); bpy.context.scene.collection.objects.link(o); o.location = at; o.rotation_euler = turn
    if kind == "portal": l.cycles.is_portal = True
    o.visible_camera = False; o.visible_glossy = False
    return o


def curtain(x, y0, y1, z1, waves=9, depth=.07):
    n = int((y1 - y0) / .022); bm = bmesh.new(); rows = []
    for z in (.015, z1 * .5, z1):
        row = []
        for i in range(n + 1):
            t = i / n; a = t * (y1 - y0) * waves * 2 * math.pi / 1.0
            row.append(bm.verts.new((x + depth * math.sin(a) * (.75 + .25 * math.sin(t * 17)) , y0 + t * (y1 - y0) + .012 * math.sin(2 * a), z)))
        rows.append(row)
    for a, b in zip(rows, rows[1:]):
        for i in range(n): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
    return from_bm("curtain", bm, "sheer", 180)


def windows(y0, y1, z1, step):
    n = max(1, round((y1 - y0) / step)); posts = [y0 + (y1 - y0) * i / n for i in range(n + 1)]
    frame("y", -5.0, y0, y1, 0, z1, posts, .055, .16, rails=(z1 - .62,)); pane("y", -5.0, y0, y1, .05, z1 - .05, "window")
    lamp("portal", (-5.12, (y0 + y1) / 2, z1 / 2), (z1, y1 - y0), 1, (1, 1, 1), (0, math.radians(-90), 0), "portal")


def slats(x, y0, y1, z0, z1, pitch=.09, w=.045, d=.045, mat="oakslat"):
    """Upright oak slats on a dark back, on a wall that faces -x."""
    box(x - .012, x, y0, y1, z0, z1, "blacksoft"); n = int((y1 - y0) / pitch)
    parts = [box(x - .012 - d, x - .012, y0 + (i + .5) * pitch - w / 2, y0 + (i + .5) * pitch + w / 2, z0, z1, mat, .003, 1) for i in range(n)]
    return add("slats", join(parts, "slats"))


def flutes(axis, at, a0, a1, z0, z1, mat, pitch=.11, face=-1):
    """Upholstered half-round ribs."""
    n = max(1, round((a1 - a0) / pitch)); pitch = (a1 - a0) / n; bm = bmesh.new(); pts = []
    for i in range(n):
        for k in range(9):
            t = math.pi * k / 9; pts.append((a0 + (i + .5) * pitch - math.cos(t) * pitch / 2, .012 + math.sin(t) ** .8 * .042))
    pts.append((a1, .012)); rows = []
    for z in (z0, z1): rows.append([bm.verts.new((a, at + face * d, z) if axis == "x" else (at + face * d, a, z)) for a, d in pts])
    for i in range(len(pts) - 1): bm.faces.new((rows[0][i], rows[0][i + 1], rows[1][i + 1], rows[1][i]))
    o = from_bm("flutes", bm, mat, 50); return o


def outdoors():
    box(-16, -5.08, -8, 42, -.12, -.02, "terrace"); box(-13.2, -12.9, -8, 42, -.02, 2.3, "gardenwall", .01)
    for y in (10.2, 15.4, 20.8, 26.0, 31.4): box(-7.9, -7.0, y - 1.9, y + 1.9, -.02, .52, "stone", .015)
    r = random.Random(11)
    for y in (10.2, 15.4, 20.8, 26.0, 31.4):
        for i in range(8):
            put("shrubA" if i % 2 else "shrubB", -7.45 + (i % 4 - 1.5) * .18, y + r.uniform(-.3, .3), .46, r.uniform(-8, 8) + 90, r.uniform(1.3, 1.9))
    for x, y, s in ((-9.6, 11.6, 1.0), (-10.4, 16.8, 1.15), (-9.2, 22.4, .95), (-10.6, 27.2, 1.1), (-9.4, 32.6, 1.05), (-11.4, 13.8, 1.1), (-11.5, 24.4, 1.2), (-11.2, 36, 1.2)): put("tree", x, y, -.05, r.uniform(0, 360), s)


GO, WAIT = [], []                                      # the green and the white light of the card reader


def words(text, x, z, width):
    c = bpy.data.curves.new(text, "FONT"); c.body = text; c.font = bpy.data.fonts.load(os.path.join(HERE, "tex", "syne.woff2"), check_existing=True); c.align_x = "CENTER"; c.align_y = "CENTER"; c.extrude = .008; c.space_character = 1.08
    o = bpy.data.objects.new(text, c); bpy.context.scene.collection.objects.link(o); c.materials.append(M["black"]); bpy.context.view_layer.update()
    k = width / o.dimensions.x; me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    me.transform(Matrix.Translation((x, 8.978, z)) @ Matrix.Rotation(math.pi / 2, 4, "X") @ Matrix.Diagonal((k, k, 1, 1))); return add("letters", me)


def reception():
    """The first room, from the front doors at y = 0 to the glass doors at y = 9.3. The page draws the front doors."""
    left, right, back, top, a, b, oak = -5.0, 3.6, 9.0, 3.4, -1.3, 1.3, 2.95
    box(left, right, -.2, 9.3, -.1, 0, "floor"); box(left - .1, right + .3, 0, back, top, top + .1, "ceiling")
    front = box(left - .2, right + .3, .05, .35, 0, top, "plaster"); front.visible_camera = False
    # Limestone wall with clear glass in the middle.
    box(left, a, back, 9.3, 0, H, "stonewall"); box(b, 5.2, back, 9.3, 0, H, "stonewall"); box(a, b, back, 9.3, 2.8, H, "stonewall")
    frame("x", 9.15, a, b, 0, 2.8, [a + .022, -.80, .80, b - .022], .044, .07); pane("x", 9.15, a, -.80, .04, 2.76); pane("x", 9.15, .80, b, .04, 2.76)
    box(-1.52, -1.43, 8.972, back, 1.02, 1.18, "black", .006)
    for mat, group in (("go", GO), ("led", WAIT)): group.append(box(-1.505, -1.445, 8.968, 8.973, 1.145, 1.152, mat))
    windows(.5, back, top - .05, 1.5); box(-5.2, -4.9, 0, .5, 0, top, "plaster"); box(-5.2, -4.9, .5, back, top - .05, H, "plaster"); curtain(-4.80, .6, 1.5, top - .03); curtain(-4.80, 7.9, 8.9, top - .03)
    box(right, right + .3, 0, back, 0, top, "plaster"); slats(right, .35, back, 0, top)
    # A lower oak ceiling over the desk, with a line of light at the wall.
    box(1.1, right - .06, 5.7, back, oak, oak + .06, "oakcross", .003); box(1.1, 1.13, 5.7, back, oak + .06, top, "blacksoft"); box(1.1, right - .06, 5.7, 5.73, oak + .06, top, "blacksoft")
    box(1.16, right - .12, 8.90, 8.93, oak - .006, oak, "led"); lamp("area", (2.35, 8.86, oak - .02), (2.1, .05), 26, (1, .87, .70), (math.radians(14), 0, 0))
    # The desk faces the visitor.
    prism(rounded(1.51, 3.29, 7.06, 7.70, .25, 14), 0, .07, "blacksoft"); prism(rounded(1.45, 3.35, 7.0, 7.76, .28, 14), .07, 1.06, "stone", .012, 3); prism(rounded(1.47, 3.33, 7.02, 7.74, .27, 14), 1.06, 1.085, "brass"); prism(rounded(1.43, 3.37, 6.98, 7.78, .29, 14), 1.085, 1.125, "stone", .008, 3)
    put("task", 2.35, 8.35, 0, 180); put("laptop", 2.55, 7.45, 1.125, 180); put("vase2", 1.78, 7.36, 1.125, 0, .9)
    for x in (2.62, 3.14): put("pendant", x, 7.38, 3.41); cylinder(.05, oak - .025, oak, "black", (x, 7.38), 24); lamp("area", (x, 7.38, 3.41 - 1.83), (.2, .2), 24, (1, .86, .68))
    words("DUOTEK", 2.16, 2.40, 1.30); words("INTERIORS", 2.16, 2.17, .84)
    # Waiting area at the garden window.
    prism(rounded(-4.55, -1.75, 5.55, 8.75, .05, 4), 0, .014, "rug", .004, 2)
    put("sofa", -3.15, 8.32, .012, 0); put("tub", -4.05, 6.45, .012, 128); put("tub", -2.25, 6.30, .012, -142); put("round", -3.15, 7.05, .014, 20); put("vase1", -3.24, 7.12, .42, 0, .62); put("stack", -2.92, 6.86, .42, 25)
    put("planter", -4.55, 8.45); put("pachira", -4.55, 8.45, .39, 90, 1.0); put("planterdark", -4.45, 4.5); put("pachira", -4.45, 4.5, .47, 200, .95); put("floorlamp", -1.86, 8.55, .012, 200)
    furniture.quad(-3.85, -2.45, 1.45, 2.40, 8.965, "art-d"); box(-3.88, -2.42, 8.968, back, 1.42, 2.43, "black", .003)
    put("disc", -3.15, 7.0, top); lamp("area", (-3.15, 7.0, top - 1.17), (.5, .5), 30, (1, .90, .76))
    lamp("area", (-3.2, 8.7, top - .03), (2.8, .06), 26, (1, .90, .76), (math.radians(14), 0, 0)); lamp("area", (3.4, 5.5, top - .05), (.05, 6.5), 40, (1, .89, .73), (0, math.radians(-12), 0))
    box(-.02, .02, .8, 8.2, top - .006, top + .002, "led"); lamp("area", (0, 4.5, top - .03), (.12, 7.2), 56, (1, .93, .84))


def hall():
    box(-5, 5, 9.3, 22, -.1, 0, "floor"); box(-5, -1.25, 14.45, 21.96, 0, .008, "carpet"); box(-1.262, -1.25, 14.45, 21.96, 0, .010, "blacksoft")
    box(-5.1, 5.2, 9.3, 22.1, H, H + .1, "ceiling")
    windows(9.3, 22, 3.4, 1.5); box(-5.2, -4.9, 9.3, 22, 3.4, H, "plaster")
    curtain(-4.80, 9.42, 10.5, 3.42); curtain(-4.80, 13.6, 14.8, 3.42); curtain(-4.80, 21.0, 21.9, 3.42)
    box(-4.88, -4.70, 9.3, 22, 3.40, 3.43, "blacksoft")
    # Oak baffles over the lounge, a dark recess behind them.
    box(-4.6, 1.56, 9.6, 14.3, H - .012, H - .002, "blacksoft")
    parts = [box(-4.55, 1.52, 9.7 + i * .2, 9.742 + i * .2, H - .30, H - .06, "oakcross", .003, 1) for i in range(23)]
    add("baffles", join(parts, "baffles"))
    # Light lines over the workspace.
    for x in (-3.0, .15):
        box(x - .045, x + .045, 14.6, 21.8, H - .004, H + .0, "blacksoft"); box(x - .025, x + .025, 14.65, 21.75, H - .010, H - .004, "led")
        lamp("area", (x, 18.2, H - .03), (.08, 7.0), 60, (1, .94, .85))
    # Lounge at the windows.
    prism(rounded(-4.55, -1.45, 10.55, 14.0, .05, 4), 0, .014, "rug", .004, 2)
    put("sofa", -4.05, 12.3, .012, 90); put("tub", -2.05, 13.25, .012, -38 - 20); put("tub", -2.1, 11.15, .012, -128)
    put("round", -2.95, 12.25, .014, 20); put("vase1", -3.02, 12.33, .42, 0, .62); put("stack", -2.72, 12.02, .42, 25)
    put("planter", -4.35, 10.45); put("pachira", -4.35, 10.45, .39, 90, .92); put("floorlamp", -4.42, 13.72, .012, -60)
    # Workspace.
    for i, y in enumerate((16.35, 19.95)):
        put("bench", -3.0, y, .008, 90 if i == 0 else -90)
        for sx in (-1, 1):
            for sy in (-1, 1):
                t = {(-1, -1): 8, (-1, 1): -12, (1, -1): 14, (1, 1): -7}[(sx, sy)] * (1 if i else -1)
                put("task", -3.0 + sx * 1.12, y + sy * .8 + .03 * sx, .008, -90 * sx + t)
        for dx in (0,):
            box(-3.0 - .035, -3.0 + .035, y - 1.35, y + 1.35, 2.42, 2.49, "black", .004); box(-3.0 - .026, -3.0 + .026, y - 1.33, y + 1.33, 2.414, 2.421, "led")
            for s in (-1, 1): box(-3.002, -2.998, y + s * 1.1 - .002, y + s * 1.1 + .002, 2.49, H, "black")
            lamp("area", (-3.0, y, 2.40), (.06, 2.6), 26, (1, .94, .85))
        put("pot4", -3.05, y + .02, .748 + .0, 30, .55)
    for y in (18.15,):
        prism(rounded(-4.3, -1.75, y - .16, y + .16, .02, 3), .008, .62, "white", .004, 2); prism(rounded(-4.25, -1.80, y - .12, y + .12, .02, 3), .62, .625, "soil")
        r = random.Random(4)
        for i in range(12): put(r.choice(["leafA", "leafB"]), -4.15 + i * .2, y + r.uniform(-.04, .04), .60, r.uniform(0, 360), r.uniform(.9, 1.25))


def front():
    """A bench and plants beside the front doors, behind the visitor. Only the model from above shows them."""
    box(-4.0, -1.9, .50, .95, .36, .43, "oaktop", .006); box(-3.9, -2.0, .56, .92, 0, .36, "oakboard", .002); prism(rounded(-3.98, -1.92, .52, .93, .05, 4), .43, .50, "bouclewarm", .02, 3)
    for x in (-4.5, 2.9): put("planterdark", x, .95); put("pachira", x, .95, .47, 60 * x, .95)


def cabins():
    x, top = 1.7, 2.7; rooms = ((11.0, 14.59, 1, "feltwarm"), (14.75, 18.22, 1, "felt"), (18.36, 21.86, 0, "feltwarm"))
    box(x - .06, 5.1, 9.3, 22.0, top, top + .1, "ceiling"); box(x - .06, x + .06, 9.3, 14.55, top + .1, H, "oakboard"); box(x - .06, x + .06, 14.55, 22.0, top + .1, H, "oakboard"); box(x - .075, x + .075, 9.3, 22, top - .02, top + .12, "black", .003)
    box(5.0, 5.1, 9.3, 22, 0, top, "plaster"); box(x, 5.0, 21.86, 22.0, 0, H, "oakboard"); box(x - .06, x + .06, 21.86, 22.04, 0, H, "oakboard")
    for y0, y1 in ((10.86, 11.0), (14.59, 14.75), (18.22, 18.36)): box(x, 5.0, y0, y1, 0, top, "oakboard")
    box(x - .06, x + .06, 10.86, 11.0, 0, top, "oakboard"); box(x - .06, x + .06, 14.59, 14.75, 0, top, "oakboard")
    for y0, y1, gap, wall in rooms:
        flutes("y", 4.995, y0 + .01, y1 - .01, 0, top, wall); box(x + .05, 5.0, y0, y1, 0, .010, "carpetwarm")
        mid = [y0 + (y1 - y0) * k / 3 for k in range(4)]
        frame("y", x, y0, y1, 0, top - .02, [mid[0] + .02, mid[1], mid[3] - .02] if gap else [mid[0] + .02, mid[2], mid[3] - .02], .04, .07)
        a, b = (mid[1], mid[3]) if gap else (mid[0], mid[2]); pane("y", x, a, b, .04, top - .06)
        frame("y", x + .0, a, b, 0, top - .02, [(a + b) / 2], .018, .04)
        # The door has slid behind the fixed glass.
        c = a + .22 if gap else b - .22 - (y1 - y0) / 3; w = (y1 - y0) / 3
        frame("y", x + .085, c, c + w, .012, top - .05, [c + .02, c + w - .02], .038, .035); pane("y", x + .085, c, c + w, .04, top - .06)
        box(x + .045, x + .065, (c + .075) if gap else (c + w - .10), (c + .10) if gap else (c + w - .075), .70, 1.90, "brass", .004)
    # The coffee point: an oak niche with a stone top and a shelf.
    box(2.5, 5.0, 9.3, 10.86, 0, top, "oakboard"); box(1.86, 2.5, 9.34, 10.82, .08, .86, "oakboard", .002); box(1.90, 2.5, 9.34, 10.82, 0, .08, "blacksoft"); box(1.83, 2.5, 9.32, 10.84, .86, .90, "stone", .004)
    for k in (1, 2): box(1.852, 1.862, 9.34 + k * .493 - .003, 9.34 + k * .493 + .003, .08, .86, "blacksoft")
    box(2.22, 2.5, 9.34, 10.82, 1.50, 1.53, "oaktop", .003); box(2.47, 2.49, 9.36, 10.80, 1.485, 1.498, "led"); lamp("area", (2.38, 10.08, 1.48), (.10, 1.4), 9, (1, .88, .72))
    for k in range(5): put("cup", 2.34, 9.52 + k * .15, 1.53)
    for k in range(3): put("tumbler", 2.32, 10.38 + k * .11, 1.53)
    box(2.02, 2.40, 9.52, 9.84, .90, 1.24, "black", .012); box(2.005, 2.02, 9.57, 9.79, 1.10, 1.20, "steel", .003); put("cup", 1.98, 9.68, .90); put("vase4", 2.16, 10.62, .90, 0, .8)
    lamp("area", (2.0, 10.08, top - .02), (.4, 1.2), 16, (1, .92, .81))
    # The new cabin: a desk that looks to the hall, two visitors, a picture and a plant.
    put("desk", 3.62, 12.95, .01, 90); put("task", 4.42, 12.95, .01, -84); put("laptop", 3.70, 12.95, .76, 90); put("desklamp", 3.60, 13.62, .76, -30); put("cup", 3.55, 12.45, .76)
    put("visitor", 2.72, 12.52, .01, -82); put("visitor", 2.72, 13.42, .01, -98); put("planter", 4.58, 14.15, .01); put("pachira", 4.58, 14.15, .40, 120, .76)
    furniture.quad(2.90, 3.56, 1.05, 1.99, 14.575, "art-a"); box(2.87, 3.59, 14.578, 14.589, 1.02, 2.02, "black"); put("disc", 3.55, 12.95, top); lamp("area", (3.55, 12.95, top - 1.17), (.5, .5), 22, (1, .92, .81)); lamp("area", (3.4, 14.3, top - .02), (2.2, .05), 16, (1, .93, .84))
    # Second cabin: a table for four.
    put("roundtable", 3.40, 16.45, .01); put("disc", 3.40, 16.45, top); lamp("area", (3.40, 16.45, top - 1.17), (.5, .5), 22, (1, .92, .81))
    for a in (48, 138, 228, 318): put("visitor", 3.40 + .84 * math.cos(math.radians(a)), 16.45 + .84 * math.sin(math.radians(a)), .01, a - 90 + (6 if a == 48 else -7 if a == 228 else 0))
    put("laptop", 3.16, 16.30, .75, -70); put("cup", 3.52, 16.74, .75); put("vase4", 3.45, 16.42, .75, 0, .6)
    # Third cabin: one desk and a lounge chair.
    put("desk", 3.55, 20.35, .01, 180); put("task", 3.50, 21.15, .01, 8); put("laptop", 3.55, 20.42, .76, 180); put("desklamp", 4.25, 20.35, .76, 60); put("cup", 3.05, 20.22, .76)
    put("visitor", 3.35, 19.35, .01, 188); put("planter", 4.60, 18.80, .01); put("pachira", 4.60, 18.80, .40, 200, .72)
    lamp("area", (3.4, 20.1, top - .02), (.9, .9), 30, (1, .93, .84)); lamp("area", (3.4, 16.4, top - .02), (2.4, .05), 18, (1, .93, .84))
    box(2.2, 4.6, 20.08, 20.12, top - .008, top - .001, "led"); quad_ = furniture.quad(3.1, 3.8, 1.05, 2.05, 21.845, "art-c"); box(3.07, 3.83, 21.848, 21.859, 1.02, 2.08, "black")


def meeting():
    y0, y1 = 22.0, 28.2; box(-5, 2.0, y0, y1, -.1, .008, "carpetwarm"); box(-5.1, 2.1, y0, y1, HM, HM + .1, "ceiling")
    # Glass front. Between x = -.35 and 1.35 the door slides open, to the left.
    top = 2.7; box(-5.1, 1.7, y0 - .06, y0 + .06, top, H, "plaster"); frame("x", y0, -5, 1.64, 0, top, [-4.98, -3.45, -1.9, -.35, 1.35, 1.62], .045, .09)
    pane("x", y0, -5, -.35, .04, top - .04); pane("x", y0, 1.35, 1.62, .04, top - .04)
    windows(y0 + .06, y1, 2.95, 1.55); box(-5.2, -4.9, y0, y1, 2.95, H, "plaster"); curtain(-4.80, 22.15, 23.1, 2.97); curtain(-4.80, 27.0, 28.1, 2.97); box(-4.88, -4.70, y0, y1, 2.95, 2.98, "blacksoft")
    box(2.0, 2.1, y0, y1, 0, HM, "oakboard"); box(1.62, 2.1, y0 - .06, y0 + .06, 0, H, "oakboard")
    box(-5, -.30, y1, y1 + .2, 0, HM, "stonewall"); box(1.40, 2.1, y1, y1 + .2, 0, HM, "stonewall"); box(-.30, 1.40, y1, y1 + .2, 2.6, HM, "stonewall")
    frame("x", y1 + .1, -.30, 1.40, -.05, 2.6, [-.28, 1.38], .045, .21)
    # Table, chairs, lamp and screen.
    cx, cy = -2.35, 25.1
    prism(rounded(cx - .62, cx + .62, cy - 1.95, cy + 1.95, .16, 8), .715, .75, "oaktop", .006, 3)
    for s in (-1, 1): prism(rounded(cx - .28, cx + .28, cy + s * 1.15 - .05, cy + s * 1.15 + .05, .045, 6), .008, .715, "black", .003, 2)
    for i, y in enumerate((-1.25, -.42, .42, 1.25)):
        for s in (-1, 1): put("meet", cx + s * .92, cy + y, .008, -90 * s + [4, -6, 3, -3][i] * s)
        for s in (-1, 1):
            if (i + (s > 0)) % 2 == 0: put("pad", cx + s * .36, cy + y, .75, -90 * s + 5 * s)
            put("tumbler", cx + s * .22, cy + y + .2, .75)
    put("meet", cx, cy - 2.28, .008, 184); put("vase1", cx, cy + .1, .75, 0, .9); put("laptop", cx + .30, cy + .44, .75, 90)
    box(cx - .035, cx + .035, cy - 1.7, cy + 1.7, 2.12, 2.19, "black", .004); box(cx - .026, cx + .026, cy - 1.68, cy + 1.68, 2.114, 2.121, "led"); lamp("area", (cx, cy, 2.10), (.06, 3.3), 34, (1, .93, .84))
    for s in (-1, 1): box(cx - .002, cx + .002, cy + s * 1.3 - .002, cy + s * 1.3 + .002, 2.19, HM, "black")
    box(cx - 1.12, cx + 1.12, y1 - .055, y1 - .012, .98, 2.24, "blacksoft", .008); furniture.quad(cx - 1.10, cx + 1.10, 1.0, 2.22, y1 - .0565, "plan-dark")
    # Shadow gap and warm light along the stone wall.
    box(-5, -.35, y1 - .30, y1 - .26, HM - .012, HM - .001, "cove"); lamp("area", (-2.7, y1 - .27, HM - .02), (4.4, .05), 26, (1, .89, .73), (math.radians(14), 0, 0))
    lamp("area", (.55, 25.1, HM - .02), (.06, 5.2), 22, (1, .93, .84)); box(.525, .575, 22.6, 27.8, HM - .009, HM - .001, "led")
    # Low oak cabinet on the right.
    put("cabinet", 1.72, 25.2, .008, -90, 1.0); put("vase2", 1.72, 24.75, .008 + CAB, 0, .8); put("stack", 1.72, 25.65, .008 + CAB, 80); quad = furniture.quad(-.7, .7, 0, .9, 0, "art-b"); quad.location = (1.965, 25.2, 1.25); quad.rotation_euler = (0, 0, math.radians(-90)); box(1.968, 1.999, 24.47, 25.93, 1.22, 2.18, "black", .003)


def senior():
    y0, y1 = 28.4, 34.8; box(-5, 3.2, y0 - .2, y1, -.1, .008, "oakfloor"); box(-5.1, 3.3, y0, y1, HS, HS + .1, "ceiling")
    windows(y0, y1, 2.95, 1.6); box(-5.2, -4.9, y0, y1, 2.95, H, "plaster"); curtain(-4.80, 28.5, 29.4, 2.97); curtain(-4.80, 33.7, 34.7, 2.97); box(-4.88, -4.70, y0, y1, 2.95, 2.98, "blacksoft")
    box(3.2, 3.3, y0, y1, 0, HS, "plaster"); box(2.1, 3.3, y0 - .2, y0, 0, HS, "plaster"); box(-5, 3.2, y1, y1 + .1, 0, HS, "stonewall")
    # Shelves in the back wall, softly lit.
    sx0, bay, count = -4.45, 1.05, 5; sx1 = sx0 + bay * count; levels = (.72, 1.20, 1.68, 2.16, 2.62)
    for z in levels: box(sx0, sx1, y1 - .34, y1, z - .018, z + .018, "walnut", .002)
    for i in range(count + 1): box(sx0 + i * bay - .018, sx0 + i * bay + .018, y1 - .34, y1, .72, 2.62, "walnut", .002)
    box(sx0, sx1, y1 - .012, y1 - .002, .72, 2.62, "walnut")
    box(sx0 - .018, sx1 + .018, y1 - .46, y1, .06, .70, "walnut", .003); [box(sx0 + i * bay - .002, sx0 + i * bay + .002, y1 - .462, y1 - .455, .08, .69, "blacksoft") for i in range(1, count)]; box(sx0, sx1, y1 - .40, y1, 0, .06, "blacksoft")
    for z in levels[1:]: box(sx0 + .02, sx1 - .02, y1 - .05, y1 - .035, z - .030, z - .020, "cove"); lamp("area", ((sx0 + sx1) / 2, y1 - .07, z - .035), (bay * count - .1, .02), 8, (1, .90, .76), (math.radians(-20), 0, 0))
    things = {(0, 0): "booksA", (0, 2): "vase2", (0, 3): "booksB", (0, 1): "pot4", (1, 0): "vase1", (1, 1): "booksC", (1, 3): "frameA", (2, 0): "booksB", (2, 2): "booksA", (2, 3): "vase4", (3, 1): "vase2", (3, 0): "booksC", (3, 2): "stack", (3, 3): "booksB", (4, 0): "stack", (4, 1): "booksA", (4, 2): "pot4", (4, 3): "vase1", (1, 2): "stack", (2, 1): "vase4"}
    for (i, j), n in things.items(): put(n, sx0 + bay * (i + .5) + (-.24, .14, -.05, .22, -.16)[(i + 2 * j) % 5], y1 - .19, levels[j] + .018, 180 if n.startswith("frame") else 0, .85 if n.startswith(("vase", "frame")) else 1)
    for (i, j), n in (((0, 0), "vase4"), ((2, 2), "vase1"), ((4, 1), "vase2"), ((3, 3), "pot4")): put(n, sx0 + bay * (i + .5) + .33, y1 - .18, levels[j] + .018, 0, .7)
    a = furniture.quad(1.62, 2.52, 1.05, 2.35, y1 - .034, "art-a"); box(1.59, 2.55, y1 - .031, y1 - .001, 1.02, 2.38, "black", .003)
    # Desk.
    prism(rounded(-3.6, .75, 30.55, 33.75, .04, 4), .008, .022, "rug", .004, 2)
    put("bigdesk", -1.55, 32.35, .02); put("exec", -1.45, 33.25, .02, 10); put("laptop", -1.45, 32.48, .772, 180); put("desklamp", -2.35, 32.45, .772, 200); put("pad", -.95, 32.4, .772, 172); put("vase1", -2.45, 32.12, .772, 0, .6); put("stack", -.72, 32.15, .772, 12)
    for x, t in ((-2.05, 176), (-1.05, 187)): put("visitor", x, 31.25, .02, t)
    # Reading corner at the window.
    put("lounge", -3.95, 30.15, .012, 118); put("side", -3.95, 31.15, .012, 0, .8); put("cup", -3.95, 31.1, .012 + SIDE, 0); put("floorlamp", -4.55, 29.55, .012, 20)
    put("planter", -4.4, 32.3); put("pachira", -4.4, 32.3, .39, 10, 1.0); put("planterdark", 2.75, 34.2); put("pachira", 2.75, 34.2, .47, 70, 1.0)
    # Cabinet and picture on the right.
    put("cabinet", 2.90, 31.6, .008, -90); put("vase2", 2.90, 31.1, .008 + CAB, 0, .9); put("frameA", 2.95, 32.2, .008 + CAB, -80)
    a = furniture.quad(-.5, .5, 0, 1.4, 0, "art-c"); a.location = (3.165, 31.6, 1.15); a.rotation_euler = (0, 0, math.radians(-90)); box(3.168, 3.199, 31.08, 32.12, 1.13, 2.57, "black", .003)
    for x in (-3.2, .9): box(x - .02, x + .02, 29.0, 34.0, HS - .009, HS - .001, "led"); lamp("area", (x, 31.5, HS - .02), (.05, 4.8), 44, (1, .93, .84))


def garden():
    """The planting along the reception."""
    r = random.Random(5)
    for y in (-.2, 5.0):
        box(-7.9, -7.0, y - 1.9, y + 1.9, -.02, .52, "stone", .015)
        for i in range(8): put("shrubA" if i % 2 else "shrubB", -7.45 + (i % 4 - 1.5) * .18, y + r.uniform(-.3, .3), .46, r.uniform(-8, 8) + 90, r.uniform(1.3, 1.9))
    for x, y, size in ((-9.8, 6.6, 1.05), (-10.6, 2.6, 1.15), (-11.2, -1.2, 1.1)): put("tree", x, y, -.05, r.uniform(0, 360), size)


def leaf(parts, origin):
    """A door leaf as one object that can be moved. Object index 1 marks it for the frame filler."""
    o = add("leaf", join(parts, "leaf")); o.location = origin; o.pass_index = 1; return o


def moving():
    """The glass doors of the office and of the meeting room, and the oak door of the senior office, all closed."""
    before = set(bpy.data.objects); frame("x", 9.34, -.84, .84, .012, 2.76, [-.818, .818], .044, .04); pane("x", 9.34, -.84, .84, .04, 2.73); box(.70, .725, 9.29, 9.31, .70, 1.90, "brass", .004)
    c = leaf([o for o in bpy.data.objects if o not in before], (0, 0, 0)); before = set(bpy.data.objects); x0, x1, y = -.37, 1.37, 21.925
    frame("x", y, x0, x1, .012, 2.68, [x0 + .022, x1 - .022], .044, .04); pane("x", y, x0, x1, .04, 2.65); box(x1 - .10, x1 - .075, y - .05, y - .03, .70, 1.90, "brass", .004)
    a = leaf([o for o in bpy.data.objects if o not in before], (0, 0, 0)); before = set(bpy.data.objects)
    box(-.32, 1.42, 28.27, 28.33, .012, 2.59, "oakboard", .002); box(1.22, 1.245, 28.225, 28.27, .85, 1.75, "brass", .004)
    b = leaf([o for o in bpy.data.objects if o not in before], (0, 0, 0)); return c, a, b


LEAVES = ()
TRAVEL = (-1.66, -1.70, -1.68)


def move(y):
    for o, way, part in zip(LEAVES, TRAVEL, path.doors(y)): o.location.x = way * part
    for o in GO: o.hide_render = y < path.READ
    for o in WAIT: o.hide_render = y >= path.READ


def build():
    global CAB, SIDE, LEAVES
    furniture.materials(); glow("go", (.1, 1.0, .35), 6.0)
    veneer("oakfloor", "white_oak_veneer_col.jpg", .5, (1.06, .96, .82), rough=.36, turn=(0, 0, math.radians(0)), boards=(0, .22))
    veneer("walnutwall", "black_walnut_veneer_01_col.jpg", .6, (.66, .50, .38), rough=.36, boards=(0, .82))
    furniture.furnish()
    model("pachira_aquatica_01", only=("_d",), key="pachira", size=1.0); model("coffee_table_round_01", key="round"); model("ceramic_vase_01", key="vase1"); model("ceramic_vase_02", key="vase2"); model("ceramic_vase_04", key="vase4"); model("potted_plant_04", key="pot4")
    model("modern_wooden_cabinet", key="cabinet"); model("mid_century_lounge_chair", key="lounge"); model("side_table_01", key="side"); model("standing_picture_frame_01", key="frameA")
    model("anthurium_botany_01", only=("_a",), key="leafA"); model("calathea_orbifolia_01", only=("_a",), key="leafB"); model("tree_small_02", key="tree"); thin("tree", .2); model("shrub_01", key="shrubA"); model("shrub_03", key="shrubB")
    CAB = max(v.co.z for v in KIT["cabinet"].vertices); SIDE = .8 * max(v.co.z for v in KIT["side"].vertices)
    for f in (outdoors, garden, reception, hall, cabins, meeting, senior): f()
    LEAVES = moving()





def sky(turn=0.0, power=1.0, sun=9.0):
    w = bpy.data.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True; t = w.node_tree; bg = t.nodes["Background"]
    img = bpy.data.images.load(os.path.join(HERE, "hdri", "symmetrical_garden.hdr"))
    m = new(t, "Mapping", {"Vector": new(t, "TexCoord").outputs["Generated"], "Rotation": (0, 0, math.radians(turn))})
    c = new(t, "TexEnvironment", {"Vector": m.outputs[0]}, image=img).outputs["Color"]
    # The sun of the photo is taken out; our own sun shines from the hallway's side.
    low = new(t, "VectorMath", {0: c, 1: (6, 6, 6)}, operation="MINIMUM").outputs[0]
    t.links.new(low, bg.inputs["Color"]); bg.inputs["Strength"].default_value = power
    w.cycles.sampling_method = "MANUAL"; w.cycles.sample_map_resolution = 512
    l = bpy.data.lights.new("sun", "SUN"); l.energy = sun; l.angle = math.radians(.9); l.color = (1.0, .88, .74)
    o = bpy.data.objects.new("sun", l); bpy.context.scene.collection.objects.link(o); o.rotation_euler = SUN.to_track_quat("Z", "Y").to_euler()


def camera(shape):
    s = bpy.context.scene; c = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", c); s.collection.objects.link(o); s.camera = o
    s.render.resolution_x, s.render.resolution_y = shape["size"]; c.sensor_fit = "VERTICAL"; c.sensor_height = 24; c.lens = 24 / shape["lens"]; c.shift_y = -(.5 - shape["aim"]); c.clip_start = .05
    return o


def aim(cam, x, y, z, turn, pitch=0.0):
    cam.location = (x, y, z); cam.rotation_euler = (math.radians(90 + pitch), 0, math.radians(-turn))


def settings(samples, noise, scale=100, exposure=0.0):
    s = bpy.context.scene; s.render.engine = "CYCLES"; p = bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type = "METAL"; p.get_devices()
    for d in p.devices: d.use = d.type == "METAL"
    c = s.cycles; c.device = "GPU"; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = noise; c.adaptive_min_samples = min(8, samples)
    c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.denoising_input_passes = "RGB_ALBEDO_NORMAL"; c.denoising_prefilter = "FAST"
    try: c.denoising_use_gpu = True
    except Exception: pass
    c.max_bounces = 7; c.diffuse_bounces = 4; c.glossy_bounces = 3; c.transmission_bounces = 4; c.transparent_max_bounces = 24; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 5; c.blur_glossy = 1.0
    c.use_light_tree = True; s.render.use_persistent_data = True; s.render.resolution_percentage = scale
    s.view_settings.view_transform = "AgX"; s.view_settings.look = "AgX - Medium High Contrast"; s.view_settings.exposure = exposure
    s.render.image_settings.file_format = "PNG"


VIEWS = {  # test views from outside the walk
    "lounge": (.6, 10.0, 1.5, -38), "desk": (-.6, 10.4, 1.5, 42), "work": (.6, 14.6, 1.6, -30), "cabin1": (0, 15.6, 1.55, 62), "cabin2": (0, 19.4, 1.55, 66),
    "table": (.6, 22.8, 1.55, -48), "senior": (.9, 29.0, 1.55, -30), "back": (-1.5, 30, 1.5, 200)}

if __name__ == "__main__":
    t = time.time(); args = sys.argv[1:]; mode = args[0] if args else "none"; build(); sky(float(os.environ.get("TURN","0")), float(os.environ.get("SKY","3.2")), float(os.environ.get("SUNP","11"))); print("built", round(time.time() - t, 1), flush=True)
    if mode == "try":        # try <wide|tall> <percent> <samples> <y or view name>...
        shape = path.WIDE if args[1] == "wide" else path.TALL; settings(int(args[3]), float(os.environ.get("NOISE", ".04")), int(args[2]), float(os.environ.get("EV", "0"))); cam = camera(shape)
        for v in args[4:]:
            t = time.time(); move(VIEWS[v][1] if v in VIEWS else float(v)); aim(cam, *(VIEWS[v] if v in VIEWS else path.pose(float(v), args[1] == "tall"))); bpy.context.scene.render.filepath = f"{HERE}/out/{args[1]}-{v}.png"
            bpy.ops.render.render(write_still=True); print(v, round(time.time() - t, 1), "s", flush=True)
