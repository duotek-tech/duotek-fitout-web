"""Screen contents and wall art, drawn here so that nothing needs a licence."""
import math, random, numpy as np
from PIL import Image, ImageDraw, ImageFilter
r = random.Random(3)
S = 3
def plan(w, h, bg, ink, soft, accent, name):
    im = Image.new("RGB", (w * S, h * S), bg); d = ImageDraw.Draw(im); L = lambda p, c, t: d.line([(x * S, y * S) for x, y in p], c, int(t * S))
    x0, y0, x1, y1 = w * .09, h * .13, w * .74, h * .88
    for i in range(int((x1 - x0) / 24) + 1): L([(x0 + i * 24, y0 - 14), (x0 + i * 24, y1 + 14)], soft, .6)
    for i in range(int((y1 - y0) / 24) + 1): L([(x0 - 14, y0 + i * 24), (x1 + 14, y0 + i * 24)], soft, .6)
    L([(x0, y0), (x1, y0), (x1, y1), (x0, y1), (x0, y0), (x1, y0)], ink, 6)
    a = x0 + (x1 - x0) * .62; b = y0 + (y1 - y0) * .5
    for p in ([(a, y0), (a, y0 + (y1 - y0) * .16)], [(a, y0 + (y1 - y0) * .26), (a, b)], [(a, b), (x1, b)], [(a, b + 40), (a, y1)], [(x0, y0 + (y1 - y0) * .7), (x0 + (a - x0) * .4, y0 + (y1 - y0) * .7)], [(x0 + (a - x0) * .4, y0 + (y1 - y0) * .7), (x0 + (a - x0) * .4, y1)]): L(p, ink, 4)
    d.arc([(a - 46) * S, (b - 6) * S, (a + 46) * S, (b + 86) * S], 180, 270, ink, S)
    for i in range(4):
        for j in range(2):
            x, y = x0 + 34 + i * (a - x0 - 60) / 4, y0 + 30 + j * (y1 - y0) * .28
            d.rectangle([x * S, y * S, (x + (a - x0) * .17) * S, (y + 30) * S], outline=accent, width=2 * S); d.ellipse([(x + 14) * S, (y + 36) * S, (x + 34) * S, (y + 56) * S], outline=ink, width=S)
    cx, cy = (a + x1) / 2, (y0 + b) / 2; d.rounded_rectangle([(cx - 34) * S, (cy - 60) * S, (cx + 34) * S, (cy + 60) * S], 12 * S, outline=accent, width=2 * S)
    for i in range(4):
        for sx in (-1, 1): d.ellipse([(cx + sx * 50 - 9) * S, (cy - 48 + i * 30 - 9) * S, (cx + sx * 50 + 9) * S, (cy - 48 + i * 30 + 9) * S], outline=ink, width=S)
    # Material samples at the side, without words.
    for i, c in enumerate(((203, 180, 150), (164, 118, 74), (222, 216, 206), (70, 74, 70), (143, 156, 134))): d.rounded_rectangle([w * .81 * S, (h * .13 + i * h * .155) * S, w * .92 * S, (h * .13 + i * h * .155 + h * .12) * S], 6 * S, fill=c)
    im.resize((w, h), Image.LANCZOS).save(f"tex/{name}.png")
plan(1280, 720, (246, 244, 240), (52, 54, 58), (226, 222, 214), (170, 112, 62), "plan-light")
plan(1280, 720, (24, 27, 31), (214, 214, 210), (44, 48, 54), (214, 160, 104), "plan-dark")
def calm(name, w, h, bg, shapes, seed):
    q = np.random.default_rng(seed); im = Image.new("RGB", (w * 2, h * 2), bg); d = ImageDraw.Draw(im)
    for kind, c, p in shapes:
        p = [v * (w if i % 2 == 0 else h) * 2 for i, v in enumerate(p)]
        (d.ellipse if kind == "o" else d.rectangle if kind == "r" else d.polygon)(p if kind != "p" else list(zip(p[::2], p[1::2])), fill=c)
    im = im.filter(ImageFilter.GaussianBlur(1.6)).resize((w, h), Image.LANCZOS); a = np.asarray(im).astype(float)
    n = q.normal(0, 1, (h, w)); n = np.asarray(Image.fromarray((n * 30 + 128).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))).astype(float) - 128
    Image.fromarray((a + n[..., None] * .35).clip(0, 255).astype(np.uint8)).save(f"tex/{name}.png")
calm("art-a", 700, 1000, (232, 224, 210), [("o", (188, 128, 84), (.18, .2, .82, .64)), ("r", (62, 62, 58), (.18, .42, .82, .66)), ("r", (214, 196, 168), (.18, .66, .82, .84))], 1)
calm("art-b", 1400, 900, (226, 219, 206), [("p", (150, 158, 138), (0, .62, .3, .44, .62, .58, 1, .36, 1, 1, 0, 1)), ("p", (98, 106, 92), (0, .8, .36, .62, .7, .78, 1, .64, 1, 1, 0, 1)), ("o", (206, 158, 112), (.62, .14, .78, .39))], 2)
calm("art-c", 700, 1000, (218, 208, 192), [("r", (120, 92, 66), (.2, .16, .46, .84)), ("o", (238, 232, 222), (.3, .3, .84, .68)), ("r", (54, 56, 56), (.62, .5, .84, .84))], 3)
calm("art-d", 1400, 900, (229, 222, 211), [("o", (176, 142, 108), (.08, .16, .55, .89)), ("r", (229, 222, 211), (0, .52, .56, 1)), ("o", (112, 122, 108), (.42, .2, .86, .885)), ("r", (229, 222, 211), (.40, .0, .9, .53)), ("r", (66, 66, 62), (.08, .515, .86, .53))], 4)
