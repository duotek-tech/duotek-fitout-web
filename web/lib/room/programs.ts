// Prepares drawing code for the graphics card without holding up the page. Some devices need a
// second or more for it, so it is started early and only used when it is ready.

export type Program = { program: WebGLProgram; at: (name: string) => WebGLUniformLocation | null };

const QUAD = `#version 300 es
in vec2 p; out vec2 v;
void main(){ v = vec2(p.x, 1. - p.y); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

export function createPrograms(gl: WebGL2RenderingContext) {
  const programs: WebGLProgram[] = [];
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  // One rectangle that fills the picture is all that is ever drawn.
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  return {
    /** Starts to prepare a program. Start all of them before asking for the first one. */
    start: (fragment: string) => {
      const program = gl.createProgram()!;
      programs.push(program);
      for (const [type, source] of [
        [gl.VERTEX_SHADER, QUAD],
        [gl.FRAGMENT_SHADER, fragment],
      ] as const) {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      }
      gl.bindAttribLocation(program, 0, "p");
      gl.linkProgram(program);
      return program;
    },
    /** Waits until everything that was started is ready. */
    ready: async (signal: AbortSignal) => {
      if (!parallel) return;
      const isDone = (program: WebGLProgram) => gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR);
      while (!signal.aborted && !programs.every(isDone)) await new Promise((resolve) => setTimeout(resolve, 30));
    },
    /** Waits until the graphics card has done all work so far. The page stays free meanwhile. */
    done: async (signal: AbortSignal) => {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const end = performance.now() + 2000;
      do await new Promise((resolve) => setTimeout(resolve));
      while (sync && !signal.aborted && performance.now() < end && gl.getSyncParameter(sync, gl.SYNC_STATUS) !== gl.SIGNALED);
      gl.deleteSync(sync);
    },
    finish: (program: WebGLProgram): Program => {
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        const logs = gl.getAttachedShaders(program)?.map((shader) => gl.getShaderInfoLog(shader)).join("\n");
        throw new Error(logs?.trim() || gl.getProgramInfoLog(program) || "Shader failed to link");
      }
      const names = new Map<string, WebGLUniformLocation | null>();
      const at = (name: string) => {
        if (!names.has(name)) names.set(name, gl.getUniformLocation(program, name));
        return names.get(name)!;
      };
      return { program, at };
    },
    /** For a program that is used only once. */
    drop: (program: WebGLProgram) => {
      programs.splice(programs.indexOf(program), 1);
      gl.deleteProgram(program);
    },
    dispose: () => {
      programs.forEach((program) => gl.deleteProgram(program));
      gl.deleteBuffer(quad);
    },
  };
}
export type Programs = ReturnType<typeof createPrograms>;
