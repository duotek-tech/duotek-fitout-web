// The walk along the services wall. Its unit is one step of scrolling, counted from
// the moment the visitor stands still in the last room.
// The section in components/services.tsx is LENGTH steps and one screen tall.

import { smooth } from "../room/timeline";

/**
 * The visitor has this much scrolling to look at the last room. Then the wall slides in by
 * itself, like an automatic door, so that it never stops half way. Scrolling back past the same
 * point sends it away again.
 */
export const ARRIVE = 0.5;
const ARRIVE_SECONDS = 1.15;
/** Where the heading and then openings 01 to 04 stand exactly in their place. */
const STOPS = [0.85, 1.85, 2.7, 3.55, 4.4] as const;
/**
 * Speed of the wall at these places, in openings for one step of scrolling. The wall always follows
 * the scrolling. If it stood still in front of an opening it would have to rush to the next one, and
 * that feels as if the page holds the visitor back. Only at the heading it is slow, because the wall
 * has just slid in there and must cover the whole screen, also a very wide one.
 */
const SPEEDS = [0.05, 0.65, 0.65, 0.65, 0.2] as const;
export const LENGTH = 4.55;

/** How far the wall has slid in, from 0 to 1, a moment after it stood at "before". */
export function arrive(before: number, v: number, seconds: number) {
  const moved = before + (v >= ARRIVE ? seconds : -seconds) / ARRIVE_SECONDS;
  // Someone who scrolls very fast must not see the room or the wall leave the screen.
  return Math.min(1, smooth(0, 0.3, v), Math.max(0, smooth(0.6, 0.9, v), moved));
}

/** Position between the stops: 0 is the heading, 1 to 4 are the openings. */
export function placeAt(v: number) {
  const end = STOPS.length - 1;
  if (v <= STOPS[0]) return Math.max(ARRIVE - STOPS[0], v - STOPS[0]) * SPEEDS[0];
  if (v >= STOPS[end]) {
    // It comes to rest while the page takes over and scrolls on to the next section.
    const spare = LENGTH - STOPS[end];
    const past = Math.min(spare, v - STOPS[end]);
    return end + SPEEDS[end] * past * (1 - past / (2 * spare));
  }
  const i = STOPS.findIndex((stop) => v < stop) - 1;
  const length = STOPS[i + 1] - STOPS[i];
  const t = (v - STOPS[i]) / length;
  // A curve that starts and ends with the speeds above.
  return (
    i +
    t * t * (3 - 2 * t) +
    length * t * (1 - t) * ((1 - t) * SPEEDS[i] - t * SPEEDS[i + 1])
  );
}

/** Text on show: even numbers are texts (0 is the heading), odd numbers the gaps after them. */
export function textAt(v: number) {
  for (let i = 0; i < STOPS.length; i++) {
    if (v < (i ? STOPS[i] - 0.4 : ARRIVE)) return i * 2 - 1;
    if (v <= STOPS[i] + 0.36) return i * 2;
  }
  return STOPS.length * 2 - 2;
}

/** The parts in an opening start to move shortly before it stands in its place. */
export const isAwake = (bay: number, v: number, awake: boolean) => v > STOPS[bay + 1] - (awake ? 0.77 : 0.45);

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
