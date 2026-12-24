# Room sequence v2

Status: draft working images. Created 25 December 2026 from `../room-sequence-v1/`.

The same four AI-generated concept images as v1, retouched and enlarged to 2752 x 1536 for the full-screen scene. They are not photographs of a real project. Label them "Concept visualisation" wherever they appear.

## How they were made

1. `retouch.py` repairs marks left by the first edit. Stage 01: traces of the removed glass partition on the floor, wall and window frames. Stage 03: blotches behind the glass, and loose marks and two floor hatches. Stages 02 and 04 are unchanged.
2. `prepare.py` estimates how far away each part of the picture is, and enlarges each picture.
3. `bake.py` adds light film grain, saves the PNG files here, and writes the web files to `web/public/room/`:
   - `-1600.webp` and `-2560.webp`: the picture
   - `-ink.webp`: a line drawing of the picture, used only by the optional dark look
   - `-map.webp`: depth, and the order in which the scan line crosses the room

The usage of each script is at the top of its file. `prepare.py` and `bake.py` take the output folder of `retouch.py` as the original images. They need Python with PyTorch, transformers, spandrel, OpenCV and NumPy. The models are not stored here.

## Tools and licences

| Tool | Used for | Licence |
|---|---|---|
| LaMa (big-lama) | Retouching | Apache-2.0 |
| Depth Anything V2 Small | Depth estimate | Apache-2.0 |
| Real-ESRGAN x4plus | Enlarging | BSD-3-Clause |

## Limits

- Enlarging makes edges sharper but adds no true detail.
- Depth is estimated from flat pictures. The camera can move only slightly before edges stretch. This is not a 3D model of the room.
- The limits listed for v1 still apply, including that the services shown are not an engineering layout.
- Final renders from one 3D model are still recommended before launch.
