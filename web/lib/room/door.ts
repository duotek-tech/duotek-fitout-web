// Draws the entrance: a stone wall with sliding oak doors. It is a small 3D scene, worked out per
// pixel, so the camera can really walk up to it. The room behind the doors is the film from
// lib/tour/film.ts, which renderer.ts draws first. Stone, oak and leaf shadows come from
// surfaces.ts. The soft light comes from entrance-light.webp in public/room, made by
// assets/concepts/entrance-v1/bake.html. Sizes are metres and must match that file.

import { createSteps, FIRST_STEP, SECOND_STEP } from "./steps";
import type { Program, Programs } from "./programs";
import { createSurfaces, MATERIALS, SURFACES, textureMaker } from "./surfaces";

/** Middle of the card reader on the wall. The wall is z = 0 and the floor is y = 0. */
export const READER = { x: 1.42, y: 1.22 };
/** Half the width of the opening, its height, and the thickness of the wall. */
export const OPENING = { half: 1.1, height: 3.2, depth: 0.35 };

export type DoorFrame = {
  /** Where the visitor stands. */
  eye: [number, number, number];
  /** Point on the screen (0 to 1) that the visitor looks straight at. */
  aim: [number, number];
  /** Height of the view at one metre distance. */
  lens: number;
  /** The oak doors: 0 is closed, 1 is fully open. */
  open: number;
  /** 0 is a waiting card reader, 1 is an accepted card. */
  granted: number;
  /** Seconds since the entrance appeared. */
  age: number;
};

const COMMON = `#version 300 es
precision highp float; precision highp int; in vec2 v;
uniform vec3 uEye; uniform vec2 uAim, uView; // uView: width and height of the view at 1 m
uniform float uPixel, uAge;
`;

const ENTRANCE = `${COMMON}
${FIRST_STEP}
uniform sampler2D uSurface, uLeaves, uLight;
uniform float uOpen, uGranted;
${MATERIALS}
const float HALF = ${OPENING.half.toFixed(2)}, TOP = ${OPENING.height.toFixed(2)}, WALL = ${OPENING.depth.toFixed(2)}, LEAF = .2, FRAME = .05;
const float CEILING = 4.6, CANOPY = .9;
const vec3 SUN = vec3(-.46, .62, .64);               // towards the sun
const vec3 SUNLIGHT = vec3(1.0, .87, .70) * 1.12;
const vec3 INSIDE = vec3(1.0, .93, .84);             // light that falls out of the room
const vec3 PAVING = vec3(.640, .570, .478);

// Soft light. The picture holds the square root of the light, with 2 as the maximum.
vec3 light(vec2 a, vec2 lo, vec2 hi, float part){
  vec2 uv = clamp(a, lo + .6, hi - .6);
  vec3 day = texture(uLight, uv / vec2(512., 1024.)).rgb, room = texture(uLight, (uv + vec2(0., 512.)) / vec2(512., 1024.)).rgb;
  return 2. * (day * day + room * room * INSIDE * part * 1.5);
}
vec3 wallLight(vec2 p){ return light(vec2(abs(p.x) * 48., p.y / CEILING * 224.), vec2(0.), vec2(384., 224.), uOpen); }
vec3 floorLight(vec2 p){ return light(vec2(abs(p.x) * 32., 240. + 256. * sqrt(max(p.y, 0.) / 12.)), vec2(0., 240.), vec2(256., 496.), uOpen); }

// Direct sun: through a tree, past the edge of a building, under the canopy.
float sun(vec3 p, bool recessed){
  vec2 q = p.xy - SUN.xy / SUN.z * p.z;
  float slide = 3.4 * exp(-uAge * .85);
  float edge = dot(q - vec2(-1.2 - slide, 2.4), normalize(vec2(-.80, -.60)));
  float lit = 1. - smoothstep(-.10, .16, edge - 3.1);
  lit *= smoothstep(-.05, .10, p.z + (CEILING - p.y) * SUN.z / SUN.y - CANOPY);
  if (recessed) lit *= 1. - smoothstep(-.012, .02, rect(q, vec2(-HALF, -9.), vec2(HALF, TOP)));
  vec2 sway = vec2(sin(uAge * .62) + .5 * sin(uAge * 1.37 + 1.), .6 * sin(uAge * .81 + 2.)) * .012;
  vec2 k = (q + vec2(3.7, .1)) / 6.4;
  float near = textureLod(uLeaves, k + sway * (.4 + k.y), 2.6).r;
  float far = textureLod(uLeaves, k + vec2(.37, .21) + sway.yx * .7, 4.2).r;
  return lit * mix(1., near, .82) * mix(1., far, .55);
}

// A card reader on a lit wall: contact shadow, body, thin bright edge, status light. "r" is the
// distance from its middle, "tint" the colour of the wall that catches its green light.
vec3 reader(vec3 col, vec2 r, float granted, vec3 tint, float px){
  vec2 half_ = vec2(.056, .098);
  float body = rect(r, -half_ + .012, half_ - .012) - .012;
  float shade = rect(r + vec2(-.018, .022), -half_ + .012, half_ - .012) - .012;
  col *= 1. - .5 * (1. - smoothstep(-.02, .035, shade));
  if (abs(r.x) > .7 || abs(r.y) > .75) return col;                   // too far away from the card reader
  float dist = length(r - vec2(0., .058));
  vec3 lamp = mix(vec3(1., .80, .56), vec3(.16, 1., .42), granted);
  float glow = mix(.75 + .35 * sin(uAge * 2.2), 1.7, granted);
  col += tint * lamp * glow * granted * .10 * exp(-dist * 7.);
  vec3 glass = vec3(.012) + vec3(.05, .055, .06) * smoothstep(-.1, .1, r.y - r.x * .5) + .05 * (1. - smoothstep(0., .006, -body)) * step(0., r.y - r.x);
  glass += lamp * glow * (line(r.y - .058, .0035, px) * cover(abs(r.x) - .026, px) * 1.6 + .09 * exp(-dist * 34.));
  float ring = abs(length(r - vec2(0., -.022)) - .021);
  glass += vec3(.16) * cover(ring - .0016, px) * min(1., .0032 / px + .3);
  return mix(col, glass, cover(body, px));
}

vec3 wall(vec2 p, float px){
  // Joints line up with the door frame.
  float edge = HALF + FRAME, x = abs(p.x) - edge;
  float column = x < 0. ? -1. : floor(x / 1.5), row = floor(p.y / (TOP + FRAME) * 2.);
  vec3 col = stone(p, vec2(column * sign(p.x), row), px, STONE, .09);
  float seams = 0.;
  if (x > .75 || p.y > TOP + FRAME) seams = line((fract(x / 1.5 + .5) - .5) * 1.5, .002, px);
  if (x < 0.) seams = 0.;
  seams = max(seams, line((fract(p.y / (TOP + FRAME) * 2. + .5) - .5) * (TOP + FRAME) / 2., .002, px) * step(.3, p.y));
  col *= 1. - .62 * seams;
  // Slim shadow gap at the floor.
  col = mix(col, METAL * 2., cover(p.y - .018, px));
  vec3 e = wallLight(p) + SUNLIGHT * SUN.z * sun(vec3(p, 0.), false);

  return reader(col * e, p - vec2(${READER.x}, ${READER.y}), uGranted, STONE, px);
}

vec3 door(vec3 p, float px){
  float side = sign(p.x), inner = abs(p.x) - uOpen * (HALF + .02);
  vec2 m = vec2(inner, p.y);
  vec3 col = oak(m, side, px);
  // Dark metal edge where the two leaves meet, and a rail at the bottom.
  float edge = max(cover(inner - .014, px), cover(p.y - .05, px));
  col = mix(col, METAL * 1.5, edge);
  vec3 e = light(vec2(400. + abs(p.x) / 1.099 * 64., p.y / 3.199 * 192.), vec2(400., 0.), vec2(464., 192.), 0.);
  float s = sun(p, true);
  e += SUNLIGHT * SUN.z * s;
  // Satin varnish: a faint, broad reflection of the sky.
  float fresnel = .035 + .4 * pow(1. - clamp(uEye.z / length(uEye - p), 0., 1.), 4.);
  return col * e + vec3(.80, .86, .95) * fresnel * .5 * (1. - edge * .3);
}

vec3 paving(vec3 p, float px, vec3 ray){
  // Joints run through the middle of the doorway. Pixels cover more floor in the distance.
  float deep = px / max(-ray.y, .02);
  vec2 cell = floor(vec2(p.x / 1.15 + .5, p.z / .75));
  float id = hash(cell + 31.), other = hash(cell * 1.3 + 2.);
  vec2 uv = p.xz / 2.4 + vec2(id, other) * 5.;
  float grain = textureGrad(uSurface, uv, vec2(px / 2.4, 0.), vec2(0., deep / 2.4)).r - .5;
  vec3 col = PAVING * (1. + (id - .5) * .08 + grain * .26);
  float seams = max(line((fract(p.x / 1.15) - .5) * 1.15, .002, px), line((fract(p.z / .75 + .5) - .5) * .75, .002, deep));
  col *= 1. - .5 * seams;
  col *= floorLight(p.xz) + SUNLIGHT * SUN.y * sun(p, false);

  // Honed stone gives a soft reflection that blurs with height.
  float t = p.z / max(-ray.z, .01); vec2 r = vec2(p.x + ray.x * t, -ray.y * t);
  float blur = .015 + r.y * .16;
  float gap = 1. - smoothstep(-blur, blur, rect(r, vec2(-HALF, -9.), vec2(HALF, TOP)));
  float free_ = 1. - smoothstep(-blur, blur, abs(r.x) - uOpen * HALF);
  vec3 leaf = vec3(.50, .33, .19) * wallLight(vec2(2., r.y)) * .82;
  vec3 mirror = mix(STONE * wallLight(r) * (1. + .5 * sun(vec3(r, 0.), false)), mix(leaf, INSIDE * .55, free_), gap);
  mirror = mix(mirror, METAL, .7 * (1. - smoothstep(FRAME * .5, FRAME * .5 + blur, abs(rect(r, vec2(-HALF, -9.), vec2(HALF, TOP)) - FRAME * .5))) * exp(-r.y * 2.));
  float fresnel = .04 + .96 * pow(1. - clamp(-ray.y, 0., 1.), 5.);
  return mix(col, mirror, fresnel * .72);
}

// Underside and front of the canopy. Only upright screens look up far enough to see it.
vec3 canopy(vec3 ray, float px){
  vec3 p = uEye + ray * (CEILING - uEye.y) / max(ray.y, 1e-4);
  vec3 under = vec3(.62, .585, .53) * (.62 + .10 * p.z) + vec3(1., .74, .46) * .5 * exp(-max(p.z - .13, 0.) * 16.);
  vec3 f = uEye + ray * (uEye.z - CANOPY) / -ray.z;
  vec3 face = stone(f.xy, vec2(floor(f.x / 1.5 + .5), 40.), px, STONE, .06) * (vec3(.72, .78, .86) + SUNLIGHT * SUN.z * mix(.55, 1., sun(vec3(f.xy, 0.) + vec3(0., 0., 3.), false)));
  face *= 1. - .5 * line((fract(f.x / 1.5) - .5) * 1.5, .002, px);
  return mix(under, face, cover(CEILING - f.y, px));
}

void main(){
  vec2 s = (v - uAim) * uView; vec3 ray = normalize(vec3(s.x, -s.y, -1.));
  float reach = 1. / -ray.z;
  // Where this pixel meets the wall, the doors and the inner side of the wall.
  vec3 a = uEye + ray * uEye.z * reach, b = uEye + ray * (uEye.z + LEAF) * reach, c = uEye + ray * (uEye.z + WALL) * reach;
  float pa = uPixel * uEye.z, pb = uPixel * (uEye.z + LEAF), pc = uPixel * (uEye.z + WALL);
  vec2 lo = vec2(-HALF, 0.), hi = vec2(HALF, TOP);

  float past = rect(a.xy, lo - pa, hi + pa);
  float leaf = uOpen < .0005 ? 1. : cover(uOpen * (HALF + .02) - abs(b.x), pb) * step(.0005, 1. - uOpen);
  vec4 col = vec4(0.);                                     // the room shows where alpha is 0
  if (past < 0.) {
    // Sides, head and threshold of the opening.
    vec3 t = vec3((ray.x > 0. ? HALF - uEye.x : -HALF - uEye.x) / (abs(ray.x) < 1e-5 ? 1e-5 : ray.x), 1e5, 1e5);
    if (ray.y > 0.) t.y = (TOP - uEye.y) / ray.y; else if (ray.y < 0.) t.z = -uEye.y / ray.y;
    float d = min(t.x, min(t.y, t.z)); vec3 p = uEye + ray * d;
    vec3 e = p.z > -LEAF ? light(vec2(472. + (p.z + LEAF) / LEAF * 32., p.y / 3.199 * 192.), vec2(472., 0.), vec2(504., 192.), uOpen) : INSIDE * (.35 + .4 * uOpen);
    if (p.z > -LEAF) e += SUNLIGHT * .5 * sun(p, true) * (t.z <= d ? 1. : step(0., p.x));
    vec3 side = METAL * (t.z <= d ? 3.4 : 1.6) * e + .004;
    side *= 1. - .6 * line(p.z + LEAF + .03, .012, pa);     // track of the sliding doors
    float rim = 1. - cover(rect(c.xy, lo, hi), pc);
    col = mix(col, vec4(side, 1.), rim);
    if (leaf > 0.) col = mix(col, vec4(door(b, pb), 1.), leaf);
    col = mix(col, vec4(side, 1.), 1. - cover(rect(b.xy, lo, hi), pb));
  }
  float solid = 1. - cover(rect(a.xy, lo, hi), pa);
  if (solid > 0.) {
    vec3 front;
    float ground = cover(a.y, pa);
    if (ground < 1.) {
      front = wall(a.xy, pa);
      // Slim metal frame around the opening.
      float f = rect(a.xy, lo - vec2(FRAME, 1.), hi + FRAME);
      vec3 metal = METAL * (wallLight(a.xy) * 1.5 + SUNLIGHT * sun(a, false)) + .004 + .035 * line(f + .003, .003, pa);
      front = mix(front * (1. - .35 * (1. - smoothstep(0., .03, f))), metal, cover(f, pa));
      float above = cover(CEILING - a.y, pa);
      if (above > 0.) front = mix(front, canopy(ray, uPixel * max(uEye.z - CANOPY, .1)), above);
    }
    if (ground > 0.) {
      float t = -uEye.y / min(ray.y, -1e-4); vec3 p = uEye + ray * t;
      front = mix(ground < 1. ? front : vec3(0.), paving(p, uPixel * t * -ray.z, ray), ground);
    }
    col = mix(col, vec4(front, 1.), solid);
  }
  // Same response as a camera: soft highlights, gentle falloff to the corners.
  vec3 x = col.rgb * 1.10 * (1. - .10 * dot(v - .5, v - .5) * 2.) * mix(.86, 1., 1. - exp(-uAge * 1.6));
  x = mix(x, 1. - exp(-x * 1.45), smoothstep(.45, 1.3, x));
  x = pow(max(x, 0.), vec3(1. / 2.2));
  o = vec4(x * col.a, col.a);
  setMark(0);
}`;

const EDGES = `${COMMON}
${SECOND_STEP}
float hash(vec2 q){ q = fract(q * vec2(.1031, .1030)); q += dot(q, q.yx + 33.33); return fract((q.x + q.y) * q.x * 7.13); }
void main(){
  vec4 col = plain(onGrid(gl_FragCoord.xy));
  // A fine grain, like that of a camera.
  o = vec4(col.rgb + (hash(gl_FragCoord.xy + fract(uAge) * 61.) - .5) * .016 * col.a, col.a);
}`;

export function createDoor(
  gl: WebGL2RenderingContext,
  programs: Programs,
  lightUrl: string,
  signal: AbortSignal,
) {
  const started = [ENTRANCE, EDGES, SURFACES].map(programs.start);
  const steps = createSteps(gl);
  const textures: WebGLTexture[] = [];
  const texture = textureMaker(gl, textures);
  const light = texture(false, false);
  let entrance: Program;
  let edges: Program;
  let surface: WebGLTexture;
  let leaves: WebGLTexture;
  let ready = false;

  const fetchLight = async (url: string, target: WebGLTexture) => {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`${response.status} for ${url}`);
    // The values are light, not colour, so the browser must not adjust them.
    const picture = await createImageBitmap(await response.blob(), { colorSpaceConversion: "none" });
    if (signal.aborted) return;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, target);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    picture.close();
  };
  const load = async () => {
    await Promise.all([programs.ready(signal), fetchLight(lightUrl, light)]);
    if (signal.aborted) return;
    [entrance, edges] = started.slice(0, 2).map(programs.finish);
    ({ surface, leaves } = await createSurfaces(gl, programs, programs.finish(started[2]), texture, signal));
    if (signal.aborted) return;
    ready = true;
  };

  const aim = ({ program, at }: Program, frame: DoorFrame, height: number) => {
    gl.useProgram(program);
    gl.uniform3f(at("uEye"), ...frame.eye);
    gl.uniform2f(at("uAim"), ...frame.aim);
    gl.uniform2f(at("uView"), (frame.lens * gl.drawingBufferWidth) / gl.drawingBufferHeight, frame.lens);
    gl.uniform1f(at("uPixel"), frame.lens / height);
    gl.uniform1f(at("uAge"), frame.age);
  };

  /** The first of two steps, see steps.ts. "share" is its size, 1 for all pixels of the screen. */
  const prepare = (frame: DoorFrame, share: number) => {
    if (!ready) return;
    steps.first(share);
    aim(entrance, frame, steps.grid[1]);
    [surface, leaves, light].forEach((value, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, value);
      gl.uniform1i(entrance.at(["uSurface", "uLeaves", "uLight"][unit]), unit);
    });
    gl.uniform1f(entrance.at("uOpen"), frame.open);
    gl.uniform1f(entrance.at("uGranted"), frame.granted);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };

  /** The second step: over the film, which stays visible where the doors are open. */
  const render = (frame: DoorFrame) => {
    if (!ready) return;
    aim(edges, frame, gl.drawingBufferHeight);
    steps.second(edges.at, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.BLEND);
  };

  const dispose = () => {
    textures.forEach((value) => gl.deleteTexture(value));
    steps.dispose();
  };

  return { load, isReady: () => ready, prepare, render, dispose };
}

/** Where a point is on the screen, from 0 to 1. The front wall is at z = 0. */
export function onScreen({ eye, aim, lens }: DoorFrame, aspect: number, x: number, y: number, z = 0) {
  const distance = Math.max(0.05, eye[2] - z) * lens;
  return [aim[0] + (x - eye[0]) / (distance * aspect), aim[1] - (y - eye[1]) / distance];
}
