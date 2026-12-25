# Entrance v1

Status: draft concept. Created 25 December 2026 for the `walk-through` branch. Changed on 26 December 2026: the hallway behind the doors is gone, and the doors open onto the reception.

The stone wall with oak doors and a card reader at the start of the page. This is an original concept scene, not a photograph and not a real project. The page labels it "Concept visualisation".

## How it is made

It is not a picture. `web/lib/room/door.ts` draws a small 3D scene in the browser: the outside wall with its doors, canopy and card reader. The stone, the oak and the leaf shadows are calculated when the page opens. The reception behind the doors is the beginning of the film of the walk, see `../office-tour-v1/`.

Two kinds of files are prepared in advance:

| File in `web/public/room/` | Made with | Used for |
|---|---|---|
| `entrance-light.webp` | `bake.html` and `bake.mjs` | The soft light outside, with the doors closed and open |
| `entrance.webp`, `entrance-tall.webp` | `still.mjs` | Still pictures shown if the live scene is slow to start |

## Making the files again

Needs Google Chrome, a folder with `playwright-core` installed (called `TOOLS` here) and `cwebp`.

```sh
node bake.mjs TOOLS light.png 600
cwebp -near_lossless 60 light.png -o ../../../web/public/room/entrance-light.webp

# with the site running on port 3000
node still.mjs TOOLS http://localhost:3000/ .
cwebp -q 80 entrance.png -o ../../../web/public/room/entrance.webp
cwebp -q 80 entrance-tall.png -o ../../../web/public/room/entrance-tall.webp
```

If a size changes in `door.ts` (opening, canopy, walls), change it in `bake.html` as well and make the light again. The opening must also match the front wall in `../office-tour-v1/office.py` and the cut in `render.py` there.

## Sources and licences

Everything is drawn or calculated for this project.

## Limits

- The card reader is a generic shape. It does not show a product or promise a service.
- The first version had a hallway with a small lobby and a second pair of doors behind these doors. It is in the history at commit `cf74689`.
