// The materials shared by the entrance (door.ts) and the services wall (../services/wall.ts).
// Stone, oak and leaf shadows are generated when the page opens, so there are no pictures
// to load and no licences to record.

import type { Program, Programs } from "./programs";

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

/** For shaders that show the materials. They need "uniform sampler2D uSurface". */
export const MATERIALS = `
${NOISE}
const vec3 STONE = vec3(.700, .610, .498), METAL = vec3(.016, .0165, .0175);
float line(float d, float half_, float px){ return clamp((half_ - abs(d)) / px + .5, 0., 1.) * min(1., 2. * half_ / px); }
float rect(vec2 p, vec2 a, vec2 b){ vec2 d = max(a - p, p - b); return min(max(d.x, d.y), 0.) + length(max(d, 0.)); }
float cover(float d, float px){ return clamp(.5 - d / px, 0., 1.); }

vec3 stone(vec2 p, vec2 cell, float px, vec3 tint, float spread){
  float id = hash(cell + 3.7), other = hash(cell * 1.7 + 9.1);
  vec2 uv = p / 2.4 + vec2(id, other) * 7.;
  if (other > .5) uv.x = -uv.x;
  float grain = textureGrad(uSurface, uv, vec2(px / 2.4, 0.), vec2(0., px / 2.4)).r - .5;
  float close = textureGrad(uSurface, uv * 5.3, vec2(px / .45, 0.), vec2(0., px / .45)).r - .5;
  vec3 col = tint * (1. + (id - .5) * spread + grain * .34 + close * .13);
  return col * mix(vec3(1.), vec3(1.03, 1., .95), (other - .5) * 1.4);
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
}`;

// Red: stone tone. Green: oak tone. Blue: oak pores.
export const SURFACES = `#version 300 es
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

const SURFACE_SIZE = 2048;
const LEAF_SIZE = 1024;

/** Draws a few olive branches. They are only ever seen as blurred shadows. */
async function drawLeaves() {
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
      await new Promise((resolve) => setTimeout(resolve));
    }
  }
  return canvas;
}

/** The entrance and the services wall use the same leaves. */
let drawnLeaves: ReturnType<typeof drawLeaves> | undefined;

/** Makes textures and remembers them in "made", so they can be deleted later. */
export const textureMaker = (gl: WebGL2RenderingContext, made: WebGLTexture[]) => (repeat: boolean, mipmaps: boolean) => {
  const result = gl.createTexture()!;
  made.push(result);
  gl.bindTexture(gl.TEXTURE_2D, result);
  const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  return result;
};

/**
 * "surfaces" is the prepared program SURFACES. It is used once and then dropped. The work is cut
 * into small parts, because the page cannot move while a small graphics chip draws one big picture.
 */
export async function createSurfaces(
  gl: WebGL2RenderingContext,
  programs: Programs,
  surfaces: Program,
  texture: ReturnType<typeof textureMaker>,
  signal: AbortSignal,
) {
  gl.activeTexture(gl.TEXTURE0);
  const surface = texture(true, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SURFACE_SIZE, SURFACE_SIZE, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
  if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  const target = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, surface, 0);
  gl.viewport(0, 0, SURFACE_SIZE, SURFACE_SIZE);
  gl.useProgram(surfaces.program);
  gl.enable(gl.SCISSOR_TEST);
  for (let y = 0; y < SURFACE_SIZE && !signal.aborted; y += SURFACE_SIZE / 16) {
    gl.scissor(0, y, SURFACE_SIZE, SURFACE_SIZE / 16);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    await programs.done(signal);
  }
  gl.disable(gl.SCISSOR_TEST);
  programs.drop(surfaces.program);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(target);
  gl.bindTexture(gl.TEXTURE_2D, surface);
  gl.generateMipmap(gl.TEXTURE_2D);
  await programs.done(signal);

  const drawn = await (drawnLeaves ??= drawLeaves());
  gl.activeTexture(gl.TEXTURE0);
  const leaves = texture(true, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, drawn);
  gl.generateMipmap(gl.TEXTURE_2D);
  return { surface, leaves };
}
