// The whole room is one timeline. Its unit is one screen height of scrolling.
// The section in components/room.tsx is TRAVEL + 1 screens tall.
export const TRAVEL = 6;

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Scroll ranges in which one stage scans over into the next. */
const WAVES = [
  [1.4, 2.3],
  [2.9, 3.8],
  [4.4, 5.35],
] as const;

/** When each block of copy is on screen: the hero, then stages 01 to 04. */
const COPY = [
  [-1, 0.4],
  [0.75, 1.55],
  [2.1, 3.05],
  [3.6, 4.55],
  [5.1, 99],
] as const;

/** Where the timeline buttons scroll to, and where each of its segments starts and ends. */
export const STOPS = [1.08, 2.58, 4.08, 5.9];
const SEGMENTS = [0.6, 1.85, 3.35, 4.9, 6];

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
export function layersAt(u: number) {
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
  // Between changes the pointer looks through to another stage. The hero shows the
  // finished room, the finished room shows the services behind its surfaces.
  if (u < 0.6) return { from: 0, to: 3, wave: 0, lens: 1 - smooth(0.3, 0.6, u) };
  const start = from === 0 ? 0.6 : WAVES[from - 1][1];
  const end = from < 3 ? WAVES[from][0] : 99;
  const lens = smooth(start, start + 0.2, u) * (1 - smooth(end - 0.2, end, u));
  return { from, to: from < 3 ? from + 1 : 1, wave: 0, lens };
}

type Shot = { at: number; x: number; y: number; zoom: number; dolly: number };

// Where the camera looks (0 to 1 across the picture), how close, and how far it moves in.
// Keep dolly small: depth is estimated, so a large move bends straight edges near objects.
const WIDE: Shot[] = [
  { at: 0, x: 0.5, y: 0.5, zoom: 1.05, dolly: 0 },
  { at: 1.1, x: 0.44, y: 0.52, zoom: 1.13, dolly: 0.03 },
  { at: 2.6, x: 0.52, y: 0.4, zoom: 1.24, dolly: 0.05 },
  { at: 4.1, x: 0.6, y: 0.46, zoom: 1.26, dolly: 0.06 },
  { at: 5.6, x: 0.5, y: 0.5, zoom: 1.04, dolly: 0 },
];
const TALL: Shot[] = [
  { at: 0, x: 0.62, y: 0.5, zoom: 1.02, dolly: 0 },
  { at: 1.1, x: 0.24, y: 0.5, zoom: 1.04, dolly: 0.03 },
  { at: 2.6, x: 0.56, y: 0.46, zoom: 1.12, dolly: 0.05 },
  { at: 4.1, x: 0.66, y: 0.47, zoom: 1.14, dolly: 0.06 },
  { at: 5.6, x: 0.72, y: 0.5, zoom: 1.02, dolly: 0 },
];

export function cameraAt(u: number, tall: boolean) {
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
