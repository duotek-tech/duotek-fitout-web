"""packm.py <folder> <out.bin> <crf>   The film of the model in the format of web/lib/tour/film.ts, without a strip."""
import av, sys, os, cv2, json, base64, struct, glob, numpy as np
from fractions import Fraction
from mpage import finished
folder, target, crf = sys.argv[1:4]; files = sorted(glob.glob(f"{folder}/???.png")); h, w = cv2.imread(files[0]).shape[:2]; group = 10
half = lambda a: cv2.resize(a, (w // 2, h // 2), interpolation=cv2.INTER_AREA)


def planes(file):
    c = finished(file) / 255; y = c @ np.array([.0722, .7152, .2126], np.float32)
    parts = (y * 219 + 16, half((c[..., 0] - y) / 1.8556) * 224 + 128, half((c[..., 2] - y) / 1.5748) * 224 + 128)
    return np.concatenate([np.clip(np.rint(p), 0, 255).astype(np.uint8).ravel() for p in parts]).reshape(h * 3 // 2, w)


spare = target + ".tmp.mp4"; c = av.open(spare, "w"); s = c.add_stream("libx264", rate=30); s.width, s.height, s.pix_fmt = w, h, "yuv420p"; s.time_base = Fraction(1, 30)
s.options = {"crf": crf, "preset": "veryslow", "x264-params": f"keyint={group}:min-keyint={group}:scenecut=0:bframes=0:ref=3:open-gop=0:ipratio=1.1:aq-mode=3:aq-strength=1.0:deblock=-1,-1:chroma-qp-offset=-3:colorprim=bt709:transfer=iec61966-2-1:colormatrix=bt709:range=tv"}
x = s.codec_context; x.color_range = 1; x.colorspace = 1; x.color_primaries = 1; x.color_trc = 13; data = []
def take(packets):
    for p in packets: data.append((bool(p.is_keyframe), bytes(p))); c.mux(p)
for i, f in enumerate(files):
    fr = av.VideoFrame.from_ndarray(planes(f), format="yuv420p"); fr.pts = i; take(s.encode(fr))
take(s.encode()); extra = bytes(x.extradata); c.close(); os.remove(spare)


def units(b):
    starts, i, out = [], 0, []
    while (j := b.find(b"\0\0\1", i)) >= 0: starts.append(j); i = j + 3
    for a, z in zip(starts, starts[1:] + [len(b)]): u = b[a + 3:z]; out.append(u.rstrip(b"\0") if z != len(b) else u)
    return out


if extra[0] != 1:
    sps = next(u for u in units(extra) if u[0] & 31 == 7); pps = next(u for u in units(extra) if u[0] & 31 == 8)
    extra = bytes([1, sps[1], sps[2], sps[3], 0xFF, 0xE1]) + struct.pack(">H", len(sps)) + sps + b"\1" + struct.pack(">H", len(pps)) + pps
    if sps[1] in (100, 110, 122, 144): extra += bytes([0xFD, 0xF8, 0xF8, 0])
    data = [(k, b"".join(struct.pack(">I", len(u)) + u for u in units(b) if u[0] & 31 not in (7, 8, 6, 9))) for k, b in data]
assert all(k == (i % group == 0) for i, (k, _) in enumerate(data))
table = json.dumps(dict(width=w, height=h, view=[w, h], codec="avc1.%02X%02X%02X" % (extra[1], extra[2], extra[3]), setup=base64.b64encode(extra).decode(), group=group, sizes=[len(b) for _, b in data]), separators=(",", ":")).encode()
open(target, "wb").write(b"TOUR" + struct.pack(">I", len(table)) + table + b"".join(b for _, b in data)); print(len(data), "pictures", round(os.path.getsize(target) / 1e6, 2), "MB", w, h)
