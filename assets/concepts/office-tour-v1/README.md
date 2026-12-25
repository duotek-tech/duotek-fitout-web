# Office walk v1

Status: draft concept. Created 25 December 2026 for the `walk-through` branch. The reception and the third cabin were added on 26 December 2026.

The rooms behind the front doors: a reception with a waiting area, an office hall with a lounge and a coffee point, three cabins, a meeting room and a senior office. It is one 3D model of one building, and the page shows a true camera walk through it. It is an original concept scene, not a photograph and not a real project. The page labels it "Concept visualisation".

## How it is made

1. `office.py` builds the office from `kit.py` (materials and shapes) and `furniture.py` (desks, chairs, sofas, lamps). `prints.py` draws the pictures on the walls and the plans on the screens.
2. `path.py` holds the walk: where the visitor stands, where they look, and when the three inner doors open.
3. `render.py` photographs the model along the walk, about every 25 centimetres, and measures the distance of every pixel.
4. `fill.py` makes the pictures in between. It knows the exact place of every pixel, so it can look it up in the photographs before and after. Nothing is guessed by an AI model.
5. `grade.py` lifts the brightness, so that the rooms are as light as the entrance. `pack.py` packs the pictures as H.264 video in a small file of our own, so that the page can show any picture at once when the visitor scrolls forwards or backwards. Under every picture it adds a small strip that tells how far away everything is. `web/lib/tour/film.ts` reads the file, and `web/lib/room/renderer.ts` uses the strip to show the office from the exact spot between two pictures. Without it, two pictures would be mixed and the office would seem to shake. The strip gets more data than the picture, because edges tear where a distance is wrong.
   The pictures are stored in groups of eight, in the order 0, 4, 2, 6, 1, 3, 5, 7. A slow device, or a visitor who walks quickly, needs only the first one, two or four of a group. The file holds the first pictures of all groups first. So the whole walk is there after about 3 MB, and gets finer while the rest arrives.
6. `track.py` writes `web/public/tour/track.json`, which tells the page where the camera was in each picture.

There are two films, one for wide and one for upright screens, because the visitor has to turn further on a narrow screen.

`path.py` measures the walk in two parts that meet at `JOIN`. If only the first part changes, the true pictures of the second part stay the same and can be used again.

## The same office as a model

The Process section and the service pages show this office from above, as a model that is built in four phases: the bare shell with a survey line and coloured areas, the design as a white model, the fit-out with ducts and finishes, and the finished office. `model.py` takes the office of `office.py`, removes the ceilings, cuts the walls at 2.6 metres and moves every part at its time. The outside windows belong to the building, so they are there from the first phase; the glass partitions inside come with the fit-out. `mpage.py` puts the pictures on the colour of the page and lays clear glass over the outside windows, and `packm.py` packs them in the same file format as the walk, without the strip. `web/lib/model/player.ts` plays the film from one phase to the next.

`close.py` makes the close view of the ducts for the About section. The other two pictures there are cut from the pictures of the walk (upright, 097 and 165).

The ducts, pipes and cable trays only show the idea of a fit-out. They are not an engineering design.

## Sources and licences

The plants, vases, trees, some small furniture, the fabric, leather and wood surfaces, and the sky outside come from [Poly Haven](https://polyhaven.com). Everything there is CC0: free for any use, without a credit.

- Models: `anthurium_botany_01`, `calathea_orbifolia_01`, `ceramic_vase_01`, `ceramic_vase_02`, `ceramic_vase_04`, `coffee_table_round_01`, `mid_century_lounge_chair`, `modern_wooden_cabinet`, `pachira_aquatica_01`, `potted_plant_04`, `shrub_01`, `shrub_03`, `side_table_01`, `standing_picture_frame_01`, `tree_small_02`
- Surfaces: `black_walnut_veneer_01`, `brown_leather`, `curly_teddy_natural`, `hessian_380`, `leather_white`, `poly_wool_herringbone`, `polar_fleece`, `rough_linen`, `white_oak_veneer`
- Sky: `symmetrical_garden`

Everything else is drawn for this project. The furniture shows no brand or product. The plans on the screens and the pictures on the walls are invented and hold no client information.

Tools: Blender 5.3 as the Python package `bpy` (GPL-3.0, used only to make the pictures), PyTorch, OpenCV, OpenEXR and PyAV.

## Making it again

Needs a Mac with Apple silicon. The whole walk took about two hours on an Apple M2 with 8 GB of memory. Close other programs first.

The scripts were run with two Python environments: `BLENDER` is Python 3.13 with `bpy`, `av`, `opencv-python-headless` and `pillow`; `TORCH` is Python 3.12 with `torch`, `opencv-python-headless` and `OpenEXR`. Downloads and pictures are large, so work in a copy of this folder outside the repository. `$WEB` is the path of `web/`.

```sh
BLENDER get.py m:pachira_aquatica_01:1k t:white_oak_veneer:2k h:symmetrical_garden:2k   # and the other names above
BLENDER prints.py
cp $WEB/app/fonts/syne-latin-600-normal.woff2 tex/syne.woff2          # for the letters in the reception
BLENDER office.py try wide 50 32 2.6 10 15.4 23.2 29.3     # test pictures, by place on the walk

# for wide, then the same for tall
BLENDER render.py keys wide frames/wide 18
BLENDER render.py depth wide frames/wide 1
TORCH fill.py wide frames/wide
BLENDER pack.py wide frames/wide $WEB/public/tour/walk-wide-6.bin 20.5   # for tall: walk-tall-6.bin 21.4

BLENDER track.py $WEB/public/tour/track.json

# still pictures: 024 reception, 056 hall, 081 cabins, 118 meeting room, 146 senior office
BLENDER grade.py frames/wide/key-024.png reception.png && cwebp -q 80 -sharp_yuv reception.png -o $WEB/public/tour/00-reception.webp
```

```sh
# the model from above: 271 pictures, about 20 minutes, and their glass, about 2 minutes
BLENDER model.py save x 1 1
BLENDER model.py film frames/model 1200 14
BLENDER model.py glass frames/model-glass 1200 16
BLENDER packm.py frames/model $WEB/public/model/model-3.bin 20
# the four stills: 054 survey, 118 design, 206 fit-out, 270 handover
BLENDER model.py try frames/stills 1600 48 54 118 206 270
BLENDER model.py glass frames/stills-glass 1600 16 54 118 206 270
BLENDER mpage.py frames/stills/054.png survey.png 1600 && cwebp -q 88 -m 6 -sharp_yuv survey.png -o $WEB/public/model/1-survey.webp
# the close view of the ducts
BLENDER close.py frames/close 900 64
```

If the phases in `model.py` get other frame numbers (`REST`), change `FRAMES` in `web/lib/model/player.ts` as well.

The last number of `pack.py` sets the size against the quality; a lower number is sharper and larger. Do not change the scripts between `keys` and `depth`, because both must see the same office.

After any change, give the films a new number in `components/room.tsx` or `components/model.tsx`, so that browsers do not mix an old film with a new track.

The front doors belong to `web/lib/room/door.ts`, not to this model. The model has a wall there for the light, but the camera does not see it. `render.py` only draws what shows through the open front doors while the visitor is still outside.

## Limits

- The layout is an idea, not a design for a real space. Sizes are plausible but not checked against any rule or standard.
- The doors, glass and lights do not show products, and nothing here promises a service.
- The glass inside has no reflections. Reflections move in their own way while walking, which `fill.py` cannot follow, so they shimmered.
- The visitor can only follow the walk. They cannot look around freely, because the pictures are prepared in advance.
