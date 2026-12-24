// One room, four stages side by side. Every stage is a full picture of the room taken from
// the same camera, so the panels only move their edges and the room always lines up.
//
// The unit of scrolling is one screen height. The section is TRAVEL + 1 screens tall.
export const TRAVEL = 5.4;

/** Where a click on a stage scrolls to. */
export const STOPS = [1.3, 2.6, 3.9, 5.3];

/** Share of the room that each stage takes in the hero. The CSS defaults in globals.css match. */
export const HERO = [0.17, 0.19, 0.16, 0.48];

/** Upright screens stack the stages, so all four must fit in the part of the room that shows. */
export const stackedHero = (shown: number) => [shown / 4, shown / 4, shown / 4, 1 - (shown * 3) / 4];

/** Scroll ranges in which one arrangement slides into the next: hero, 01, 02, 03, 04. */
const MOVES = [
  [0.25, 1],
  [1.6, 2.3],
  [2.9, 3.6],
  [4.2, 4.9],
] as const;

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/** Width of each stage, from 0 to 1. The stages not on show stay as slivers at the edges. */
const arrangement = (index: number, sliver: number, hero: number[]) =>
  index === 0 ? hero : hero.map((_, stage) => (stage === index - 1 ? 1 - 3 * sliver : sliver));

export function widthsAt(u: number, sliver: number, hero = HERO) {
  let widths = hero;
  MOVES.forEach(([start, end], index) => {
    if (u <= start) return;
    const t = smooth(start, end, u);
    const next = arrangement(index + 1, sliver, hero);
    widths = arrangement(index, sliver, hero).map((width, stage) => width + (next[stage] - width) * t);
  });
  return widths;
}

/** Gives the stage under the pointer more room and takes it from the others in proportion. */
export function widen(widths: number[], amounts: number[], u: number) {
  const inHero = 1 - smooth(MOVES[0][0], MOVES[0][1], u);
  return widths.map((width, stage) => {
    let result = width;
    amounts.forEach((amount, target) => {
      const goal = Math.max(widths[target], widths[target] + (0.46 - widths[target]) * inHero + 0.07 * (1 - inHero));
      const gain = (goal - widths[target]) * amount;
      result += stage === target ? gain : (-gain * width) / (1 - widths[target]);
    });
    return result;
  });
}

/** Stage whose text is on show: 0 is the hero, 1 to 4 are the stages, -1 is in between. */
export function copyAt(u: number) {
  if (u < 0.8) return 0;
  const ranges = [
    [0.85, 1.75],
    [2.1, 3.05],
    [3.4, 4.35],
    [4.7, 99],
  ];
  const index = ranges.findIndex(([start, end]) => u >= start && u <= end);
  return index + 1 || -1;
}
