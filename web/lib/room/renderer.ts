// Draws the whole walk on one WebGL2 canvas: the film of the office from lib/tour/film.ts,
// and in front of it the entrance, hallway and glass doors from door.ts.

import { createFilm } from "../tour/film";
import { createDoor, type DoorFrame, HALL, onScreen, SECOND } from "./door";
import { createPace } from "./pace";
import { createPrograms, type Program } from "./programs";

// Two pictures of the film are moved to the exact spot where the visitor stands, between the
// places where they were taken. So the office stays sharp and steady at any speed.
const OFFICE = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D uA, uB;
uniform vec2 uCenter, uSize, uTexel, uTile;
uniform vec4 uLens;                  // width and height of the view at one metre, aim, share of the picture above the strip
uniform vec2 uTurnA, uTurnB;         // from the visitor to the picture's camera: cosine and sine of the turn,
uniform vec3 uStepA, uStepB;         // the step,
uniform vec3 uDoorA, uDoorB;         // how far the sliding door has moved in between,
uniform vec2 uPlaneA, uPlaneB;       // and where it stands
uniform float uClosestA, uClosestB;  // one divided by the distance of the nearest thing in the picture
uniform float uMix, uSharp, uTime;   // how much of the second picture to show, 0 to 0.5
uniform bool uApart;                 // the two pictures are not neighbours


float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 toPicture(vec2 q){ return vec2(q.x / uLens.x + .5, uLens.z - q.y / uLens.y); }
vec4 strip(sampler2D film, vec2 q, float tile){ return texture(film, clamp(toPicture(q), .004, .996) * uTile + vec2(tile * uTile.x, uLens.w)); }
/** One divided by the distance of what the picture shows at a point. */
float nearness(sampler2D film, vec2 q){ float n = strip(film, q, 0.).g; return n * n / .35; }

/**
 * Finds the point of a picture that the visitor sees along a ray. The third number is one divided
 * by the visitor's distance to it, the last one tells how sure that is.
 */
vec4 look(sampler2D film, vec2 ray, vec2 turn, vec3 move, vec3 door, vec2 plane, float closest){
  vec3 r = vec3(turn.x * ray.x + turn.y, ray.y, turn.x - turn.y * ray.x); float scale = r.z; r /= r.z;
  // First the door: it is flat, so its distance is known everywhere.
  vec2 q = r.xy, p; vec3 t = move + door; float near = 0.;
  for (int i = 0; i < 3; i++) { near = plane.x + plane.y * q.x; q = r.xy * (1. - t.z * near) + t.xy * near; }
  p = toPicture(q);
  bool slides = dot(door, door) > 1e-8;
  vec4 leaf = vec4(0.);
  if (near > .05 && near < 3. && all(greaterThan(p, vec2(0.))) && all(lessThan(p, vec2(1.))) && strip(film, q, 1.).g > .5) {
    leaf = vec4(p, scale * near / max(1. - t.z * near, .01), 1.);
    if (!slides) return leaf;
  }
  // Then everything else. On the way along the ray, its point in the picture moves on a straight line.
  vec2 way = move.xy - move.z * r.xy;
  float sure = 1.;
  if (uApart) {
    // Walk along the ray and take the first thing that it meets, also if that is a narrow post.
    float shrink = clamp(1. - .05 / max(length(way), 1e-4), .5, .76), n = closest, before = 9., free = 0.;
    near = 0.; sure = 0.;
    for (int i = 0; i < 14 && n > .015; i++) {
      float after = n * shrink, h = nearness(film, r.xy + way * n);
      if (h >= after && h <= before) {
        float h2 = nearness(film, r.xy + way * h), gap = h - n, slope = abs(gap) < 1e-3 ? 0. : (h2 - h) / gap;
        if (abs(slope) < .9) {
          float hit = h + (h2 - h) / (1. - slope), error = abs(nearness(film, r.xy + way * hit) - hit);
          if (error < .02 * hit + .004) { near = hit; sure = 1.; break; }
        }
      }
      if (h < n) free = n;
      before = n; n = after;
    }
    if (sure < .5) {
      near = free;   // hidden in this picture: take what is seen just beside it
      if (free == before) { for (int i = 0; i < 2; i++) near = nearness(film, r.xy + way * near); sure = 1.; }   // or very far away
    }
  } else {
    near = 0.;
    for (int i = 0; i < 3; i++) near = nearness(film, r.xy + way * near);
  }
  q = r.xy + way * near; p = toPicture(q);
  // The sliding door may hide that point in the picture. And something may stand in front of the door.
  if (slides && strip(film, q, 1.).g > .5) sure = 0.;
  vec4 found = vec4(p, scale * near / max(1. - move.z * near, .01), sure);
  return leaf.z > found.z * sure * 1.02 ? leaf : found;
}
float inside(vec4 p){ vec2 d = min(p.xy, 1. - p.xy); return smoothstep(0., .006, min(d.x, d.y)) * p.w; }
vec3 colour(sampler2D film, vec2 p){
  vec2 uv = vec2(p.x, p.y * uLens.w), low = uTexel * 1.5, high = vec2(1., uLens.w) - uTexel * 3.;
  vec3 c = texture(film, clamp(uv, low, high)).rgb;
  // The film has fewer pixels than most screens. This keeps its edges crisp.
  vec3 soft = (texture(film, clamp(uv + vec2(uTexel.x, 0.), low, high)).rgb + texture(film, clamp(uv - vec2(uTexel.x, 0.), low, high)).rgb
    + texture(film, clamp(uv + vec2(0., uTexel.y), low, high)).rgb + texture(film, clamp(uv - vec2(0., uTexel.y), low, high)).rgb) / 4.;
  return clamp(c + (c - soft) * uSharp, min(c, soft) - .03, max(c, soft) + .03);
}
void main(){
  vec2 uv = uCenter + (v - .5) * uSize, ray = vec2((uv.x - .5) * uLens.x, (uLens.z - uv.y) * uLens.y);
  vec4 a = look(uA, ray, uTurnA, uStepA, uDoorA, uPlaneA, uClosestA);
  float one = inside(a), part = 0.;
  vec3 c = vec3(0.);
  // The second picture is needed half way, and where something hides the spot in the first one:
  // near the edges of the screen and beside the door.
  if (uMix > 0. || one < .99) {
    vec4 b = look(uB, ray, uTurnB, uStepB, uDoorB, uPlaneB, uClosestB);
    float two = inside(b);
    if (uApart) {
      if (max(one, two) < .5) { one = step(a.z, b.z); two = 1. - one; }   // a gap: what is further away fills it
      else if (min(one, two) > .5) {
        // Both have found something. What is nearer hides the other.
        float differ = (b.z - a.z) / max(max(a.z, b.z), .02);
        one *= 1. - smoothstep(.05, .1, differ); two *= 1. - smoothstep(.05, .1, -differ);
      }
    }
    float second = max(uMix, .002) * (two + 1e-3);
    part = second / (second + (1. - uMix) * (one + 1e-3));
    if (part > .004) c = colour(uB, b.xy) * part; else part = 0.;
  }
  if (part < .996) c += colour(uA, a.xy) * (1. - part);
  else c /= part;
  // The same fine grain as in the hallway.
  c += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * .016;
  o = vec4(c, 1.);
}`;

export type Frame = {
  /** Position in the film. */
  film: number;
  /** The part of the film that fills the screen. */
  part: { center: number[]; size: number[] };
  /** How far the visitor leans to the right of the walk and above it, in metres. */
  step: [number, number];
  time: number;
  /** The visitor is not walking, so there is time for the best picture. */
  stands: boolean;
  /** The entrance and the hallway, until the visitor has left them. */
  door?: DoorFrame;
};

export type Sources = {
  light: string;
  hall: string;
  /** A tiny picture of the office, seen through the ribbed glass. */
  glimpse: string;
  /** The cushions and plants of the lobby in the hallway. */
  lobby: string;
  /** The name above the glass doors. */
  sign: string;
  film: string;
  /** How many decoded film frames to keep. */
  keep: number;
};

export function createRoomRenderer(canvas: HTMLCanvasElement, sources: Sources, onError: (error: unknown) => void) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;

  const programs = createPrograms(gl);
  const pace = createPace(gl);
  const started = programs.start(OFFICE);
  let office: Program;
  const abort = new AbortController();
  const door = createDoor(gl, programs, sources, abort.signal);
  let film: ReturnType<typeof createFilm> | undefined;
  let shown = -1;
  // Small graphics chips draw the office with fewer pixels while the visitor walks.
  const small = gl.createFramebuffer();
  const pixels = gl.createRenderbuffer();
  const held = [0, 0];
  const bindSmall = () => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, small);
    if (held[0] === canvas.width && held[1] === canvas.height) return;
    [held[0], held[1]] = [canvas.width, canvas.height];
    gl.bindRenderbuffer(gl.RENDERBUFFER, pixels);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, held[0], held[1]);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, pixels);
  };

  const load = async () => {
    await door.load();
    if (abort.signal.aborted) return;
    office = programs.finish(started);
    film = createFilm(gl, sources.film, { keep: sources.keep }, onError);
  };

  const resize = (width: number, height: number) => {
    canvas.width = Math.max(1, Math.round(width));
    canvas.height = Math.max(1, Math.round(height));
  };

  /**
   * "share" is the part of all pixels, along one side, that the entrance is worked out for, see
   * steps.ts. "size" is the same for the office.
   */
  const render = (frame: Frame, share = pace.share("scene"), size = frame.stands ? 1 : pace.share("film")) => {
    pace.use(frame.door ? "scene" : "film");
    if (frame.door) door.prepare(frame.door, share);
    film?.seek(frame.film);
    const picture = film?.at(frame.film);
    const table = film?.table();
    const [across, down] = [Math.round(canvas.width * size), Math.round(canvas.height * size)];
    if (size < 1) bindSmall();
    gl.viewport(0, 0, across, down);
    if (picture && table && (!frame.door || frame.door.second > 0)) {
      const { poses, view, tile, width, height, lens, aim } = table;
      shown = picture.position;
      gl.useProgram(office.program);
      // Where the visitor stands: between two places of the film, and a little beside them.
      const from = poses[Math.max(0, Math.min(poses.length - 1, Math.floor(shown)))];
      const to = poses[Math.max(0, Math.min(poses.length - 1, Math.floor(shown) + 1))];
      const part = shown - Math.floor(shown);
      const [x, y, turn, slide] = from.map((value, i) => value + (to[i] - value) * part);
      // The nearer picture comes first, because it is moved less.
      const isPast = picture.mix > 0.5;
      const pair = isPast ? [picture.b, picture.a] : [picture.a, picture.b];
      pair.forEach(({ texture, frame: number }, unit) => {
        const name = unit ? "B" : "A";
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.uniform1i(office.at(`u${name}`), unit);
        const [px, py, pturn, pslide, plane, closest] = poses[number];
        const [cos, sin] = [Math.cos(pturn), Math.sin(pturn)];
        const dx = x + Math.cos(turn) * frame.step[0] - px;
        const dy = y - Math.sin(turn) * frame.step[0] - py;
        gl.uniform2f(office.at(`uTurn${name}`), Math.cos(turn - pturn), Math.sin(turn - pturn));
        gl.uniform3f(office.at(`uStep${name}`), cos * dx - sin * dy, frame.step[1], sin * dx + cos * dy);
        gl.uniform3f(office.at(`uDoor${name}`), cos * (pslide - slide), 0, sin * (pslide - slide));
        gl.uniform2f(office.at(`uPlane${name}`), cos / (plane - py), -sin / (plane - py));
        gl.uniform1f(office.at(`uClosest${name}`), closest);
      });
      gl.uniform4f(office.at("uLens"), (lens * view[0]) / view[1], lens, aim, view[1] / height);
      gl.uniform2f(office.at("uTile"), tile[0] / width, tile[1] / height);
      gl.uniform2f(office.at("uCenter"), frame.part.center[0], frame.part.center[1]);
      gl.uniform2f(office.at("uSize"), frame.part.size[0], frame.part.size[1]);
      gl.uniform2f(office.at("uTexel"), 1 / width, 1 / height);
      // Half way one picture fades into the other. Between pictures that are far apart this is quick.
      const isApart = picture.b.frame - picture.a.frame > 1;
      const half = isApart ? 0.12 : 0.35;
      const fade = Math.max(0, ((isPast ? 1 - picture.mix : picture.mix) - 0.5 + half) / (2 * half));
      gl.uniform1f(office.at("uMix"), fade * fade * (3 - 2 * fade));
      gl.uniform1i(office.at("uApart"), Number(isApart));
      gl.uniform1f(office.at("uSharp"), 0.55);
      gl.uniform1f(office.at("uTime"), frame.time % 100);
      if (frame.door) {
        // Only the doorway shows the office, so the rest need not be drawn.
        const aspect = canvas.width / canvas.height;
        const [left, bottom] = onScreen(frame.door, aspect, -SECOND.half, 0, -HALL.end);
        const [right, top] = onScreen(frame.door, aspect, SECOND.half, SECOND.height, -HALL.end);
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(
          Math.floor(left * across) - 2,
          Math.floor((1 - bottom) * down) - 2,
          Math.ceil((right - left) * across) + 4,
          Math.ceil((bottom - top) * down) + 4,
        );
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disable(gl.SCISSOR_TEST);
    }
    if (size < 1) {
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
      gl.blitFramebuffer(0, 0, across, down, 0, 0, canvas.width, canvas.height, gl.COLOR_BUFFER_BIT, gl.LINEAR);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    if (frame.door) door.render(frame.door);
    pace.drawn(performance.now());
  };

  const dispose = () => {
    abort.abort();
    film?.dispose();
    door.dispose();
    gl.deleteFramebuffer(small);
    gl.deleteRenderbuffer(pixels);
    pace.dispose();
    programs.dispose();
  };

  return {
    load,
    isReady: door.isReady,
    /** True once the film has arrived up to this frame. */
    has: (frame: number) => Boolean(film?.has(Math.ceil(frame))),
    /** The film frame on the screen. */
    shown: () => shown,
    /** Gives memory back while the room is out of view. */
    rest: () => film?.rest(),
    resize,
    next: pace.next,
    render,
    dispose,
  };
}
