import { getGraphics } from "../graphics";
import { createPrograms } from "../room/programs";
import { createFilm } from "../tour/film";

// The office as a small model that is built in four phases. It is a film of a 3D model, made by
// assets/concepts/office-tour-v1/model.py. It plays by itself from the phase on show to the next
// one, forwards or backwards, and then stands still.

/** Frames of the film where a phase starts or is complete. Keep them in step with model.py. */
export const FRAMES = [0, 54, 118, 206, 270];
const PER_SECOND = 30;
/** Colour of the page behind the model: surface-container-low in app/globals.css. */
const PAGE = [244 / 255, 243 / 255, 241 / 255] as const;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v;
uniform sampler2D first;
uniform sampler2D second;
uniform float share;
uniform vec3 page;
out vec4 color;
void main() {
  vec3 model = mix(texture(first, v).rgb, texture(second, v).rgb, share);
  // Compression can leave the empty ground one step darker than the page. Such small differences go.
  vec3 off = abs(model - page);
  model = mix(page, model, smoothstep(0.005, 0.016, max(off.r, max(off.g, off.b))));
  // The film fades into the page, so that its edges never show.
  vec2 edge = min(v, 1.0 - v);
  color = vec4(mix(page, model, smoothstep(0.0, 0.03, min(edge.x, edge.y))), 1.0);
}`;

/** Returns null without WebGL2. "onShow" is called with the first picture. */
export function createModel(canvas: HTMLCanvasElement, url: string, start: number, onShow: () => void, onError: (error: unknown) => void) {
  // An empty canvas lets the still picture behind it through. Without "alpha" it would be black.
  const gl = getGraphics(canvas, { alpha: true, antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) return null;
  const programs = createPrograms(gl);
  const started = programs.start(FRAGMENT);
  const abort = new AbortController();
  let share: WebGLUniformLocation | null | undefined;
  // The page stays free while the drawing code is prepared.
  programs.ready(abort.signal).then(() => {
    if (closed) return;
    const { program, at } = programs.finish(started);
    gl.useProgram(program);
    gl.uniform1i(at("first"), 0);
    gl.uniform1i(at("second"), 1);
    gl.uniform3f(at("page"), ...PAGE);
    share = at("share");
  }).catch(onError);

  const film = createFilm(gl, url, { keep: 22, exact: true }, onError);
  let position = start;
  let target = start;
  let request = 0;
  let last = 0;
  let shown = false;
  let closed = false;

  const draw = () => {
    if (share === undefined) return false;
    const picture = film.at(position);
    // Wait for the exact picture. The film never jumps.
    if (!picture || Math.abs(picture.position - position) > 0.01 || (picture.a === picture.b && Math.abs(picture.a.frame - position) > 0.01)) return false;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, picture.a.texture);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, picture.b.texture);
    gl.uniform1f(share, picture.mix);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!shown) onShow();
    shown = true;
    return true;
  };

  const tick = (now: number) => {
    request = 0;
    if (closed) return;
    const seconds = Math.min(0.05, (now - last) / 1000);
    last = now;
    const way = target - position;
    film.seek(position);
    if (draw()) {
      if (way === 0) return;
      // Someone who has scrolled past a whole phase sees it faster.
      const speed = PER_SECOND * Math.max(1, Math.abs(way) / 60);
      position = way > 0 ? Math.min(target, position + speed * seconds) : Math.max(target, position - speed * seconds);
    }
    request = requestAnimationFrame(tick);
  };
  const wake = () => {
    if (request || closed) return;
    last = performance.now();
    request = requestAnimationFrame(tick);
  };

  return {
    /** Plays to a frame and stops there. */
    play: (frame: number) => {
      target = frame;
      wake();
    },
    /**
     * A new size empties the canvas until the next picture, so small changes are left to the browser. On
     * phones the space for the model changes in every frame while the text of a phase unfolds.
     */
    resize: (width: number, height: number) => {
      if (shown && Math.abs(width / canvas.width - 1) < 0.2) return;
      canvas.width = Math.round(width);
      canvas.height = Math.round(height);
      if (shown) draw();
      wake();
    },
    dispose: () => {
      closed = true;
      cancelAnimationFrame(request);
      abort.abort();
      film.dispose();
      programs.dispose();
    },
  };
}
