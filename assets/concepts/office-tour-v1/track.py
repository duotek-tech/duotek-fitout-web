"""track.py <out.json>   Where the camera was for the film frames, for lib/room/timeline.ts"""
import json, sys, path
STEP = 8; out = dict(aim=path.WIDE["aim"])
for name, tall, shape in (("wide", False, path.WIDE), ("tall", True, path.TALL)):
    _, film = path.film(tall); n = len(film); places = [round(film[i], 3) for i in range(0, n, STEP)]
    # The list continues past the last frame, so that every frame lies between two entries.
    if (n - 1) % STEP: places.append(round(film[-1] + (film[-1] - film[-2]) * (STEP - (n - 1) % STEP), 3))
    out[name] = dict(width=shape["size"][0], height=shape["size"][1], lens=shape["lens"], frames=n, step=STEP, places=places)
out["finish"] = round(min(path.film(t)[1][-1] for t in (False, True)), 3)
json.dump(out, open(sys.argv[1], "w"), separators=(",", ":")); print({k: (v["frames"], len(v["places"]), v["places"][0], v["places"][-1]) for k, v in out.items() if k in ("wide", "tall")})
