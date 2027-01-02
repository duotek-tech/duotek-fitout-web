// The walk through the office as a film that follows the scroll position. The film is made
// from a 3D model, see assets/concepts/office-tour-v1. Its file holds a small table and then
// the H.264 pictures.
//
// Under every picture there is a strip with two small tiles. The first one tells how far away
// everything is, the second one marks the sliding door. With them, lib/room/renderer.ts can
// show the office from any spot between two pictures.
//
// The movement never waits for the decoder or for the network. The pictures come in groups of
// eight, and a group is decoded in this order: 0, 4, 2, 6, 1, 3, 5, 7. Whoever walks quickly, or
// has a slow device, gets only the first one, two or four of them, and the spots in between are
// worked out over a longer distance. As soon as there is time, the others follow.
//
// File: "TOUR", length of the table (4 bytes), the table as JSON, then all pictures: first the
// first pictures of all groups and the whole last group, then the second pictures, and so on. So
// the whole walk is there early and gets finer while the rest arrives. Films without "order" hold
// their pictures one by one.

export type Table = {
  /** Size of a picture with its strip, and of the picture alone. */
  width: number;
  height: number;
  view: [number, number];
  /** Size of a tile. The first one stands at the left end of the strip, the second one beside it. */
  tile: [number, number];
  /** The lens: height of the view at one metre, and where it looks straight ahead (0 to 1 down). */
  lens: number;
  aim: number;
  /**
   * For every picture: the camera's place across and along the office, its turn, how far the
   * sliding door has moved, where along the office that door stands (999 if none is in view),
   * and one divided by the distance of the nearest thing.
   */
  poses: [number, number, number, number, number, number][];
  codec: string;
  /** Decoder settings (avcC), base64. */
  setup: string;
  /** Every how many frames there is a key picture, which can be decoded on its own. */
  group: number;
  order?: number[];
  /** Length of each picture in bytes, in the order of decoding. */
  sizes: number[];
};

type Slot = { texture: WebGLTexture; frame: number };

type Options = {
  /** How many decoded pictures stay in graphics memory: at least two groups and four more. */
  keep: number;
  /** For films without the strip. They can only show the pictures themselves. */
  exact?: boolean;
};

export type Film = ReturnType<typeof createFilm>;

/** Pictures that the decoder may work on at the same time. */
const BUSY = 5;
/** Some decoders hold the newest pictures back until more follow. After this time we ask for them. */
const PATIENCE = 60;
/** More pictures per second than this make no difference to the eye. */
const ENOUGH = 120;

/**
 * True if the browser can decode the films. Ask this before anything else: a browser without H.264
 * then shows the pictures at once, and neither starts the graphics card nor loads a film.
 */
export const canPlay = () =>
  typeof VideoDecoder !== "undefined" &&
  typeof EncodedVideoChunk !== "undefined" &&
  document.createElement("video").canPlayType('video/mp4; codecs="avc1.640028"') !== "";

export function createFilm(gl: WebGL2RenderingContext, url: string, { keep, exact = false }: Options, onError: (error: unknown) => void) {
  const abort = new AbortController();
  const slots: Slot[] = [];
  let table: Table | undefined;
  // A "serial" is the place of a picture in the order of decoding, a "frame" its place in the walk.
  const frames: number[] = []; // by serial
  const serials: number[] = []; // by frame
  const pictures: Uint8Array[] = []; // by serial, as far as they have arrived
  let decoder: VideoDecoder | undefined;
  let faults = 0;
  const pending = new Map<number, number>(); // what the decoder works on: time stamp and frame
  let stamp = 0;
  let next = -1; // the serial that the decoder can take next
  let wished: number[] = []; // serials, the most urgent first
  let wanted = 0; // the position
  let speed = 0; // frames per second, negative on the way back
  let stride = 1; // every how many frames a picture is decoded: 1, 2, 4 or 8
  let asked = 0; // when seek() was last called
  let moved = 0; // when the decoder last delivered a picture
  let each = 8; // milliseconds that the decoder needs for a picture
  let handing = 1; // milliseconds to hand one over to the graphics card, which holds up the page
  let busy = false; // it had more to do after the last picture
  let holds = false; // it holds pictures back until more follow
  let closed = false;

  const fail = (error: unknown) => {
    if (closed) return;
    dispose();
    onError(error);
  };

  const find = (frame: number) => slots.find((slot) => slot.frame === frame);

  const addSlot = (frame: number) => {
    const slot = { texture: gl.createTexture()!, frame };
    gl.bindTexture(gl.TEXTURE_2D, slot.texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    slots.push(slot);
    return slot;
  };

  /** The slot whose picture can go for this one: far away, and nobody asks for it now. */
  const freeSlot = (frame: number) => {
    // What lies behind the visitor is needed less than what comes.
    const distance = (at: number) => Math.abs(at - wanted) * ((at - wanted) * speed < 0 ? 2 : 1);
    const isWished = (at: number) => wished.includes(serials[at]);
    let far: Slot | undefined;
    for (const slot of slots) if (!isWished(slot.frame) && (!far || distance(slot.frame) > distance(far.frame))) far = slot;
    return far && (isWished(frame) || distance(frame) < distance(far.frame)) ? far : undefined;
  };

  const store = (picture: VideoFrame) => {
    const frame = pending.get(picture.timestamp);
    const now = performance.now();
    pending.delete(picture.timestamp);
    if (busy) each += (Math.min(60, now - moved) - each) * 0.1;
    busy = pending.size > 0;
    moved = now;
    if (!closed && frame !== undefined && !find(frame)) {
      gl.activeTexture(gl.TEXTURE0);
      const slot = slots.length < keep ? addSlot(frame) : freeSlot(frame);
      if (slot) {
        gl.bindTexture(gl.TEXTURE_2D, slot.texture);
        try {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
        } catch (error) {
          fail(error);
        }
        slot.frame = frame;
        handing += (Math.min(40, performance.now() - now) - handing) * 0.1;
      }
    }
    picture.close();
  };

  /** Asks for everything that the decoder still holds. Afterwards it needs a key picture again. */
  const push = () => {
    if (!decoder) return;
    const sent = [...pending.keys()];
    next = -1;
    moved = performance.now();
    decoder.flush().then(() => sent.forEach((time) => pending.delete(time)), () => {});
  };

  const setUp = () => {
    if (!table) return;
    const own = new VideoDecoder({
      output: store,
      error: (error) => {
        // Browsers take a decoder away when the page has been in the background. Get a new one.
        if (own !== decoder || closed) return;
        if (++faults > 5) fail(error);
        else setUp();
      },
    });
    decoder = own;
    pending.clear();
    next = -1;
    decoder.configure({
      codec: table.codec,
      codedWidth: table.width,
      codedHeight: table.height,
      description: Uint8Array.from(atob(table.setup), (letter) => letter.charCodeAt(0)),
      optimizeForLatency: true,
    });
  };

  const load = async () => {
    const response = await fetch(url, { signal: abort.signal });
    if (!response.ok || !response.body) throw new Error(`${response.status} for ${url}`);
    const reader = response.body.getReader();
    const parts: Uint8Array[] = [];
    let held = 0; // bytes in "parts"
    let queue: number[] = []; // serials in the order of the file
    let count = 0;
    /** Takes bytes from the front of what has arrived. */
    const take = (length: number) => {
      const result = new Uint8Array(length);
      let at = 0;
      while (at < length) {
        const part = parts[0].subarray(0, length - at);
        result.set(part, at);
        at += part.length;
        if (part.length === parts[0].length) parts.shift();
        else parts[0] = parts[0].subarray(part.length);
      }
      held -= length;
      return result;
    };
    let head = 0; // length of the table
    for (;;) {
      const { done, value } = await reader.read();
      if (done || closed) break;
      parts.push(value);
      held += value.length;
      if (!head) {
        if (held < 8) continue;
        head = new DataView(take(8).buffer).getUint32(4);
      }
      if (!table) {
        if (held < head) continue;
        const read = JSON.parse(new TextDecoder().decode(take(head))) as Table;
        const { codec, width, height, group, order = Array.from({ length: group }, (_, place) => place), sizes } = read;
        const { supported } = await VideoDecoder.isConfigSupported({ codec, codedWidth: width, codedHeight: height });
        if (!supported) throw new Error(`${codec} is not supported`);
        if (closed) return;
        for (let start = 0; start < sizes.length; start += group) {
          for (const place of order) if (start + place < sizes.length) frames.push(start + place);
        }
        frames.forEach((frame, serial) => (serials[frame] = serial));
        queue = sizes.map((_, serial) => serial);
        const final = Math.floor((sizes.length - 1) / group) * group;
        const layer = (serial: number) => (serial < final ? serial % group : 0);
        if (read.order) queue.sort((a, b) => layer(a) - layer(b) || a - b);
        table = read;
        setUp();
      }
      for (; count < queue.length && held >= table.sizes[queue[count]]; count++) pictures[queue[count]] = take(table.sizes[queue[count]]);
    }
    if (!closed && count !== table?.sizes.length) throw new Error(`${url} is not complete`);
  };

  /** The first serial of the group around a frame. */
  const groupOf = (frame: number, group: number) => Math.floor(frame / group) * group;

  /** Every how many frames a picture is needed, for what this device can do and what has arrived. */
  const choose = (position: number, { group, sizes }: Table) => {
    if (exact) return 1;
    const start = groupOf(position, group);
    const hasArrived = (count: number) =>
      [start, start + group].every((first) => first >= sizes.length || pictures[Math.min(first + count, sizes.length) - 1] !== undefined);
    // Pictures per second. Handing them over may take a third of the time at most.
    const able = 1000 / Math.max(4, each, handing * 3);
    for (let step = 1; step < group; step *= 2) {
      // Go back to more pictures only when that is easy, so that it does not change all the time.
      const most = step < stride ? Math.min(able * 0.5, ENOUGH * 0.8) : Math.min(able * 0.75, ENOUGH);
      if (Math.abs(speed) / step <= most && hasArrived(group / step)) return step;
    }
    return group;
  };

  /** What should be decoded for a position, the most urgent first. */
  const wishes = (position: number, { group, sizes }: Table) => {
    const list: number[] = [];
    const add = (first: number, count: number) => {
      for (let serial = Math.max(0, first); serial < Math.min(first + count, sizes.length); serial++) {
        if (first >= 0 && list.length < keep - 1 && !list.includes(serial)) list.push(serial);
      }
    };
    const start = groupOf(position, group);
    const before = Math.floor(position / stride) * stride;
    for (const frame of [before, before + stride]) if (frame < sizes.length) add(serials[frame], 1);
    if (Math.abs(speed) < 8) {
      // While the visitor stands still, get ready for both directions.
      const near = position - start < group / 2 ? -group : group;
      add(start, group);
      add(start + near, group);
      add(start - near, 2);
    } else {
      const way = speed < 0 ? -group : group;
      const count = group / stride;
      for (let k = 0; k < (count > 4 ? 2 : 5); k++) add(start + k * way, count);
      if (count > 4) add(start + 2 * way, 1);
    }
    return list;
  };

  /** Sends the pictures around a position to the decoder. Call it for every picture on the screen. */
  const seek = (position: number) => {
    const now = performance.now();
    const passed = Math.max(1, now - asked);
    const quick = Math.min(900, Math.max(-900, ((position - wanted) * 1000) / passed));
    wanted = position;
    asked = now;
    // Notice a quick start at once, and a stop a little later.
    speed = passed > 250 ? 0 : speed + (quick - speed) * (1 - Math.exp(-passed / (Math.abs(quick) > Math.abs(speed) ? 25 : 100)));
    if (!table || !decoder || closed) return;
    stride = choose(position, table);
    wished = wishes(position, table);

    if (pending.size > 0 && decoder.decodeQueueSize === 0 && now - moved > PATIENCE) {
      holds = true;
      push();
      return;
    }
    const { group } = table;
    // A decoder that holds pictures back must get a whole group at once.
    const most = holds ? group + 1 : BUSY;
    const working = new Set(pending.values());
    let isDone = true;
    for (const serial of wished) {
      const frame = frames[serial];
      if (pictures[serial] === undefined || working.has(frame) || find(frame)) continue;
      const start = serial - (serial % group);
      if (next < start || next > serial) next = start;
      if (pending.size === 0) moved = now;
      for (; next <= serial && pending.size < most; next++) {
        const timestamp = ++stamp * 1000;
        decoder.decode(new EncodedVideoChunk({ type: next % group === 0 ? "key" : "delta", timestamp, data: pictures[next] }));
        pending.set(timestamp, frames[next]);
      }
      if (next <= serial) {
        isDone = false;
        break;
      }
    }
    if (holds && isDone && pending.size > 0) push();
  };

  /**
   * The two nearest pictures before and after a position, and how much of the second one to show.
   * "position" is where the visitor can stand with them. That is the wanted position, unless the
   * pictures around it are not decoded yet.
   */
  const at = (position: number) => {
    let a: Slot | undefined;
    let b: Slot | undefined;
    for (const slot of slots) {
      if (slot.frame <= position && (!a || slot.frame > a.frame)) a = slot;
      if (slot.frame > position && (!b || slot.frame < b.frame)) b = slot;
    }
    const most = exact ? 1 : (table?.group ?? 1);
    if (a && b && b.frame - a.frame <= most) return { a, b, mix: (position - a.frame) / (b.frame - a.frame), position };
    const near = !a ? b : !b ? a : position - a.frame <= b.frame - position ? a : b;
    // One picture alone can be entered for a few steps, but behind it there is nothing to see.
    return near && { a: near, b: near, mix: 0, position: Math.min(near.frame + 3, Math.max(near.frame - 1.2, position)) };
  };

  /** Gives most of the graphics memory back while the film is out of view. */
  const rest = () => {
    if (slots.length <= 3) return;
    slots.sort((a, b) => Math.abs(a.frame - wanted) - Math.abs(b.frame - wanted));
    slots.splice(3).forEach((slot) => gl.deleteTexture(slot.texture));
  };

  const dispose = () => {
    closed = true;
    abort.abort();
    if (decoder && decoder.state !== "closed") decoder.close();
    slots.forEach((slot) => gl.deleteTexture(slot.texture));
    slots.length = 0;
  };

  load().catch((error) => {
    if (!closed) fail(error);
  });

  return {
    seek,
    at,
    rest,
    /** True once the office can be shown at this frame. */
    has: (frame: number) => {
      if (!table) return false;
      const { group, sizes } = table;
      const start = groupOf(Math.min(frame, sizes.length - 1), group);
      return [start, start + group].every((first) => first >= sizes.length || pictures[first] !== undefined);
    },
    table: () => table,
    dispose,
  };
}
