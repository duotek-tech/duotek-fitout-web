import { type DoorFrame, HALL, SECOND } from "./door";

// The entrance and the room are one timeline. Its unit is one screen height of scrolling.
// The section in components/room.tsx is TRAVEL + 1 screens tall.

/** The walk in: front doors, hallway, second doors. Everything after it is counted from here. */
export const LEAD = 2.9;
export const TRAVEL = LEAD + 6;
/** The header steps aside while the visitor walks in. */
export const DOORWAY = [0.16, LEAD - 0.1] as const;
/** When the second doors start to open. */
export const SENSOR = LEAD - 1.2;

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Scroll ranges, counted from LEAD, in which one stage changes into the next. */
const WAVES = [
  [1.4, 2.3],
  [2.9, 3.8],
  [4.4, 5.35],
] as const;

/** When each block of copy is on screen: the hero, then stages 01 to 04. */
const COPY = [
  [-1, 0.1],
  [LEAD + 0.35, LEAD + 1.55],
  [LEAD + 2.1, LEAD + 3.05],
  [LEAD + 3.6, LEAD + 4.55],
  [LEAD + 5.1, 99],
] as const;

/** Where the timeline buttons scroll to, and where each of its segments starts and ends. */
export const STOPS = [0.95, 2.58, 4.08, 5.9].map((stop) => LEAD + stop);
const SEGMENTS = [0.2, 1.85, 3.35, 4.9, 6].map((edge) => LEAD + edge);

/**
 * Even numbers are copy blocks (0 is the hero, 2 is stage 01 and so on).
 * Odd numbers are the gaps between them.
 */
export function phaseAt(u: number) {
  for (let i = 0; i < COPY.length; i++) {
    if (u < COPY[i][0]) return i * 2 - 1;
    if (u <= COPY[i][1]) return i * 2;
  }
  return COPY.length * 2 - 2;
}

export const segmentFill = (index: number, u: number) =>
  clamp((u - SEGMENTS[index]) / (SEGMENTS[index + 1] - SEGMENTS[index]));

/** Stage on show, the stage behind it, and how far the change has got. */
export function layersAt(position: number) {
  const u = position - LEAD;
  let from = 0;
  for (let i = 0; i < WAVES.length; i++) {
    const [start, end] = WAVES[i];
    if (u >= end) {
      from = i + 1;
      continue;
    }
    if (u > start) return { from: i, to: i + 1, wave: (u - start) / (end - start), lens: 0 };
    break;
  }
  // Between changes the pointer looks through to another stage. The finished room shows
  // the services behind its surfaces.
  const start = from === 0 ? 0.4 : WAVES[from - 1][1];
  const end = from < 3 ? WAVES[from][0] : 99;
  const lens = smooth(start, start + 0.2, u) * (1 - smooth(end - 0.2, end, u));
  return { from, to: from < 3 ? from + 1 : 1, wave: 0, lens };
}

/** How close the room is when the visitor has just come in. */
const ARRIVAL = 1.14;

type Shot = { at: number; x: number; y: number; zoom: number; dolly: number };

// Where the camera looks (0 to 1 across the picture), how close, and how far it moves in.
// Keep dolly small: depth is estimated, so a large move bends straight edges near objects.
const WIDE: Shot[] = [
  { at: 0, x: 0.655, y: 0.47, zoom: ARRIVAL, dolly: 0 },
  { at: 1, x: 0.44, y: 0.52, zoom: 1.17, dolly: 0.03 },
  { at: 2.6, x: 0.52, y: 0.4, zoom: 1.24, dolly: 0.05 },
  { at: 4.1, x: 0.6, y: 0.46, zoom: 1.26, dolly: 0.06 },
  { at: 5.6, x: 0.5, y: 0.5, zoom: 1.04, dolly: 0 },
];
const TALL: Shot[] = [
  { at: 0, x: 0.655, y: 0.47, zoom: ARRIVAL, dolly: 0 },
  { at: 1, x: 0.24, y: 0.5, zoom: 1.04, dolly: 0.03 },
  { at: 2.6, x: 0.56, y: 0.46, zoom: 1.12, dolly: 0.05 },
  { at: 4.1, x: 0.66, y: 0.47, zoom: 1.14, dolly: 0.06 },
  { at: 5.6, x: 0.72, y: 0.5, zoom: 1.02, dolly: 0 },
];

export function cameraAt(position: number, tall: boolean) {
  const u = Math.max(0, position - LEAD);
  const shots = tall ? TALL : WIDE;
  const next = shots.findIndex((shot) => shot.at > u);
  if (next === -1) return shots[shots.length - 1];
  if (next === 0) return shots[0];
  const a = shots[next - 1];
  const b = shots[next];
  const t = smooth(a.at, b.at, u);
  const mix = (key: "x" | "y" | "zoom" | "dolly") => a[key] + (b[key] - a[key]) * t;
  return { x: mix("x"), y: mix("y"), zoom: mix("zoom"), dolly: mix("dolly") };
}

const LENS = 0.83; // height of the view at one metre, close to a 40 mm lens
const EYE = 1.6;
const ROOM_DEPTH = 10; // how far behind the second doors the room picture seems to be
const THRESHOLD = 1.05; // scroll position just before the front doors
const NEAR = 1; // and the distance to them there
const BEYOND = 1.5;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Where the visitor stands on the way in, and how large the room looks through the second
 * doors. The first view leaves space for the headline: to the left of the doors on wide
 * screens and below them on upright ones, where the doors stand between "roof" and "floor"
 * (0 to 1 down the screen). On very small ones they stand to the right of "beside".
 */
export function doorAt(
  u: number,
  aspect: number,
  roof: number,
  floor: number,
  beside: number,
): Pick<DoorFrame, "eye" | "aim" | "lens"> & { zoom: number } {
  const tall = aspect < 0.9;
  // Height of the wall that is in view at the start, in metres.
  const height = tall ? Math.max(3.4 / aspect, 3.25 / Math.max(0.15, floor - roof)) : Math.max(4.7, 6.4 / aspect);
  const width = height * aspect;
  const ground = tall ? floor : 0.9;
  const column = tall ? (beside ? beside + 1.22 / width : 0.5 - 0.2 / width) : Math.min(0.72, 0.98 - 1.6 / width);
  const start = height / LENS;

  // Outside: a slow start, then steady steps towards a point a little behind the doors.
  const t = clamp((u - 0.05) / (THRESHOLD - 0.05));
  const walk = 0.45 * t + 0.55 * t * t;
  const ratio = (NEAR + BEYOND) / (start + BEYOND);
  // Inside: keep that speed through the hallway and slow down for the second doors. The walk
  // ends where their frame has just passed the edges of the screen.
  const last = Math.max(
    0.3,
    (Math.min(SECOND.half / aspect, (SECOND.height - EYE) * 1.06, EYE * 0.94) * 2 * 0.94) / LENS - SECOND.depth,
  );
  const s = clamp((u - THRESHOLD) / (LEAD - THRESHOLD));
  const pace = ((NEAR + BEYOND) * Math.log(ratio) * 1.55 * (LEAD - THRESHOLD)) / (THRESHOLD - 0.05);
  const z =
    s === 0
      ? (start + BEYOND) * Math.pow(ratio, walk) - BEYOND
      : mix(NEAR, last - HALL.end, s * s * (3 - 2 * s)) + pace * s * (1 - s) ** 2 + 2.4 * s * s * (1 - s);

  const eye: DoorFrame["eye"] = [(0.5 - column) * width * (1 - smooth(0, 0.62, walk)), EYE, z];
  const aim: DoorFrame["aim"] = [0.5, mix(ground - EYE / height, 0.47, smooth(0.1, 0.9, walk))];
  // A slightly wider view makes the hallway feel taller, most of all on upright screens.
  const wide = smooth(0.35, THRESHOLD + 0.35, u) * (1 - smooth(LEAD - 0.9, LEAD - 0.1, u));
  const lens = mix(LENS, tall ? 1.02 : 0.95, wide);
  return { eye, aim, lens, zoom: (ARRIVAL * (ROOM_DEPTH + last)) / (ROOM_DEPTH + z + HALL.end) };
}

/**
 * The walk after the card reader is pressed: time (0 to 1), scroll position, and speed there.
 * Outside, then a longer moment in the hallway, then into the room.
 */
const STEPS = [
  [0, 0, 0],
  [0.36, THRESHOLD, 3.4],
  [0.8, LEAD - 0.15, 4.6],
  [1, STOPS[0], 0],
] as const;

export function walkAt(time: number) {
  const index = STEPS.findIndex(([end], step) => step > 0 && time <= end);
  if (index < 1) return STOPS[0];
  const [t0, u0, v0] = STEPS[index - 1];
  const [t1, u1, v1] = STEPS[index];
  const length = t1 - t0;
  const s = (time - t0) / length;
  return mix(u0, u1, s * s * (3 - 2 * s)) + length * s * (1 - s) * (v0 * (1 - s) - v1 * s);
}

/** The doors open by themselves. These keep them ahead of a visitor who scrolls fast. */
export const openAt = (u: number) => smooth(0.2, 0.62, u);
export const secondAt = (u: number) => smooth(SENSOR + 0.15, LEAD - 0.42, u);
