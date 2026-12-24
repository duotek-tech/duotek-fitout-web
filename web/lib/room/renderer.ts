// Draws the room on one WebGL2 canvas. Each stage is a photo, a line drawing ("ink") and
// a map with two panels stacked vertically: depth, and the order in which the scan passes.
// The textures are made by assets/concepts/room-sequence-v2/bake.py. At the start the
// entrance in door.ts is drawn in front of it.

import { createDoor, type DoorFrame, HALL, onScreen, SECOND } from "./door";

const QUAD = `#version 300 es
in vec2 p; out vec2 v;
void main(){ v = vec2(p.x, 1. - p.y); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

const SCENE = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D uPhotoA, uPhotoB, uMapA, uMapB, uInkB, uTrail;
uniform vec2 uCenter, uExtent, uShift;
uniform vec4 uCopy; // centre and half size of the text on screen
uniform float uDolly, uWave, uLens, uTime, uGain, uCalm, uAspect;
uniform int uLook; // index in LOOKS
uniform int uSweep; // 0 from the far end outwards, 1 from the left, 2 from the windows

const vec2 VP = vec2(.655, .45);   // vanishing point of the room
const float FOCUS = .35;           // depth that stays still when the view shifts
const float BAND = .2;             // width of the line-drawing band behind the scan (dark look)
const float GLOW = .34;            // width of the soft edge of light
const vec3 INK = vec3(1., .87, .74);

float panel(sampler2D t, vec2 uv, float i){
  uv = clamp(uv, vec2(.003), vec2(.997));
  return textureLod(t, vec2(uv.x, (uv.y + i) / 2.), 0.).r;
}
// The map has 256 levels. Averaging neighbours gives the scan edge smooth steps between them.
float scanOrder(vec2 uv){
  const vec2 s = vec2(2.4 / 688., 2.4 / 384.);
  float sum = panel(uMapA, uv, 1.) * 2.;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * .7854;
    sum += panel(uMapA, uv + vec2(cos(a), sin(a)) * s * (i % 2 == 0 ? 1. : 1.9), 1.);
  }
  return sum / 10.;
}
// When the light reaches this spot, from 0 to 1. Near things catch it slightly later.
float sweep(float depth){
  float at;
  if (uSweep == 0) {
    vec2 c = (VP - uCenter) / uExtent + .5;
    vec2 q = abs(v - c) / max(c, 1. - c);
    at = pow((q.x * q.x * q.x + q.y * q.y * q.y) * .5, 1. / 3.);
  } else {
    float x = uSweep == 1 ? v.x : 1. - v.x;
    at = (x + .22 * v.y) / 1.22;
  }
  return at * .9 + depth * .1;
}
vec2 project(vec2 b, float d){ return VP + (b + uShift * (d - FOCUS) - VP) / (1. + uDolly * d); }

// Walk from near to far until the view ray meets the depth map, so near things hide far things.
vec3 trace(sampler2D map, vec2 b){
  float d = 1., pd = 1., ph = 0., h = panel(map, project(b, 1.), 0.);
  if (h < 1.) for (int i = 1; i <= 12; i++) {
    pd = d; ph = h;
    d = 1. - float(i) / 12.;
    h = panel(map, project(b, d), 0.);
    if (h >= d) break;
  }
  float e = max(pd - ph, 0.);
  d = mix(pd, d, e / (e + max(h - d, 0.) + 1e-5));
  return vec3(project(b, d), d);
}
float hash(vec2 q){ return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }

void main(){
  vec2 base = uCenter + (v - .5) * uExtent;
  vec2 gx = dFdx(base), gy = dFdy(base);
  vec3 a = trace(uMapA, base);
  float grain = hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5;
  vec3 before = textureGrad(uPhotoA, a.xy, gx, gy).rgb;

  float trail = texture(uTrail, vec2(v.x, 1. - v.y)).r;
  vec3 col = before;

  if (uLook == 2) {
    // Dark look: a dark band with the line drawing, both for the scan and around the pointer.
    float scan = (uWave * (1. + BAND) - scanOrder(a.xy)) / BAND;
    float lens = (trail * uLens - .22) / .4;
    float t = max(scan, lens);
    if (t > 0.) {
      vec3 b = trace(uMapB, base);
      vec3 after = textureGrad(uPhotoB, b.xy, gx, gy).rgb;
      float ink = textureLod(uInkB, b.xy, 0.).r;
      float lit = smoothstep(.5, 1., t);
      vec3 plate = before * mix(1., .1, smoothstep(0., .22, t)) + vec3(.012, .013, .016);
      col = scan >= 1. ? after
        : mix(plate, after, lit) + INK * ink * (1. - lit) * smoothstep(0., .1, t) * (scan > lens ? 1.05 : .8);
    }
    float running = step(.0005, uWave) * step(uWave, .9995);
    float w = clamp(fwidth(scan), 1e-4, .06), rim = clamp(fwidth(lens), 1e-4, .2);
    float seam = exp(-abs(scan) / (w * 1.5)) + .4 * exp(-max(-scan, 0.) * 9.) * step(scan, 0.);
    col += INK * seam * running * .85;
    col = mix(col, INK, exp(-abs(lens) / (rim * 1.1)) * .4 * step(.02, uLens) * step(scan, 0.));
  } else {
    // Light and clear looks: warm light crosses the room and the next stage is there behind it.
    float wave = clamp((uWave * (1. + GLOW) - sweep(a.z)) / GLOW, 0., 1.);
    float lens = uLook == 0 ? smoothstep(.06, .7, trail) * uLens
      // The clear lens opens and closes by growing, so its edge always stays crisp.
      : (trail - mix(1.02, .3, uLens)) / .16;
    float soft = max(wave, uLook == 0 ? lens : 0.);
    if (max(soft, lens) > 0.) {
      vec3 after = textureGrad(uPhotoB, trace(uMapB, base).xy, gx, gy).rgb;
      float glow = 4. * soft * (1. - soft);
      vec3 room = mix(before, after, smoothstep(.22, .72, soft));
      // Lift the middle tones and leave the highlights, so windows and floor do not burn out.
      col = room + (1. - room) * (room * .55 * glow + INK * .07 * glow * glow);
      if (uLook == 1) col = mix(col, after, smoothstep(0., .05, lens));
    }
    float rim = clamp(fwidth(lens), 1e-4, .2);
    if (uLook == 1) col = mix(col, INK, exp(-abs(lens) / (rim * 1.1)) * .75 * step(.02, uLens));
  }

  col *= uGain * (1. - .2 * pow(length((v - .5) * vec2(1., .85)) * 1.25, 3.));
  // Lower the exposure behind the text and let it rise again slowly around it. The picture
  // keeps its detail. Only very bright spots, such as windows, are held back further.
  float away = length(max(abs(v - uCopy.xy) - uCopy.zw, 0.) * vec2(uAspect, 1.));
  col *= 1. - .36 * uCalm * (1. - smoothstep(0., .5, away));
  float light = max(dot(col, vec3(.2126, .7152, .0722)), 1e-4);
  float held = light < .3 ? light : .3 + .14 * (1. - exp(-(light - .3) / .14));
  col *= mix(1., held / light, uCalm * (1. - smoothstep(0., .16, away)));
  o = vec4(col + grain * .022, 1.);
}`;

// Soft brush that follows the pointer and fades out behind it.
const TRAIL = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D uPrev; uniform vec2 uFrom, uTo, uScale; uniform float uCore, uRadius, uFade, uStrength;
void main(){
  vec2 p = v * uScale, a = uFrom * uScale, b = uTo * uScale, ab = b - a;
  float k = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-6), 0., 1.);
  float brush = (1. - smoothstep(uRadius * uCore, uRadius, length(p - a - ab * k))) * uStrength;
  // The start of the stroke is one frame older than its end, so the trail fades without steps.
  if (dot(ab, ab) > 1e-9) brush -= (1. - k) * uFade * (.35 + brush);
  float prev = texture(uPrev, vec2(v.x, 1. - v.y)).r;
  o = vec4(max(max(prev - uFade * (.35 + prev), brush), 0.), 0., 0., 1.);
}`;

/** How one stage changes into another, both while scrolling and around the pointer. */
export const LOOKS = ["light", "clear", "dark"] as const;
export type Look = (typeof LOOKS)[number];

export type StageSource = { photo: string; ink: string; map: string };
export type Frame = {
  from: number;
  to: number;
  wave: number;
  lens: number;
  camera: { x: number; y: number; zoom: number; dolly: number };
  shift: [number, number];
  brush: { x: number; y: number; strength: number };
  /** Where the text is (centre and half size, 0 to 1) and how strongly to calm the picture there. */
  copy: { x: number; y: number; w: number; h: number; calm: number };
  gain: number;
  time: number;
  dt: number;
  /** The entrance, while the visitor is still in front of it. */
  door?: DoorFrame;
};

const ASPECT = 1376 / 768;
const VP = [0.655, 0.45];
const FOCUS = 0.35;
const DEPTH_W = 172;
const DEPTH_H = 96;

export function createRoomRenderer(
  canvas: HTMLCanvasElement,
  sources: StageSource[],
  look: Look,
  entranceLight: { light: string; hall: string },
) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;

  const program = (fragment: string) => {
    const result = gl.createProgram()!;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, QUAD],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(result, shader);
    }
    gl.bindAttribLocation(result, 0, "p");
    gl.linkProgram(result);
    if (!gl.getProgramParameter(result, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(result) ?? "Shader failed to link");
    }
    const names = new Map<string, WebGLUniformLocation | null>();
    const at = (name: string) => {
      if (!names.has(name)) names.set(name, gl.getUniformLocation(result, name));
      return names.get(name)!;
    };
    return { program: result, at };
  };

  // Eight bits per pixel leave visible steps in the fading trail, so use 16 where possible.
  const fine = gl.getExtension("EXT_color_buffer_float") ?? gl.getExtension("EXT_color_buffer_half_float");
  const scene = program(SCENE);
  const trail = program(TRAIL);
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const texture = (mipmaps: boolean) => {
    const result = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, result);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    return result;
  };

  type Stage = { photo: WebGLTexture; ink: WebGLTexture; map: WebGLTexture; depth: Uint8ClampedArray };
  const stages: (Stage | undefined)[] = sources.map(() => undefined);
  const abort = new AbortController();
  let disposed = false;
  const door = createDoor(gl, program, entranceLight, abort.signal);

  const bitmap = async (url: string) => {
    const response = await fetch(url, { signal: abort.signal });
    if (!response.ok) throw new Error(`${response.status} for ${url}`);
    return createImageBitmap(await response.blob());
  };

  const load = async (index: number) => {
    const source = sources[index];
    // Only the dark look shows the line drawing.
    const files = look === "dark" ? [source.photo, source.map, source.ink] : [source.photo, source.map];
    const [photo, map, ink] = await Promise.all(files.map(bitmap));
    if (disposed) return;
    const small = new OffscreenCanvas(DEPTH_W, DEPTH_H).getContext("2d", { willReadFrequently: true })!;
    small.drawImage(map, 0, 0, map.width, map.height / 2, 0, 0, DEPTH_W, DEPTH_H);
    const stage: Stage = {
      photo: texture(true),
      ink: texture(false),
      map: texture(false),
      depth: small.getImageData(0, 0, DEPTH_W, DEPTH_H).data,
    };
    gl.bindTexture(gl.TEXTURE_2D, stage.photo);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
    gl.generateMipmap(gl.TEXTURE_2D);
    for (const [target, picture] of [[stage.map, map], [stage.ink, ink]] as const) {
      if (!picture) continue;
      gl.bindTexture(gl.TEXTURE_2D, target);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, picture);
    }
    [photo, map, ink].forEach((picture) => picture?.close());
    stages[index] = stage;
  };

  let targets: { texture: WebGLTexture; frame: WebGLFramebuffer }[] = [];
  let trailSize = [1, 1];
  let brushAt: [number, number] | null = null;

  const resize = (width: number, height: number) => {
    canvas.width = Math.max(1, Math.round(width));
    canvas.height = Math.max(1, Math.round(height));
    const scale = 360 / Math.max(canvas.width, canvas.height);
    trailSize = [Math.ceil(canvas.width * scale), Math.ceil(canvas.height * scale)];
    targets.forEach((target) => {
      gl.deleteTexture(target.texture);
      gl.deleteFramebuffer(target.frame);
    });
    targets = [0, 1].map(() => {
      const result = { texture: texture(false), frame: gl.createFramebuffer()! };
      const [format, type] = fine ? [gl.RGBA16F, gl.HALF_FLOAT] : [gl.RGBA, gl.UNSIGNED_BYTE];
      gl.texImage2D(gl.TEXTURE_2D, 0, format, trailSize[0], trailSize[1], 0, gl.RGBA, type, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, result.frame);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, result.texture, 0);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return result;
    });
  };

  /** Where the second doors are on the screen. */
  const opening = (entrance: DoorFrame) => {
    const aspect = canvas.width / canvas.height;
    const [left, bottom] = onScreen(entrance, aspect, -SECOND.half, 0, -HALL.end);
    const [right, top] = onScreen(entrance, aspect, SECOND.half, SECOND.height, -HALL.end);
    return { left, right, top, bottom };
  };

  /** Part of the picture that is in view, like object-fit: cover, kept inside its edges. */
  const view = ({ camera, door: entrance }: Frame) => {
    const aspect = canvas.width / canvas.height;
    const extent = aspect > ASPECT ? [1, ASPECT / aspect] : [aspect / ASPECT, 1];
    const size = extent.map((value) => value / camera.zoom);
    if (entrance) {
      // Through the doors only a part of the screen shows the room. Line up the far end of
      // the room with the point the visitor looks at, and keep the opening filled.
      const { left, right, top, bottom } = opening(entrance);
      const center = [[left, right], [top, bottom]].map(([from, to], axis) => {
        const lo = Math.max(0, from);
        const hi = Math.min(1, to);
        size[axis] = Math.min(size[axis], 0.984 / Math.max(0.05, hi - lo));
        const wanted = VP[axis] + (0.5 - entrance.aim[axis]) * size[axis];
        return Math.min(0.992 - (hi - 0.5) * size[axis], Math.max(0.008 - (lo - 0.5) * size[axis], wanted));
      });
      return { size, center };
    }
    const inside = (value: number, axis: number) => {
      const edge = Math.min(0.5, size[axis] / 2 + 0.008);
      return Math.min(1 - edge, Math.max(edge, value));
    };
    return { size, center: [inside(camera.x, 0), inside(camera.y, 1)] };
  };

  const bind = (unit: number, name: string, value: WebGLTexture, at: (n: string) => WebGLUniformLocation) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, value);
    gl.uniform1i(at(name), unit);
  };

  const render = (frame: Frame) => {
    const a = stages[frame.from];
    if (!targets.length) return;
    if (a && (!frame.door || frame.door.second > 0)) drawRoom(frame, a);
    if (!frame.door) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    door.render(frame.door, canvas.width, canvas.height, a?.photo, view(frame));
  };

  const drawRoom = (frame: Frame, a: Stage) => {
    const b = stages[frame.to];

    const { x, y, strength } = frame.brush;
    // The clear lens leaves no trail, so it is always a true circle.
    const from = look === "clear" || !brushAt ? [x, y] : brushAt;
    brushAt = [x, y];
    const short = Math.min(trailSize[0], trailSize[1]);
    gl.useProgram(trail.program);
    gl.bindFramebuffer(gl.FRAMEBUFFER, targets[1].frame);
    gl.viewport(0, 0, trailSize[0], trailSize[1]);
    bind(0, "uPrev", targets[0].texture, trail.at);
    gl.uniform2f(trail.at("uFrom"), from[0], from[1]);
    gl.uniform2f(trail.at("uTo"), x, y);
    gl.uniform2f(trail.at("uScale"), trailSize[0] / short, trailSize[1] / short);
    gl.uniform1f(trail.at("uCore"), look === "light" ? 0.3 : 0.35);
    gl.uniform1f(trail.at("uRadius"), { light: 0.46, clear: 0.42, dark: 0.34 }[look] * (0.4 + 0.6 * strength));
    gl.uniform1f(trail.at("uFade"), look === "clear" ? 4 : Math.max(0.006, frame.dt * 0.95));
    gl.uniform1f(trail.at("uStrength"), strength);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    targets.reverse();

    const { size, center } = view(frame);
    gl.useProgram(scene.program);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    bind(0, "uPhotoA", a.photo, scene.at);
    bind(1, "uMapA", a.map, scene.at);
    bind(2, "uPhotoB", (b ?? a).photo, scene.at);
    bind(3, "uMapB", (b ?? a).map, scene.at);
    bind(4, "uInkB", (b ?? a).ink, scene.at);
    bind(5, "uTrail", targets[0].texture, scene.at);
    gl.uniform2f(scene.at("uCenter"), center[0], center[1]);
    gl.uniform2f(scene.at("uExtent"), size[0], size[1]);
    gl.uniform2f(scene.at("uShift"), frame.shift[0], frame.shift[1]);
    gl.uniform1f(scene.at("uDolly"), frame.camera.dolly);
    // Never scan over to a picture that has not arrived yet.
    gl.uniform1f(scene.at("uWave"), b ? frame.wave : 0);
    gl.uniform1f(scene.at("uLens"), b ? frame.lens : 0);
    gl.uniform1f(scene.at("uTime"), frame.time % 100);
    gl.uniform1f(scene.at("uGain"), frame.gain);
    gl.uniform1i(scene.at("uLook"), LOOKS.indexOf(look));
    gl.uniform1i(scene.at("uSweep"), frame.from);
    gl.uniform4f(scene.at("uCopy"), frame.copy.x, frame.copy.y, frame.copy.w, frame.copy.h);
    gl.uniform1f(scene.at("uCalm"), frame.copy.calm);
    gl.uniform1f(scene.at("uAspect"), canvas.width / canvas.height);
    if (frame.door) {
      // Only the doorway shows the room, so the rest need not be drawn.
      const { left, right, top, bottom } = opening(frame.door);
      const x = Math.floor(left * canvas.width) - 2;
      const y = Math.floor((1 - bottom) * canvas.height) - 2;
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(x, y, Math.ceil((right - left) * canvas.width) + 4, Math.ceil((bottom - top) * canvas.height) + 4);
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.SCISSOR_TEST);
  };

  /** Screen position (0 to 1) of a point in the picture, following the same camera. */
  const locate = (frame: Frame, stage: number, u: number, v: number): [number, number] => {
    const depth = stages[stage]?.depth;
    const column = Math.min(DEPTH_W - 1, Math.floor(u * DEPTH_W));
    const row = Math.min(DEPTH_H - 1, Math.floor(v * DEPTH_H));
    const d = depth ? depth[(row * DEPTH_W + column) * 4] / 255 : FOCUS;
    const { size, center } = view(frame);
    return [u, v].map((value, axis) => {
      const moved = VP[axis] + (value - VP[axis]) * (1 + frame.camera.dolly * d);
      return (moved - frame.shift[axis] * (d - FOCUS) - center[axis]) / size[axis] + 0.5;
    }) as [number, number];
  };

  const dispose = () => {
    disposed = true;
    abort.abort();
    stages.forEach((stage) => {
      if (!stage) return;
      gl.deleteTexture(stage.photo);
      gl.deleteTexture(stage.ink);
      gl.deleteTexture(stage.map);
    });
    targets.forEach((target) => {
      gl.deleteTexture(target.texture);
      gl.deleteFramebuffer(target.frame);
    });
    door.dispose();
    gl.deleteBuffer(quad);
    gl.deleteProgram(scene.program);
    gl.deleteProgram(trail.program);
  };

  return {
    load,
    loadDoor: door.load,
    isLoaded: (index: number) => Boolean(stages[index]),
    isDoorReady: door.isReady,
    resize,
    render,
    locate,
    dispose,
  };
}
