# Services wall v1

Status: draft concept. Created 25 December 2026 for the `walk-through` branch.

A sunlit stone wall that slides in front of the finished office by itself, once the visitor has looked around the last room, with four openings, one for each service in the Stitch draft. This is an original concept scene, not a photograph and not a real project. The page labels it "Concept visualisation".

| Opening | What it shows | What moves |
|---|---|---|
| 01 Shell & Core Strip-Out | Bare concrete, a column, conduits and a laser level | The laser lines swing until they are level |
| 02 MEP & Building Services | Spiral duct, pipes, sprinkler pipe and cable tray | They grow across the wall one by one, then the lamp comes on |
| 03 Partitions & Architectural Finishes | Oak fins in front of limestone and a glass partition | The fins turn open |
| 04 Authority Approvals & Handover | An oak door with a card reader | The reader turns green and the door opens onto the finished office |

## How it is made

It is not a picture. `web/lib/services/wall.ts` draws it in the browser, with the same stone, oak and leaf shadows as the entrance (`web/lib/room/surfaces.ts`). The shapes are in `web/lib/services/bays.ts`. No outside pictures, 3D models or textures are used, so there are no licences to record. The view through the last door is a still picture of our own 3D office, see `../office-tour-v1/`.

One file is prepared in advance: `web/public/services/light.webp`, the soft light inside the openings, before and after their parts have moved.

## Making the light again

Do this after any change to `bays.ts`. It needs Node 24 or newer, Google Chrome, `cwebp` and a folder with `playwright-core` installed (called `TOOLS` here).

```sh
node bake.mjs TOOLS light.png 1500
cwebp -q 96 light.png -o ../../../web/public/services/light.webp
```

## Limits

- The services and their wording come from the Stitch draft. The owner has not confirmed them.
- The parts are general shapes. They do not show products, and the layout is not an engineering drawing.
