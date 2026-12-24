export const ROOM_ID = "room";

// Same conditions as the "pinned" variant in app/globals.css.
export const PINNED_QUERY =
  "(prefers-reduced-motion: no-preference) and (min-height: 560px) and (scripting: enabled)";

export const isPinned = (room: HTMLElement) =>
  !("static" in room.dataset) && window.matchMedia(PINNED_QUERY).matches;

/** True while the room fills the screen. */
export function isRoomInView() {
  const room = document.getElementById(ROOM_ID);
  if (!room || !isPinned(room)) return false;
  const { top, bottom } = room.getBoundingClientRect();
  return top <= 1 && bottom >= window.innerHeight - 1;
}
