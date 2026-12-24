# Duotek Interiors website

Status: draft implementation. Not approved for release and not deployed.

This is the `walk-through` branch, a third design. The visitor opens a pair of doors, walks along a hallway and enters the room through a second pair of doors. It is built on the live scene from `main`. The second design is on `sliding-panels`.

## Setup

Requires Node 20.9 or later. Run these from `web/`:

```sh
npm ci
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm run build && npm run start
```

No environment variables are needed yet.

## Where things live

- `content/home.ts`: all visible text. Do not reword without the owner's approval.
- `app/globals.css`: colours, type sizes and spacing from the Stitch design system, plus the styles for the live scene.
- `app/fonts/`: Syne, Instrument Sans and Fira Code, served by this site, with their OFL licences. Only the Latin character set is included.
- `components/room.tsx`: the hero, the entrance, the four stages and the code that runs the scene.
- `components/words.tsx`: headings that move word by word. Screen readers get the plain sentence.
- `components/site-header.tsx`: header and full-screen mobile menu.
- `lib/room/timeline.ts`: what happens at each scroll position, including camera moves. Change timing here.
- `lib/room/door.ts`: draws the entrance, the hallway and the second doors as a small 3D scene. See `../assets/concepts/entrance-v1/README.md`.
- `lib/room/renderer.ts`: draws the room with WebGL2. It uses no 3D or animation library.
- `lib/room/pinned.ts`: when the live scene may run. Keep it in step with the `pinned` variant in `globals.css`.
- `public/room/`: web files made from the AI-generated concept images. See `../assets/concepts/room-sequence-v2/README.md`.

The design reference is `../stitch_duotek_interior_fit_out_ui/`. The earlier draft in `../site/` is preserved and not used here.

## How the room behaves

1. The page opens in front of a sunlit stone wall with closed oak doors and a card reader. The headline stands on the wall, or on the floor in front of the doors on upright screens.
2. Pressing the card reader, or "Explore 01–04 Sequence", turns its light green. The doors slide open and the visitor walks in, which takes about eleven seconds. Any scroll, touch or key stops the walk.
3. The hallway has sunlight falling between oak fins. The ribbed glass doors at its end open by themselves, onto the bare room. They wait if the room picture has not loaded yet.
4. Scrolling does the same at the visitor's own speed. Scrolling back to the top closes the doors.
5. The header steps aside during the walk. Scrolling up, the mouse near the top of the screen, or the keyboard brings it back.
6. In the room, an area around the mouse shows the next stage. Without a mouse it moves by itself.
7. Scrolling moves the camera and changes the room through its four stages. A soft edge of warm light crosses the room and the next stage is there behind it: services from the far end outwards, partitions from the left, and the finished room from the windows.
8. The bar at the bottom shows progress and jumps to a stage.

The changes have three looks. `LOOK` in `components/room.tsx` sets the one visitors see. To compare them, add the address ending:

- `?look=light`: soft warm light (in use)
- `?look=clear`: the same, with a crisp round window around the mouse
- `?look=dark`: dark bands with a line drawing, both while scrolling and around the mouse. The owner rejected this look for the page on 25 December 2026 and asked to keep it as an option

Remove the unused looks once the owner has chosen.

The scene stops drawing when it is off screen, and lowers its resolution if the device is slow.

Some visitors get a plain page with the same pictures and text instead: reduced motion, screens under 560px tall, no scripting, no WebGL2, or a scene that fails to load.

## Differences from Stitch

Approved on 24 December 2026:

- Mobile uses the desktop wording, except for the short "Enquire" button.
- The "Still Poster" labels now read "Concept visualisation".
- The designer's note "UI Concept States · Static Frames · Replaceable Placeholders" is removed.
- The header is transparent over the hero.

Made on 25 December 2026 and waiting for the owner's review:

- The hero shows the entrance instead of the finished office. The entrance, hallway and four stages are one full-screen scene instead of separate sections.
- Headlines use the same font but are much larger. Buttons, header and mobile menu are restyled.
- "Four build states of the same room." is visible only on the plain page. Screen readers get it everywhere.
- The section's small label, and the stage titles next to the thumbnails, are left out.
- Picture labels reuse phrases from the stage descriptions.
- The stage 04 label reads "Stage 04 of 04 · Completed" instead of "Still Poster & Fallback".
- Stitch's designer notes, file names, display-mode switch, finish options and duplicate thumbnails are left out.
- "Skip the transformation" is new text, shown only to keyboard users. "Open the doors" is new text on the card reader, heard only with a screen reader.

## Checked on 25 December 2026

Checked in desktop Chrome on an Apple M2, including emulated phone and tablet sizes from 360 x 640 to 2560 x 1080: the walk in, layout, text contrast (WCAG AA), keyboard order, menu, links, fallbacks and frame rate (about 60 per second).

Not checked: Safari, Firefox, real phones, slower computers and screen readers.

## Open items

- Navigation and enquiry links other than "Transformation" point to sections that do not exist yet.
- There is no enquiry form, recipient or delivery service.
- The division name, logo and service claims are not confirmed. The card reader hints at access control, so confirm the ELV scope before release.
- The four stage images are approved as working images only. Final renders from one 3D model are recommended before launch.
- After "Transformation" is clicked, reloading the page returns to stage 01 instead of the last scroll position.
- Arabic would need additional fonts and a right-to-left layout.
- There is no favicon; it depends on the approved logo.
- Search indexing is switched off until release approval.
