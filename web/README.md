# Duotek Interiors website

Status: draft implementation. Not approved for release and not deployed.

This is the `sliding-panels` branch, a second design for the header, hero and room. The first design, one live scene that changes in warm light, is on `main`.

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
- `components/room.tsx`: the hero, the four panels, the stage cards and the code that moves them.
- `components/words.tsx`: headings that move word by word. Screen readers get the plain sentence.
- `components/site-header.tsx`: header and full-screen mobile menu.
- `lib/room/panels.ts`: how wide each stage is at each scroll position. Change timing here.
- `lib/room/pinned.ts`: when the room may move. Keep it in step with the `pinned` variant in `globals.css`.
- `public/room/`: the four AI-generated concept images. See `../assets/concepts/room-sequence-v2/README.md`. This design does not use the depth and line-drawing files described there.

The design reference is `../stitch_duotek_interior_fit_out_ui/`. The earlier draft in `../site/` is preserved and not used here.

## How the room behaves

1. The hero shows one room cut into its four stages, side by side. All pictures share one camera, so the room lines up across the cuts. Upright screens stack the stages from top to bottom.
2. Pointing at a stage, or reaching it with the keyboard, gives it more room.
3. Scrolling lifts the room to full size and slides the stages open one by one, like sliding partitions. The other stages stay as slivers at the edges.
4. Clicking any stage or sliver goes to it.

It is plain CSS and a small script, with no WebGL and no animation library. Reduced motion, screens under 560px tall and browsers without scripting get a plain page with the same pictures and text.

## Differences from Stitch

Approved on 24 December 2026:

- Mobile uses the desktop wording, except for the short "Enquire" button.
- The "Still Poster" labels now read "Concept visualisation".
- The designer's note "UI Concept States · Static Frames · Replaceable Placeholders" is removed.
- The header is transparent over the hero.

Made on 25 December 2026 in this branch and waiting for the owner's review:

- The page is light. The hero and the four stages are one moving room instead of separate sections.
- The header has the page's light background and never covers a picture, so it is not transparent here.
- Headlines use the same font but are larger. Buttons, header and mobile menu are restyled.
- "Four build states of the same room." is visible only on the plain page. Screen readers get it everywhere.
- The section's small label, and the stage titles next to the thumbnails, are left out.
- The stage 04 label reads "Stage 04 of 04 · Completed" instead of "Still Poster & Fallback".
- Stitch's designer notes, file names, display-mode switch, finish options and duplicate thumbnails are left out.
- "Skip the transformation" is new text, shown only to keyboard users.

## Checked on 25 December 2026

Checked in desktop Chrome on an Apple M2, including emulated phone and tablet sizes from 360 x 640 to 2560 x 1300: layout, text contrast (WCAG AA), keyboard order, menu, links, fallbacks and frame rate (about 60 per second).

Not checked: Safari, Firefox, real phones, slower computers and screen readers.

## Open items

- Navigation and enquiry links other than "Transformation" point to sections that do not exist yet.
- There is no enquiry form, recipient or delivery service.
- The division name, logo and service claims are not confirmed.
- The four stage images are approved as working images only. Final renders from one 3D model are recommended before launch.
- Arabic would need additional fonts and a right-to-left layout.
- There is no favicon; it depends on the approved logo.
- Search indexing is switched off until release approval.
