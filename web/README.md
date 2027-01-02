# Duotek Interiors website

Status: design approved on 29 December 2026, public on https://duotekinteriors.com since 31 December 2026. Hostinger publishes every push to `main`.

The visitor opens a pair of doors and stands in a wide reception with a waiting area. Sliding glass doors lead on into a finished office: the hall, the cabins, the meeting room and the senior office.

The owner confirmed this design on 25 December 2026. It was built on the `walk-through` branch and then merged into `main`. The first design, a bare room with four building stages, is in the history at commit `f3c1148`. The second design is on the `sliding-panels` branch. Neither is part of this version. On 26 December 2026 the owner asked for a wide reception in place of the narrow hallway, a third cabin where the reception had been, and a first view of the lounge and the desks in the office hall. The version with the hallway is commit `cf74689`, also kept as the branch `backup-main-2026-12-26`.

## Setup

Requires Node 20.9 or later. Run these from `web/`:

```sh
npm ci
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm run build && npm run start
```

No environment variables are needed for development.

## Where things live

- `content/home.ts`: all text of the home page, the header and the footer. Do not reword without the owner's approval.
- `content/services.ts`: the seven groups of services with all sixteen services and their points, and the text of the seven service pages.
- `app/globals.css`: colours, type sizes and spacing from the Stitch design system, plus the styles for the live scene.
- `app/fonts/`: Syne, Instrument Sans and Fira Code, served by this site, with their OFL licences. Only the Latin character set is included.
- `components/room.tsx`: the hero, the entrance, the five rooms and the code that runs the walk.
- `components/services.tsx`: the services wall after the senior office.
- `components/service-list.tsx`: the list of all services after the wall.
- `components/process.tsx`, `about.tsx`, `questions.tsx`, `enquiry.tsx`, `site-footer.tsx`: the rest of the home page.
- `components/model.tsx`: the office as a model that builds itself, in Process and on the service pages. `lib/model/player.ts` plays its film.
- `app/services/[slug]/page.tsx`: the page of a service.
- `lib/site.ts`: titles, addresses, previews and structured data for search engines.
- `components/reveal.tsx`: lets text move in when the visitor reaches it.
- `components/words.tsx`: headings that move word by word. Screen readers get the plain sentence.
- `components/site-header.tsx`: header and full-screen mobile menu.
- `lib/room/timeline.ts`: where the visitor stands at each scroll position, and when each text shows. Change timing here.
- `lib/room/door.ts`: draws the entrance as a small 3D scene. See `../assets/concepts/entrance-v1/README.md`.
- `lib/room/surfaces.ts`: the stone, oak and leaf shadows used by the entrance and the services wall.
- `lib/services/`: the services wall. `path.ts` holds its scroll positions, `bays.ts` the shapes in its openings and `wall.ts` the drawing code. See `../assets/concepts/services-v1/README.md`.
- `lib/room/renderer.ts`: puts the entrance and the walk through the office together with WebGL2. It uses no 3D or animation library.
- `lib/tour/film.ts`: shows any picture of the walk at once, forwards or backwards, with the browser's own video decoder (WebCodecs).
- `lib/room/pace.ts`, `steps.ts`, `programs.ts` and `context.ts`: keep the movement smooth on slow devices, see "Slow or old devices".
- `public/tour/`: the walk through the reception and the 3D office, for wide and upright screens, and still pictures of the five rooms (`tall/` for upright screens, taken from the walk). See `../assets/concepts/office-tour-v1/README.md`.
- `public/model/`: the film of the model and a still picture of each phase, from the same 3D office.
- `public/about/`: three close pictures of the 3D office, and the stone wall behind the enquiry form.
- `public/preview.jpg`: the picture that shared links show.
- `lib/room/pinned.ts`: when the live scene may run. Keep it in step with the `pinned` variant in `globals.css`.
- `public/room/`: the light and still pictures of the entrance, and the two doors for the plain page.

The design reference is `../stitch_duotek_interior_fit_out_ui/`. The earlier draft in `../site/` is preserved and not used here.

## How the walk behaves

1. The page opens in front of a sunlit stone wall with closed oak doors and a card reader. The headline stands on the wall, or on the floor in front of the doors on upright screens.
2. Pressing the card reader, or "Explore 01–05 Sequence", turns its light green. The doors slide open and the visitor walks through the whole office, to the senior office at the end. This takes about nineteen seconds. Any scroll, touch or key stops the walk.
3. The doors open onto the reception, a room of about 8.6 by 8.7 metres: a waiting area with a sofa and armchairs at the garden window on the left, a limestone desk under an oak ceiling on the right, and the name in metal letters behind it. On upright screens the visitor looks at the waiting area first and then at the desk. If the reception has not loaded yet, the doors stay closed until it has.
4. The card reader on the stone wall turns green, and clear glass doors slide open. The visitor first sees the lounge, the desks and the garden windows of the office hall, then turns to the three cabins, goes through a sliding glass door into the meeting room, and through an oak door into the senior office. A small sign names each room.
5. Scrolling does the same at the visitor's own speed, in both directions. The whole walk is about six screens of scrolling.
6. The header steps aside during the walk. Scrolling up, the mouse near the top of the screen, or the keyboard brings it back.

Phone browsers hide their bars while the visitor scrolls. The full-screen pictures are therefore as tall as the largest screen (`--screen` in `app/globals.css`), and phones get some spare height below that. Texts and the length of scrolling follow the small screen, so nothing jumps when the bars come and go.

On touch screens one step of the walk is 1.6 screens of scrolling instead of one (`--step` in `app/globals.css`), and the view follows the finger more calmly, because a swipe goes much further than a mouse wheel. The signs of the rooms are small name plates on phones. A tap unfolds the text, and walking on closes it again.

The canvas of the model in Process must never be empty, because Safari shows that at once. It keeps its size while the texts unfold, and it is transparent, so that the still picture behind it shows if a picture is missing.

The reception and the office are one 3D model. The page plays a true camera walk through it as the visitor scrolls. Each picture also tells how far away everything is, so the page can show the exact view between two pictures and the office stays steady at any speed.

## How the services wall behaves

1. After the senior office the visitor has half a screen of scrolling to look around. Then a stone wall slides in from the right by itself and covers the office, so that it never stops half way. Scrolling back past the same point sends it away again. The header returns when the wall stands still.
2. Scrolling moves the visitor along the wall: first the heading, then four openings, each with one of the seven groups of services. The list after the wall has all seven. The texts are fixed to the wall.
3. Something moves in each opening when the visitor arrives: a laser level settles, pipes and ducts grow in, oak fins turn, and a door opens onto the finished office.
4. The wall is prepared in the background after the entrance has started. On a slow connection the texts appear on plain stone colour first.
5. The plain page shows the four openings as still pictures, side by side in the same stone wall.

## The rest of the home page

- **Process** stays on the screen for about two and a half screens of scrolling. The model beside the text plays by itself from one phase to the next and then stands still, forwards and backwards. Its film loads when the visitor comes near.
- **About** slides three pictures together and lights up its text word by word. The browser does this alone, without a script. Browsers that cannot do it show the finished state.
- **Questions** open one at a time. All answers are in the page, so search engines can read them.
- **Enquiry** checks the name and the email address, then sends the enquiry, see `lib/enquiry.ts`. It says "sent" as soon as the email service or the sheet has accepted it. If neither does, the text stays in the form and a link opens it as an email to `sales@duotek.ae`. A hidden box sorts out programs that fill in every field. Tests must answer the two addresses themselves, so that no test enquiry reaches Duotek.
- There is no gallery. The owner decided this on 25 December 2026, because the division is new and has no project pictures.

## Search engines

Every page has its own title, description, preview picture and structured data (`lib/site.ts`). The seven service pages answer common questions, so that people who search for a service find a page about it. The addresses of the four earlier pages lead to the new ones, see `next.config.ts`.

The address is in `lib/address.ts`. Canonical addresses, the sitemap, shared links and structured data use it, and `www` leads to it (`next.config.ts`). Search engines may list the website. `SITE_INDEXING=off` at the hosting company hides it again with the next build. A copy on Vercel is always hidden. Being listed does not promise a position in the results.

- **Google Search Console:** verify the domain at the hosting company (DNS record), or put the value of the "HTML tag" into `SEARCH_CONSOLE` in `lib/address.ts`. Then submit `https://duotekinteriors.com/sitemap.xml`. Bing Webmaster Tools can import the website from there.
- **Google Analytics 4** (`lib/analytics.ts`, `components/analytics.tsx`): the measurement ID is in `GA_ID`. As the privacy notice says, nothing is loaded from Google before the visitor chooses "Accept all cookies". The message is there from the first page on, also on the home page (the owner's wish), and stays until there is an answer. Counted are visits to pages, sent enquiries (`generate_lead`) and clicks on the phone number and email address (`contact_click`), never what somebody writes. Without an ID nobody is asked and nothing is counted. Only the real address is counted.
- **Shared links:** `public/preview.jpg` and one picture for each service in `public/preview/`, 1200 x 630. A new headline or service name needs a new picture.
- **Rich results:** structured data for the business with its opening hours, the services, the path to each page and the questions. Google decides by itself what it shows, and shows questions in its results only rarely.

The groups, the sixteen services and their points come from the services profile that the owner supplied on 2 January 2027. Ask the owner before you change what they offer. The profile also suggests pages for projects and a gallery. They wait for photographs of real projects.

The structured data (`lib/site.ts`) names Duotek Interiors, its services, the questions with their answers, and the public address and phone number of Duotek Group from https://duotek.ae/contact/. Use exactly the same ones in a Google Business Profile. It has no rating, price or project, because there is none. `/llms.txt` is a plain summary for AI assistants and is made from the same texts.

The average cost comes from the [2026 guide of Turner & Townsend](https://reports.turnerandtownsend.com/office-fit-out-cost-guide-2026/dubai-and-abu-dhabi). Check it again before the release and once a year.

## What is shown

Everything. A short version that ends in the senior office, without services, enquiry, menu and footer, can be built with the switch in `lib/parts.ts`:

```bash
NEXT_PUBLIC_PARTS=tour npm run build
```

## Password before the release

`proxy.ts` puts a password page in front of every page and file. Set these where the website is hosted, never in the repository:

- `SITE_PASSWORD`: the password. Without it the website stays closed and shows "not open yet".
- `SITE_ACCESS=open`: takes the password page away. Only after the owner has approved the release.

`next dev` and Vercel, which has its own login, show the website directly. To look at a production build on your own computer, use `SITE_ACCESS=open npm run start`.

## Preview on Vercel

A closed preview, not a release. It is closed: only people with the share link can open it. Search engines are kept away from it as well.

The local folder `web/.vercel` holds the connection to the project and stays out of Git. To put a new version on the preview, run this from `web/` with a clean working tree:

```sh
vercel deploy --prod
```

The share link is in the Vercel dashboard, under "Share". Never write it into this repository, because the repository is public.

## Slow or old devices

The movement must be smooth on every device, without a loss of picture quality on devices that are quick enough. These parts take care of it:

- **Drawing in two steps** (`lib/room/steps.ts`). The entrance and the services wall are worked out once for every pixel. Only the edges between two things are worked out again, more finely. This is up to four times quicker than before and looks the same.
- **Keeping pace** (`lib/room/pace.ts`). The page asks the graphics card when it has finished a picture. If the card is late, the page leaves one picture out instead of letting them queue, and then draws with fewer pixels. Edges in the entrance and the services wall stay as sharp as the screen. The office is drawn smaller only while the visitor walks. While only light and shadows move, every second picture is enough, which saves battery.
- **A film in layers** (`lib/tour/film.ts`). If the video decoder or the connection is slow, the walk uses every second, fourth or eighth picture and works out the views in between. So it never waits and never jumps. All pictures follow as soon as there is time.
- **A quiet start** (`lib/room/programs.ts`, `surfaces.ts`). Drawing code and surfaces are prepared in small parts, so that the page can always be scrolled.
- **Weak devices** (`lib/graphics.ts`, `canPlay` in `lib/tour/film.ts`). A browser without H.264, or without a graphics card, gets the plain page at once. It starts no scene and loads no film. Google's PageSpeed test seems to use such a browser.
- **Recovery** (`lib/room/context.ts`). If the browser takes the graphics card or the decoder away, the scene starts again at the same place. After three losses the plain page takes over.

A film needs a new file name whenever its content changes, because browsers keep the old one.

Some visitors get a plain page that looks like the walk but needs no 3D: the doors slide open by CSS, the five rooms slide over each other, and the services stand in the stone wall. Its styles come first in `app/globals.css`; the `pinned` variant resets them for the walk. Who gets it: reduced motion, windows under 440px tall, no scripting, no WebGL2, no WebCodecs, or a walk that fails to load.

## Texts and pictures

On 29 December 2026 the owner asked to replace the concept and placeholder texts with final ones. The rules for `content/`:

- Say only what is true. There are no projects, clients, awards or numbers of the division, because it is new. History and services of Duotek Group are named as the Group's.
- Every number names its source and links to it.
- The labels "Concept visualisation" on the pictures are removed. One sentence in the footer and one question say that the interiors are 3D visualisations and not photographs of completed projects. Keep them until real photographs take their place.
- The contact details are the public ones of Duotek Group.
- The form sends each enquiry to Duotek by email (Web3Forms) and to the enquiry sheet (Google Apps Script), the same two places as the form on duotek.ae. The privacy notice is the one of duotek.ae, which names both services.

## Differences from Stitch

This list describes the design before 29 December 2026. The texts named in it have changed since then, see above.

Approved on 24 December 2026:

- Mobile uses the desktop wording, except for the short "Enquire" button.
- The "Still Poster" labels now read "Concept visualisation".
- The designer's note "UI Concept States · Static Frames · Replaceable Placeholders" is removed.
- The header is transparent over the hero.

Approved on 25 December 2026:

- The headline and the page title say "UAE" instead of "Dubai & UAE", because Dubai is part of the UAE. The same change was made in About, Enquiry and the footer.
- The gallery and its menu link are left out.

Asked for by the owner on 26 December 2026:

- A wide reception with a waiting area takes the place of the hallway, also in the model in Process. It is room 01, with the Stitch text about the limestone desk, which described the old reception in the office hall. The letters on its wall show the name in the header, which is not confirmed yet. They are part of the film, so a new name needs a new film.
- The office hall is now room 02 and has a new text, which the owner approved. The rooms after it moved up by one, and the button says "Explore 01–05 Sequence".

Made on 25 December 2026. The owner has confirmed the design as a whole. The new texts in this list still need the owner's approval before release:

- The hero shows the entrance instead of the finished office.
- The hero text and the first word in the menu described the first design, so the owner asked for new ones. "One architectural room, evolved from bare concrete shell…" is now "Walk through one finished office…", and "Transformation" is now "Office Tour". The address of that part is `#office-tour`.
- The four build states are replaced by rooms: Reception, Office hall, Cabins, Meeting room and Senior office. The room names are the owner's. The descriptions of Reception, Cabins and Meeting room come from the Stitch gallery, the one of Senior office from its finished stage. The one of Office hall is new.
- "Five rooms of one office." is new text for screen readers. It is not visible.
- Headlines use the same font but are much larger. Buttons, header and mobile menu are restyled.
- Stitch's designer notes, file names, display-mode switch, finish options, stage labels and duplicate thumbnails are left out.
- In the moving version of Services, the service titles are much larger. Wording and fonts are the Stitch ones.
- The page title for search engines, the Questions section, the seven service pages, "More about this service" and the error page are new text.
- About leaves out the placeholders for brand and licence, and adds a short text about Duotek Group from its own website.
- Enquiry leaves out the placeholder address, email and phone number. It links to the contact page of Duotek Group instead. The example name in the form is left out.
- The tab icon is a simple pair of oak doors, not a logo.
- "Skip the walk through the office" is new text, shown only to keyboard users. "Open the doors" is new text on the card reader, heard only with a screen reader.

## Checked on 29 December 2026

After the new texts and the new movement of the services wall, in desktop Chrome on an Apple M2 with emulated phones: types, lint, build, all sections and service pages, layout from 360 x 640 to 1440 x 900, text contrast (WCAG AA), menu and links, the form, structured data, the plain versions, phone bars, and the short version. The left edge of the services wall was checked up to 3440 x 1200.

The services wall used to stand almost still in front of every opening and then rushed to the next one, with speeds between 0.1 and 3.3 screens for one step of scrolling. It now follows the scrolling with 0.4 to 2 screens, see `SPEEDS` in `lib/services/path.ts`. Not tried on a real phone yet.

## Checked on 26 December 2026

Checked in desktop Chrome on an Apple M2, including emulated phone and tablet sizes from 360 x 640 to 2560 x 1080: the walk in, the services wall, all sections and service pages, layout, text contrast (WCAG AA), keyboard order, menu, links, titles and structured data, fallbacks, recovery and frame rate (60 per second). The bars of phone browsers that hide while scrolling were imitated in three ways; the picture filled the screen each time.

Slow devices were imitated on the same computer: drawing repeated up to 34 times, scripts slowed down up to 6 times, and a video decoder limited to between 45 and 120 pictures per second. Scrolling through the walk and the services at 1.6 screens per second:

| Imitated device | Office | Services |
| --- | --- | --- |
| Cheap phone | 60 pictures per second, no jumps, longest stop 17 ms | 60 per second, longest stop 33 ms |
| Weak laptop | 60 pictures per second, no jumps, longest stop 17 ms | 60 per second, longest stop 17 ms |

The version with the hallway was also opened in WebKit 27.2, the engine of Safari and of the browsers on iPhones, at a wide and a phone size. Everything appeared and moved, without an error. Speed was not measured there, and the version with the reception has not been opened in it yet.

The owner tested the version with the reception on an iPhone in Chrome. Three problems from that test are fixed: the signs covered too much of the rooms, the model in Process turned black between the phases, and scrolling was too fast. The black model was repeated in Safari on an iPhone simulator with iOS 26.2. It was black in 30 pictures of a screen recording before the change and in none after it. When its bar is small, Safari paints a strip in the colour of the page behind it; that is how Safari works, and Chrome shows the picture there.

Not checked: Firefox, Android phones, real slow computers and screen readers. Speed was not measured on a real phone. The imitation cannot replace a real device, so try the preview on the phones and laptops that matter.

Known fault: on a very slow or busy device, reloading the page at the services wall can put the visitor further down the page. The version with the hallway does the same.

## Open items

- Google Search Console still has to be verified, see "Search engines".
- The owner should confirm the phone number and email address for enquiries.
- The tab icon should be replaced once there is a logo.
- Photographs of real projects, as soon as there are any.
- Arabic would need additional fonts and a right-to-left layout.
