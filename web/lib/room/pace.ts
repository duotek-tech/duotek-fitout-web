// Keeps the movement even on every device. It asks the graphics card when it has finished a
// picture. If the card falls behind, the next picture is left out instead of waiting in a queue,
// because a queue shows as a sudden stop. Then the drawing gets smaller until the card keeps up.
// The time between two animation frames says nothing about that: phones that save power show 30
// pictures per second however quick they are.

/** A picture that takes longer than this is late, in milliseconds. */
const LATE = 25;
const LEAST = 0.5;
/** Animation frames that are looked at together. */
const WINDOW = 16;

/**
 * What this device can do, for the scenes that are worked out pixel by pixel (the entrance finds
 * it out, and the services wall starts with it) and for the film of the office. "share" is the
 * size of the drawing, "limit" the largest size that has turned out to be possible.
 */
const loads = { scene: { share: 1, limit: 1 }, film: { share: 1, limit: 1 } };
type Kind = keyof typeof loads;

export function createPace(gl: WebGL2RenderingContext) {
  const waiting: { sync: WebGLSync; since: number }[] = [];
  let kind: Kind = "scene";
  let frames = 0;
  let late = 0;
  let settle = 0; // frames until a change shows
  let good = 0; // frames in a row that came in time
  let raised = 0; // the size before the last attempt to go up
  let half = false; // draw only every second animation frame
  let odd = false;
  let before = 0;
  let gap = 16.7; // between two animation frames
  let lost = 0; // pictures that were never reported as finished

  const measure = (isLate: boolean) => {
    if (settle > 0) {
      settle--;
      return;
    }
    const load = loads[kind];
    frames++;
    good = isLate ? 0 : good + 1;
    if (isLate) late++;
    if (frames >= WINDOW || late > WINDOW / 3) {
      if (late > 1) {
        const part = late / frames;
        // Screens with 120 pictures per second look just as good with 60.
        if (gap < 10 && !half) half = true;
        else if (load.share > LEAST) {
          if (raised) load.limit = load.share = raised;
          else load.share = Math.max(LEAST, load.share * Math.sqrt((1 - part) * 0.85));
        } else half = true;
        raised = 0;
        settle = 8;
      }
      frames = late = 0;
    }
    // After a while without any trouble, try a little more.
    if (good > 300) {
      good = 0;
      raised = 0;
      if (load.share < load.limit) {
        raised = load.share;
        load.share = Math.min(load.limit, load.share * 1.12);
        settle = 4;
      }
    }
  };

  return {
    /** Size of the drawing along one side, from 0.5 to 1. */
    share: (of: Kind) => loads[of].share,
    /** Says what most of the next picture is. */
    use: (next: Kind) => {
      if (next === kind) return;
      kind = next;
      frames = late = good = raised = 0;
      settle = 4;
    },
    /**
     * Call it in every animation frame. It is false if nothing should be drawn this time.
     * "calm" means that only slow, small things move. Half of the pictures are enough for them,
     * which keeps phones cool.
     */
    next: (now: number, calm: boolean) => {
      const passed = now - before;
      before = now;
      if (passed > 250) {
        // The page was not in view.
        waiting.splice(0).forEach(({ sync }) => gl.deleteSync(sync));
      } else if (passed < gap * 1.6) gap += (passed - gap) * 0.1;
      while (waiting.length) {
        const { sync, since } = waiting[0];
        const isDone = gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.SIGNALED;
        if (!isDone && now - since < 600) break;
        if (!isDone) lost++;
        gl.deleteSync(sync);
        waiting.shift();
      }
      const isLate = waiting.length > 0 && now - waiting[0].since > LATE && lost < 3;
      if (!calm) measure(isLate);
      odd = !odd;
      if ((half || (calm && gap < 25)) && odd) return false;
      return !isLate;
    },
    /** Call it after drawing a picture. */
    drawn: (now: number) => {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (sync) waiting.push({ sync, since: now });
      gl.flush();
    },
    dispose: () => waiting.splice(0).forEach(({ sync }) => gl.deleteSync(sync)),
  };
}
