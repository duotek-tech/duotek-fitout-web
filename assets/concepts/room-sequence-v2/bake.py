"""Bakes the web textures for the room scene from the upscaled stages and raw depth.

Per stage: two photo sizes, a line drawing (-ink), and a lossless map (-map) made of two
grey panels stacked vertically: disparity (white is near), then the scan order for the
change to the next stage.

Usage: python bake.py <folder with *-x.png upscales and *-disp.npy depth> <web output>
       <master output> <folder with the original stage images>
"""
import sys, cv2, numpy as np
from pathlib import Path
RAW, OUT, MASTER = map(Path, sys.argv[1:4])
N = ['01-shell', '02-services', '03-partitions', '04-finished']
W, H = 1376, 768
rng = np.random.default_rng(3)
OUT.mkdir(parents=True, exist_ok=True); MASTER.mkdir(parents=True, exist_ok=True)

disp = [cv2.resize(np.load(RAW / f'{n}-disp.npy'), (W, H), interpolation=cv2.INTER_CUBIC) for n in N]
# Put every stage on the scale of stage 01, using the fixed columns, wall and glazing.
fixed = np.zeros((H, W), bool)
for x0, y0, x1, y1 in ((60, 150, 228, 520), (400, 220, 690, 480), (1130, 120, 1370, 560)): fixed[y0:y1, x0:x1] = True
for i in range(1, 4):
    a, b = np.polyfit(disp[i][fixed], disp[0][fixed], 1); disp[i] = disp[i] * a + b
hi = np.percentile(disp[0], 99.5); lo = min(d.min() for d in disp[:3])
disp = [np.clip((d - lo) / (hi - lo), 0, 1).astype(np.float32) for d in disp]

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); vx, vy = 0.655 * W, 0.45 * H
def rank(v):
    s = cv2.GaussianBlur(v.astype(np.float32), (0, 0), 1.2); q = np.quantile(s[::3, ::3], np.linspace(0, 1, 513))
    return np.interp(s, q + np.arange(513) * 1e-7, np.linspace(0, 1, 513)).astype(np.float32)
def order(i):
    d = disp[i]; z = 1 / (d + 0.16)
    if i == 0: return rank(-z)                       # out of the far room towards the viewer
    if i == 1: return rank((xx - vx) * z)            # a vertical plane, left to right
    if i == 2: return rank(z + 0.0016 * (H - yy))    # from the viewer into the depth of the room
    return rank(-z)

lsd = cv2.createLineSegmentDetector(cv2.LSD_REFINE_STD)
def lines(img, d, shortest):
    g = cv2.cvtColor(cv2.resize(img, (W, H), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
    g = cv2.bilateralFilter(g, 9, 40, 7); c = cv2.createCLAHE(2.0, (8, 8)).apply(g)
    S = 2; out = np.zeros((H * S, W * S), np.uint8)
    seg = lsd.detect(c)[0].reshape(-1, 4)
    for x0, y0, x1, y1 in seg:
        l = np.hypot(x1 - x0, y1 - y0)
        if l < shortest: continue
        cv2.line(out, (int(x0 * S), int(y0 * S)), (int(x1 * S), int(y1 * S)), int(min(255, 70 + l * 1.6)), 2, cv2.LINE_AA)
    # silhouettes from depth: columns, furniture, ducts
    ld = np.log(d + 0.08); e = cv2.Canny((np.clip((ld - ld.min()) / (ld.max() - ld.min()), 0, 1) * 255).astype(np.uint8), 14, 36)
    n, lab, st, _ = cv2.connectedComponentsWithStats(e, connectivity=8)
    keep = np.isin(lab, np.where(st[:, 4] > 45)[0][1:] if st[0, 4] > 45 else np.where(st[:, 4] > 45)[0]).astype(np.uint8) * 255
    out = np.maximum(out, cv2.resize(keep, (W * S, H * S), interpolation=cv2.INTER_LINEAR))
    out = cv2.resize(out, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32)
    density = cv2.GaussianBlur(out, (0, 0), 9)                                       # thin out packed areas such as the slatted ceiling
    return (out / (1 + (density / 62) ** 3)).astype(np.uint8)

src = Path(sys.argv[4])
for i, n in enumerate(N):
    x = cv2.imread(str(RAW / f'{n}-x.png')).astype(np.float32); o = cv2.resize(cv2.imread(str(src / f'{n}.png')), (2752, 1536), interpolation=cv2.INTER_CUBIC).astype(np.float32)
    m = x * 0.8 + o * 0.2; lum = m.mean(2, keepdims=True) / 255
    m += rng.normal(0, 1, (1536, 2752, 1)) * 3.2 * (0.35 + lum * (1 - lum) * 2.6)      # fine grain, hides upscaling smoothness
    m = np.clip(m, 0, 255).astype(np.uint8); cv2.imwrite(str(MASTER / f'{n}.png'), m)
    for w in (2560, 1600): cv2.imwrite(str(OUT / f'{n}-{w}.webp'), cv2.resize(m, (w, round(w * H / W)), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 88])
    # Grow near objects by a few pixels and soften the step, so moving the view stretches the
    # plain background next to an edge instead of tearing the edge itself.
    # Ducts and furniture keep only a third of their own depth on top of the bare room's.
    # That keeps straight window frames straight where they pass behind a chair or desk.
    near = cv2.dilate(disp[0] + (disp[i] - disp[0]) / 3, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    soft = cv2.GaussianBlur(near, (0, 0), 3.5)
    ink = lines(x.astype(np.uint8), disp[i], 48 if i == 0 else 32)
    cv2.imwrite(str(OUT / f'{n}-ink.webp'), ink, [cv2.IMWRITE_WEBP_QUALITY, 82])
    half = lambda v: cv2.resize(v, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    cv2.imwrite(str(OUT / f'{n}-map.webp'), np.clip(np.vstack([half(soft), half(order(i))]) * 255 + 0.5, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 101])
    print(n, 'disp', disp[i].min(), disp[i].max())
