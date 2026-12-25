"""Furniture and fittings that are modelled here."""
from kit import *


def materials():
    measure(["polar_fleece_col.jpg", "curly_teddy_natural_col.jpg", "hessian_380_col.jpg", "poly_wool_herringbone_col.jpg", "rough_linen_col.jpg", "brown_leather_col.jpg", "leather_white_col.jpg"])
    limestone("floor", (.60, .535, .452), (1.0, 1.2), "xy", rough=.30, shift=(.5, 0))
    limestone("stonewall", (.665, .585, .485), (1.5, 1.2), "xz", rough=.45, shift=(.3, 0))
    limestone("stone", (.70, .62, .515), rough=.34)
    limestone("terrace", (.40, .36, .305), (.9, .9), "xy", rough=.7)
    limestone("gardenwall", (.52, .44, .345), (1.2, .6), "yz", rough=.8)
    veneer("oak", "white_oak_veneer_col.jpg", .55, (1.12, 1.03, .90))
    veneer("oakslat", "white_oak_veneer_col.jpg", .55, (1.10, 1.0, .86), boards=(1, .09))
    veneer("oakboard", "white_oak_veneer_col.jpg", .55, (1.12, 1.03, .90), boards=(0, .6))
    veneer("oaktop", "white_oak_veneer_col.jpg", .7, (1.12, 1.02, .88), rough=.32)
    veneer("oakcross", "white_oak_veneer_col.jpg", .7, (1.12, 1.02, .88), rough=.34, turn=(0, 0, math.radians(90)))
    veneer("walnut", "white_oak_veneer_col.jpg", .6, (.86, .75, .62), rough=.33)
    plain("plaster", (.80, .78, .74), .85); plain("ceiling", (.84, .825, .795), .9)
    plain("white", (.82, .81, .79), .35); plain("black", (.018, .018, .019), .38, .5); plain("blacksoft", (.022, .022, .023), .6)
    plain("steel", (.62, .61, .59), .24, 1.0); plain("brass", (.76, .55, .30), .26, 1.0); plain("rubber", (.02, .02, .02), .8)
    plain("paper", (.86, .85, .82), .8); plain("clay", (.44, .25, .16), .8); plain("sage", (.23, .27, .22), .85); plain("soil", (.05, .035, .025), .95)
    plain("ceramic", (.78, .76, .72), .28); plain("screenoff", (.006, .006, .007), .10); plain("lampshade", (.86, .83, .77), .7)
    woven("boucle", "polar_fleece_col.jpg", 3.2, (.74, .69, .61), .95, .9, .5, flat=.35, dist=.006)
    woven("bouclewarm", "polar_fleece_col.jpg", 3.2, (.60, .50, .39), .95, .9, .5, flat=.35, dist=.006)
    woven("felt", "poly_wool_herringbone_col.jpg", 3.0, (.42, .435, .38), .95, .3, .4, flat=.8)
    woven("feltwarm", "poly_wool_herringbone_col.jpg", 3.0, (.56, .50, .42), .95, .3, .4, flat=.8)
    woven("chairfabric", "poly_wool_herringbone_col.jpg", 4.0, (.115, .12, .115), .9, .35, .3, flat=.55)
    woven("shellfabric", "poly_wool_herringbone_col.jpg", 4.0, (.52, .46, .385), .92, .35, .35, flat=.6)
    woven("sheer", "hessian_380_col.jpg", 6.0, (.80, .78, .73), .9, .1, 0, flat=.8)
    woven("rug", "hessian_380_col.jpg", 2.6, (.60, .54, .455), .95, 1.0, .3, flat=.2, dist=.004)
    woven("rugdark", "poly_wool_herringbone_col.jpg", 1.6, (.36, .345, .31), .95, 1.0, .3, flat=.35, dist=.004)
    woven("leather", "brown_leather_col.jpg", 2.0, (.30, .165, .085), .42, .3, 0, flat=.5)
    carpet("carpet", (.36, .345, .315)); carpet("carpetwarm", (.44, .40, .345))
    glass("glass", (.955, .975, .965), gloss=0); glass("window", (.95, .975, .97), gloss=.55)
    glow("led", (1.0, .90, .76), 7.0); glow("cove", (1.0, .82, .60), 5.0); glow("bulb", (1.0, .86, .66), 9.0)
    for i, c in enumerate(((.62, .56, .46), (.30, .34, .29), (.40, .24, .14), (.10, .115, .12), (.72, .69, .63), (.52, .36, .22))): plain(f"cover{i}", c, .7)
    screen("plan-light", "plan-light.png", 1.15); screen("plan-dark", "plan-dark.png", 1.3)
    for a in "abcd": art(f"art-{a}", f"art-{a}.png")
    # Curtains let light through.
    tree = M["sheer"].node_tree; b = tree.nodes["Principled BSDF"]; out = tree.nodes["Material Output"]
    thin = new(tree, "BsdfTranslucent", {"Color": rgb((.86, .84, .79))}); clear = new(tree, "BsdfTransparent")
    mix = new(tree, "MixShader", {0: .55, 1: b.outputs[0], 2: thin.outputs[0]}); veil = new(tree, "MixShader", {0: .30, 1: mix.outputs[0], 2: clear.outputs[0]})
    tree.links.new(veil.outputs[0], out.inputs[0])


def quad(x0, x1, z0, z1, y, mat, name="quad"):
    """An upright picture facing the visitor (towards -y)."""
    me = bpy.data.meshes.new(name); me.from_pydata([(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(); [setattr(uv.data[i], "uv", c) for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]
    return add(name, me, mat)


def furnish():
    @define("tub")
    def tub():
        # A round back that wraps around a deep seat.
        prof = [(x, y) for x, y in rounded(-.085, .085, -.20, .20, .08, 6)]
        pts = []
        for i in range(25):
            a = math.radians(-128 + 256 * i / 24) + math.pi / 2
            pts.append((.335 * math.cos(a), .02 + .335 * math.sin(a), .47))
        back = tube(pts, 0, "boucle", profile=prof)
        ends = [cushion(.175, .20, .42, "boucle", 0, (p[0], p[1], .47), 3.2, 4) for p in (pts[0], pts[-1])]
        seat = cushion(.60, .64, .24, "boucle", 1.0, (0, -.03, .33), 4.5)
        base = lathe([(0, .10), (.30, .10), (.345, .14), (.36, .20), (.36, .30), (.0, .30)], "boucle")
        foot = cylinder(.27, .02, .10, "blacksoft", n=40)
        return [back, *ends, seat, base, foot]

    @define("sofa")
    def sofa():
        w = 2.3; out = [cushion(w, .92, .20, "bouclewarm", .2, (0, 0, .22), 9)]
        out += [cushion(w, .22, .56, "bouclewarm", .2, (0, .36, .46), 7), *[cushion(.22, .92, .44, "bouclewarm", .2, (s * (w / 2 - .11), 0, .40), 7) for s in (-1, 1)]]
        out += [cushion(.92, .70, .19, "bouclewarm", 1.6, (s * .465, -.09, .385), 6) for s in (-1, 1)]
        for s in (-1, 1):
            c = cushion(.88, .22, .44, "bouclewarm", 1.5, (s * .465, .19, .66), 5); c.rotation_euler = (math.radians(-11), 0, 0); out.append(c)
        c = cushion(.44, .15, .44, "leather", 1.6, (-.72, .02, .66), 3.4); c.rotation_euler = (math.radians(-20), 0, math.radians(14)); out.append(c)
        out += [box(x - .02, x + .02, y - .02, y + .02, 0, .13, "black") for x in (-w / 2 + .12, w / 2 - .12) for y in (-.36, .36)]
        return out

    def shell(size, fabric):
        """A bucket seat: a bowl whose rim falls from the back to the arms and on to the open front."""
        ease = lambda t: (lambda c: c * c * (3 - 2 * c))(min(1, max(0, t)))
        def fn(u, v):
            turn = abs(u) * 152; a = math.radians(u * 152)
            rim = .455 + .355 * (1 - .46 * ease((turn - 40) / 52) - .54 * ease((turn - 104) / 48))
            if v < .4: p = math.radians(82) * v / .4; r = .05 + .222 * math.sin(p); z = .392 + .072 * (1 - math.cos(p)); t = 0
            else: t = (v - .4) / .6; r = .05 + .222 * math.sin(math.radians(82)) + .034 * t; z = .454 + (max(rim, .456) - .454) * t
            return Vector((size * r * 1.07 * math.sin(a), size * r * math.cos(a) + .01 + .055 * t * max(0, math.cos(a)), z))
        return [surface(fn, 40, 14, fabric, .030, 1), cushion(.47 * size, .46 * size, .085, fabric, 1.2, (0, -.012, .462), 3.0)]

    def star(arms, reach, mat, casters, z=.06):
        out = []
        for i in range(arms):
            a = 2 * math.pi * i / arms + .3; x, y = math.cos(a), math.sin(a)
            out.append(tube([(x * .03, y * .03, z + .055), (x * reach * .5, y * reach * .5, z + .045), (x * reach, y * reach, z + .008)], .017, mat))
            if casters:
                for s in (-1, 1):
                    c = cylinder(.027, -.010, .010, "rubber", n=20, bevel=.004); c.rotation_euler = (math.pi / 2, 0, a + .5); c.location = (x * reach - y * .016 * s, y * reach + x * .016 * s, .028); out.append(c)
            else: out.append(cylinder(.019, 0, z, mat, (x * reach, y * reach), 16))
        return out

    @define("meet")
    def meet():
        return [*shell(1.06, "shellfabric"), cylinder(.026, .10, .43, "black"), cylinder(.10, .405, .425, "black", n=24), *star(4, .30, "black", False, .02)]

    @define("visitor")
    def visitor():
        legs = [tube([(sx * .17, sy * .15, .43), (sx * .25, sy * .24 + .02, 0)], .0135, "oak", smooth=False) for sx in (-1, 1) for sy in (-1, 1)]
        for l in legs: l.data.bevel_depth = .016
        return [*shell(1.02, "felt"), *legs]

    @define("task")
    def task():
        out = [cushion(.50, .48, .085, "chairfabric", 1.4, (0, 0, .475), 4.0)]
        def back(u, v):
            return Vector((u * (.235 - .03 * v ** 2), .235 + .05 * math.sin(v * math.pi * 1.1) * .6 + .06 * v - .055 * u * u, .58 + .52 * v))
        out.append(surface(back, 10, 12, "chairfabric", .028, 2))
        out += [tube([(0, .10, .40), (0, .27, .41), (0, .315, .55), (0, .305, .78)], .018, "black"), cylinder(.024, .10, .43, "black"), box(-.10, .10, -.10, .12, .405, .435, "black", .01)]
        for s in (-1, 1): out += [tube([(s * .12, .02, .42), (s * .285, .02, .43), (s * .295, .02, .60), (s * .295, .02, .665)], .012, "black"), box(s * .295 - .04, s * .295 + .04, -.13, .12, .665, .69, "blacksoft", .011, 3)]
        return out + star(5, .30, "black", True)

    def monitor(x, y, facing, content, w=.62, h=.355, z=.74):
        """facing: -1 looks towards -y, 1 towards +y."""
        a = box(-w / 2, w / 2, 0, .022, .15, .15 + h, "blacksoft", .006); q = quad(-w / 2 + .006, w / 2 - .006, .156, .144 + h, -.0015, content)
        n = box(-.022, .022, .024, .045, .01, .34, "steel", .004); f = prism(rounded(-.12, .12, -.05, .12, .03), 0, .009, "steel")
        out = [a, q, n, f]
        for o in out:
            o.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.pi if facing > 0 else 0, 4, "Z") @ Matrix.Translation(o.location)
        return out

    @define("bench")
    def bench():
        """Four places: two on each side, 3.2 m long (along x turned 90 degrees when placed)."""
        out = []
        for s in (-1, 1): out.append(prism(rounded(-1.6, 1.6, min(s * .02, s * .80), max(s * .02, s * .80), .015, 3), .715, .74, "oakcross", .003, 2))
        for x in (-1.5, 0, 1.5):
            for y in (-.72, .72): out.append(box(x - .022, x + .022, y - .022, y + .022, 0, .715, "white", .004))
            out.append(box(x - .022, x + .022, -.72, .72, .672, .715, "white", .004))
        for y in (-.70, .70): out.append(box(-1.5, 1.5, y - .015, y + .015, .675, .715, "white"))
        out += [box(s * .8 - .78, s * .8 + .78, -.0125, .0125, .70, 1.14, "felt", .010, 3) for s in (-1, 1)]
        k = 0
        for sx in (-1, 1):
            for sy in (-1, 1):
                x = sx * .8; k += 1
                out += monitor(x + .02 * k, sy * .30, sy, "plan-light" if k % 2 else "plan-dark" if k == 2 else "screenoff")
                out += [prism(rounded(x - .21, x + .21, min(sy * .50, sy * .63), max(sy * .50, sy * .63), .012, 4), .74, .754, "white", .003, 2), prism(rounded(x + sy * .30 - .028, x + sy * .30 + .028, sy * .57 - .05, sy * .57 + .05, .027, 6), .74, .765, "white", .008, 3)]
        out += [box(-1.42, -1.20, .38, .66, .74, .752, "sage", .002), box(-1.41, -1.22, .40, .65, .752, .762, "paper", .001), lathe([(0, .74), (.036, .74), (.041, .83), (.037, .83), (.034, .75), (0, .75)], "ceramic", at=(-.42, -.36, 0)), lathe([(0, .74), (.036, .74), (.041, .83), (.037, .83), (.034, .75), (0, .75)], "sage", at=(1.36, .36, 0))]
        out += [box(1.2, 1.44, -.66, -.38, .74, .756, "paper", .001)]
        return out

    @define("pedestal")
    def pedestal():
        return [box(-.2, .2, -.27, .27, .03, .55, "white", .006), cushion(.40, .54, .06, "felt", 1, (0, 0, .575), 6), *[box(-.19, .19, -.273, -.268, z, z + .004, "blacksoft") for z in (.20, .37)]]

    @define("reception")
    def reception():
        """A stone block with round ends; its long side faces -x."""
        out = [prism(rounded(-.42, .42, -1.65, 1.65, .30, 14), .07, 1.06, "stone", .012, 3), prism(rounded(-.36, .36, -1.58, 1.58, .27, 14), 0, .07, "blacksoft"), prism(rounded(-.44, .44, -1.67, 1.67, .31, 14), 1.085, 1.125, "stone", .008, 3), prism(rounded(-.40, .40, -1.63, 1.63, .29, 14), 1.055, 1.09, "blacksoft")]
        return out

    @define("pendant")
    def pendant():
        """A stone-white bell. It hangs from z = 0."""
        return [cylinder(.004, -1.5, 0, "black", n=8), cylinder(.05, -.03, 0, "black", n=24), lathe([(.018, -1.42), (.030, -1.45), (.055, -1.52), (.115, -1.62), (.16, -1.74), (.168, -1.80), (.160, -1.80), (.150, -1.74), (.105, -1.63), (.045, -1.53), (0, -1.51)], "black"), lathe([(0, -1.66), (.045, -1.69), (.055, -1.73), (.045, -1.77), (0, -1.79)], "bulb", 24)]

    @define("disc")
    def disc():
        """A wide, shallow fabric lamp for tables. It hangs from z = 0."""
        return [cylinder(.004, -1.0, 0, "black", n=8), cylinder(.06, -.03, 0, "black", n=24), lathe([(.0, -.98), (.30, -.985), (.33, -1.0), (.33, -1.14), (.318, -1.15), (.0, -1.13)], "lampshade", 64), lathe([(0, -1.151), (.305, -1.152), (0, -1.1525)], "led", 64)]

    @define("cup")
    def cup():
        return [lathe([(0, 0), (.036, 0), (.041, .085), (.037, .085), (.034, .008), (0, .008)], "ceramic"), lathe([(0, 0), (.06, 0), (.075, .010), (.06, .006), (0, .004)], "ceramic")]

    @define("tumbler")
    def tumbler():
        return [lathe([(0, 0), (.032, 0), (.036, .10), (.034, .10), (.030, .008), (0, .008)], "glass")]

    @define("pad")
    def pad():
        return [box(-.11, .11, -.15, .15, 0, .008, "blacksoft", .002), box(-.105, .10, -.145, .145, .008, .014, "paper", .001), tube([(.13, -.07, .006), (.13, .07, .006)], .0045, "brass", smooth=False)]

    @define("laptop")
    def laptop():
        s = box(-.16, .16, -.004, .004, 0, .215, "steel", .003); q = quad(-.152, .152, .008, .208, -.0045, "plan-light")
        for o in (s, q): o.matrix_world = Matrix.Translation((0, .11, .014)) @ Matrix.Rotation(math.radians(-18), 4, "X") @ Matrix.Translation(o.location)
        return [prism(rounded(-.16, .16, -.11, .11, .01, 4), 0, .013, "steel", .002, 2), box(-.14, .14, -.02, .09, .0131, .0136, "blacksoft"), s, q]

    @define("planter")
    def planter():
        return [lathe([(0, 0), (.20, 0), (.23, .03), (.25, .46), (.235, .46), (.225, .40), (0, .40)], "ceramic"), lathe([(0, .405), (.226, .405)], "soil")]

    @define("planterdark")
    def planterdark():
        return [lathe([(0, 0), (.24, 0), (.27, .03), (.27, .56), (.25, .56), (.245, .50), (0, .50)], "blacksoft"), lathe([(0, .505), (.246, .505)], "soil")]

    @define("floorlamp")
    def floorlamp():
        return [cylinder(.15, 0, .018, "black", n=40, bevel=.004), tube([(0, 0, .01), (0, 0, 1.35), (.02, 0, 1.62), (.26, 0, 1.70)], .009, "black"), lathe([(.02, 1.70), (.05, 1.685), (.13, 1.58), (.122, 1.58), (.045, 1.675), (0, 1.68)], "black", at=(.27, 0, 0)), lathe([(0, 1.60), (.10, 1.60)], "bulb", 24, at=(.27, 0, 0))]

    @define("desklamp")
    def desklamp():
        return [cylinder(.075, 0, .014, "brass", n=32, bevel=.003), tube([(0, 0, .01), (0, 0, .30), (0, .02, .40), (0, -.14, .44)], .006, "brass"), lathe([(.0, .46), (.03, .455), (.075, .40), (.07, .40), (0, .445)], "black", at=(0, -.15, 0)), lathe([(0, .405), (.06, .405)], "bulb", 24, at=(0, -.15, 0))]

    @define("roundtable")
    def roundtable():
        return [prism(circle(.55, 72), .71, .74, "oaktop", .006, 3), cylinder(.045, .02, .71, "black", n=32), prism(circle(.27, 56), 0, .018, "black", .005, 3)]

    @define("desk")
    def desk():
        return [prism(rounded(-.80, .80, -.38, .38, .02, 4), .72, .75, "oakcross", .003, 2), *[box(s * .74 - .02, s * .74 + .02, y - .02, y + .02, 0, .72, "black", .003) for s in (-1, 1) for y in (-.33, .33)], box(-.72, .72, -.345, -.33, .42, .70, "felt", .004), *[box(s * .74 - .02, s * .74 + .02, -.31, .31, .685, .72, "black") for s in (-1, 1)]]

    @define("bigdesk")
    def bigdesk():
        """An executive desk. Its closed oak front faces -y."""
        return [prism(rounded(-1.15, 1.15, -.48, .48, .03, 5), .712, .752, "walnut", .005, 3), box(-1.05, -.55, -.38, .40, .06, .70, "walnut", .004), box(-1.03, -.57, -.36, .38, 0, .06, "blacksoft"), box(1.03, 1.07, -.38, .40, 0, .70, "walnut", .004), box(-.55, 1.03, -.34, -.31, .22, .70, "walnut", .003), box(-1.02, 1.04, -.40, .42, .700, .712, "blacksoft"), prism(rounded(-.38, .38, .02, .42, .02, 4), .752, .756, "leather", .001, 1)]

    @define("exec")
    def exec_():
        out = [cushion(.54, .52, .11, "leather", 1.4, (0, 0, .475), 4.0)]
        def back(u, v):
            return Vector((u * (.255 - .02 * v ** 2), .235 + .05 * math.sin(v * math.pi * 1.1) * .6 + .08 * v - .065 * u * u, .55 + .70 * v))
        out.append(surface(back, 10, 14, "leather", .055, 2))
        out += [tube([(0, .10, .40), (0, .29, .41), (0, .34, .55), (0, .33, .78)], .02, "steel"), cylinder(.026, .10, .43, "steel"), box(-.11, .11, -.11, .13, .40, .432, "black", .01)]
        for s in (-1, 1): out += [tube([(s * .12, .02, .42), (s * .305, .02, .43), (s * .315, .02, .60), (s * .315, .02, .665)], .013, "steel"), box(s * .315 - .04, s * .315 + .04, -.14, .13, .665, .695, "leather", .013, 3)]
        return out + star(5, .31, "steel", True)

    def row(seed, count, lean):
        def make():
            r = random.Random(seed); out = []; x = -.13
            for i in range(count):
                w, h, d = r.uniform(.018, .042), r.uniform(.19, .27), r.uniform(.15, .19); m = f"cover{r.randrange(6)}"
                parts = [box(-w / 2, w / 2, -d / 2, d / 2, 0, h, m, .002), box(-w / 2 + .003, w / 2 - .003, -d / 2 + .006, d / 2 + .0006, .004, h + .0006, "paper")]
                tip = math.radians(-13) if lean and i == count - 1 else 0
                for p in parts: p.matrix_world = Matrix.Translation((x + w / 2 + (.028 if tip else 0), 0, 0)) @ Matrix.Rotation(tip, 4, "Y") @ Matrix.Translation(p.location)
                out += parts; x += w + .001
            return out
        return make
    for n, a in (("booksA", (1, 8, True)), ("booksB", (5, 6, False)), ("booksC", (9, 9, True))): KIT[n] = join(row(*a)(), n)

    @define("stack")
    def stack():
        out = []; z = 0
        for i, (w, d, h, m, t) in enumerate(((.30, .22, .032, "cover4", 0), (.27, .20, .026, "cover1", 7), (.23, .17, .022, "cover0", -5))):
            for o in (box(-w / 2, w / 2, -d / 2, d / 2, z, z + h, m, .002), box(-w / 2 - .0006, w / 2 - .004, -d / 2 - .0006, d / 2 + .0006, z + .003, z + h - .003, "paper")): o.matrix_world = Matrix.Rotation(math.radians(t), 4, "Z") @ Matrix.Translation(o.location); out.append(o)
            z += h
        return out
