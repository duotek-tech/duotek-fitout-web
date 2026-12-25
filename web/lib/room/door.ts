// Draws the way in to the office: a stone wall with sliding oak doors, a hallway with a small
// reception lobby, and a pair of ribbed glass doors. It is a small 3D scene, worked out per
// pixel, so the camera can really walk through it. Stone, oak and leaf shadows come from
// surfaces.ts. The soft light comes from entrance-light.webp and hall-light.webp in public/room,
// made by assets/concepts/entrance-v1/bake.html. The cushions and the plants come from
// lobby.webp, made by lobby.py in the same folder. Sizes are metres and must match those files.

import { createSteps, FIRST_STEP, SECOND_STEP } from "./steps";
import type { Program, Programs } from "./programs";
import { createSurfaces, MATERIALS, SURFACES, textureMaker } from "./surfaces";

/** Middle of the card reader on the wall. The wall is z = 0 and the floor is y = 0. */
export const READER = { x: 1.42, y: 1.22 };
/** Half the width of the opening, its height, and the thickness of the wall. */
export const OPENING = { half: 1.1, height: 3.2, depth: 0.35 };

/** The hallway behind it: half its width, its height, and where it ends (z = -end). */
export const HALL = { half: 1.5, height: 3.4, end: 9 };
/** The second doors, at the end of the hallway. */
export const SECOND = { half: 0.95, height: 2.8, depth: 0.3 };

/** The name above the second doors: its height above the floor, and the size of its picture. */
const SIGN = { y: 3.125, width: 2.064, height: 0.258 };

export type DoorFrame = {
  /** Where the visitor stands. */
  eye: [number, number, number];
  /** Point on the screen (0 to 1) that the visitor looks straight at. */
  aim: [number, number];
  /** Height of the view at one metre distance. */
  lens: number;
  /** The oak doors: 0 is closed, 1 is fully open. */
  open: number;
  /** The glass doors at the end of the hallway. */
  second: number;
  /** 0 is a waiting card reader, 1 is an accepted card. */
  granted: number;
  /** Seconds since the entrance appeared. */
  age: number;
};

const COMMON = `#version 300 es
precision highp float; precision highp int; in vec2 v;
uniform vec3 uEye; uniform vec2 uAim, uView; // uView: width and height of the view at 1 m
uniform float uPixel, uAge;
// Daylight falls between oak fins on the left. Ribbed glass doors stand at the far end.
const float WIDE = ${HALL.half.toFixed(2)}, HIGH = ${HALL.height.toFixed(2)}, END = ${HALL.end.toFixed(2)};
const float HALF_B = ${SECOND.half.toFixed(2)}, TOP_B = ${SECOND.height.toFixed(2)}, WALL_B = ${SECOND.depth.toFixed(2)}, GLASS = .15;
const float PITCH = .8, FIN = .08, DEEP = .3, FIRST = -1.1, LAST = -8.3, HEAD = 3.;
// The lobby: a niche in the right wall. Oak slats at the back, a bench with four seats, and a
// trough with a plant at each end.
const float FROM = -2.63, TO = -8.17, ROOF = 2.77, BACK = 2.07, BENCH = -7.28, PLACE = .94, TROUGH = .54;
const vec3 SEAT = vec3(.25, .10, .464), REST = vec3(.07, .22, .464); // half the size of a cushion
float seat(float z){ return clamp(floor((z - BENCH) / PLACE), 0., 3.); }
// How far a ray goes until it meets a block with round edges, whose middle is at zero.
float cushion(vec3 p, vec3 ray, vec3 size, float r){
  vec3 k = abs(size / ray), a = -p / ray - k, b = -p / ray + k; float go = max(a.x, max(a.y, a.z)), more = 1e5;
  if (go < 0. || go > min(b.x, min(b.y, b.z))) return 1e5;
  p += ray * go; vec3 c = size - r, q = abs(p) - c, way = ray * sign(p);
  if (float(q.x > 0.) + float(q.y > 0.) + float(q.z > 0.) < 1.5) return go;  // on a flat side
  float B = dot(q, way), D = B * B - dot(q, q) + r * r;                       // else on the ball at a corner
  if (D > 0. && all(greaterThan(q - way * (B + sqrt(D)), vec3(0.)))) more = -B - sqrt(D);
  for (int i = 0; i < 3; i++) {                                               // or on one of the round edges
    float A = dot(way.yz, way.yz); B = dot(q.yz, way.yz); D = B * B - A * (dot(q.yz, q.yz) - r * r);
    if (D > 0.) { float h = (-B - sqrt(D)) / A, x = q.x + way.x * h; if (h >= 0. && h < more && x <= 0. && x > -2. * c.x) more = h; }
    q = q.yzx; way = way.yzx; c = c.yzx;
  }
  return go + more;
}
// How far a ray goes until it meets a block. In the niche every ray goes to the right and to the end.
float block(vec3 p, vec3 ray, vec3 a, vec3 b, out int side){
  vec3 on = (vec3(a.x, ray.y < 0. ? b.y : a.y, b.z) - p) / ray, off = (vec3(b.x, ray.y < 0. ? a.y : b.y, a.z) - p) / ray;
  float go = max(on.x, max(on.y, on.z)); side = go == on.x ? 0 : go == on.y ? 1 : 2;
  return go > 0. && go < min(off.x, min(off.y, off.z)) ? go : 1e5;
}
int nicheHit(vec3 ray, inout vec3 p, inout float t){
  float back = (BACK - p.x) / ray.x, end = (p.z - TO) / -ray.z, flat_ = ray.y > 0. ? (ROOF - p.y) / ray.y : p.y / max(-ray.y, 1e-5);
  float go = min(back, min(end, flat_)), d; int id = go == back ? 100 : go == end ? 101 : ray.y > 0. ? 102 : 103, side;
  d = block(p, ray, vec3(1.53, 0., -3.5), vec3(BACK, TROUGH, FROM), side); if (d < go) { go = d; id = 104 + side; }
  d = block(p, ray, vec3(1.53, 0., TO), vec3(BACK, TROUGH, -7.3), side); if (d < go) { go = d; id = 107 + side; }
  d = block(p, ray, vec3(1.6, .13, BENCH), vec3(BACK, .27, -3.52), side); if (d < go) { go = d; id = 110 + side; }
  d = block(p, ray, vec3(1.57, .27, BENCH), vec3(BACK, .88, -3.52), side);
  if (d < go) {
    // From the seat where the ray comes in to the one where it leaves.
    int first = int(seat(p.z + ray.z * d)), last = int(seat(p.z + ray.z * go));
    for (int i = first; i >= last; i--) {
      float z = BENCH + (float(i) + .5) * PLACE;
      d = cushion(p - vec3(1.82, .37, z), ray, SEAT, .045); if (d < go) { go = d; id = 113 + i; }
      d = cushion(p - vec3(1.995, .66, z), ray, REST, .05); if (d < go) { go = d; id = 117 + i; }
    }
  }
  t += go; p += ray * go; return id;
}
// The first surface a ray meets in the hallway. Every flat part has its own number, so
// edges can be found and smoothed.
int hallHit(vec3 ray, out vec3 p, out float t){
  float tx = ((ray.x > 0. ? WIDE : -WIDE) - uEye.x) / (abs(ray.x) < 1e-5 ? 1e-5 : ray.x);
  float ty = ((ray.y > 0. ? HIGH : 0.) - uEye.y) / (abs(ray.y) < 1e-5 ? 1e-5 : ray.y);
  float tz = (uEye.z + END) / -ray.z;
  if (tx < 0.) tx = 1e5;
  t = min(tx, min(ty, tz)); p = uEye + ray * t;
  if (t == tz) return 1;
  if (t == ty) return ray.y > 0. ? 2 : 3;
  if (ray.x > 0.) return p.z < FROM && p.z > TO && p.y < ROOF ? nicheHit(ray, p, t) : 4;
  if (p.y > HEAD || p.z > FIRST || p.z < LAST) return 5;
  float k = (FIRST - p.z) / PITCH, f = fract(k) * PITCH; int cell = int(k) * 8;
  if (f < FIN) return 8 + cell;                                     // front edge of a fin
  float next = (PITCH - f) / -ray.z, glass = DEEP / -ray.x, flat_ = ray.y > 0. ? (HEAD - p.y) / ray.y : p.y / max(-ray.y, 1e-5);
  float go = min(next, min(glass, flat_)); t += go; p += ray * go;
  return go == next ? 9 + cell : go == glass ? 10 + cell : ray.y > 0. ? 11 + cell : 12 + cell;
}`;

const ENTRANCE = `${COMMON}
${FIRST_STEP}
uniform sampler2D uSurface, uLeaves, uLight, uHall, uGlimpse, uLobby, uSign;
uniform float uOpen, uSecond, uGranted, uFurnished;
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

// ---- Hallway -------------------------------------------------------------------------
const vec3 LOW_SUN = normalize(vec3(-.66, .50, .38));
const vec3 PLASTER = vec3(.84, .82, .78), LAMP = vec3(1., .84, .64);

vec3 hallLight(vec2 a, vec2 lo, vec2 hi){ vec3 c = texture(uHall, clamp(a, lo + .6, hi - .6) / vec2(512., 256.)).rgb; return vec3(3.05, 3.12, 3.28) * c * c; }
float along(float z){ return (-z - WALL) / (END - WALL) * 256.; }
vec3 floorGlow(vec3 p){ return hallLight(vec2((p.x + WIDE) / (2. * WIDE) * 96., along(p.z)), vec2(0.), vec2(96., 256.)); }
vec3 ceilingGlow(vec3 p){ return hallLight(vec2(104. + (p.x + WIDE) / (2. * WIDE) * 96., along(p.z)), vec2(104., 0.), vec2(200., 256.)); }
vec3 rightGlow(vec3 p){ return hallLight(vec2(208. + p.y / HIGH * 96., along(p.z)), vec2(208., 0.), vec2(304., 256.)); }
// The niche. Its heights are finer near the line of light at the top.
float fall(float y){ return (sqrt(.0625 + 3. * clamp(1. - y / ROOF, 0., 1.)) - .25) / 1.5; }
vec3 backGlow(vec3 p){ return hallLight(vec2(312. + (p.z - TO) / (FROM - TO) * 128., 120. + fall(p.y) * 96.), vec2(312., 120.), vec2(440., 216.)); }
vec3 sideGlow(vec3 p){ return hallLight(vec2(448. + (p.x - WIDE) / (BACK - WIDE) * 24., 120. + fall(p.y) * 96.), vec2(448., 120.), vec2(472., 216.)); }
vec3 headGlow(vec3 p){ return hallLight(vec2(312. + (p.z - TO) / (FROM - TO) * 128., 224. + (p.x - WIDE) / (BACK - WIDE) * 24.), vec2(312., 224.), vec2(440., 248.)); }
vec3 endGlow(vec3 p){ return hallLight(vec2(312. + (p.x + WIDE) / (2. * WIDE) * 96., p.y / HIGH * 109.), vec2(312., 0.), vec2(408., 109.)); }

// Sun between the fins, softened by distance and by the tree outside.
float hallSun(vec3 p){
  float far = max(p.x + WIDE, 0.) / -LOW_SUN.x; vec3 q = p + LOW_SUN * far;
  float soft = .006 + far * .011;
  float f = fract((FIRST - q.z) / PITCH) * PITCH, block = FIN + DEEP * LOW_SUN.z / -LOW_SUN.x;
  float lit = smoothstep(block - soft, block + soft, f) * (1. - smoothstep(PITCH - soft, PITCH + soft, f));
  lit *= 1. - smoothstep(HEAD - .23 - soft, HEAD - .23 + soft, q.y);
  lit *= smoothstep(LAST - soft, LAST + soft, q.z) * (1. - smoothstep(FIRST - soft, FIRST + soft, q.z));
  vec2 sway = vec2(sin(uAge * .62), .6 * sin(uAge * .81 + 2.)) * .010;
  return lit * mix(1., textureLod(uLeaves, vec2(q.z, q.y) / 5.2 + sway, 3.1).r, .62);
}

// A quiet view outside, as if far out of focus.
vec3 outside(vec3 ray, vec3 p){
  float up = ray.y / length(ray.xz);
  vec3 sky = mix(vec3(1.22, 1.16, 1.06), vec3(.80, .98, 1.22), smoothstep(.05, .9, up));
  vec2 g = vec2(p.z * 1.6 + ray.x / ray.z, up * 5.) + 40.;
  float leaves = noise(g, vec2(97.)) * .6 + noise(g * 3.1, vec2(97.)) * .4;
  vec3 garden = mix(vec3(.26, .29, .18), vec3(.72, .70, .52), leaves);
  vec3 stone_ = vec3(.98, .88, .74);
  vec3 col = mix(garden, stone_, smoothstep(-.12, .10, up + (leaves - .5) * .22));
  return mix(col, sky, smoothstep(.20, .42, up));
}

// What the polished floor mirrors: large shapes only, softer with height.
vec3 hallMirror(vec3 p, vec3 r){
  float tx = ((r.x > 0. ? WIDE : -WIDE) - p.x) / (abs(r.x) < 1e-5 ? 1e-5 : r.x), ty = HIGH / max(r.y, 1e-4), tz = (p.z + END) / -r.z;
  float t = min(tx, min(ty, tz)); vec3 q = p + r * t; float blur = .012 + t * .045;
  if (t == tz) {
    float d = rect(q.xy, vec2(-HALF_B, -9.), vec2(HALF_B, TOP_B));
    vec3 wood = vec3(.50, .33, .19) * endGlow(q);
    vec3 glow = mix(vec3(.60, .59, .56), vec3(.42, .41, .39), uSecond);
    return mix(mix(METAL, wood, smoothstep(0., .06 + blur, d)), glow, 1. - smoothstep(-blur - .04, blur - .04, d));
  }
  if (t == ty) return PLASTER * ceilingGlow(q) + LAMP * 2.2 * (1. - smoothstep(.02, .03 + blur, abs(q.x))) * .03 / (.03 + blur * .5);
  if (r.x > 0.) {
    vec3 side = STONE * (rightGlow(q) + SUNLIGHT * .62 * hallSun(q));
    float niche = 1. - smoothstep(-blur, blur, rect(q.zy, vec2(TO, -9.), vec2(FROM, ROOF)));
    if (niche == 0.) return side;
    vec3 soft_ = vec3(.72, .66, .57) * rightGlow(vec3(q.x, .7, q.z)), wood = vec3(.20, .125, .068) * (1. + 2.4 * exp((q.y - ROOF) * 4.));
    float bench = (1. - smoothstep(.88 - blur, .88 + blur, q.y)) * (1. - smoothstep(-blur, blur, abs(q.z + 5.4) - 1.88));
    return mix(side, mix(wood, soft_, bench), niche);
  }
  float f = abs(fract((FIRST - q.z) / PITCH - .05) - .5) * 2.;
  float wood = smoothstep(.86 - blur, .98 + blur * .5, f);
  return mix(vec3(.88, .74, .54), vec3(.34, .24, .15), wood) * (1. - .6 * smoothstep(HEAD - blur, HEAD + blur, q.y));
}

// Ribbed glass in a slim metal frame. The room behind it is only seen as soft light.
vec4 secondDoor(vec3 ray){
  float reach = 1. / -ray.z;
  vec3 b = uEye + ray * (uEye.z + END + GLASS) * reach, c = uEye + ray * (uEye.z + END + WALL_B) * reach;
  float pb = uPixel * (uEye.z + END + GLASS), pc = uPixel * (uEye.z + END + WALL_B);
  vec2 lo = vec2(-HALF_B, 0.), hi = vec2(HALF_B, TOP_B);
  vec3 side = METAL * 1.6 * (.35 + .3 * uSecond) + .006;
  if (ray.y < 0. && b.y < 0.) side = METAL * 3.4 * .5 + .004;
  vec4 col = mix(vec4(side, 1.), vec4(0.), cover(rect(c.xy, lo, hi), pc));
  float inner = abs(b.x) - uSecond * (HALF_B + .02);
  float leaf = uSecond < .0005 ? 1. : cover(-inner, pb);
  if (leaf > 0.) {
    // Each rib bends the view sideways like a small lens.
    float rib = fract(b.x / .026) - .5, fine = 1. - smoothstep(.0035, .0095, pb);
    vec3 far = uEye + ray * (uEye.z + END + 6.) * reach;             // the office, six metres further
    vec2 uv = vec2(.5 + far.x / 11., .47 - (far.y - 1.6) / 6.2);
    vec3 back = vec3(0.);
    for (int i = -1; i <= 1; i++) back += textureLod(uGlimpse, clamp(uv + vec2(rib * fine * .10 + float(i) * .020, float(i) * .012), .02, .98), 1.8).rgb / 3.;
    back = pow(back, vec3(2.2)) * 1.05 + .03;
    vec3 glass = back * vec3(.95, 1., .98) * (1. + fine * (.34 * rib - .5 * smoothstep(.36, .5, abs(rib))));
    glass += vec3(.05, .048, .044) + fine * .10 * smoothstep(.07, .0, abs(rib + .22));
    float bar = min(min(inner - .035, HALF_B - .045 - inner), min(b.y - .09, TOP_B - .05 - b.y));
    // Pull bars beside the meeting edge.
    float pull = max(abs(inner - .10) - .011, abs(b.y - 1.2) - .62);
    vec3 metal = METAL * 1.7 * endGlow(vec3(b.x, b.y, -END)) + .008;
    glass = mix(glass * (1. - .35 * (1. - smoothstep(0., .05, pull)) * step(b.x, 9.)), metal + .05 * line(inner - .094, .003, pb), cover(pull, pb));
    col = mix(col, vec4(mix(metal, glass, cover(-bar, pb)), 1.), leaf);
  }
  return mix(col, vec4(side, 1.), 1. - cover(rect(b.xy, lo, hi), pb));
}

// Slats in front of a dark wall. Between two slats the eye meets the side of the next one, which
// gets darker further in. "deep" is the width of a pixel along the wall.
vec3 slats(vec3 p, vec3 ray, float px, float deep){
  const float STEP = .09, SLAT = .045;
  float c = (FROM - p.z) / STEP, k = floor(c), h = (c - k) * STEP, w = max(deep / STEP, .001), lo = c - .5 * w, hi = c + .5 * w;
  float front = clamp((floor(hi) * .5 + min(fract(hi), .5) - floor(lo) * .5 - min(fract(lo), .5)) / w, 0., 1.);
  float into = .020 * -ray.z / max(ray.x, .02);                      // a gap is this long until it is dark
  float mean = into / SLAT * (1. - exp(-SLAT / into)), gap = mix(exp((max(h, SLAT) - STEP) / into), mean, clamp(w * 1.5, 0., 1.));
  vec3 wood = oak(vec2(.02 + min(h, SLAT), p.y), k, px * 1.5);
  return mix(vec3(.47, .30, .165) * gap * .8 + .004, wood, front) * backGlow(p);
}

vec4 lobbyAt(vec2 at, vec2 dx, vec2 dy){ const vec2 SHEET = vec2(2048., 1969.); return textureGrad(uLobby, at / SHEET, dx / SHEET, dy / SHEET); }
// The bench was pictured from the front and from above. Round edges show a little of both.
vec3 bench(vec3 p, vec3 n, float px, float deep){
  vec3 plain = vec3(.72, .66, .57) * (rightGlow(p) + SUNLIGHT * .7 * max(-n.x, 0.) * hallSun(p)) * (p.y < .27 ? .55 : .85 + .15 * n.y);
  if (uFurnished == 0.) return plain;
  float u = clamp((p.z - BENCH) / 3.76, .001, .999) * 1128.;
  vec3 front = lobbyAt(vec2(u, 1432. + clamp((.89 - p.y) / .76, .003, .997) * 319.), vec2(deep * 300., 0.), vec2(0., px * 420.)).rgb;
  vec3 above = lobbyAt(vec2(u, 1759. + clamp((BACK - p.x) / .5, .003, .997) * 210.), vec2(px * 300., 0.), vec2(0., px * 420.)).rgb;
  float up = n.y > 0. ? n.y * n.y : 0.;
  return mix(plain, 2. * mix(front * front * (1. - .3 * n.z * n.z), above * above, up), uFurnished);
}

// Both plants, in five layers each, sorted from near to far. A layer is an upright picture that
// faces the visitor. What stands behind "far" is hidden.
vec4 leaves(vec3 ray, float far){
  const float AT[10] = float[10](-2.813, -2.915, -3.024, -3.140, -3.257, -7.506, -7.591, -7.678, -7.779, -7.944);
  const vec2 LO = vec2(1.24, 2.06), SIZE = vec2(.88, -1.54);
  vec4 sum = vec4(0.); vec3 way = ray / -ray.z;
  for (int plant = 0; plant < 2; plant++) {
    int first = plant * 5; float a = uEye.z - AT[first], b = uEye.z - AT[first + 4];
    // Does the ray pass through the space of this plant at all?
    if (b < .1 || uEye.x + way.x * b < LO.x || uEye.x + way.x * max(a, 0.) > LO.x + SIZE.x) continue;
    if (max(way.y * a, way.y * b) + uEye.y < LO.y + SIZE.y || min(way.y * a, way.y * b) + uEye.y > LO.y) continue;
    for (int i = first; i < first + 5 && sum.a < .99; i++) {
      float d = uEye.z - AT[i];
      if (d < .1 || d > far * -ray.z) continue;
      vec2 at = (uEye.xy + way.xy * d - LO) / SIZE;
      if (at.x < 0. || at.y < 0. || at.x > 1. || at.y > 1.) continue;
      float size = uPixel * d * 460.;
      vec4 c = lobbyAt(vec2(float(i % 5) * 409., plant == 0 ? 716. : 0.) + at * vec2(405., 708.), vec2(size, 0.), vec2(0., size));
      if (c.a > .004) sum += (1. - sum.a) * vec4(3.1 * c.rgb * c.rgb / c.a, c.a);
    }
  }
  return sum * uFurnished;
}

vec4 nicheShade(int id, vec3 ray, vec3 p, float px){
  float deep = px * -ray.z / max(ray.x, .02);
  if (id == 100) return vec4(slats(p, ray, px, deep), 1.);
  if (id == 101) return vec4(oak(vec2(p.x - WIDE + .3, p.y), 3., px) * sideGlow(p), 1.);
  if (id == 102) return vec4(mix(oak(vec2(p.x - WIDE + .3, p.z), 5., px * 2.) * headGlow(p), vec3(1., .82, .60) * 3., line(p.x - 2.0325, .0125, px)), 1.);
  if (id < 110) {
    // Dark metal troughs, with soil under the leaves.
    int side = (id - 104) % 3; vec3 e = rightGlow(p), bronze = vec3(.034, .031, .028);
    if (side == 1) return vec4(mix(vec3(.066, .048, .034) * (.4 + 1.2 * textureLod(uSurface, p.xz * 3.1, 2.).r) * e, bronze * 2. * e, step(p.x, 1.545)), 1.);
    vec3 col = bronze * (e * 1.5 + SUNLIGHT * .66 * hallSun(p)) + .006 + .05 * line(p.y - TROUGH + .003, .003, px);
    return vec4(col * (.55 + .45 * smoothstep(0., .25, p.y)), 1.);
  }
  vec3 n = vec3(-1., 0., 0.);
  if (id >= 113) {
    // Which way the round cushion faces here.
    bool sits = id < 117; vec3 q = p - vec3(sits ? 1.82 : 1.995, sits ? .37 : .66, BENCH + (seat(p.z) + .5) * PLACE);
    vec3 d = max(abs(q) - (sits ? SEAT - .045 : REST - .05), 0.); n = d * sign(q) / max(length(d), 1e-5);
  }
  return vec4(bench(p, n, px, deep), 1.);
}

vec4 hallShade(int id, vec3 ray, vec3 p, float t){
  float px = uPixel * t * -ray.z;                                    // width of a pixel here
  if (id >= 100 && id != 103) return nicheShade(id, ray, p, px);
  if (id == 1) {
    vec2 lo = vec2(-HALF_B, 0.), hi = vec2(HALF_B, TOP_B);
    float d = rect(p.xy, lo, hi);
    if (d < -px) return secondDoor(ray);
    vec3 e = endGlow(p) + SUNLIGHT * LOW_SUN.z * hallSun(p);
    float board = floor(p.x / .3 + .5);
    vec3 col = oak(vec2(abs(p.x) + .4, p.y), sign(p.x) + board, px) * e;
    float f = rect(p.xy, lo - vec2(FRAME, 1.), hi + FRAME);
    col *= 1. - .4 * (1. - smoothstep(0., .06, f));
    col = mix(col, METAL * 1.6 * e + .005 + .03 * line(f + .003, .003, px), cover(f, px));
    col = mix(col, METAL * .6, max(cover(p.y - .018, px), cover(HIGH - .03 - p.y, px)));
    // The name above the doors: metal letters that stand a little in front of the oak.
    vec2 s = vec2(p.x / ${SIGN.width.toFixed(3)} + .5, (${(SIGN.y + SIGN.height / 2).toFixed(3)} - p.y) / ${SIGN.height.toFixed(3)});
    if (s.y > 0. && s.y < 1.) {
      vec2 size = vec2(px) / vec2(${SIGN.width.toFixed(3)}, ${SIGN.height.toFixed(3)});
      float letter = textureGrad(uSign, s, vec2(size.x, 0.), vec2(0., size.y)).r, above = textureGrad(uSign, s - vec2(0., .035), vec2(size.x, 0.), vec2(0., size.y)).r;
      col *= 1. - .55 * textureLod(uSign, s - vec2(.004, .07), max(2.4, log2(size.x * 1024.))).r;
      col = mix(col, METAL * 1.6 * e + .006 + .10 * clamp(letter - above, 0., 1.) * e, letter);
    }
    col = reader(col, p.xy - vec2(1.25, ${READER.y}), smoothstep(0., .004, uSecond), vec3(.5, .33, .19), px);
    return mix(vec4(col, 1.), secondDoor(ray), cover(d, px));
  }
  if (id == 2) {
    vec3 e = ceilingGlow(p); float x = abs(p.x);
    vec3 col = PLASTER * (e + LAMP * .34 * exp(-max(x - .03, 0.) * 7.));
    col *= 1. - .75 * smoothstep(WIDE - .05, WIDE - .035, x);          // shadow gap beside the walls
    col = mix(col, METAL * 2., line(x - .036, .006, px));
    float lamp = line(p.x, .03, px) * step(p.z, -.6) * step(-8.8, p.z);
    return vec4(mix(col, LAMP * 2.6, lamp), 1.);
  }
  if (id == 3 || id == 103 || (id >= 8 && id % 8 == 4)) {
    float deep = px / max(-ray.y, .02) ;
    vec2 cell = floor(vec2(p.x / 1. + .5, p.z / 1.2));
    float one = hash(cell + 51.), two = hash(cell * 1.3 + 7.);
    float grain = textureGrad(uSurface, p.xz / 2.4 + vec2(one, two) * 5., vec2(px / 2.4, 0.), vec2(0., deep / 2.4)).r - .5;
    vec3 col = PAVING * (1. + (one - .5) * .07 + grain * .24);
    col *= 1. - .5 * max(line((fract(p.x) - .5), .0018, px), line((fract(p.z / 1.2 + .5) - .5) * 1.2, .0018, deep));
    vec3 e = floorGlow(p);
    // Under the bench it gets dark. The low sun reaches a little further.
    float under = id == 103 ? 1. - .97 * smoothstep(1.52, 1.74, p.x) : 1.;
    e *= under;
    // Sun that comes in through the open front doors as well.
    float front = uOpen > .5 && p.z > -4. ? sun(p, true) : 0.;
    col *= e + SUNLIGHT * (LOW_SUN.y * hallSun(p) * step(p.x, 1.77) + SUN.y * .8 * front);
    float fresnel = .055 + .94 * pow(1. - clamp(-ray.y, 0., 1.), 5.);
    return vec4(mix(col, hallMirror(p, vec3(ray.x, -ray.y, ray.z)), min(fresnel * .9, .6) * under), 1.);
  }
  if (id == 4 || id == 5) {
    float deep = px * -ray.z / max(abs(ray.x), .02);
    bool plaster = id == 5 && p.y > HEAD && p.z < FIRST && p.z > LAST;
    vec2 m = vec2(p.z, p.y); float row = floor(p.y / (HIGH / 2.)), column = floor((p.z + 9.) / 1.6);
    float one = hash(vec2(column, row) + (id == 5 ? 77. : 23.)), two = hash(vec2(column, row) * 1.7 + 4.);
    float grain = textureGrad(uSurface, m / 2.4 + vec2(one, two) * 7., vec2(deep / 2.4, 0.), vec2(0., px / 2.4)).r - .5;
    vec3 col = STONE * (1. + (one - .5) * .07 + grain * .32);
    col *= 1. - .6 * max(line((fract((p.z + 9.) / 1.6 + .5) - .5) * 1.6, .002, deep), line((fract(p.y / (HIGH / 2.) + .5) - .5) * HIGH / 2., .002, px) * step(.3, p.y) * step(p.y, 3.));
    if (plaster) col = PLASTER * .9;
    if (id == 4) {
      // Slim metal frame around the niche.
      vec2 off = vec2(max(TO - p.z, p.z - FROM), p.y - ROOF) - .03;
      col = mix(col, METAL * 2., cover(off.x, deep) * cover(off.y, px));
    }
    vec3 e = id == 4 ? rightGlow(p) + SUNLIGHT * -LOW_SUN.x * hallSun(p) : hallLight(vec2(464., p.y / HIGH * 109.), vec2(456., 0.), vec2(472., 109.));
    col = mix(col * e, METAL * .5, cover(p.y - .014, px));
    return vec4(col, 1.);
  }
  int part = id % 8;
  if (part == 2) return vec4(outside(ray, p) * (1. - .8 * cover(p.y - .05, px)), 1.);
  if (part == 3) return vec4(PLASTER * .55, 1.);
  // Oak fins: sunny on the side, darker on the narrow front.
  vec2 m = part == 1 ? vec2((p.x + WIDE + DEEP) * .9, p.y) : vec2(fract(p.z) * .5, p.y);
  vec3 col = oak(m + vec2(.02, 0.), float(id), part == 1 ? px : px * 2.);
  if (part == 0) return vec4(col * hallLight(vec2(464., p.y / HIGH * 109.), vec2(456., 0.), vec2(472., 109.)), 1.);
  float d = (-WIDE - p.x) / DEEP;
  float shade = 1. - smoothstep(HEAD - .24 * (1. - d) - .02, HEAD - .24 * (1. - d) + .02, p.y);
  float leaf = mix(1., textureLod(uLeaves, vec2(p.z * .6 + p.x, p.y) / 4., 2.8).r, .5);
  return vec4(col * (hallLight(vec2(416. + d * 32., p.y / 3. * 109.), vec2(416., 0.), vec2(448., 109.)) + SUNLIGHT * .62 * shade * leaf), 1.);
}

void main(){
  vec2 s = (v - uAim) * uView; vec3 ray = normalize(vec3(s.x, -s.y, -1.));
  float reach = 1. / -ray.z;
  // Where this pixel meets the wall, the doors and the inner side of the wall.
  vec3 a = uEye + ray * uEye.z * reach, b = uEye + ray * (uEye.z + LEAF) * reach, c = uEye + ray * (uEye.z + WALL) * reach;
  float pa = uPixel * uEye.z, pb = uPixel * (uEye.z + LEAF), pc = uPixel * (uEye.z + WALL);
  vec2 lo = vec2(-HALF, 0.), hi = vec2(HALF, TOP);

  bool before = uEye.z > .02;                              // still in front of the wall
  bool facing = uEye.z > -WALL + .005;                     // not yet in the hallway
  float past = before ? rect(a.xy, lo - pa, hi + pa) : -1.;
  float leaf = uEye.z < .01 - LEAF ? 0. : uOpen < .0005 ? 1. : cover(uOpen * (HALF + .02) - abs(b.x), pb) * step(.0005, 1. - uOpen);
  vec4 col = vec4(0.);                                     // the room shows where alpha is 0
  int id = 0;                                              // what the hallway shows, if nothing covers it
  if (past < 0. && leaf < 1.) {
    vec3 p; float t; id = hallHit(ray, p, t); col = hallShade(id, ray, p, t);
    vec4 plant = uFurnished > 0. && ray.x > 0. ? leaves(ray, t) : vec4(0.);
    col = col * (1. - plant.a) + plant;
    if (plant.a > .03) id = 0;
  }
  if (leaf > 0.) id = 0;
  if (past < 0. && facing) {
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
    if (uEye.z > .01 - LEAF) { float edge = 1. - cover(rect(b.xy, lo, hi), pb); col = mix(col, vec4(side, 1.), edge); rim += edge; }
    if (rim > 0.) id = 0;
  }
  float solid = before ? 1. - cover(rect(a.xy, lo, hi), pa) : 0.;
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
    id = 0;
  }
  // Same response as a camera: soft highlights, gentle falloff to the corners.
  vec3 x = col.rgb * 1.10 * (1. - .10 * dot(v - .5, v - .5) * 2.) * mix(.86, 1., 1. - exp(-uAge * 1.6));
  x = mix(x, 1. - exp(-x * 1.45), smoothstep(.45, 1.3, x));
  x = pow(max(x, 0.), vec3(1. / 2.2));
  o = vec4(x * col.a, col.a);
  setMark(id);
}`;

const EDGES = `${COMMON}
${SECOND_STEP}
float hash(vec2 q){ q = fract(q * vec2(.1031, .1030)); q += dot(q, q.yx + 33.33); return fract((q.x + q.y) * q.x * 7.13); }
void main(){
  vec2 q = onGrid(gl_FragCoord.xy); vec4 col;
  // Everything in front of the hallway has smooth edges already.
  if (markAt(ivec2(q)) == 0 || isCalm(q)) col = plain(q);
  else {
    vec2 s = (v - uAim) * uView; vec3 p; float t; ivec4 id;
    for (int i = 0; i < 4; i++) { vec2 k = s + FOUR[i] * vec2(uPixel, -uPixel); id[i] = hallHit(normalize(vec3(k.x, -k.y, -1.)), p, t); }
    col = mixed(id, q, onGrid(vec2(1.)));
  }
  // A fine grain, like that of a camera.
  o = vec4(col.rgb + (hash(gl_FragCoord.xy + fract(uAge) * 61.) - .5) * .016 * col.a, col.a);
}`;

/** The letters of the sign, white on black, in the font of the headlines. */
async function drawSign(name: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 128;
  const context = canvas.getContext("2d")!;
  context.fillRect(0, 0, canvas.width, canvas.height);
  const family = getComputedStyle(document.body).getPropertyValue("--font-syne") || "sans-serif";
  const font = (size: number) => `600 ${size}px ${family}`;
  await document.fonts.load(font(80), name).catch(() => undefined);
  const gap = 0.16;
  const letters = [...name];
  context.font = font(100);
  const widths = letters.map((letter) => context.measureText(letter).width / 100);
  const total = widths.reduce((sum, width) => sum + width + gap, -gap);
  const size = Math.min(84, (canvas.width - 32) / total);
  context.font = font(size);
  context.fillStyle = "#fff";
  context.textBaseline = "alphabetic";
  let x = (canvas.width - total * size) / 2;
  letters.forEach((letter, index) => {
    context.fillText(letter, x, canvas.height / 2 + size * 0.35);
    x += (widths[index] + gap) * size;
  });
  return canvas;
}

export function createDoor(
  gl: WebGL2RenderingContext,
  programs: Programs,
  urls: { light: string; hall: string; glimpse: string; lobby: string; sign: string },
  signal: AbortSignal,
) {
  const started = [ENTRANCE, EDGES, SURFACES].map(programs.start);
  const steps = createSteps(gl);
  const textures: WebGLTexture[] = [];
  const texture = textureMaker(gl, textures);
  const light = texture(false, false);
  const hall = texture(false, false);
  const glimpse = texture(false, true);
  const sign = texture(false, true);
  let lobby = texture(false, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  let isFurnished = false;
  let furnishedAt = -1; // then the cushions and plants begin to appear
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
  const drawName = async () => {
    const picture = await drawSign(urls.sign);
    if (signal.aborted) return;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sign);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(gl.TEXTURE_2D);
  };
  /**
   * The cushions and plants. The hallway works without them, so nobody waits for this picture. It
   * is handed over in small parts, because the page cannot move meanwhile.
   */
  const furnish = async () => {
    const response = await fetch(urls.lobby, { signal, priority: "high" });
    if (!response.ok) throw new Error(`${response.status} for ${urls.lobby}`);
    const picture = await createImageBitmap(await response.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "premultiply" });
    if (signal.aborted) return;
    const { width, height } = picture;
    gl.activeTexture(gl.TEXTURE0);
    const next = texture(false, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
    if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    for (let y = 0; y < height; y += 256) {
      const part = await createImageBitmap(picture, 0, y, width, Math.min(256, height - y));
      if (signal.aborted) return;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, next);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, gl.RGBA, gl.UNSIGNED_BYTE, part);
      part.close();
      await programs.done(signal);
    }
    picture.close();
    if (signal.aborted) return;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, next);
    gl.generateMipmap(gl.TEXTURE_2D);
    lobby = next;
    isFurnished = true;
  };
  const load = async () => {
    await Promise.all([
      programs.ready(signal),
      drawName(),
      fetchLight(urls.light, light),
      fetchLight(urls.hall, hall),
      fetchLight(urls.glimpse, glimpse),
    ]);
    if (signal.aborted) return;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, glimpse);
    gl.generateMipmap(gl.TEXTURE_2D);
    [entrance, edges] = started.slice(0, 2).map(programs.finish);
    ({ surface, leaves } = await createSurfaces(gl, programs, programs.finish(started[2]), texture, signal));
    if (signal.aborted) return;
    ready = true;
    furnish().catch((error) => signal.aborted || console.warn(error));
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
    [surface, leaves, light, hall, glimpse, lobby, sign].forEach((value, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, value);
      gl.uniform1i(entrance.at(["uSurface", "uLeaves", "uLight", "uHall", "uGlimpse", "uLobby", "uSign"][unit]), unit);
    });
    gl.uniform1f(entrance.at("uOpen"), frame.open);
    gl.uniform1f(entrance.at("uSecond"), frame.second);
    gl.uniform1f(entrance.at("uGranted"), frame.granted);
    if (isFurnished && furnishedAt < 0) furnishedAt = frame.age;
    gl.uniform1f(entrance.at("uFurnished"), isFurnished ? Math.min(1, (frame.age - furnishedAt) / 0.6) : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };

  /** The second step: over the office, which stays visible where the glass doors are open. */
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
