import { DOORWAY } from "./timeline";

export const ROOM_ID = "room";

// Same conditions as the "pinned" variant in app/globals.css.
export const PINNED_QUERY =
  "(prefers-reduced-motion: no-preference) and (min-height: 560px) and (scripting: enabled)";

export const isPinned = (room: HTMLElement) =>
  !("static" in room.dataset) && window.matchMedia(PINNED_QUERY).matches;

/** Whether the visitor is still in front of the doors, walking through them, or past them. */
export function doorPlace(): "outside" | "doorway" | "inside" {
  const room = document.getElementById(ROOM_ID);
  if (!room || !isPinned(room)) return "inside";
  const screens = -room.getBoundingClientRect().top / window.innerHeight;
  return screens < DOORWAY[0] ? "outside" : screens < DOORWAY[1] ? "doorway" : "inside";
}

/** True while the room fills the screen. */
export function isRoomInView() {
  const room = document.getElementById(ROOM_ID);
  if (!room || !isPinned(room)) return false;
  const { top, bottom } = room.getBoundingClientRect();
  return top <= 1 && bottom >= window.innerHeight - 1;
}
