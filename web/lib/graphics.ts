/** Names of programs that draw with the processor, because there is no graphics card for the browser. */
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

/**
 * A WebGL2 context, or null if the device has none or would draw with its processor. That is far too
 * slow for the moving scenes and holds up the whole page, so the pictures take over there.
 */
export function getGraphics(canvas: HTMLCanvasElement, options: WebGLContextAttributes) {
  const gl = canvas.getContext("webgl2", { ...options, failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  return SOFTWARE.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))) ? null : gl;
}
