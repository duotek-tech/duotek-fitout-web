# Entrance, hallway and lobby v1

Status: draft concept. Created 25 December 2026 for the `walk-through` branch.

The stone wall with oak doors at the start of the page, the hallway behind it with a small reception lobby, and the ribbed glass doors to the office. This is an original concept scene, not a photograph and not a real project. The page labels it "Concept visualisation".

## How it is made

It is not a picture. `web/lib/room/door.ts` draws a small 3D scene in the browser: the outside wall with its doors, canopy and card reader, and a hallway with oak fins, a line of light and glass doors. The stone, the oak and the leaf shadows are calculated when the page opens.

The lobby is part of the same scene. In the right wall is a niche with oak slats, a bench with four seats, a plant at each end and a line of light at the top. Its shapes are calculated exactly, so their edges stay sharp on every screen. Only what is too fine to calculate comes from a picture: the surface of the cushions, and the plants. Each plant is stored as five upright pictures, one behind the other, and every leaf is whole in one of them. So the leaves move against each other when the visitor walks past.

The name above the glass doors is written by the browser, in the font of the headlines, from `header.brand` in `web/content/home.ts`. The card reader beside them turns green when they open.

Four kinds of files are prepared in advance:

| File in `web/public/room/` | Made with | Used for |
|---|---|---|
| `entrance-light.webp` | `bake.html` and `bake.mjs` | The soft light outside, with the doors closed and open |
| `hall-light.webp` | `bake.html` and `bake.mjs` | The soft light in the hallway and the lobby |
| `lobby.webp`, `lobby-small.webp` | `lobby.py` | The cushions and the plants. Phones take the small one |
| `entrance.webp`, `entrance-tall.webp` | `still.mjs` | Still pictures shown if the live scene is slow to start |

## Making the files again

Needs Google Chrome, a folder with `playwright-core` installed (called `TOOLS` here) and `cwebp`.

```sh
node bake.mjs TOOLS entrance light.png 600
node bake.mjs TOOLS hall hall.png 600
cwebp -near_lossless 60 light.png -o ../../../web/public/room/entrance-light.webp
cwebp -near_lossless 60 hall.png -o ../../../web/public/room/hall-light.webp

# with the site running on port 3000
node still.mjs TOOLS http://localhost:3000/ .
cwebp -q 80 entrance.png -o ../../../web/public/room/entrance.webp
cwebp -q 80 entrance-tall.png -o ../../../web/public/room/entrance-tall.webp
```

If a size changes in `door.ts` (openings, canopy, walls, fins, niche, bench), change it in `bake.html` as well and make the light again. If it is a size of the lobby, change it in `lobby.py` too.

The cushions and the plants are made with Blender. Use the working copy and the `BLENDER` environment that `../office-tour-v1/README.md` describes, with its downloads, and put `lobby.py` beside `kit.py`. This takes about two minutes on an Apple M2. `$WEB` is the path of `web/`.

```sh
mkdir -p out
BLENDER lobby.py try 60 64 0.5 2.5 5        # test pictures in "out", by distance from the front doors
BLENDER lobby.py bench 128
BLENDER lobby.py plants 96
BLENDER lobby.py pack lobby.png
BLENDER lobby.py pack lobby-small.png 1024
for f in lobby lobby-small; do cwebp -q 80 -alpha_q 90 -m 6 -sharp_yuv $f.png -o $WEB/public/room/$f.webp; done
```

`plants` prints the distance of every layer and `pack` prints where each part is in the picture. If these numbers change, change them in `door.ts` (`leaves`, `lobbyAt` and `bench`) as well.

## Sources and licences

The plants (`pachira_aquatica_01`, `anthurium_botany_01`, `calathea_orbifolia_01`), the fabric (`polar_fleece`) and the oak in the Blender scene (`white_oak_veneer`) come from [Poly Haven](https://polyhaven.com). Everything there is CC0: free for any use, without a credit. Everything else is drawn or calculated for this project.

## Limits

- The office behind the second doors is a film of a separate 3D model, see `../office-tour-v1/`.
- The card readers are a generic shape. They do not show a product or promise a service.
- The name on the sign is the one in the header. It is not confirmed yet, and it is not a logo.
- The lobby is an idea, not a design for a real space.
- If `lobby.webp` is slow, the bench is plain first, and the cushions and plants fade in. If it fails, the bench stays plain and there are no plants.
