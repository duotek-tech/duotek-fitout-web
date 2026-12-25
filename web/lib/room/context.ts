/**
 * Browsers take the graphics context away when memory runs short or the graphics driver starts
 * again. Then the scene stops, and starts anew as soon as the context is back. If it does not come
 * back, or is lost again and again, the plain page takes over.
 */
export function watchContext(canvas: HTMLCanvasElement, stop: () => void, start: () => void, giveUp: () => void) {
  let losses = 0;
  let timer = 0;
  const onLost = (event: Event) => {
    event.preventDefault();
    window.clearTimeout(timer);
    stop();
    if (++losses > 2) giveUp();
    else timer = window.setTimeout(giveUp, 3000);
  };
  const onRestored = () => {
    window.clearTimeout(timer);
    start();
  };
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  return () => {
    window.clearTimeout(timer);
    canvas.removeEventListener("webglcontextlost", onLost);
    canvas.removeEventListener("webglcontextrestored", onRestored);
  };
}
