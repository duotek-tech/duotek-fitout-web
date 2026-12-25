// The walk along the services wall. Its unit is one screen height of scrolling, counted from
// the moment the visitor stands still in the last room.
// The section in components/services.tsx is LENGTH + 1 screens tall.

import { smooth } from "../room/timeline";

/**
 * The visitor has this much scrolling to look at the last room. Then the wall slides in by
 * itself, like an automatic door, so that it never stops half way. Scrolling back past the same
 * point sends it away again.
 */
export const ARRIVE = 0.5;
const ARRIVE_SECONDS = 1.15;
/** When the visitor stands still: in front of the heading, then in front of openings 01 to 04. */
const STOPS = [
  [ARRIVE, 1.15],
  [1.7, 2.0],
  [2.55, 2.85],
  [3.4, 3.7],
  [4.25, 4.55],
] as const;
export const LENGTH = 4.55;

/** How far the wall has slid in, from 0 to 1, a moment after it stood at "before". */
export function arrive(before: number, v: number, seconds: number) {
  const moved = before + (v >= ARRIVE ? seconds : -seconds) / ARRIVE_SECONDS;
  // Someone who scrolls very fast must not see the room or the wall leave the screen.
  return Math.min(1, smooth(0, 0.3, v), Math.max(0, smooth(0.6, 0.9, v), moved));
}

/** Position between the stops: 0 is the heading, 1 to 4 are the openings. */
export function placeAt(v: number) {
  const drift = 0.03; // the visitor never stands completely still
  if (v <= STOPS[0][0]) return -drift / 2;
  let from = 0;
  let start = 0;
  for (let i = 0; i < STOPS.length; i++) {
    const [enter, leave] = STOPS[i];
    if (v < enter) {
      const t = Math.max(0, v - start) / (enter - start);
      const a = from + drift / 2;
      const b = i - drift / 2;
      // Smooth, but it starts and ends with the small speed of the drift.
      const slow = (drift / 0.5) * (enter - start);
      const s = t * t * (3 - 2 * t);
      return a + (b - a) * s + slow * t * (1 - t) * (1 - 2 * t);
    }
    if (v <= leave) return i + drift * ((v - enter) / (leave - enter) - 0.5);
    from = i;
    start = leave;
  }
  return STOPS.length - 1 + drift / 2;
}

/** Text on show: even numbers are texts (0 is the heading), odd numbers the gaps after them. */
export function textAt(v: number) {
  for (let i = 0; i < STOPS.length; i++) {
    if (v < STOPS[i][0] - (i ? 0.2 : 0)) return i * 2 - 1;
    if (v <= STOPS[i][1] + 0.14) return i * 2;
  }
  return STOPS.length * 2 - 2;
}

/** The parts in an opening start to move shortly before the visitor stops there. */
export const isAwake = (bay: number, v: number, awake: boolean) => v > STOPS[bay + 1][0] - (awake ? 0.62 : 0.3);

export type Layout = {
  /** Width and height of the wall in view, in metres. */
  view: [number, number];
  /** Height of the middle of the screen above the bottom of the openings. */
  middle: number;
  /** Middle of the heading and of each opening's screen along the wall. */
  stops: number[];
  bays: number[];
};

/**
 * Lays out the wall for a screen, so that each opening stands between "roof" and "floor"
 * (0 to 1 down the screen). On wide screens it stands on the right with the text beside it,
 * on upright ones in the middle with the text below.
 */
export function layOut(aspect: number, roof: number, floor: number, gutter: number, tall: boolean): Layout {
  const HEIGHT = 2.2;
  const height = Math.max(HEIGHT / Math.max(0.2, floor - roof), (tall ? 2.3 : 4.3) / aspect);
  const width = height * aspect;
  const spare = floor - roof - HEIGHT / height;
  const middle = (floor - spare / 2 - 0.5) * height;
  const offset = tall ? 0 : (0.5 - gutter) * width - 1.03;
  const first = width / 2 + 0.25;
  const stops = [first];
  for (let i = 0; i < 4; i++) stops.push(stops[i] + width * (i === 0 && !tall ? 0.46 : 1.02));
  return { view: [width, height], middle, stops, bays: stops.slice(1).map((stop) => stop + offset) };
}

/** Where along the wall the middle of the screen is. At -1 the wall is still beside the screen. */
export function alongAt(place: number, { stops, view }: Layout) {
  if (place < 0) return -view[0] / 2 - 0.15 + (stops[0] + view[0] / 2 + 0.15) * (place + 1);
  const index = Math.min(stops.length - 2, Math.floor(place));
  return stops[index] + (stops[index + 1] - stops[index]) * (place - index);
}

/** The view steps back a little between two openings. */
export const stepBack = (place: number) => (place < 1 ? 0 : 0.05 * smooth(0.06, 0.5, Math.abs(place - Math.round(place))));
