import { DOORWAY } from "./timeline";

export const ROOM_ID = "room";
export const SERVICES_ID = "services-wall";

// Same conditions as the "pinned" variant in app/globals.css.
export const PINNED_QUERY =
  "(prefers-reduced-motion: no-preference) and (min-height: 560px) and (scripting: enabled)";

let query: MediaQueryList | undefined;
/** For the room and for the services wall after it. */
export const isPinned = (section: HTMLElement) =>
  !("static" in section.dataset) && (query ??= window.matchMedia(PINNED_QUERY)).matches;

/**
 * Height of the screen while a phone browser shows its bars. The walk is measured with it, because it
 * stays the same when the bars come and go.
 */
export const smallScreen = () => document.getElementById("hero")?.getBoundingClientRect().height || window.innerHeight;

/** How far the services wall has slid in front of the room, from 0 to 1. */
export const wallSlide = { value: 0 };

/** The services wall tells the page with this event when it has covered the room, or uncovers it. */
export const WALL_EVENT = "wallchange";
/** True while the services wall stands in front of the room. */
export const isWallHere = () => {
  const wall = document.getElementById(SERVICES_ID);
  return wall !== null && "here" in wall.dataset && isPinned(wall);
};

/**
 * What the header stands on. "outside": a light stone wall, in front of the doors or at the
 * services. "doorway": the visitor walks through the office, so the header steps aside.
 * "inside": the dark picture at the top of the plain page. "page": a light page that scrolls
 * under the header, so the header needs a background there.
 */
export function doorPlace(): "outside" | "doorway" | "inside" | "page" {
  const room = document.getElementById(ROOM_ID);
  if (!room) return "page";
  if (!isPinned(room)) return "inside";
  const wall = document.getElementById(SERVICES_ID);
  if (wall && isPinned(wall) && wall.getBoundingClientRect().bottom < window.innerHeight - 1) return "page";
  const screens = -room.getBoundingClientRect().top / smallScreen();
  if (isWallHere()) return "outside";
  return screens < DOORWAY ? "outside" : "doorway";
}

/** True while the room fills the screen. */
export function isRoomInView() {
  const room = document.getElementById(ROOM_ID);
  if (!room || !isPinned(room)) return false;
  const { top, bottom } = room.getBoundingClientRect();
  return top <= 1 && bottom >= window.innerHeight - 1;
}
