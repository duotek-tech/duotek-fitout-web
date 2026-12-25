"""fill.py <wide|tall> <folder> [first last]
Makes the film frames. For every pixel the exact place in the room is known, so its colour is
looked up in the true frames before and after it, and checked against their depth."""
import sys, os, math, numpy as np, cv2, torch, OpenEXR, time
import torch.nn.functional as F
import path
name, folder = sys.argv[1:3]; tall = name == "tall"; shape = path.TALL if tall else path.WIDE; W, H = shape["size"]; lens, aim = shape["lens"], shape["aim"]; asp = W / H
keys, film = path.film(tall); first, last = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, len(film) - 1); dev = "mps"
TRAVEL = (-1.70, -1.68); os.makedirs(f"{folder}/film", exist_ok=True)


def exr(file):
    c = {k: v.pixels for p in OpenEXR.File(file).parts for k, v in p.channels.items()}
    z = next(v for k, v in c.items() if "Depth" in k); i = next(v for k, v in c.items() if "Index" in k)
    z = np.squeeze(z).astype(np.float32); i = np.squeeze(i).astype(np.float32)
    if z.ndim == 3: z = z[..., 0]
    if i.ndim == 3: i = i[..., 0]
    return np.clip(np.where(z <= 0, 500, z), 0, 500), i


cache = {}
def key(k):
    if k not in cache:
        img = cv2.imread(f"{folder}/key-{k:03d}.png")[..., :3].astype(np.float32) / 255; z, _ = exr(f"{folder}/keyz-{k:03d}.exr")
        z = torch.tensor(z)[None, None].to(dev); near = -F.max_pool2d(-z, 5, 1, 2)      # the nearest thing within two pixels
        cache[k] = (torch.tensor(img.transpose(2, 0, 1))[None].to(dev), z, near)
        for old in [o for o in cache if o < k - 4]: del cache[old]
    return cache[k]


def shift(y, index, x):
    """How far a sliding door has moved, for its own pixels. The door is told apart by its place on the walk."""
    a, b = path.doors(y); return a * TRAVEL[0], b * TRAVEL[1]


ys, xs = torch.meshgrid((torch.arange(2 * H, device=dev) + .5) / (2 * H), (torch.arange(2 * W, device=dev) + .5) / (2 * W), indexing="ij")
t0 = time.time()
for f in range(first, last + 1):
    out = f"{folder}/film/{f:03d}.png"
    if os.path.exists(out): continue
    y = film[f]; ex, ey, ez, turn = path.pose(y, tall); th = math.radians(turn); z, idx = exr(f"{folder}/filmz-{f:03d}.exr")
    z = torch.tensor(z, device=dev); idx = torch.tensor(idx, device=dev)
    xc = (xs - .5) * lens * asp * z; up = -(ys - aim) * lens * z
    px = ex + math.cos(th) * xc + math.sin(th) * z; py = ey - math.sin(th) * xc + math.cos(th) * z; pz = ez + up
    k0 = f // path.BETWEEN; total = torch.zeros((3, 2 * H, 2 * W), device=dev); weight = torch.zeros((2 * H, 2 * W), device=dev); best = torch.full((2 * H, 2 * W), 1e9, device=dev); spare = torch.zeros_like(total)
    here = (f % path.BETWEEN + .5) / path.BETWEEN; mine = path.doors(y)
    for k in range(max(0, k0 - 1), min(len(keys) - 1, k0 + 2) + 1):
        if not os.path.exists(f"{folder}/key-{k:03d}.png"): continue
        near = 1 - abs(k - k0 - here) / 1.7
        if near <= 0: continue
        img, kz, kn = key(k); kx, ky, kh, kt = path.pose(keys[k], tall); kth = math.radians(kt); theirs = path.doors(keys[k])
        move = torch.where(idx > .5, torch.where(py < 25, (theirs[0] - mine[0]) * TRAVEL[0], (theirs[1] - mine[1]) * TRAVEL[1]), 0.0)
        dx, dy = px + move - kx, py - ky; xx = math.cos(kth) * dx - math.sin(kth) * dy; zz = math.sin(kth) * dx + math.cos(kth) * dy
        safe = zz.clamp(min=.05); u = xx / (safe * lens * asp) + .5; v = aim - (pz - kh) / (safe * lens)
        grid = torch.stack((u * 2 - 1, v * 2 - 1), -1)[None]
        seen = F.grid_sample(kz, grid, mode="nearest", align_corners=False, padding_mode="border")[0, 0]
        # Nothing may stand in front of the point in the true frame, or be missing behind it.
        wrong = (seen - zz).abs() / zz.clamp(min=.3); inside = (u > 0) & (u < 1) & (v > 0) & (v < 1) & (zz > .08)
        ok = torch.where(inside, (1 - wrong / .022).clamp(0, 1), torch.zeros_like(wrong)); w = near * ok
        # Beside the edge of something nearer, the picture already holds some of its colour.
        close = F.grid_sample(kn, grid, mode="nearest", align_corners=False, padding_mode="border")[0, 0]
        w = w * torch.where(close < zz * .955, .004, 1.0)
        col = F.grid_sample(img, grid, mode="bicubic", align_corners=False, padding_mode="border")[0].clamp(0, 1)
        total += col * w; weight += w; worse = torch.where(inside, wrong, wrong + 50) + (1 - near) * .05; better = worse < best; best = torch.where(better, worse, best); spare = torch.where(better, col, spare)
    fill = (weight / .0008).clamp(0, 1); res = total / weight.clamp(min=1e-4) * fill + spare * (1 - fill)
    res = F.avg_pool2d(res[None], 2); soft = F.avg_pool2d(F.pad(res, (1, 1, 1, 1), mode="replicate"), 3, 1); res = (res + (res - soft) * .45).clamp(0, 1)
    cv2.imwrite(out, (res[0].cpu().numpy().transpose(1, 2, 0) * 255 + .5).astype(np.uint8))
    holes = float((weight < .02).float().mean())
    if f % 8 == 0 or last - first < 30: print(f, round(y, 2), "not seen before or after:", round(holes * 100, 2), "%", round(time.time() - t0, 1), flush=True)
