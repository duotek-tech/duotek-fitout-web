"use client";

import { useEffect, useRef } from "react";
import { createModel, FRAMES } from "@/lib/model/player";
import { canPlay } from "@/lib/tour/film";

/** A new film needs a new name, because browsers keep the old one. */
const FILM = "/model/model-2.bin";
/** Width of a picture in the film. */
const WIDTH = 1200;

/**
 * The office as a model that builds itself up to "phase" (0 to 3) once it is in view. It is only
 * a picture that moves: put a still of the same phase behind it, for everyone who gets no film.
 */
export function Model({ phase, className = "" }: { phase: number; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const model = useRef<ReturnType<typeof createModel>>(null);
  const wanted = useRef(phase);
  const inView = useRef(false);

  useEffect(() => {
    wanted.current = phase;
    if (inView.current) model.current?.play(FRAMES[phase + 1]);
  }, [phase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !canPlay() || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stopped = false;

    const stop = (error?: unknown) => {
      if (stopped) return;
      stopped = true;
      if (error) console.error(error);
      near.disconnect();
      view.disconnect();
      sizes.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      model.current?.dispose();
      model.current = null;
      delete canvas.dataset.live;
    };
    const onLost = (event: Event) => {
      event.preventDefault();
      stop();
    };
    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width) return;
      const scale = Math.min(window.devicePixelRatio, WIDTH / width);
      model.current?.resize(width * scale, height * scale);
    };
    const sizes = new ResizeObserver(resize);

    // The film is loaded when the visitor comes near, and plays when the model is well in view.
    const near = new IntersectionObserver(
      (entries) => {
        // The newest message counts, if a busy browser hands over several at once.
        if (!entries.at(-1)!.isIntersecting || model.current || stopped) return;
        near.disconnect();
        try {
          const start = FRAMES[wanted.current];
          model.current = createModel(canvas, FILM, start, () => (canvas.dataset.live = ""), stop);
          if (!model.current) return stop();
        } catch (error) {
          return stop(error);
        }
        sizes.observe(canvas);
        resize();
        if (inView.current) model.current.play(FRAMES[wanted.current + 1]);
      },
      { rootMargin: "150% 0px" },
    );
    const view = new IntersectionObserver(
      (entries) => {
        inView.current = entries.at(-1)!.isIntersecting;
        if (inView.current) model.current?.play(FRAMES[wanted.current + 1]);
      },
      { threshold: 0.35 },
    );
    near.observe(canvas);
    view.observe(canvas);
    canvas.addEventListener("webglcontextlost", onLost);
    return () => stop();
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={`model-film ${className}`} />;
}
