// Draws the services wall: a sunlit stone wall with four openings, one for each service.
// Like the entrance it is a small 3D scene worked out per pixel. The canvas is transparent
// beyond the left end of the wall, so the wall can slide in front of the finished room.
// The shape of the openings is in bays.ts. Their soft light is public/services/light.webp.

import { getGraphics } from "../graphics";
import { createPace } from "../room/pace";
import { createPrograms, type Program } from "../room/programs";
import { createSteps, FIRST_STEP, SECOND_STEP } from "../room/steps";
import { createSurfaces, MATERIALS, SURFACES, textureMaker } from "../room/surfaces";
import { CELL, finTurns, GEOMETRY } from "./bays";

export type WallFrame = {
  /** Point on the wall in the middle of the screen, in metres. */
  center: [number, number];
  /** Width and height of the wall in view. */
  view: [number, number];
  /** Where the visitor stands. The wall is z = 0. */
  eye: [number, number, number];
  /** Middle of each opening along the wall. */
  bays: number[];
  /** How far each opening has got, from 0 to 1. See bays.ts. */
  state: [number, number, number, number];
  /** Seconds since the laser level was switched on; 0 is off. */
  laser: number;
  /** 0 is a waiting card reader, 1 is an accepted card. */
  granted: number;
  time: number;
};

const COMMON = `#version 300 es
precision highp float; precision highp int; in vec2 v;
uniform vec3 uEye; uniform vec2 uCenter, uView; uniform vec4 uBays;
uniform float uPixel, uLaser, uGranted, uTime;        // uPixel: size of a pixel on the wall
uniform sampler2D uSurface, uLeaves, uLight, uPhoto;
#define FINS_ARE_GIVEN
${MATERIALS}
${GEOMETRY}
int bay; float home;                                 // the nearest opening and its middle
/** Distance from a point of the wall to the nearest opening. It is negative inside. */
float toOpening(vec2 p){
  float d = 1e3; bay = 0; home = uBays.x;
  for (int i = 0; i < 4; i++) { float k = max(abs(p.x - uBays[i]) - HW, abs(p.y - TOP * .5) - TOP * .5); if (k < d) { d = k; bay = i; home = uBays[i]; } }
  return d;
}
const int FRONT = 200, BESIDE = 201;                 // marks for the stone, and for everything left of the wall
`;

const WALL = `${COMMON}
${FIRST_STEP}
const vec3 SUNLIGHT = vec3(1.0, .87, .70) * 1.12;
const vec3 SKY = vec3(.90, .93, .97), PLASTER = vec3(.80, .78, .74), CONCRETE = vec3(.500, .482, .452), GALVA = vec3(.60, .615, .625);
const float EDGE = .32;                              // thickness of the wall at its left end

float leaves(vec2 q){
  vec2 sway = vec2(sin(uTime * .62) + .5 * sin(uTime * 1.37 + 1.), .6 * sin(uTime * .81 + 2.)) * .012;
  vec2 k = (q + vec2(1.1, .5)) / 6.4;
  float near = textureLod(uLeaves, k + sway * (.4 + k.y), 2.7).r, far = textureLod(uLeaves, k + vec2(.37, .21) + sway.yx * .7, 4.2).r;
  return mix(1., near, .80) * mix(1., far, .55);
}

// Soft light inside an opening: before and after its parts have moved.
vec3 soft(vec2 a, vec2 lo, vec2 hi){
  vec2 uv = clamp(a, lo + .6, hi - .6) + vec2(float(bay) * ${CELL.width}., 0.), size = vec2(${CELL.width * 4}., ${CELL.height * 2}.);
  vec3 A = texture(uLight, uv / size).rgb, B = texture(uLight, (uv + vec2(0., ${CELL.height}.)) / size).rgb;
  return 2. * mix(A * A, B * B, smoothstep(.1, .95, uState[bay]));
}
vec3 shellLight(int id, vec3 p){
  vec2 q = vec2((p.x + HW) / (2. * HW), p.y / TOP); float d = -p.z / depthOf(bay);
  if (id == 1) return soft(q * vec2(128., 140.), vec2(0.), vec2(128., 140.));
  if (id == 2) return soft(vec2(132. + d * 56., q.y * 140.), vec2(132., 0.), vec2(188., 140.));
  if (id == 3) return soft(vec2(192. + d * 56., q.y * 140.), vec2(192., 0.), vec2(248., 140.));
  if (id == 4) return soft(vec2(q.x * 128., 142. + d * 56.), vec2(0., 142.), vec2(128., 198.));
  return soft(vec2(132. + q.x * 120., 142. + d * 56.), vec2(132., 142.), vec2(252., 198.));
}
// Daylight from the opening on things that stand inside, plus what the walls throw back.
vec3 daylight(vec3 p, vec3 n){
  vec3 c[4] = vec3[4](normalize(vec3(-HW, 0., 0.) - p), normalize(vec3(HW, 0., 0.) - p), normalize(vec3(HW, TOP, 0.) - p), normalize(vec3(-HW, TOP, 0.) - p));
  vec3 f = vec3(0.);
  for (int i = 0; i < 4; i++) { vec3 a = c[i], b = c[(i + 1) % 4], x = cross(b, a); f += acos(clamp(dot(a, b), -1., 1.)) * x / max(length(x), 1e-4); }
  f /= 6.28318; float size = length(f), turn = dot(n, f) / max(size, 1e-4);
  float lit = size * mix(max(turn, 0.), pow(max((turn + .5) / 1.5, 0.), 2.), .6);
  return SKY * (abs(lit) * 1.02 + .13 + .06 * n.y) + vec3(1., .86, .68) * uState.y * .30 * float(bay == 1) * max(n.y * .8 + .25, 0.) * exp(-(TOP - p.y) * 1.1) * 1.6;
}

// Soft shadow of a bar that is seen from its end. l: direction to the sun in that plane.
float bar(vec2 p, vec2 c, float r, vec2 l, out float along){
  float size = length(l); l /= size; vec2 w = c - p; along = dot(w, l); float s = .003 + .022 * max(along, 0.);
  float d = abs(w.x * l.y - w.y * l.x); along /= size;
  return along <= 0. ? 1. : smoothstep(r - s, r + s, d);
}
// Soft shadow of a thin rod between two points.
float stick(vec3 p, vec3 a, vec3 b, float r){
  vec3 u = b - a, w = p - a; float uu = dot(u, u), us = dot(u, SUN), k = uu - us * us;
  float s = clamp((dot(w, u) - dot(w, SUN) * us) / max(k, 1e-5), 0., 1.), along = dot(a + u * s - p, SUN);
  float soft_ = .003 + .02 * max(along, 0.), d = length(p + SUN * along - a - u * s);
  return along <= .01 ? 1. : 1. - .85 * (1. - smoothstep(r - soft_, r + soft_, d)) * min(1., r / soft_ + .35);
}
float pipe(vec3 p, vec3 c, float end){ float k, s = bar(p.yz, c.xy, c.z, SUN.yz, k); return mix(1., s, smoothstep(.02, -.02, p.x + SUN.x * k - end)); }
float sunlight(vec3 p, int id){
  float k = max(-p.z, 0.) / SUN.z, s = .004 + k * .014; vec2 q = p.xy + SUN.xy * k;
  float lit = 1. - smoothstep(-s, s, rect(q, vec2(-HW, -9.), vec2(HW, TOP)));
  if (lit <= 0.) return 0.;
  float a;
  if (bay == 0) {
    if (id != 10) lit *= bar(p.xz, (COLUMN_A.xz + COLUMN_B.xz) * .5, .243, SUN.xz, a);
    if (id < 14) { float b = bar(p.xz, LEVEL.xz, .055, SUN.xz, a), y = p.y + SUN.y * a; lit *= mix(1., b, smoothstep(LEVEL.y - .12, LEVEL.y - .08, y) * (1. - smoothstep(LEVEL.y + .04, LEVEL.y + .09, y))); }
    if (id < 14) for (int i = 0; i < 3; i++) lit *= stick(p, FEET[i], LEVEL + vec3(0., -.10, 0.), .010);
  } else if (bay == 1) {
    lit *= pipe(p, DUCT, grown(0)) * pipe(p, CHILL_A, grown(1)) * pipe(p, CHILL_B, grown(2)) * pipe(p, SPRINKLER, grown(3));
    lit *= pipe(p, vec3(TRAY + .02, -.48, .11), grown(4));
  } else if (bay == 2) {
    vec2 l = normalize(SUN.xz), side = vec2(l.y, -l.x);
    // Only the fins near the line to the sun can throw a shadow here.
    int near = int(floor((p.x + SUN.x / SUN.z * (FIN_Z - p.z) + HW) * 4.5));
    for (int i = max(near - 1, 0); i <= min(near + 1, 8); i++) {
      if (id == 60 + i) continue;
      vec2 t = turnOf(i);
      lit *= bar(p.xz, finAt(i), abs(dot(t, side)) * FIN_W + abs(dot(vec2(-t.y, t.x), side)) * FIN_T, SUN.xz, a);
    }
    lit *= bar(p.xz, vec2(.12, GLAZING), .035, SUN.xz, a);
  }
  return lit * leaves(q + vec2(home, 0.));
}

// What a shiny surface mirrors: the bright opening, or the quiet inside of the wall.
vec3 mirror(vec3 p, vec3 r, float blur){
  vec3 inner = vec3(.27, .26, .24) * (1. + .3 * r.y);
  if (r.z < .02) return inner;
  float k = -p.z / r.z; vec2 q = p.xy + r.xy * k; blur *= .3 + k;
  vec3 open_ = mix(vec3(.62, .55, .46), vec3(1.05, 1.08, 1.12), smoothstep(-.25, .35, r.y));
  return mix(inner, open_, 1. - smoothstep(-blur, blur, rect(q, vec2(-HW, 0.), vec2(HW, TOP))));
}

vec3 concrete(vec2 p, float px, float seed, float holes){
  vec2 uv = p / 3.1 + seed * .37;
  float broad = textureGrad(uSurface, uv, vec2(px / 3.1, 0.), vec2(0., px / 3.1)).r - .5, close = textureGrad(uSurface, uv.yx * 4.7, vec2(px * 1.5, 0.), vec2(0., px * 1.5)).r - .5;
  vec3 col = CONCRETE * (1. + broad * .55 + close * .22);
  // Small air holes, as concrete has after the formwork comes off.
  vec2 cell = floor(p * 17.), at = fract(p * 17.) - .5; float h = hash(cell + seed), size = .02 + .07 * pow(fract(h * 91.), 3.);
  float hole = step(.88, h) * cover(length(at - (vec2(hash(cell + 3.), hash(cell + 9.)) - .5) * .7) - size, px * 17. + .02) * min(1., size / (px * 17.));
  return col * (1. - .34 * hole * holes);
}
vec3 honed(vec2 p, vec2 size, float px, float seed){
  vec2 k = p / size; vec3 col = stone(p, floor(k) + seed, px, STONE, .06);
  vec2 f = (fract(k + .5) - .5) * size;
  return col * (1. - .55 * max(line(f.x, .0016, px), line(f.y, .0016, px)));
}

vec3 shade(vec3 ray, vec3 p, vec3 n, int id, float t){
  float px = uPixel * (uEye.z - p.z) / uEye.z;       // width of a pixel here
  vec3 r = reflect(ray, n); float facing = clamp(-dot(ray, n), 0., 1.), fresnel = .04 + .96 * pow(1. - facing, 5.);
  float sun = dot(n, SUN) > 0. ? dot(n, SUN) * sunlight(p, id) : 0.;
  float wide = px / max(facing, .08);
  if (id <= 5 && id > 0) {
    vec2 m = id == 1 ? p.xy : id < 4 ? vec2(p.z, p.y) : p.xz;
    float pm = id == 1 ? px : wide;
    vec3 e = shellLight(id, p) + SUNLIGHT * sun, col;
    if (bay == 0) {
      col = concrete(m + float(id) * 1.7, pm, float(id), id == 4 ? .5 : 1.);
      if (id == 1) {
        // Formwork: one level joint, one upright joint and the holes of its ties.
        col *= 1. - .34 * max(line(p.y - 1.34, .003, px), line(p.x - .30, .003, px));
        vec2 f = vec2(abs(p.x - .30) - .32, abs(p.y - 1.34) - .44); float d = length(f) - .017;
        col *= 1. - .62 * cover(d, px) - .12 * cover(abs(d - .006) - .003, px);
      }
      if (id == 4) {
        col *= 1.12;
        for (int i = 0; i < 3; i++) col *= 1. - .55 * exp(-length(p.xz - FEET[i].xz) * 38.);
      }
    } else if (bay == 1) {
      col = id == 4 ? concrete(m, pm, 2., 0.) * 1.06 : PLASTER * (1. + (textureGrad(uSurface, m / 2.4, vec2(pm / 2.4, 0.), vec2(0., pm / 2.4)).r - .5) * .06);
      // Where a pipe goes through a side wall: a tight shadow and a slim metal collar.
      if (id == 2 || id == 3) {
        float gap = min(length(p.yz - DUCT.xy) - DUCT.z, min(min(length(p.yz - CHILL_A.xy), length(p.yz - CHILL_B.xy)) - CHILL_A.z, length(p.yz - SPRINKLER.xy) - SPRINKLER.z));
        float there = id == 2 ? 1. : smoothstep(.97, 1., grown(0));
        col = mix(col, GALVA * .62, there * cover(gap - .024, wide));
        col *= 1. - there * (.45 * exp(-abs(gap) * 30.) + .30 * line(gap - .026, .003, wide));
      }
    } else if (bay == 2) {
      col = id == 5 ? PLASTER : honed(m + vec2(.12, 0.), id == 4 ? vec2(.8, .6) : vec2(.56, 1.1), pm, float(id) * 7.);
    } else col = id == 5 ? PLASTER : honed(m + vec2(.3, .1), vec2(1.2, 1.1), pm, float(id) * 11.);
    col *= e;
    if (id == 4) col = mix(col, mirror(p, r, .5) * .8, fresnel * .5);
    if (id != 4 && id != 5) col *= 1. - .78 * cover(p.y - .007, px);
    // The level throws a flat line and an upright line of green light. Both bend over the column.
    if (bay == 0 && uLaser > 0.) {
      vec3 d = p - LEVEL; float tilt = .16 * exp(-uLaser * 1.5) * cos(uLaser * 4.6), on = smoothstep(0., .25, uLaser) * (.94 + .06 * sin(uTime * 31.));
      float flat_ = d.y - d.x * tilt, up = d.x + d.y * tilt, w = .0022 + px * .4;
      float near = min(abs(flat_), d.z < .02 ? abs(up) : 9.);
      if (near < .09) {
        vec3 back = normalize(LEVEL - p); float far = length(LEVEL - p), T0 = T; vec3 N0 = N; int ID0 = ID;
        T = 1e9; block(p + n * .002, back, COLUMN_A, COLUMN_B, 10); float seen = step(far, T); T = T0; N = N0; ID = ID0;
        float reach = seen * on * max(dot(n, back), 0.) / (.45 + far * .8);
        col += vec3(.03, 1., .26) * reach * (2.6 * exp(-near * near / (w * w)) + .16 * exp(-near * 46.));
      }
    }
    return col;
  }
  vec3 e = daylight(p, n) + SUNLIGHT * sun;
  if (id == 10) {
    vec3 col = concrete(vec2(abs(n.x) > .5 ? p.z : p.x, p.y) + 5.3, wide, 4., 1.) * 1.04 * e;
    if (uLaser > 0.) {
      vec3 d = p - LEVEL; float tilt = .16 * exp(-uLaser * 1.5) * cos(uLaser * 4.6), f = d.y - d.x * tilt, w = .0022 + px * .4;
      col += vec3(.03, 1., .26) * smoothstep(0., .25, uLaser) * max(dot(n, normalize(-d)), 0.) / (.45 + length(d) * .8) * (2.6 * exp(-f * f / (w * w)) + .16 * exp(-abs(f) * 46.));
    }
    return col;
  }
  if (id < 20) {
    if (id == 19) return mix(vec3(.05), vec3(.16, 1.3, .5), .75 * smoothstep(0., .3, uLaser)) + .1 * e;
    if (id == 18) {
      // Body of the level: dark, with a warm band and a small screen edge.
      vec2 q = p.xy - LEVEL.xy; vec3 col = mix(vec3(.030), vec3(.72, .44, .16), cover(abs(q.y + .055) - .016, px));
      col = mix(col, vec3(.008), step(.9, n.z) * cover(rect(q, vec2(-.026, -.020), vec2(.026, .024)), px));
      return col * e + mirror(p, r, .4) * fresnel * .9;
    }
    float metal = id < 14 ? .8 : .35;
    return GALVA * metal * (e * .45 + mirror(p, r, .6) * .55);
  }
  if (id < 30) {
    // Galvanised spiral duct: a thin seam winds around it, and zinc has faint flakes.
    vec3 q = n; float shine = .5;
    if (id == 20 && n.x < .5) {
      float round_ = atan(n.y, n.z) / 6.28318, k = fract(p.x / .125 + round_), seam = line((k - .5) * .125, .0028, px);
      q = normalize(n + vec3(seam * .55 * sign(k - .5) + .05 * sin(k * 6.28318), 0., 0.));
      float flake = textureGrad(uSurface, vec2(p.x, round_ * 1.7) * 2.2, vec2(px * 2.2, 0.), vec2(0., wide * 2.2)).r - .5;
      shine = .5 + flake * .28; e *= 1. - .30 * seam;
    }
    if (id == 20 && n.x > .5) { float d = length(p.yz - DUCT.xy); return mix(vec3(.05, .05, .048), GALVA * e, cover(DUCT.z - .012 - d, px)); }
    return GALVA * (e * (1. - shine) * 1.05 + mirror(p, reflect(ray, q), .55) * shine * 1.25);
  }
  if (id < 32) {
    // Chilled-water pipes in dark insulation, with a pale band every now and then.
    float band = cover(abs(fract(p.x / .66 + (id == 30 ? .22 : .55)) - .5) * .66 - .035, px), round_ = atan(n.y, n.z);
    vec3 col = mix(vec3(.040, .042, .045), id == 30 ? vec3(.20, .42, .55) : vec3(.62, .60, .56), band);
    col *= 1. - .4 * line((fract(p.x / .93 + .2) - .5) * .93, .0025, px);
    if (n.x > .5) col = mix(vec3(.38, .24, .14), col, cover(.028 - length(p.yz - (id == 30 ? CHILL_A : CHILL_B).xy), px));
    return col * e * mix(1., .55, smoothstep(.1, -.9, n.y)) + mirror(p, r, 1.2) * (.022 + fresnel * .25);
  }
  if (id < 40) {
    vec3 col = id < 33 ? vec3(.56, .055, .035) : vec3(.55, .50, .40);
    return col * e + mirror(p, r, .3) * (.05 + fresnel * .5);
  }
  if (id < 43) {
    float holes = id == 40 && n.y > .5 ? 0. : id == 41 ? cover(rect(vec2((fract(p.x / .05) - .5) * .05, p.y - TRAY - .028), vec2(-.014, -.006), vec2(.014, .006)), px) : 0.;
    return mix(GALVA * (e * .62 + mirror(p, r, .7) * .38), vec3(.045), holes * .85);
  }
  if (id < 50) {
    int k = id - 43; vec3 col = k % 3 == 0 ? vec3(.10, .24, .42) : k % 3 == 1 ? vec3(.55, .55, .53) : vec3(.12, .125, .13);
    return col * e * .85 + mirror(p, r, .5) * (.03 + fresnel * .25);
  }
  if (id == 50) return mix(PLASTER * .55, vec3(1.75, 1.55, 1.25), smoothstep(.55, .75, uState.y));
  if (id < 70) {
    int k = id - 60; vec2 turn = turnOf(k), local = p.xz - finAt(k); float x = dot(local, turn);
    vec3 col = oak(vec2(x + FIN_W + .01, p.y), float(k) * 3. + 2., wide) * 1.04;
    // Fins that stand open shade each other a little.
    col *= e * mix(1., .80 + .20 * smoothstep(-FIN_W, FIN_W, -local.y), smoothstep(.2, .9, atan(turn.y, turn.x)));
    return col + mirror(p, r, .8) * (.012 + fresnel * .30);
  }
  if (id < 80) return METAL * 1.8 * e + mirror(p, r, .3) * (.02 + fresnel * .4);
  if (id < 83) return METAL * (id == 82 ? 2.6 : 1.7) * (e + .3 * uState.w) + .004;
  if (id == 83) {
    float x = DOOR_W + .02 - slid() - p.x;
    vec3 col = oak(vec2(x, p.y), 21., px);
    col = mix(col, METAL * 1.5, max(cover(x - .014, px), cover(p.y - .05, px)));
    float pull = max(abs(x - .11) - .011, abs(p.y - 1.05) - .42);
    col *= e * mix(.55, 1., smoothstep(0., .12, DOOR_H - p.y));
    col *= 1. - .4 * (1. - smoothstep(0., .04, pull));
    return mix(col + mirror(p, r, .8) * (.012 + fresnel * .3), METAL * 2. + .03 * line(x - .104, .003, px), cover(pull, px));
  }
  // The finished office, a few metres behind the doorway.
  vec2 q = p.xy + ray.xy / -ray.z * 5., uv = vec2(.60 + q.x / 8.7, .5 - (q.y - .72) / 4.86);
  vec3 col = pow(texture(uPhoto, clamp(uv, .004, .996)).rgb, vec3(2.2));
  return col * 1.18;
}

// Card reader beside the last door, with a contact shadow and a status light.
const vec2 READER = vec2(.80, 1.08);
void reader(inout vec3 col, vec2 p, float px){
  vec2 r = p - READER, h = vec2(.040, .070);
  float body = rect(r, -h + .009, h - .009) - .009, shadow = rect(r + vec2(-.013, .016), -h + .009, h - .009) - .009;
  col *= 1. - .5 * (1. - smoothstep(-.015, .026, shadow));
  vec3 lamp = mix(vec3(1., .80, .56), vec3(.16, 1., .42), uGranted); float glow = mix(.75 + .35 * sin(uTime * 2.2), 1.7, uGranted);
  col += STONE * lamp * uGranted * .16 * exp(-length(r - vec2(0., .04)) * 9.);
  vec3 glass = vec3(.012) + vec3(.05, .055, .06) * smoothstep(-.08, .08, r.y - r.x * .5) + lamp * glow * (line(r.y - .042, .0028, px) * cover(abs(r.x) - .019, px) * 1.6);
  glass += vec3(.16) * cover(abs(length(r - vec2(0., -.016)) - .015) - .0012, px);
  col = mix(col, glass, cover(body, px));
}

vec3 inside(vec3 at, vec3 ray){
  trace(bay, at, ray); if (ID == 0) return vec3(0.);
  int id = ID; float t = T; vec3 n = N, p = at + ray * t;
  vec3 col = shade(ray, p, n, id, t);
  if (bay == 3 && id == 1) {
    float px = uPixel * (uEye.z - p.z) / uEye.z, f = max(abs(p.x) - DOOR_W, p.y - DOOR_H);
    col *= 1. - .35 * (1. - smoothstep(.03, .08, f));
    col = mix(col, METAL * 1.8 * shellLight(1, p) + .006 + .03 * line(f - .032, .003, px), cover(f - .035, px));
    reader(col, p.xy, px);
  }
  if (bay == 2) {
    // The glass partition: almost clear, with a soft reflection of the opening.
    float k = (GLAZING - at.z) / ray.z; vec3 g = at + ray * k;
    if (k > 0. && k < t && g.x > .14 && g.y > .05 && g.y < TOP - .04) { vec3 r = vec3(ray.xy, -ray.z); col = col * vec3(.80, .86, .84) + mirror(g, r, .25) * (.05 + .9 * pow(1. - r.z, 5.)) + SUNLIGHT * .018; }
  }
  return col;
}

vec3 front(vec2 p, float px){
  vec2 size = vec2(1.6, 1.12), k = vec2(p.x / size.x, (p.y + .04) / size.y);
  vec3 col = stone(p, floor(k) + 60., px, STONE, .075);
  vec2 f = (fract(k + .5) - .5) * size;
  col *= 1. - .50 * max(line(f.x, .0018, px), line(f.y, .0018, px));
  return col * (vec3(.60, .625, .665) + SUNLIGHT * SUN.z * leaves(p));
}

vec3 graded(vec3 x){
  // Same response as a camera, and as the entrance.
  x *= 1.10 * (1. - .10 * dot(v - .5, v - .5) * 2.);
  x = mix(x, 1. - exp(-x * 1.45), smoothstep(.45, 1.3, x));
  return pow(max(x, 0.), vec3(1. / 2.2));
}

void main(){
  vec2 s = (v - .5) * uView * vec2(1., -1.), p = uCenter + s; float px = uPixel;
  if (p.x < 0.) {
    // Beyond the left end of the wall: its edge, then its shadow on the room, then nothing.
    // The shadow grows as the wall arrives, so that nothing darkens the last room before that.
    vec3 ray = normalize(vec3(p, 0.) - uEye); float z = ray.x > 0. ? ray.z * -p.x / ray.x : -9.;
    float edge = cover((-EDGE - z), px * 3.);
    vec3 at = vec3(0., p.y, z);
    vec3 col = STONE * .30 * vec3(.92, .96, 1.05) * (1. + (textureLod(uSurface, vec2(z, p.y) / 2.4, 1.).r - .5) * .4) * mix(.75, 1., smoothstep(-EDGE, 0., z));
    float shadow = .42 * smoothstep(-.15, .3, uCenter.x + uView.x * .5) * exp(min(p.x + EDGE * max(-uEye.x, 0.) / uEye.z, 0.) * 5.5);
    float a = max(edge, shadow);
    o = vec4(edge > 0. ? graded(col) * edge : vec3(0.), a); setMark(BESIDE); return;
  }
  float d = toOpening(p); vec3 col;
  if (d >= 0.) {
    col = front(p, px);
    // Slim metal frame, slightly proud of the stone.
    vec2 shift = SUN.xy / SUN.z * .02;
    float f = d - .032, thrown = rect(p + shift, vec2(home - HW, 0.), vec2(home + HW, TOP)) - .032;
    col *= 1. - .35 * (1. - smoothstep(-.004, .012, thrown)) - .18 * (1. - smoothstep(0., .05, f));
    col = mix(col, METAL * 1.7 * (vec3(.6) + SUNLIGHT * leaves(p)) + .004 + .035 * line(f + .003, .003, px), cover(f, px));
    setMark(FRONT);
  } else {
    vec3 at = vec3(p - vec2(home, 0.), 0.);
    col = inside(at, normalize(at - uEye + vec3(home, 0., 0.)));
    setMark(ID);
  }
  o = vec4(graded(col), 1.);
}`;

const EDGES = `${COMMON}
${SECOND_STEP}
int seenAt(vec2 p){
  if (p.x < 0.) return BESIDE;
  if (toOpening(p) >= 0.) return FRONT;
  vec3 at = vec3(p - vec2(home, 0.), 0.);
  trace(bay, at, normalize(at - uEye + vec3(home, 0., 0.)));
  return ID;
}
void main(){
  vec2 p = uCenter + (v - .5) * uView * vec2(1., -1.), q = onGrid(gl_FragCoord.xy), scale = onGrid(vec2(1.));
  float d = toOpening(p), step_ = uPixel / scale.y;    // step_: size of a pixel of the first picture
  vec4 col;
  if (p.x > step_ * 2. && d > step_ * 2.) col = plain(q);
  else if (abs(d) < uPixel * .5 && p.x > 0.) {
    // The straight edge of an opening. How much of the pixel it covers is known exactly.
    vec2 k = vec2(p.x - home, p.y - TOP * .5), out_ = abs(k.x) - HW > abs(k.y) - TOP * .5 ? vec2(sign(k.x), 0.) : vec2(0., sign(k.y));
    vec2 there = out_ * (step_ * .5 - d), here = -out_ * (step_ * .5 + d);
    vec4 stone_ = pick(FRONT, q + there / uPixel * scale), room = pick(seenAt(p + here), q + here / uPixel * scale);
    col = fromLight(mix(stone_, room, cover(d, uPixel)));
  } else if (isCalm(q)) col = plain(q);
  else {
    ivec4 id;
    for (int i = 0; i < 4; i++) id[i] = seenAt(p + FOUR[i] * uPixel);
    col = mixed(id, q, scale);
  }
  // Fine grain, as in the entrance.
  o = vec4(col.rgb + (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * .016 * col.a, col.a);
}`;

/** A phone may lose its connection for a moment, so it tries three times. */
async function download(url: string, signal: AbortSignal) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { signal });
      if (!response.ok) throw new Error(`${response.status} for ${url}`);
      return await response.blob();
    } catch (error) {
      if (signal.aborted || attempt === 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 700));
    }
  }
}

/** Prepares the wall on its own canvas. Returns null if the browser has no WebGL2. */
export function createWall(canvas: HTMLCanvasElement, urls: { light: string; photo: string }) {
  const gl = getGraphics(canvas, { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const textures: WebGLTexture[] = [];
  const abort = new AbortController();
  const texture = textureMaker(gl, textures);
  const programs = createPrograms(gl);
  const pace = createPace(gl);
  const started = [WALL, EDGES, SURFACES].map(programs.start);
  const steps = createSteps(gl);
  let wall: Program | undefined;
  let edges: Program | undefined;
  let warm = false;
  let surface: WebGLTexture;
  let leaves: WebGLTexture;
  const light = texture(false, false);
  const photo = texture(false, true);

  const fetchPicture = async (url: string, target: WebGLTexture, isLight: boolean) => {
    // The light picture holds light, not colour, so the browser must not adjust it.
    const picture = await createImageBitmap(await download(url, abort.signal), isLight ? { colorSpaceConversion: "none" } : {});
    if (abort.signal.aborted) return;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, target);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    if (!isLight) gl.generateMipmap(gl.TEXTURE_2D);
    picture.close();
  };

  /** Loads the pictures and prepares the drawing code without holding up the page. */
  const load = () => Promise.all([programs.ready(abort.signal), fetchPicture(urls.light, light, true), fetchPicture(urls.photo, photo, false)]);

  /**
   * Call this after load(). It makes the stone and the leaves, and draws a single pixel: the
   * graphics card prepares the code only for the first drawing.
   */
  const warmUp = async () => {
    if (abort.signal.aborted) return;
    [wall, edges] = started.slice(0, 2).map(programs.finish);
    ({ surface, leaves } = await createSurfaces(gl, programs, programs.finish(started[2]), texture, abort.signal));
    if (abort.signal.aborted) return;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, 1, 1);
    render({ center: [-1, 1], view: [4, 3], eye: [-1, 1, 4], bays: [9, 14, 19, 24], state: [1, 0, 0, 0], laser: 0, granted: 0, time: 0 });
    gl.disable(gl.SCISSOR_TEST);
    await programs.done(abort.signal);
    warm = !abort.signal.aborted;
  };

  /** "share" is the part of all pixels, along one side, that the first step works out. See steps.ts. */
  const render = (frame: WallFrame, share = pace.share("scene")) => {
    if (!wall || !edges) return;
    steps.first(share);
    const set = ({ program, at }: Program, height: number) => {
      gl.useProgram(program);
      gl.uniform3f(at("uEye"), ...frame.eye);
      gl.uniform2f(at("uCenter"), ...frame.center);
      gl.uniform2f(at("uView"), ...frame.view);
      gl.uniform4f(at("uBays"), frame.bays[0], frame.bays[1], frame.bays[2], frame.bays[3]);
      gl.uniform4f(at("uState"), ...frame.state);
      gl.uniform2fv(at("uFins"), finTurns(frame.state[2]));
      gl.uniform1f(at("uPixel"), frame.view[1] / height);
      gl.uniform1f(at("uTime"), frame.time % 600);
    };
    set(wall, steps.grid[1]);
    [surface, leaves, light, photo].forEach((value, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, value);
      gl.uniform1i(wall!.at(["uSurface", "uLeaves", "uLight", "uPhoto"][unit]), unit);
    });
    gl.uniform1f(wall.at("uLaser"), frame.laser);
    gl.uniform1f(wall.at("uGranted"), frame.granted);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    set(edges, gl.drawingBufferHeight);
    steps.second(edges.at, 4);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    pace.drawn(performance.now());
  };

  const dispose = () => {
    abort.abort();
    steps.dispose();
    textures.forEach((value) => gl.deleteTexture(value));
    pace.dispose();
    programs.dispose();
  };

  return { load, warmUp, isReady: () => warm, next: pace.next, render, dispose };
}
