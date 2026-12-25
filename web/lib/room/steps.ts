// Draws a scene in two steps, so that it stays quick on small graphics chips.
//
// First step: every pixel is worked out once, and beside its colour the scene writes down what
// that pixel shows (its "mark"). Slower devices do this for fewer pixels.
// Second step, always for every pixel of the screen: the colours are copied. Where two different
// things meet, the scene looks up the exact edge again and mixes the colours on both sides, so
// edges are smooth and as sharp as the screen allows, however small the first picture was.

/** For the shader of the first step. "o" is the colour and "mark" says what is there (0 to 255). */
export const FIRST_STEP = `
layout(location = 0) out vec4 o;
layout(location = 1) out vec4 mark;
void setMark(int id){ mark = vec4(float(id) / 255., 0., 0., 1.); }`;

/** For the shader of the second step. */
export const SECOND_STEP = `
out vec4 o;
uniform sampler2D uPicture, uMarks;
uniform vec2 uGrid, uScreen;                          // pixels of the first picture and of the screen
uniform float uSharp;
/** A point of the screen, counted in pixels of the first picture. */
vec2 onGrid(vec2 pixel){ return pixel * uGrid / uScreen; }
int markAt(ivec2 c){ return int(texelFetch(uMarks, clamp(c, ivec2(0), ivec2(uGrid) - 1), 0).r * 255. + .5); }
/** True if nothing else begins next to this point. The marks around it are read as two averages. */
bool isCalm(vec2 q){
  vec2 c = clamp(floor(q), vec2(1.), uGrid - 2.), size = vec2(textureSize(uMarks, 0));
  return abs(texture(uMarks, c / size).r - texture(uMarks, (c + 1.) / size).r) < .001 && abs(texelFetch(uMarks, ivec2(c), 0).r - texture(uMarks, c / size).r) < .001;
}
const vec2 FOUR[4] = vec2[4](vec2(.125, .375), vec2(-.375, .125), vec2(.375, -.125), vec2(-.125, -.375));
vec4 smoothAt(vec2 q){ return texture(uPicture, clamp(q, vec2(.5), uGrid - .5) / vec2(textureSize(uPicture, 0))); }
vec4 plain(vec2 q){
  vec4 c = smoothAt(q);
  if (uSharp > 0.) {
    // A smaller first picture is a little soft. This brings back its fine lines.
    vec3 around = (smoothAt(q + vec2(.9, 0.)).rgb + smoothAt(q - vec2(.9, 0.)).rgb + smoothAt(q + vec2(0., .9)).rgb + smoothAt(q - vec2(0., .9)).rgb) / 4.;
    c.rgb = clamp(c.rgb + (c.rgb - around) * uSharp, min(c.rgb, around) - .03, max(c.rgb, around) + .03);
  }
  return c;
}
vec4 toLight(vec4 c){ return vec4(c.rgb * c.rgb, c.a); }
vec4 fromLight(vec4 c){ return vec4(sqrt(c.rgb), c.a); }
/** The light of one thing near a point: from the nearest pixel that shows it. */
vec4 pick(int id, vec2 q){
  ivec2 c = ivec2(q), way = ivec2(fract(q.x) < .5 ? -1 : 1, fract(q.y) < .5 ? -1 : 1), at = c;
  if (markAt(at) != id) { at = c + ivec2(way.x, 0);
  if (markAt(at) != id) { at = c + ivec2(0, way.y);
  if (markAt(at) != id) { at = c + way;
  if (markAt(at) != id) { at = c - ivec2(way.x, 0);
  if (markAt(at) != id) { at = c - ivec2(0, way.y);
  if (markAt(at) != id) at = c; } } } } }
  return toLight(texelFetch(uPicture, clamp(at, ivec2(0), ivec2(uGrid) - 1), 0));
}
/** The same, mixed softly from all pixels around the point that show this thing, or something in front of it (mark 0). */
vec4 pickSoftly(int id, vec2 q){
  vec2 b = floor(q - .5), f = q - .5 - b; vec4 sum = vec4(0.);
  float all = 0.;
  for (int i = 0; i < 4; i++) {
    ivec2 k = ivec2(i & 1, i >> 1), c = clamp(ivec2(b) + k, ivec2(0), ivec2(uGrid) - 1);
    vec2 w = mix(1. - f, f, vec2(k)); float weight = w.x * w.y;
    int found = weight < .001 ? -1 : markAt(c); if (found != id && found != 0) continue;
    sum += toLight(texelFetch(uPicture, c, 0)) * weight; all += weight;
  }
  return all > 0. ? sum / all : pick(id, q);
}
/** One pixel of the screen from what its four parts show. "way" is the size of a pixel on the grid. */
vec4 mixed(ivec4 id, vec2 q, vec2 way){
  if (id.x == id.y && id.y == id.z && id.z == id.w) return fromLight(pickSoftly(id.x, q));
  return fromLight((pick(id.x, q + FOUR[0] * way) + pick(id.y, q + FOUR[1] * way) + pick(id.z, q + FOUR[2] * way) + pick(id.w, q + FOUR[3] * way)) / 4.);
}`;

export function createSteps(gl: WebGL2RenderingContext) {
  const target = gl.createFramebuffer();
  const picture = gl.createTexture()!;
  const marks = gl.createTexture()!;
  let width = 0;
  let height = 0;
  const prepare = (texture: WebGLTexture, format: number, layout: number, place: number) => {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, format, width, height, 0, layout, gl.UNSIGNED_BYTE, null);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, place, gl.TEXTURE_2D, texture, 0);
  };
  const grid: [number, number] = [1, 1];

  return {
    picture,
    marks,
    /** Pixels of the first picture. */
    grid,
    /** Starts the first step. "share" is its size, 1 for all pixels of the screen. */
    first: (share: number) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      if (gl.drawingBufferWidth !== width || gl.drawingBufferHeight !== height) {
        width = gl.drawingBufferWidth;
        height = gl.drawingBufferHeight;
        gl.activeTexture(gl.TEXTURE0);
        prepare(picture, gl.RGBA8, gl.RGBA, gl.COLOR_ATTACHMENT0);
        prepare(marks, gl.R8, gl.RED, gl.COLOR_ATTACHMENT1);
        gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      }
      grid[0] = Math.max(1, Math.round(width * share));
      grid[1] = Math.max(1, Math.round(height * share));
      gl.viewport(0, 0, grid[0], grid[1]);
    },
    /** Starts the second step, on the screen. The textures go to the units "unit" and "unit" + 1. */
    second: (at: (name: string) => WebGLUniformLocation | null, unit: number) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, width, height);
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, picture);
      gl.uniform1i(at("uPicture"), unit);
      gl.activeTexture(gl.TEXTURE1 + unit);
      gl.bindTexture(gl.TEXTURE_2D, marks);
      gl.uniform1i(at("uMarks"), unit + 1);
      gl.uniform2f(at("uGrid"), grid[0], grid[1]);
      gl.uniform2f(at("uScreen"), width, height);
      gl.uniform1f(at("uSharp"), Math.min(0.8, (1 - grid[1] / height) * 2));
    },
    dispose: () => {
      gl.deleteFramebuffer(target);
      gl.deleteTexture(picture);
      gl.deleteTexture(marks);
    },
  };
}
