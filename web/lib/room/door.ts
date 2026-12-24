// Draws the way in to the room: a stone wall with sliding oak doors, a hallway, and a pair
// of ribbed glass doors. It is a small 3D scene of flat surfaces, worked out per pixel, so
// the camera can really walk through it. Stone, oak and leaf shadows are generated here when
// the page opens. The soft light comes from entrance-light.webp and hall-light.webp in
// public/room, made by assets/concepts/entrance-v1/bake.html. Sizes are metres and must
// match that file.

/** Middle of the card reader on the wall. The wall is z = 0 and the floor is y = 0. */
export const READER = { x: 1.42, y: 1.22 };
/** Half the width of the opening, its height, and the thickness of the wall. */
export const OPENING = { half: 1.1, height: 3.2, depth: 0.35 };

/** The hallway behind it: half its width, its height, and where it ends (z = -end). */
export const HALL = { half: 1.5, height: 3.4, end: 9 };
/** The second doors, at the end of the hallway. */
export const SECOND = { half: 0.95, height: 2.8, depth: 0.3 };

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

type Program = { program: WebGLProgram; at: (name: string) => WebGLUniformLocation | null };
type Link = (fragment: string) => Program;

const NOISE = `
float hash(vec2 q){ q = fract(q * vec2(.1031, .1030)); q += dot(q, q.yx + 33.33); return fract((q.x + q.y) * q.x * 7.13); }
// Smooth noise that repeats after "n" cells, so the textures have no visible seams.
float noise(vec2 p, vec2 n){
  vec2 i = floor(p), f = p - i; f = f * f * f * (f * (f * 6. - 15.) + 10.);
  vec2 a = mod(i, n), b = mod(i + 1., n);
  return mix(mix(hash(a), hash(vec2(b.x, a.y)), f.x), mix(hash(vec2(a.x, b.y)), hash(b), f.x), f.y);
}
float cloud(vec2 v, vec2 n, int octaves){
  float sum = 0., size = .5, all = 0.;
  for (int i = 0; i < octaves; i++) { sum += size * noise(v * n + float(i) * 17., n); all += size; size *= .55; n *= 2.; }
  return sum / all;
}`;

// Red: stone tone. Green: oak tone. Blue: oak pores.
const SURFACES = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
${NOISE}
void main(){
  float broad = cloud(v, vec2(3., 4.), 5);
  float fine = cloud(v + broad * .02, vec2(48., 64.), 4);
  float bed = cloud(v + vec2(0., broad * .05), vec2(4., 34.), 4);
  float specks = smoothstep(.77, .9, noise(v * vec2(170., 210.), vec2(170., 210.))) * smoothstep(.42, .62, cloud(v + .3, vec2(7., 9.), 3));
  float stone = .5 + (broad - .5) * .5 + (bed - .5) * .34 + (fine - .5) * .42 - specks * .24;

  float drift = (cloud(v, vec2(3., 2.), 3) - .5) * .035;
  vec2 w = vec2(v.x + drift, v.y);
  float rings = cloud(w, vec2(26., 1.), 3), lines = cloud(w, vec2(150., 2.), 3), hair = noise(w * vec2(420., 9.), vec2(420., 9.));
  float oak = .5 + (rings - .5) * .75 + (lines - .5) * .62 + (hair - .5) * .22;
  float pores = smoothstep(.7, .95, noise(w * vec2(330., 26.), vec2(330., 26.))) * smoothstep(.4, .7, lines);
  o = vec4(clamp(vec3(stone, oak, pores), 0., 1.), 1.);
}`;

const ENTRANCE = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D uSurface, uLeaves, uLight, uHall, uPhoto;
uniform vec3 uEye; uniform vec2 uAim, uView; // uView: width and height of the view at 1 m
uniform vec4 uRoom;                                  // part of the room picture in view: centre and size
uniform float uPixel, uOpen, uSecond, uGranted, uAge, uSeen;
${NOISE}
const float HALF = ${OPENING.half.toFixed(2)}, TOP = ${OPENING.height.toFixed(2)}, WALL = ${OPENING.depth.toFixed(2)}, LEAF = .2, FRAME = .05;
const float CEILING = 4.6, CANOPY = .9;
const vec3 SUN = vec3(-.46, .62, .64);               // towards the sun
const vec3 SUNLIGHT = vec3(1.0, .87, .70) * 1.12;
const vec3 INSIDE = vec3(1.0, .93, .84);             // light that falls out of the room
const vec3 STONE = vec3(.700, .610, .498), PAVING = vec3(.640, .570, .478), METAL = vec3(.016, .0165, .0175);

float line(float d, float half_, float px){ return clamp((half_ - abs(d)) / px + .5, 0., 1.) * min(1., 2. * half_ / px); }
float rect(vec2 p, vec2 a, vec2 b){ vec2 d = max(a - p, p - b); return min(max(d.x, d.y), 0.) + length(max(d, 0.)); }
float cover(float d, float px){ return clamp(.5 - d / px, 0., 1.); }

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

vec3 stone(vec2 p, vec2 cell, float px, vec3 tint, float spread){
  float id = hash(cell + 3.7), other = hash(cell * 1.7 + 9.1);
  vec2 uv = p / 2.4 + vec2(id, other) * 7.;
  if (other > .5) uv.x = -uv.x;
  float grain = textureGrad(uSurface, uv, vec2(px / 2.4, 0.), vec2(0., px / 2.4)).r - .5;
  float close = textureGrad(uSurface, uv * 5.3, vec2(px / .45, 0.), vec2(0., px / .45)).r - .5;
  vec3 col = tint * (1. + (id - .5) * spread + grain * .34 + close * .13);
  return col * mix(vec3(1.), vec3(1.03, 1., .95), (other - .5) * 1.4);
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

  // Card reader: contact shadow, body, thin bright edge, status light.
  vec2 r = p - vec2(${READER.x}, ${READER.y});
  vec2 half_ = vec2(.056, .098);
  float body = rect(r, -half_ + .012, half_ - .012) - .012;
  float shade = rect(r + vec2(-.018, .022), -half_ + .012, half_ - .012) - .012;
  col *= 1. - .5 * (1. - smoothstep(-.02, .035, shade));
  float dist = length(r - vec2(0., .058));
  vec3 lamp = mix(vec3(1., .80, .56), vec3(.16, 1., .42), uGranted);
  float glow = mix(.75 + .35 * sin(uAge * 2.2), 1.7, uGranted);
  col *= e;
  col += STONE * lamp * glow * uGranted * .10 * exp(-dist * 7.);
  vec3 glass = vec3(.012) + vec3(.05, .055, .06) * smoothstep(-.1, .1, r.y - r.x * .5) + .05 * (1. - smoothstep(0., .006, -body)) * step(0., r.y - r.x);
  glass += lamp * glow * (line(r.y - .058, .0035, px) * cover(abs(r.x) - .026, px) * 1.6 + .09 * exp(-dist * 34.));
  float ring = abs(length(r - vec2(0., -.022)) - .021);
  glass += vec3(.16) * cover(ring - .0016, px) * min(1., .0032 / px + .3);
  return mix(col, glass, cover(body, px));
}

vec3 oak(vec2 m, float side, float px){
  // m.x runs from the meeting edge outwards. Each leaf has four matched boards.
  float board = floor(m.x / .275), id = hash(vec2(board + 11., side + 5.));
  vec2 uv = vec2(fract(m.x / .275) * .46 + id * 3., m.y / 3.4 + id);
  vec4 g = textureGrad(uSurface, uv, vec2(px / .6, 0.), vec2(0., px / 3.4));
  float tone = g.g - .5;
  vec3 col = mix(vec3(.43, .262, .135), vec3(.60, .405, .235), clamp(.5 + tone * 1.25, 0., 1.)) * (1. + (id - .5) * .12);
  col *= 1. - g.b * .22;
  col *= 1. - .55 * line((fract(m.x / .275 + .5) - .5) * .275, .0015, px) * step(.1, m.x);
  return col;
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
// Daylight falls between oak fins on the left. Ribbed glass doors stand at the far end.
const float WIDE = ${HALL.half.toFixed(2)}, HIGH = ${HALL.height.toFixed(2)}, END = ${HALL.end.toFixed(2)};
const float HALF_B = ${SECOND.half.toFixed(2)}, TOP_B = ${SECOND.height.toFixed(2)}, WALL_B = ${SECOND.depth.toFixed(2)}, GLASS = .15;
const float PITCH = .8, FIN = .08, DEEP = .3, FIRST = -1.1, LAST = -8.3, HEAD = 3.;
const vec3 LOW_SUN = normalize(vec3(-.66, .50, .38));
const vec3 PLASTER = vec3(.84, .82, .78), LAMP = vec3(1., .84, .64);

vec3 hallLight(vec2 a, vec2 lo, vec2 hi){ vec3 c = texture(uHall, clamp(a, lo + .6, hi - .6) / vec2(512., 256.)).rgb; return vec3(3.05, 3.12, 3.28) * c * c; }
float along(float z){ return (-z - WALL) / (END - WALL) * 256.; }
vec3 floorGlow(vec3 p){ return hallLight(vec2((p.x + WIDE) / (2. * WIDE) * 96., along(p.z)), vec2(0.), vec2(96., 256.)); }
vec3 ceilingGlow(vec3 p){ return hallLight(vec2(104. + (p.x + WIDE) / (2. * WIDE) * 96., along(p.z)), vec2(104., 0.), vec2(200., 256.)); }
vec3 rightGlow(vec3 p){ return hallLight(vec2(208. + p.y / HIGH * 96., along(p.z)), vec2(208., 0.), vec2(304., 256.)); }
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
  if (ray.x > 0.) return 4;
  if (p.y > HEAD || p.z > FIRST || p.z < LAST) return 5;
  float k = (FIRST - p.z) / PITCH, f = fract(k) * PITCH; int cell = int(k) * 8;
  if (f < FIN) return 8 + cell;                                     // front edge of a fin
  float next = (PITCH - f) / -ray.z, glass = DEEP / -ray.x, flat_ = ray.y > 0. ? (HEAD - p.y) / ray.y : p.y / max(-ray.y, 1e-5);
  float go = min(next, min(glass, flat_)); t += go; p += ray * go;
  return go == next ? 9 + cell : go == glass ? 10 + cell : ray.y > 0. ? 11 + cell : 12 + cell;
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
  if (r.x > 0.) return STONE * (rightGlow(q) + SUNLIGHT * -LOW_SUN.x * 0. + SUNLIGHT * .62 * hallSun(q));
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
    vec2 uv = uRoom.xy + (v - .5) * uRoom.zw;
    vec3 back = vec3(.32, .31, .29);
    if (uSeen > .5) {
      back = vec3(0.);
      for (int i = -1; i <= 1; i++) back += textureLod(uPhoto, clamp(uv + vec2(rib * fine * .10 + float(i) * .020, float(i) * .012), .02, .98), 5.2).rgb / 3.;
      back = pow(back, vec3(2.2)) * 1.25 + .05;
    }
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

vec4 hallShade(int id, vec3 ray, vec3 p, float t){
  float px = uPixel * t * -ray.z;                                    // width of a pixel here
  if (id == 1) {
    vec2 lo = vec2(-HALF_B, 0.), hi = vec2(HALF_B, TOP_B);
    float d = rect(p.xy, lo, hi);
    vec3 e = endGlow(p) + SUNLIGHT * LOW_SUN.z * hallSun(p);
    float board = floor(p.x / .3 + .5);
    vec3 col = oak(vec2(abs(p.x) + .4, p.y), sign(p.x) + board, px) * e;
    float f = rect(p.xy, lo - vec2(FRAME, 1.), hi + FRAME);
    col *= 1. - .4 * (1. - smoothstep(0., .06, f));
    col = mix(col, METAL * 1.6 * e + .005 + .03 * line(f + .003, .003, px), cover(f, px));
    col = mix(col, METAL * .6, max(cover(p.y - .018, px), cover(HIGH - .03 - p.y, px)));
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
  if (id == 3 || (id >= 8 && id % 8 == 4)) {
    float deep = px / max(-ray.y, .02) ;
    vec2 cell = floor(vec2(p.x / 1. + .5, p.z / 1.2));
    float one = hash(cell + 51.), two = hash(cell * 1.3 + 7.);
    float grain = textureGrad(uSurface, p.xz / 2.4 + vec2(one, two) * 5., vec2(px / 2.4, 0.), vec2(0., deep / 2.4)).r - .5;
    vec3 col = PAVING * (1. + (one - .5) * .07 + grain * .24);
    col *= 1. - .5 * max(line((fract(p.x) - .5), .0018, px), line((fract(p.z / 1.2 + .5) - .5) * 1.2, .0018, deep));
    vec3 e = floorGlow(p);
    // Sun that comes in through the open front doors as well.
    col *= e + SUNLIGHT * (LOW_SUN.y * hallSun(p) + SUN.y * .8 * sun(p, true) * step(.5, uOpen));
    float fresnel = .055 + .94 * pow(1. - clamp(-ray.y, 0., 1.), 5.);
    return vec4(mix(col, hallMirror(p, vec3(ray.x, -ray.y, ray.z)), min(fresnel * .9, .6)), 1.);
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

vec4 hall(vec2 s){
  vec3 p[4]; float t[4]; vec3 ray[4]; int id[4];
  vec2 o4[4] = vec2[4](vec2(.125, .375), vec2(-.375, .125), vec2(.375, -.125), vec2(-.125, -.375));
  for (int i = 0; i < 4; i++) { vec2 q = s + o4[i] * uPixel; ray[i] = normalize(vec3(q.x, -q.y, -1.)); id[i] = hallHit(ray[i], p[i], t[i]); }
  if (id[0] == id[1] && id[1] == id[2] && id[2] == id[3]) {
    vec3 r = normalize(vec3(s.x, -s.y, -1.)), q; float d; int k = hallHit(r, q, d);
    return hallShade(k, r, q, d);
  }
  vec4 sum = vec4(0.);
  for (int i = 0; i < 4; i++) sum += min(hallShade(id[i], ray[i], p[i], t[i]), vec4(1.6)) / 4.;
  return sum;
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
  if (past < 0. && leaf < 1.) col = hall(s);
  if (past < 0. && facing) {
    // Sides, head and threshold of the opening.
    vec3 t = vec3((ray.x > 0. ? HALF - uEye.x : -HALF - uEye.x) / (abs(ray.x) < 1e-5 ? 1e-5 : ray.x), 1e5, 1e5);
    if (ray.y > 0.) t.y = (TOP - uEye.y) / ray.y; else if (ray.y < 0.) t.z = -uEye.y / ray.y;
    float d = min(t.x, min(t.y, t.z)); vec3 p = uEye + ray * d;
    vec3 e = p.z > -LEAF ? light(vec2(472. + (p.z + LEAF) / LEAF * 32., p.y / 3.199 * 192.), vec2(472., 0.), vec2(504., 192.), uOpen) : INSIDE * (.35 + .4 * uOpen);
    if (p.z > -LEAF) e += SUNLIGHT * .5 * sun(p, true) * (t.z <= d ? 1. : step(0., p.x));
    vec3 side = METAL * (t.z <= d ? 3.4 : 1.6) * e + .004;
    side *= 1. - .6 * line(p.z + LEAF + .03, .012, pa);     // track of the sliding doors
    col = mix(col, vec4(side, 1.), 1. - cover(rect(c.xy, lo, hi), pc));
    if (leaf > 0.) col = mix(col, vec4(door(b, pb), 1.), leaf);
    if (uEye.z > .01 - LEAF) col = mix(col, vec4(side, 1.), 1. - cover(rect(b.xy, lo, hi), pb));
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
  }
  // Same response as a camera: soft highlights, gentle falloff to the corners.
  vec3 x = col.rgb * 1.10 * (1. - .10 * dot(v - .5, v - .5) * 2.) * mix(.86, 1., 1. - exp(-uAge * 1.6));
  x = mix(x, 1. - exp(-x * 1.45), smoothstep(.45, 1.3, x));
  x = pow(max(x, 0.), vec3(1. / 2.2));
  x += (hash(gl_FragCoord.xy + fract(uAge) * 61.) - .5) * .016 * col.a;
  o = vec4(x * col.a, col.a);
}`;

const SURFACE_SIZE = 2048;
const LEAF_SIZE = 1024;

/** Draws a few olive branches. They are only ever seen as blurred shadows. */
function drawLeaves() {
  const canvas = new OffscreenCanvas(LEAF_SIZE, LEAF_SIZE);
  const context = canvas.getContext("2d")!;
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, LEAF_SIZE, LEAF_SIZE);
  context.fillStyle = context.strokeStyle = "#000";
  const branch = (x: number, y: number, angle: number, length: number, width: number) => {
    const steps = 14;
    for (let i = 0; i < steps; i++) {
      const next = [x + Math.cos(angle) * (length / steps), y + Math.sin(angle) * (length / steps)];
      context.lineWidth = width * (1 - i / steps) + 1;
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(next[0], next[1]);
      context.stroke();
      [x, y] = next;
      angle += (random() - 0.5) * 0.3;
      if (width > 3 && i > 2 && random() < 0.5) {
        branch(x, y, angle + (random() < 0.5 ? -1 : 1) * (0.5 + random() * 0.6), length * 0.5, width * 0.5);
      }
      if (width > 5) continue;
      for (const side of [-1, 1]) {
        const size = 15 + random() * 16;
        const lean = angle + side * (0.6 + random() * 0.5);
        context.beginPath();
        context.ellipse(x + Math.cos(lean) * size, y + Math.sin(lean) * size, size, size * 0.2, lean, 0, 7);
        context.fill();
      }
    }
  };
  // The texture repeats, so whatever leaves on one side comes back on the other.
  for (const x of [-1, 0, 1]) {
    for (const y of [-1, 0, 1]) {
      seed = 7;
      context.setTransform(1, 0, 0, 1, x * LEAF_SIZE, y * LEAF_SIZE);
      branch(120, 940, -1.0, 620, 9);
      branch(500, 980, -0.75, 520, 8);
      branch(90, 420, -0.45, 480, 7);
    }
  }
  return canvas;
}

export function createDoor(gl: WebGL2RenderingContext, link: Link, urls: { light: string; hall: string }, signal: AbortSignal) {
  const entrance = link(ENTRANCE);
  const textures: WebGLTexture[] = [];
  let ready = false;

  const texture = (repeat: boolean, mipmaps: boolean) => {
    const result = gl.createTexture()!;
    textures.push(result);
    gl.bindTexture(gl.TEXTURE_2D, result);
    const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    return result;
  };

  gl.activeTexture(gl.TEXTURE0);
  const surface = texture(true, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SURFACE_SIZE, SURFACE_SIZE, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
  if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  const target = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, surface, 0);
  gl.viewport(0, 0, SURFACE_SIZE, SURFACE_SIZE);
  const surfaces = link(SURFACES);
  gl.useProgram(surfaces.program);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.deleteProgram(surfaces.program);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(target);
  gl.generateMipmap(gl.TEXTURE_2D);

  const leaves = texture(true, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, drawLeaves());
  gl.generateMipmap(gl.TEXTURE_2D);

  const light = texture(false, false);
  const hall = texture(false, false);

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
    await Promise.all([fetchLight(urls.light, light), fetchLight(urls.hall, hall)]);
    ready = !signal.aborted;
  };

  /**
   * Draws over the room, which stays visible where the glass doors are open. "photo" is the
   * picture of the room, seen blurred through the glass, and "part" the part of it in view.
   */
  const render = (
    frame: DoorFrame,
    width: number,
    height: number,
    photo: WebGLTexture | undefined,
    part: { center: number[]; size: number[] },
  ) => {
    if (!ready) return;
    gl.useProgram(entrance.program);
    [surface, leaves, light, hall, photo ?? surface].forEach((value, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, value);
      gl.uniform1i(entrance.at(["uSurface", "uLeaves", "uLight", "uHall", "uPhoto"][unit]), unit);
    });
    gl.uniform3f(entrance.at("uEye"), ...frame.eye);
    gl.uniform2f(entrance.at("uAim"), ...frame.aim);
    gl.uniform2f(entrance.at("uView"), (frame.lens * width) / height, frame.lens);
    gl.uniform1f(entrance.at("uPixel"), frame.lens / height);
    gl.uniform1f(entrance.at("uOpen"), frame.open);
    gl.uniform1f(entrance.at("uSecond"), frame.second);
    gl.uniform1f(entrance.at("uSeen"), photo ? 1 : 0);
    gl.uniform4f(entrance.at("uRoom"), part.center[0], part.center[1], part.size[0], part.size[1]);
    gl.uniform1f(entrance.at("uGranted"), frame.granted);
    gl.uniform1f(entrance.at("uAge"), frame.age);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.BLEND);
  };

  const dispose = () => {
    textures.forEach((value) => gl.deleteTexture(value));
    gl.deleteProgram(entrance.program);
  };

  return { load, isReady: () => ready, render, dispose };
}

/** Where a point is on the screen, from 0 to 1. The front wall is at z = 0. */
export function onScreen({ eye, aim, lens }: DoorFrame, aspect: number, x: number, y: number, z = 0) {
  const distance = Math.max(0.05, eye[2] - z) * lens;
  return [aim[0] + (x - eye[0]) / (distance * aspect), aim[1] - (y - eye[1]) / distance];
}
