// The four openings in the services wall and everything that stands in them, as code for a
// shader. wall.ts draws it, and assets/concepts/services-v1/bake.mjs makes the soft light
// from the same code, so the two always match. Sizes are metres, counted from the middle of
// the bottom edge of an opening. z is negative inside the wall.

export const BAY = { half: 1, height: 2.2 };

/** Which light picture part belongs to which surface. One cell is 256 x 200 pixels per opening. */
export const CELL = { width: 256, height: 200 };

/**
 * uState holds how far each opening has got, from 0 to 1: the laser is level, the services
 * are in, the oak fins have turned, the door is open.
 * trace() finds the first surface: T is the distance, N its direction and ID what it is.
 * ID 0 is the open air in front of the wall. IDs 1 to 5: back, left, right, floor, top.
 */
export const GEOMETRY = `
uniform vec4 uState;
const float HW = ${BAY.half.toFixed(2)}, TOP = ${BAY.height.toFixed(2)};
const vec3 SUN = normalize(vec3(-.50, .60, .63));    // towards the sun
float ease(float t){ t = clamp(t, 0., 1.); return t < .5 ? 4. * t * t * t : 1. - 4. * (1. - t) * (1. - t) * (1. - t); }
float depthOf(int bay){ return bay == 3 ? .42 : .9; }

// 01: a concrete column, two conduits and a laser level on three legs.
const vec3 COLUMN_A = vec3(-.78, 0., -.9), COLUMN_B = vec3(-.42, TOP, -.56);
const vec3 LEVEL = vec3(.26, .80, -.46);
const vec3 FEET[3] = vec3[3](
  vec3(LEVEL.x + .27 * cos(1.2), 0., LEVEL.z + .27 * sin(1.2)), vec3(LEVEL.x + .27 * cos(3.2944), 0., LEVEL.z + .27 * sin(3.2944)),
  vec3(LEVEL.x + .27 * cos(5.3888), 0., LEVEL.z + .27 * sin(5.3888)));
// 02: pipes along the wall. They grow from the left, one after the other.
const vec3 DUCT = vec3(1.71, -.48, .27), CHILL_A = vec3(1.20, -.42, .070), CHILL_B = vec3(1.01, -.42, .070), SPRINKLER = vec3(.77, -.34, .026);
const float TRAY = .42;
float grown(int k){ return mix(-1.12, 1.12, ease(uState.y * 1.8 - float(k) * .2)); }
// 03: oak fins that turn like a blind, in front of limestone and a glass partition.
const float FIN_Z = -.22, FIN_W = .1085, FIN_T = .014, GLAZING = -.62;
#ifdef FINS_ARE_GIVEN
uniform vec2 uFins[9];                                // finTurns() below, worked out once per picture
vec2 turnOf(int k){ return uFins[k]; }
#else
vec2 turnOf(int k){ float a = 1.12 * ease(uState.z * 1.6 - float(k) * .075); return vec2(cos(a), sin(a)); }
#endif
vec2 finAt(int k){ return vec2(-HW + (float(k) + .5) * 2. / 9., FIN_Z); }
// 04: a doorway with one sliding oak door.
const float DOOR_W = .60, DOOR_H = 2.02, LEAF_Z = -.49;
float slid(){ return 1.24 * ease(uState.w); }

float T; vec3 N; int ID;
void hit(float t, vec3 n, int id){ if (t > 1e-4 && t < T) { T = t; N = n; ID = id; } }
// True if the ray passes through a box. It saves the tests of everything inside when it does not.
bool meets(vec3 ro, vec3 rd, vec3 a, vec3 b){
  vec3 i = 1. / rd, x = (a - ro) * i, y = (b - ro) * i, l = min(x, y), h = max(x, y);
  return max(max(l.x, l.y), l.z) <= min(min(h.x, h.y), min(h.z, T));
}
void block(vec3 ro, vec3 rd, vec3 a, vec3 b, int id){
  vec3 i = 1. / rd, x = (a - ro) * i, y = (b - ro) * i, l = min(x, y), h = max(x, y);
  float e = max(max(l.x, l.y), l.z), f = min(min(h.x, h.y), h.z);
  if (e < f) hit(e, -sign(rd) * step(l.yzx, l.xyz) * step(l.zxy, l.xyz), id);
}
// A pipe along x. c: height, depth and radius.
void tube(vec3 ro, vec3 rd, vec3 c, float x0, float x1, int id){
  vec2 o = ro.yz - c.xy, d = rd.yz; float a = dot(d, d), b = dot(o, d), h = b * b - a * (dot(o, o) - c.z * c.z);
  if (h > 0.) { float t = (-b - sqrt(h)) / a, x = ro.x + rd.x * t; if (x > x0 && x < x1) hit(t, vec3(0., (o + d * t) / c.z), id); }
  if (rd.x < -1e-5) { float t = (x1 - ro.x) / rd.x; vec2 q = o + d * t; if (dot(q, q) < c.z * c.z) hit(t, vec3(1., 0., 0.), id); }
}
// A pipe that stands upright. c: x, depth and radius.
void post(vec3 ro, vec3 rd, vec3 c, float y0, float y1, int id){
  vec2 o = ro.xz - c.xy, d = rd.xz; float a = dot(d, d), b = dot(o, d), h = b * b - a * (dot(o, o) - c.z * c.z);
  if (h > 0.) { float t = (-b - sqrt(h)) / a, y = ro.y + rd.y * t; vec2 n = (o + d * t) / c.z; if (y > y0 && y < y1) hit(t, vec3(n.x, 0., n.y), id); }
}
// A thin rod between two points.
void rod(vec3 ro, vec3 rd, vec3 pa, vec3 pb, float r, int id){
  vec3 ba = pb - pa, oc = ro - pa;
  float baba = dot(ba, ba), bard = dot(ba, rd), baoc = dot(ba, oc);
  float a = baba - bard * bard, b = baba * dot(oc, rd) - baoc * bard, c = baba * dot(oc, oc) - baoc * baoc - r * r * baba, h = b * b - a * c;
  if (h > 0.) { float t = (-b - sqrt(h)) / a, y = baoc + t * bard; if (y > 0. && y < baba) hit(t, (oc + t * rd - ba * y / baba) / r, id); }
}
void fin(vec3 ro, vec3 rd, int k, int id){
  vec2 turn = turnOf(k), at = finAt(k); float c = turn.x, s = turn.y; mat2 m = mat2(c, -s, s, c);
  vec2 o = m * (ro.xz - at), d = m * rd.xz; float before = T;
  block(vec3(o.x, ro.y, o.y), vec3(d.x, rd.y, d.y), vec3(-FIN_W, -.1, -FIN_T), vec3(FIN_W, TOP + .1, FIN_T), id);
  if (T < before) { vec2 n = N.xz * m; N = vec3(n.x, N.y, n.y); }
}
void items(int bay, vec3 ro, vec3 rd){
  if (bay == 0) {
    block(ro, rd, COLUMN_A, COLUMN_B, 10);
    if (meets(ro, rd, vec3(.65, .87, -.91), vec3(.82, TOP, -.83))) {
      post(ro, rd, vec3(.70, -.875, .013), 1.02, TOP, 11);
      post(ro, rd, vec3(.77, -.875, .013), 1.02, TOP, 12);
      block(ro, rd, vec3(.655, .88, -.9), vec3(.815, 1.02, -.835), 13);
    }
    if (meets(ro, rd, vec3(LEVEL.x - .29, -.01, LEVEL.z - .29), vec3(LEVEL.x + .29, LEVEL.y + .08, LEVEL.z + .29))) {
      for (int i = 0; i < 3; i++) rod(ro, rd, LEVEL + vec3(0., -.10, 0.), FEET[i], .0085, 14 + i);
      post(ro, rd, vec3(LEVEL.xz, .036), LEVEL.y - .13, LEVEL.y - .085, 17);
      block(ro, rd, LEVEL - vec3(.045, .085, .038), LEVEL + vec3(.045, .045, .038), 18);
      post(ro, rd, vec3(LEVEL.xz, .024), LEVEL.y + .045, LEVEL.y + .075, 19);
    }
  } else if (bay == 1) {
    if (meets(ro, rd, vec3(-1.2, DUCT.x - .29, DUCT.y - .29), vec3(1.2, TOP, DUCT.y + .29))) {
      float a = grown(0);
      tube(ro, rd, DUCT, -1.2, a, 20);
      for (int i = 0; i < 3; i++) {
        float x = -.66 + float(i) * .66;
        if (x < a) { tube(ro, rd, DUCT + vec3(0., 0., .014), x - .02, x + .02, 21 + i); post(ro, rd, vec3(x, DUCT.y, .006), DUCT.x + DUCT.z, TOP, 24 + i); }
      }
    }
    if (meets(ro, rd, vec3(-1.2, .89, CHILL_A.y - .09), vec3(1.2, 1.32, CHILL_A.y + .08))) {
      float b = grown(1), c = grown(2);
      for (int i = 0; i < 3; i++) { float x = -.66 + float(i) * .66; if (x + .2 < c) block(ro, rd, vec3(x + .18, .90, CHILL_A.y - .085), vec3(x + .21, 1.31, CHILL_A.y - .06), 27 + i); }
      tube(ro, rd, CHILL_A, -1.2, b, 30);
      tube(ro, rd, CHILL_B, -1.2, c, 31);
    }
    if (meets(ro, rd, vec3(-1.2, SPRINKLER.x - .11, SPRINKLER.y - .032), vec3(1.2, SPRINKLER.x + .03, SPRINKLER.y + .032))) {
      float d = grown(3);
      tube(ro, rd, SPRINKLER, -1.2, d, 32);
      for (int i = 0; i < 2; i++) {
        float x = -.42 + float(i) * .92;
        if (x < d) { post(ro, rd, vec3(x, SPRINKLER.y, .013), SPRINKLER.x - .10, SPRINKLER.x, 33 + i); post(ro, rd, vec3(x, SPRINKLER.y, .030), SPRINKLER.x - .108, SPRINKLER.x - .098, 35 + i); }
      }
    }
    if (meets(ro, rd, vec3(-1.2, TRAY - .001, -.661), vec3(1.2, TRAY + .06, -.299))) {
      float e = grown(4);
      block(ro, rd, vec3(-1.2, TRAY, -.66), vec3(e, TRAY + .006, -.30), 40);
      block(ro, rd, vec3(-1.2, TRAY, -.306), vec3(e, TRAY + .052, -.30), 41);
      block(ro, rd, vec3(-1.2, TRAY, -.66), vec3(e, TRAY + .052, -.654), 42);
      for (int i = 0; i < 7; i++) tube(ro, rd, vec3(TRAY + .026 + .012 * mod(float(i), 2.), -.355 - float(i) * .038, .0175), -1.2, e - .04 - .03 * mod(float(i) * 1.7, 2.), 43 + i);
    }
    block(ro, rd, vec3(-.86, TOP - .012, -.215), vec3(.86, TOP + .1, -.185), 50);
  } else if (bay == 2) {
    // Only the fins that the ray can reach: it crosses their row between two places.
    float i = 1. / (abs(rd.z) < 1e-5 ? 1e-5 : rd.z), near = ro.x + rd.x * max((FIN_Z + FIN_W + .01 - ro.z) * i, 0.), far = ro.x + rd.x * max((FIN_Z - FIN_W - .01 - ro.z) * i, 0.);
    int first = int(clamp(floor((min(near, far) - FIN_W - .01 + HW) * 4.5), 0., 9.)), last = int(clamp(floor((max(near, far) + FIN_W + .01 + HW) * 4.5), -1., 8.));
    for (int k = first; k <= last; k++) fin(ro, rd, k, 60 + k);
    if (meets(ro, rd, vec3(.09, -.01, GLAZING - .04), vec3(HW + .11, TOP + .11, GLAZING + .04))) {
      block(ro, rd, vec3(.10, 0., GLAZING - .03), vec3(.14, TOP, GLAZING + .03), 70);
      block(ro, rd, vec3(.10, 0., GLAZING - .03), vec3(HW + .1, .05, GLAZING + .03), 71);
      block(ro, rd, vec3(.10, TOP - .04, GLAZING - .03), vec3(HW + .1, TOP + .1, GLAZING + .03), 72);
    }
  }
}
void trace(int bay, vec3 ro, vec3 rd){
  T = 1e9; N = vec3(0.); ID = 0;
  float deep = depthOf(bay);
  hit(((rd.x > 0. ? HW : -HW) - ro.x) / rd.x, vec3(-sign(rd.x), 0., 0.), rd.x > 0. ? 3 : 2);
  hit(((rd.y > 0. ? TOP : 0.) - ro.y) / rd.y, vec3(0., -sign(rd.y), 0.), rd.y > 0. ? 5 : 4);
  if (rd.z < 0.) hit((-deep - ro.z) / rd.z, vec3(0., 0., 1.), 1);
  if (bay == 3 && ID == 1) {
    vec3 p = ro + rd * T;
    if (abs(p.x) < DOOR_W && p.y < DOOR_H) {
      // Through the doorway: its sides, then the door, then the finished office.
      T = 1e9;
      hit(((rd.x > 0. ? DOOR_W : -DOOR_W) - ro.x) / rd.x, vec3(-sign(rd.x), 0., 0.), 80);
      hit(((rd.y > 0. ? DOOR_H : 0.) - ro.y) / rd.y, vec3(0., -sign(rd.y), 0.), rd.y > 0. ? 81 : 82);
      float t = (LEAF_Z - ro.z) / rd.z; float x = ro.x + rd.x * t;
      if (x < DOOR_W + .02 - slid()) hit(t, vec3(0., 0., 1.), 83);
      hit((LEAF_Z - .07 - ro.z) / rd.z, vec3(0., 0., 1.), 84);
    }
  }
  items(bay, ro, rd);
  if (rd.z > 0. && -ro.z / rd.z < T) { T = -ro.z / rd.z; N = vec3(0.); ID = 0; }
}`;

/** The cosine and sine of each oak fin's turn, for "uFins". "state" is how far opening 03 has got. */
export function finTurns(state: number) {
  const turns = new Float32Array(18);
  for (let k = 0; k < 9; k++) {
    const t = Math.min(1, Math.max(0, state * 1.6 - k * 0.075));
    const turn = 1.12 * (t < 0.5 ? 4 * t ** 3 : 1 - 4 * (1 - t) ** 3);
    turns[k * 2] = Math.cos(turn);
    turns[k * 2 + 1] = Math.sin(turn);
  }
  return turns;
}
