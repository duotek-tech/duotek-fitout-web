import { type DoorFrame, OPENING } from "./door";
import track from "@/public/tour/track.json";

// One walk: through the front doors, across the reception, and on through the office. The unit
// of "u" is one step of scrolling, see stepLength() in pinned.ts. The section in components/room.tsx is
// TRAVEL + 1 steps and one screen tall. "Place" is the distance walked, in metres from the front doors.

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

type Key = readonly [at: number, value: number];

/** A smooth line through the keys that never goes back. The slopes at both ends are given. */
function curve(keys: readonly Key[], at: number, first: number, last = 0) {
  const end = keys.length - 1;
  if (at <= keys[0][0]) return keys[0][1];
  if (at >= keys[end][0]) return keys[end][1];
  const rise = (i: number) => (keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]);
  const slope = (i: number) => {
    if (i === 0) return first;
    if (i === end) return last;
    return (2 * rise(i - 1) * rise(i)) / (rise(i - 1) + rise(i));
  };
  const i = keys.findIndex(([next]) => at <= next) - 1;
  const length = keys[i + 1][0] - keys[i][0];
  const t = (at - keys[i][0]) / length;
  return (
    keys[i][1] * (1 + 2 * t) * (1 - t) ** 2 +
    keys[i + 1][1] * t * t * (3 - 2 * t) +
    length * (slope(i) * t * (1 - t) ** 2 + slope(i + 1) * t * t * (t - 1))
  );
}

const THRESHOLD = 0.85; // just before the front doors
const NEAR = 1; // and the distance to them there
const BEYOND = 1.5;
/** Seconds of walking are short where there is little to see, and longer in every room. */
const WALK: readonly Key[] = [
  [THRESHOLD, -NEAR],
  [1.25, 1.9],
  [1.7, 4.6],
  [2.1, 7.7],
  [2.55, 10],
  [2.85, 10.9],
  [3.45, 15.4],
  [3.8, 17.1],
  [4.4, 21.8],
  [4.75, 23.3],
  [5.05, 24.5],
  [5.7, 28.2],
  [6.15, track.finish],
];

/** The whole walk, and the moment the visitor reaches the glass doors of the office. */
export const TRAVEL = 6.15;
export const LEAD = 2.1;
/** The header steps aside while the visitor walks. */
export const DOORWAY = 0.16;
/** The front doors open by themselves near the start, and at the latest while the visitor scrolls. */
export const openAt = (u: number) => smooth(0.16, 0.5, u);

/** When each text is on show: the hero, then the sign of each room. */
const COPY = [
  [-1, 0.08],
  [1.15, 1.9],
  [2.3, 2.95],
  [3.2, 3.95],
  [4.5, 5.2],
  [5.68, 99],
] as const;

/** Even numbers are texts (0 is the hero, 2 the first room). Odd numbers are the gaps after them. */
export function phaseAt(u: number) {
  for (let i = 0; i < COPY.length; i++) {
    if (u < COPY[i][0]) return i * 2 - 1;
    if (u <= COPY[i][1]) return i * 2;
  }
  return COPY.length * 2 - 2;
}

/** Below this width to height ratio the upright film is used. */
export const TALL = 0.9;

/** How the film was taken: height of the view at one metre, and where it looks straight ahead. */
const shot = (aspect: number) => (aspect < TALL ? track.tall : track.wide);
/** The same lens on this screen, a little closer so that the picture always fills it. */
const lensFor = (aspect: number) => {
  const { lens, width, height } = shot(aspect);
  return Math.min(lens, (lens * width) / height / aspect) * 0.985;
};

/** The film frame that was taken at a place. The track holds the place of every eighth frame. */
export function frameAt(place: number, aspect: number) {
  const { places, step, frames } = shot(aspect);
  if (place <= places[0]) return 0;
  const next = places.findIndex((value) => value > place);
  if (next === -1) return frames - 1;
  return Math.min(frames - 1, (next - 1 + (place - places[next - 1]) / (places[next] - places[next - 1])) * step);
}

const LENS = 0.83; // height of the view at one metre in front of the doors, close to a 40 mm lens
const EYE = 1.6;

/**
 * Where the visitor stands. The first view leaves space for the headline: to the left of the
 * doors on wide screens and below them on upright ones, where the doors stand between "roof"
 * and "floor" (0 to 1 down the screen). On very small ones they stand to the right of "beside".
 */
export function standAt(
  u: number,
  aspect: number,
  roof: number,
  floor: number,
  beside: number,
): Pick<DoorFrame, "eye" | "aim" | "lens"> & { place: number } {
  const tall = aspect < TALL;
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
  const speed = (-(NEAR + BEYOND) * Math.log(ratio) * 1.55) / (THRESHOLD - 0.05);
  const place = u <= THRESHOLD ? BEYOND - (start + BEYOND) * Math.pow(ratio, walk) : curve(WALK, u, speed);

  const eye: DoorFrame["eye"] = [(0.5 - column) * width * (1 - smooth(0, 0.62, walk)), EYE, -place];
  const aim: DoorFrame["aim"] = [0.5, mix(ground - EYE / height, track.aim, smooth(0.1, 0.9, walk))];
  return { eye, aim, lens: mix(LENS, lensFor(aspect), smooth(0.25, 1.15, u)), place };
}

/** True until the frame of the front doors has passed the edges of the screen. */
export function atEntrance(place: number, aspect: number) {
  const lens = lensFor(aspect);
  const gone = Math.min((2 * OPENING.half) / (lens * aspect), (OPENING.height - EYE) / (lens * track.aim), EYE / (lens * (1 - track.aim)));
  return OPENING.depth - place > gone * 0.94;
}

/**
 * The part of the film that fills the screen: its centre and its size, from 0 to 1. Both are
 * seen from the same spot, so the reception stands still behind the frame of the front doors.
 */
export function partAt(view: Pick<DoorFrame, "eye" | "aim" | "lens">, aspect: number) {
  const { lens, width, height, places } = shot(aspect);
  // Before the film starts, the reception is still further away. Its back wall keeps the right size.
  const early = Math.max(0, places[0] + view.eye[2]);
  const wall = Math.max(8, BACK_WALL + view.eye[2] - early);
  const near = 1 + early / wall;
  const size = [(view.lens * aspect * near) / ((lens * width) / height), (view.lens * near) / lens];
  // Leaning turns the view a little, as if it stayed on the back wall, or inside on something eight metres away.
  const turn = (1 - lean(view.eye[2])) / wall;
  const slip = [(view.eye[0] * turn) / ((lens * width) / height), (-(view.eye[1] - EYE) * turn) / lens];
  return {
    size,
    center: [0.5 + (0.5 - view.aim[0]) * size[0] + slip[0], track.aim + (0.5 - view.aim[1]) * size[1] + slip[1]],
  };
}

/** Where the wall behind the reception desk stands, in metres from the front doors. */
const BACK_WALL = 9.1;
/**
 * How much of the leaning is a real step to the side: a little inside. In front of the doors the
 * visitor stands far beside the walk. A picture that is moved so much would tear at thin lamps and
 * frames, so there it stays whole.
 */
const lean = (z: number) => 0.15 * smooth(-1.5, 0.3, -z);
/** The step to the right of the walk and above it, in metres. */
export const stepAt = ({ eye }: Pick<DoorFrame, "eye">): [number, number] => [
  eye[0] * lean(eye[2]),
  (eye[1] - EYE) * lean(eye[2]),
];

/**
 * The walk after the card reader is pressed: the scroll position for a time from 0 to 1.
 * It starts slowly at the doors and comes to rest in the last room.
 */
const PACE: readonly Key[] = [
  [0, 0],
  [0.15, THRESHOLD],
  [0.4, LEAD],
  [0.57, 3.3],
  [0.72, 4.3],
  [0.85, 5.2],
  [1, TRAVEL],
];
export const walkAt = (time: number) => curve(PACE, time, 1.5);
