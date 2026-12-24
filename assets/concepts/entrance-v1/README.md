# Entrance and hallway v1

Status: draft concept. Created 25 December 2026 for the `walk-through` branch.

The stone wall with oak doors at the start of the page, the hallway behind it, and the ribbed glass doors to the room. This is an original concept scene, not a photograph and not a real project. The page labels it "Concept visualisation".

## How it is made

It is not a picture. `web/lib/room/door.ts` draws a small 3D scene in the browser: the outside wall with its doors, canopy and card reader, and a hallway with oak fins, a line of light and glass doors. The stone, the oak and the leaf shadows are calculated when the page opens. No outside pictures, 3D models or textures are used, so there are no licences to record.

Three kinds of files are prepared in advance:

| File in `web/public/room/` | Made with | Used for |
|---|---|---|
| `entrance-light.webp` | `bake.html` and `bake.mjs` | The soft light outside, with the doors closed and open |
| `hall-light.webp` | `bake.html` and `bake.mjs` | The soft light in the hallway |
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

If a size changes in `door.ts` (openings, canopy, walls, fins), change it in `bake.html` as well and make the light again.

## Limits

- The room behind the second doors is still the AI-generated picture from `../room-sequence-v2/`, not part of this 3D scene.
- The card reader is a generic shape. It does not show a product or promise a service.
