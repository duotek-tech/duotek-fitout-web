"""pack.py <wide|tall> <folder> <out.bin> <crf>
H.264 pictures with a small table in front, see web/lib/tour/film.ts. Under each picture stands a strip
with two small tiles: how far away everything is, and where the sliding door is.

The pictures come in groups of eight. They are encoded in the order below, so a player can stop after the
first, second or fourth one and has every eighth, fourth or second picture of the walk. In the file stand
first the first pictures of all groups and the whole last group, then the second pictures, and so on. So the whole walk is there early
and gets finer while the rest arrives."""
import av, sys, os, cv2, json, math, base64, struct, numpy as np, OpenEXR, path
from concurrent.futures import ThreadPoolExecutor
from grade import grade
from fractions import Fraction
name, folder, target, crf = sys.argv[1:5]; tall = name == "tall"; shape = path.TALL if tall else path.WIDE; _, places = path.film(tall)
w, H = shape["size"]; tw, th = w // 5, H // 5; h = H + th; group = 8; ORDER = [0, 4, 2, 6, 1, 3, 5, 7]
SLIDE = (-1.66, -1.70, -1.68)   # how far the three doors move, as in office.py
PLACE = (9.32, 21.905, 28.27)    # and where they stand
next_door = lambda y: 0 if y < 9.3 else 1 if y < 23 else 2


def pose(y):
    """Place across and along the office, turn, slide of the doors, and where the next door stands. The doors never move at the same time."""
    x, _, _, turn = path.pose(y, tall); n = next_door(y); return x, y, math.radians(turn), path.doors(y)[n] * SLIDE[n], PLACE[n]


def tiles(i):
    """How near everything is, and where the next sliding door is."""
    c = {k: v.pixels for p in OpenEXR.File(f"{folder}/filmz-{i:03d}.exr").parts for k, v in p.channels.items()}
    z, index = (np.squeeze(next(v for k, v in c.items() if word in k)).astype(np.float32) for word in ("Depth", "Index"))
    if z.ndim == 3: z = z[..., 0]
    if index.ndim == 3: index = index[..., 0]
    z = np.where(z <= 0, 500, z); n = z.shape[1] // tw; x, y, turn, *_ = pose(places[i])
    along = y - math.sin(turn) * ((np.arange(z.shape[1]) + .5) / z.shape[1] - .5)[None] * shape["lens"] * w / H * z + math.cos(turn) * z
    door = (index > .5) & (np.digitize(along, (12, 25)) == next_door(y)); tile = lambda a: a[:th * n, :tw * n].reshape(th, n, tw, n)
    return np.sqrt(np.clip(.35 / tile(z).min((1, 3)), 0, 1)), tile(door).max((1, 3))


seen = {}


def planes(i):
    """Exact BT.709 colours. The converter in the video library rounds down, which turns oak green."""
    near, door = tiles(i); strip = np.zeros((th, w, 3), np.float32); strip[:, :tw] = near[..., None]; strip[:, tw:2 * tw] = door[..., None]; seen[i] = bool(door.any()), float(np.minimum(1, near.max() + .02) ** 2 / .35)
    c = np.vstack([grade(cv2.imread(f"{folder}/film/{i:03d}.png")), strip]).astype(np.float32); y = c @ np.array([.0722, .7152, .2126], np.float32); half = lambda a: cv2.resize(a, (w // 2, h // 2), interpolation=cv2.INTER_AREA)
    parts = (y * 219 + 16, half((c[..., 0] - y) / 1.8556) * 224 + 128, half((c[..., 2] - y) / 1.5748) * 224 + 128)
    return np.concatenate([np.clip(np.rint(p), 0, 255).astype(np.uint8).ravel() for p in parts]).reshape(h * 3 // 2, w)


spare = target + ".tmp.mp4"; c = av.open(spare, "w"); s = c.add_stream("libx264", rate=30); s.width, s.height, s.pix_fmt = w, h, "yuv420p"; s.time_base = Fraction(1, 30)
# All pictures of a group are equally sharp (ipratio=1), otherwise the office would pulse while walking.
s.options = {"crf": crf, "preset": "veryslow", "x264-params": f"keyint={group}:min-keyint={group}:scenecut=0:bframes=0:ref=4:merange=57:open-gop=0:ipratio=1.0:aq-mode=3:aq-strength=0.9:deblock=-1,-1:chroma-qp-offset=-3:colorprim=bt709:transfer=iec61966-2-1:colormatrix=bt709:range=tv"}
s.codec_context.color_range = 1; s.codec_context.colorspace = 1; s.codec_context.color_primaries = 1; s.codec_context.color_trc = 13
# The strip gets many more bits than the picture. If a distance is wrong, edges tear.
graph = av.filter.Graph(); source = graph.add_buffer(width=w, height=h, format="yuv420p", time_base=Fraction(1, 30)); sink = graph.add("buffersink")
region = graph.add("addroi", f"x=0:y={H}:w={2 * tw}:h={th}:qoffset=-0.3"); source.link_to(region); region.link_to(sink); graph.configure()
data = []; sequence = [first + k for first in range(0, len(places), group) for k in ORDER if first + k < len(places)]
def take(packets):
    for p in packets: data.append((bool(p.is_keyframe), bytes(p))); c.mux(p)
with ThreadPoolExecutor(3) as pool:
    for start in range(0, len(sequence), 12):      # a few at a time, to save memory
        for i, picture in enumerate(pool.map(planes, sequence[start:start + 12]), start):
            fr = av.VideoFrame.from_ndarray(picture, format="yuv420p"); fr.pts = i; fr.time_base = Fraction(1, 30); source.push(fr); fr = sink.pull(); fr.pts = i; fr.pict_type = 0; take(s.encode(fr))
take(s.encode()); extra = bytes(s.codec_context.extradata); c.close(); os.remove(spare)
# Annex B or avcC? The browser wants avcC settings and pictures with lengths in front.
def units(b):
    out, i, starts = [], 0, []
    while True:
        j = b.find(b"\0\0\1", i)
        if j < 0: break
        starts.append(j); i = j + 3
    for a, z in zip(starts, starts[1:] + [len(b)]):
        u = b[a + 3:z]; out.append(u.rstrip(b"\0") if z != len(b) else u)
    return out
if extra[0] != 1:
    sps = next(u for u in units(extra) if u[0] & 31 == 7); pps = next(u for u in units(extra) if u[0] & 31 == 8)
    extra = bytes([1, sps[1], sps[2], sps[3], 0xFF, 0xE1]) + struct.pack(">H", len(sps)) + sps + b"\1" + struct.pack(">H", len(pps)) + pps
    if sps[1] in (100, 110, 122, 144): extra += bytes([0xFD, 0xF8, 0xF8, 0])
    data = [(k, b"".join(struct.pack(">I", len(u)) + u for u in units(b) if u[0] & 31 not in (7, 8, 6, 9))) for k, b in data]
assert all(k == (i % group == 0) for i, (k, _) in enumerate(data)), "key pictures are not where they should be"
# Where no sliding door is in view, the page need not look for one. The last number tells where its search starts.
poses = [[round(float(v), 4) for v in (*pose(y)[:4], pose(y)[4] if seen[i][0] else 999, seen[i][1])] for i, y in enumerate(places)]
final = (len(data) - 1) // group * group   # the last group comes early as a whole, because the visitor stops at its last picture
layers = sorted(range(len(data)), key=lambda n: (n % group if n < final else 0, n))
table = json.dumps(dict(width=w, height=h, view=[w, H], tile=[tw, th], lens=shape["lens"], aim=shape["aim"], poses=poses, codec="avc1.%02X%02X%02X" % (extra[1], extra[2], extra[3]), setup=base64.b64encode(extra).decode(), group=group, order=ORDER, sizes=[len(b) for _, b in data]), separators=(",", ":")).encode()
open(target, "wb").write(b"TOUR" + struct.pack(">I", len(table)) + table + b"".join(data[n][1] for n in layers))
print(len(data), "pictures", round((8 + len(table) + sum(len(b) for _, b in data)) / 1e6, 2), "MB", w, h, extra[1:4].hex(), "by layer", [sum(len(data[n][1]) for n in layers if n % group == k) // 1000 for k in range(group)], "door in", sum(d for d, _ in seen.values()))
