"use client";

import Image from "next/image";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { hero, transformation } from "@/content/home";
import { type DoorFrame, HALL, onScreen, READER } from "@/lib/room/door";
import { isPinned, PINNED_QUERY, ROOM_ID } from "@/lib/room/pinned";
import { createRoomRenderer, type Frame, type Look, LOOKS } from "@/lib/room/renderer";
import {
  cameraAt,
  doorAt,
  DOORWAY,
  layersAt,
  LEAD,
  openAt,
  phaseAt,
  secondAt,
  segmentFill,
  SENSOR,
  smooth,
  STOPS,
  TRAVEL,
  walkAt,
} from "@/lib/room/timeline";
import entranceLight from "@/public/room/entrance-light.webp";
import hallLight from "@/public/room/hall-light.webp";
import entranceTall from "@/public/room/entrance-tall.webp";
import entrance from "@/public/room/entrance.webp";
import ink1 from "@/public/room/01-shell-ink.webp";
import map1 from "@/public/room/01-shell-map.webp";
import small1 from "@/public/room/01-shell-1600.webp";
import large1 from "@/public/room/01-shell-2560.webp";
import ink2 from "@/public/room/02-services-ink.webp";
import map2 from "@/public/room/02-services-map.webp";
import small2 from "@/public/room/02-services-1600.webp";
import large2 from "@/public/room/02-services-2560.webp";
import ink3 from "@/public/room/03-partitions-ink.webp";
import map3 from "@/public/room/03-partitions-map.webp";
import small3 from "@/public/room/03-partitions-1600.webp";
import large3 from "@/public/room/03-partitions-2560.webp";
import ink4 from "@/public/room/04-finished-ink.webp";
import map4 from "@/public/room/04-finished-map.webp";
import small4 from "@/public/room/04-finished-1600.webp";
import large4 from "@/public/room/04-finished-2560.webp";
import { Icon } from "./icons";
import { Words } from "./words";

const pictures = [
  { ink: ink1, map: map1, small: small1, large: large1 },
  { ink: ink2, map: map2, small: small2, large: large2 },
  { ink: ink3, map: map3, small: small3, large: large3 },
  { ink: ink4, map: map4, small: small4, large: large4 },
];
const { stages } = transformation;
/** The card is read, the doors slide, and the visitor walks in. */
const READ_SECONDS = 0.45;
const SLIDE_SECONDS = 1.7;
const WALK_SECONDS = 10.5;
/** Look of the changes between stages. To compare them, open the page with ?look=light, clear or dark. */
const LOOK: Look = "light";
const label = "font-label text-label-sm uppercase";
const order = (index: number) => ({ "--i": index }) as CSSProperties;
const copyState = (block: number, phase: number) =>
  phase === block * 2 ? "on" : phase < block * 2 ? "before" : "after";

export function Room() {
  const roomRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState(0);
  const [inScene, setInScene] = useState(false);
  const [inside, setInside] = useState(false);
  const walkIn = useRef<(() => void) | null>(null);

  useEffect(() => {
    const room = roomRef.current;
    const canvas = canvasRef.current;
    if (!room || !canvas) return;

    const query = window.matchMedia(PINNED_QUERY);
    let stop: (() => void) | undefined;
    const sync = () => {
      if (isPinned(room) && !stop) stop = play(room, canvas, setPhase, setInScene, setInside, walkIn);
      if (!isPinned(room) && stop) {
        stop();
        stop = undefined;
      }
    };
    const giveUp = (event: Event) => {
      event.preventDefault();
      goStatic(room);
      sync();
    };
    sync();
    query.addEventListener("change", sync);
    canvas.addEventListener("webglcontextlost", giveUp);
    return () => {
      query.removeEventListener("change", sync);
      canvas.removeEventListener("webglcontextlost", giveUp);
      stop?.();
    };
  }, []);

  const goTo = (index: number) => {
    const room = roomRef.current;
    if (!room) return;
    window.scrollTo({ top: room.offsetTop + STOPS[index] * window.innerHeight });
  };

  return (
    <section
      id={ROOM_ID}
      ref={roomRef}
      aria-labelledby="room-title"
      className="relative bg-[#08090a] text-on-primary pinned:h-[990svh] pinned:bg-[#cdc2b2]"
    >
      <div id="hero" className="absolute top-0" />
      <div id="transformation" className="absolute top-[max(100svh,560px)] pinned:top-[calc(385svh+80px)]" />

      <div className="pinned:sticky pinned:top-0 pinned:h-svh pinned:overflow-hidden">
        <picture>
          <source media={`${PINNED_QUERY} and (max-aspect-ratio: 9/10)`} srcSet={entranceTall.src} />
          <source media={PINNED_QUERY} srcSet={entrance.src} />
          {/* The scene swaps this still for the live canvas, which next/image cannot express. */}
          <img
            src={large4.src}
            srcSet={`${small4.src} 1600w, ${large4.src} 2560w`}
            sizes="max(100vw, 180vh)"
            alt={hero.imageAlt}
            fetchPriority="high"
            className="room-poster absolute inset-x-0 top-0 h-[max(100svh,560px)] w-full object-cover pinned:h-full"
          />
        </picture>
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 hidden size-full pinned:block" />
        <div
          aria-hidden="true"
          data-on={inside}
          data-text={phase > 1}
          className="pointer-events-none absolute inset-x-0 top-0 h-[max(100svh,560px)] room-scrim pinned:h-full"
        />

        <p
          className={`${label} room-gutter absolute inset-x-0 top-20 z-10 flex justify-start md:justify-end lg:top-24`}
        >
          <span data-concept className="flex items-center gap-2 rounded-sm bg-primary/55 px-2.5 py-1.5 backdrop-blur-md">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-secondary-container" />
            {hero.conceptLabel}
          </span>
        </p>

        {/* Hero */}
        <div
          data-copy={copyState(0, phase)}
          className="hero-copy room-gutter relative z-10 flex min-h-[max(100svh,560px)] flex-col justify-end pt-32 pb-8 lg:pb-10 pinned:pointer-events-none pinned:absolute pinned:inset-0 pinned:min-h-0"
        >
          <p className={`${label} hero-label rise mb-5 text-secondary-container lg:mb-7`}>{hero.divisionLabel}</p>
          <h1 className="type-hero max-w-[9.6em] font-display font-semibold">
            <Words text={hero.title} />
          </h1>
          <div className="hero-row mt-7 flex flex-col gap-6 lg:mt-10 lg:flex-row lg:items-end lg:justify-between">
            <p className="hero-intro rise max-w-[54ch] text-body-md text-pretty text-on-primary/85 lg:text-body-lg" style={order(4)}>
              {hero.intro}
            </p>
            <div className="rise pointer-events-auto flex flex-wrap items-center gap-x-7 gap-y-3" style={order(8)}>
              <a href={hero.enquiryCta.href} className="button-fill">
                {hero.enquiryCta.label}
                <Icon name="arrowForward" className="text-title-md" />
              </a>
              <a
                href={hero.sequenceCta.href}
                onClick={(event) => {
                  if (!walkIn.current || event.metaKey || event.ctrlKey || event.shiftKey) return;
                  event.preventDefault();
                  walkIn.current();
                }}
                className="button-line"
              >
                {hero.sequenceCta.label}
                <Icon name="arrowForward" className="rotate-90 text-title-md" />
              </a>
            </div>
          </div>
        </div>

        {/* The card reader beside the doors. Scrolling opens them as well. */}
        <button
          type="button"
          data-reader
          aria-label={hero.doorLabel}
          onClick={() => walkIn.current?.()}
          className="reader absolute top-0 left-0 z-20 hidden cursor-pointer pinned:block"
        >
          <span aria-hidden="true" />
        </button>

        <h2 id="room-title" className="room-gutter type-stage relative z-10 pt-section font-display font-semibold pinned:sr-only">
          {transformation.title}
        </h2>
        <a
          href="#room-end"
          className="sr-only z-30 rounded-sm bg-surface text-label-lg text-on-surface focus:not-sr-only focus:absolute focus:right-5 focus:bottom-24 focus:px-gutter-md focus:py-2"
        >
          {transformation.skipLink}
        </a>

        {/* Stages 01 to 04 */}
        <ol role="list" className="flex flex-col gap-section py-section pinned:contents">
          {stages.map((stage, index) => (
            <li
              key={stage.title}
              data-copy={copyState(index + 1, phase)}
              className="pinned:pointer-events-none pinned:absolute pinned:inset-0 pinned:z-10 pinned:flex pinned:flex-col pinned:justify-end pinned:pb-24 lg:pinned:pb-32"
            >
              <Image
                src={pictures[index].large}
                alt={stage.alt}
                sizes="100vw"
                quality={85}
                className="mb-gutter-lg h-auto w-full pinned:hidden"
              />
              <div className="room-gutter">
                <p className={`${label} rise mb-3 text-secondary-container lg:mb-5`}>{stage.kicker}</p>
                <h3 className="type-stage max-w-[9em] font-display font-semibold">
                  <Words text={stage.title} />
                </h3>
                <div className="mt-4 flex flex-col gap-5 lg:mt-7 lg:flex-row lg:items-end lg:justify-between">
                  <p className="rise max-w-[54ch] text-body-sm text-pretty text-on-primary/85 lg:text-body-lg" style={order(3)}>
                    {stage.description}
                  </p>
                  {index === stages.length - 1 && (
                    <div className="rise pointer-events-auto shrink-0" style={order(6)}>
                      <a href={transformation.cta.href} className="button-fill">
                        {transformation.cta.label}
                        <Icon name="arrowForward" className="text-title-md" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>

        {/* Callouts repeat phrases from the descriptions, so they are hidden from screen readers. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 hidden pinned:block">
          {stages.map((stage, index) =>
            stage.callouts.map((callout, spot) => (
              <div
                key={`${index}-${callout.label}`}
                data-callout
                data-stage={index}
                data-x={callout.x}
                data-y={callout.y}
                data-side={callout.side}
                style={order(spot)}
                className="callout group absolute top-0 left-0 will-change-transform"
              >
                <span className="absolute -top-1 -left-1 size-2 rounded-full bg-on-primary ring-4 ring-on-primary/25" />
                <span className="absolute top-0 left-2 flex h-0 items-center group-data-[side=left]:right-2 group-data-[side=left]:left-auto group-data-[side=left]:flex-row-reverse">
                  <span className="callout-line h-px w-6 origin-left bg-on-primary/80 group-data-[side=left]:origin-right lg:w-12" />
                  <span className="callout-label w-max max-w-40 rounded-sm bg-primary/60 px-2.5 py-1.5 text-label-lg backdrop-blur-md lg:max-w-64">
                    {callout.label}
                  </span>
                </span>
              </div>
            )),
          )}
        </div>

        {/* Timeline */}
        <nav
          aria-label={transformation.stripLabel}
          data-open={inScene}
          className="room-gutter absolute inset-x-0 bottom-0 z-20 hidden pb-5 transition-[opacity,translate,visibility] duration-500 ease-out data-[open=false]:invisible data-[open=false]:translate-y-6 data-[open=false]:opacity-0 lg:pb-8 pinned:block"
        >
          <ol role="list" className="grid grid-cols-4 gap-2 lg:gap-4">
            {stages.map((stage, index) => {
              const current = phase > 0 && Math.min(3, Math.floor((phase - 1) / 2)) === index;
              return (
                <li key={stage.shortTitle}>
                  <button
                    type="button"
                    aria-current={current ? "step" : undefined}
                    aria-label={stage.shortTitle}
                    onClick={() => goTo(index)}
                    className={`group block w-full cursor-pointer pt-4 text-left transition-colors duration-300 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary-container ${current ? "text-on-primary" : "text-on-primary/75 hover:text-on-primary"}`}
                  >
                    <span className="block h-0.5 overflow-hidden bg-on-primary/30 transition-colors duration-300 group-hover:bg-on-primary/55">
                      <span data-fill style={{ transform: "scaleX(0)" }} className="block h-full origin-left bg-secondary-container" />
                    </span>
                    <span className={`${label} mt-3 block`}>
                      <span className="lg:hidden">0{index + 1}</span>
                      <span className="hidden lg:inline">{stage.shortTitle}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
      <div id="room-end" tabIndex={-1} className="absolute bottom-0 outline-none" />
    </section>
  );
}

/** Turns the room into the plain page with pictures and text. */
function goStatic(room: HTMLElement) {
  room.dataset.static = "";
  // The doors only introduce the live scene. The plain page opens on the finished room.
  room.querySelectorAll<HTMLSourceElement>("picture source").forEach((source) => {
    source.media = "not all";
  });
}

/** Runs the live scene until the returned function is called. */
function play(
  room: HTMLElement,
  canvas: HTMLCanvasElement,
  setPhase: (phase: number) => void,
  setInScene: (inScene: boolean) => void,
  setInside: (inside: boolean) => void,
  walkIn: { current: (() => void) | null },
) {
  const fallBack = () => goStatic(room);
  const wantsLarge = Math.max(window.innerWidth, window.innerHeight * 1.79) * window.devicePixelRatio > 1700;
  const address = new URLSearchParams(window.location.search);
  const asked = address.get("look") ?? address.get("lens");
  let renderer: ReturnType<typeof createRoomRenderer> = null;
  try {
    renderer = createRoomRenderer(
      canvas,
      pictures.map((picture) => ({
        photo: (wantsLarge && window.innerWidth >= 768 ? picture.large : picture.small).src,
        ink: picture.ink.src,
        map: picture.map.src,
      })),
      LOOKS.find((look) => look === asked) ?? LOOK,
      { light: entranceLight.src, hall: hallLight.src },
    );
  } catch (error) {
    console.error(error);
  }
  if (!renderer) {
    fallBack();
    return () => {};
  }
  const scene = renderer;

  const callouts = [...room.querySelectorAll<HTMLElement>("[data-callout]")].map((element) => ({
    element,
    stage: Number(element.dataset.stage),
    u: Number(element.dataset.x) / 1376,
    v: Number(element.dataset.y) / 768,
    side: element.dataset.side,
    width: 0,
  }));
  const fills = [...room.querySelectorAll<HTMLElement>("[data-fill]")];
  const blocks = [...room.querySelectorAll<HTMLElement>("[data-copy]")].map((element) => ({
    parts: [...element.querySelectorAll<HTMLElement>("h1, h3, p")],
    x: 0,
    y: 0,
    w: 0,
    h: 0,
  }));
  const copy = { x: 0.3, y: 0.7, w: 0.3, h: 0.2, calm: 0 };

  let request = 0;
  let visible = true;
  let stopped = false;
  let width = 1;
  let height = 1;
  let roof = 0;
  let floor = 0;
  let beside = 0;
  let badge = { left: 0, bottom: 0 };
  let quality = Math.min(window.devicePixelRatio, 1.75);
  let slowFrames = 0;
  let last = performance.now();
  let started = 0;
  let phase = -1;
  let inScene: boolean | undefined;
  let inside: boolean | undefined;

  const scrolled = () => {
    const { top } = room.getBoundingClientRect();
    return Math.min(TRAVEL, Math.max(0, -top / height));
  };
  const resize = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    width = box.width;
    height = box.height;
    scene.resize(width * quality, height * quality);
    // Upright screens: the doors stand between the concept label and the headline, or next
    // to the label if that space is too low. offsetTop ignores the animation of the text.
    const concept = room.querySelector("[data-concept]")!.getBoundingClientRect();
    floor = (room.querySelector<HTMLElement>(".hero-label")!.offsetTop - 18) / height;
    roof = (concept.bottom - box.top + 10) / height;
    badge = { left: concept.left - 8, bottom: concept.bottom - box.top + 20 };
    beside = 0;
    if (floor - roof < 0.22) {
      roof = (concept.top - box.top) / height;
      beside = concept.right / width;
    }
    callouts.forEach((callout) => {
      callout.width = callout.element.querySelector<HTMLElement>(".callout-label")!.offsetWidth + 70;
    });
    blocks.forEach((block) => {
      const boxes = block.parts.map((part) => part.getBoundingClientRect());
      // The first part is the small label, whose box is as wide as the page.
      const right = Math.max(...boxes.slice(1).map((part) => part.right));
      const top = Math.min(...boxes.map((part) => part.top)) - box.top;
      const bottom = Math.max(...boxes.map((part) => part.bottom)) - box.top;
      block.w = (right - boxes[0].left) / width / 2;
      block.h = (bottom - top) / height / 2;
      block.x = (boxes[0].left - box.left) / width + block.w;
      block.y = top / height + block.h;
    });
  };
  resize();
  let u = scrolled();

  // The entrance: a card is read, then the doors slide by themselves.
  const reader = room.querySelector<HTMLElement>("[data-reader]")!;
  const door = { granted: 0, slide: 0, second: 0 };
  const glide = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
  let walk: { from: number; start: number } | null = null;
  const stopWalk = () => {
    walk = null;
  };
  walkIn.current = () => {
    walk = { from: scrolled(), start: performance.now() };
  };

  // Pointer: where it is, and an easing copy that the view follows.
  const pointer = { x: 0.5, y: 0.5, at: -1e9 };
  const eased = { x: 0.5, y: 0.5 };
  const brush = { x: 0.7, y: 0.4, strength: 0 };
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    pointer.x = event.clientX / width;
    pointer.y = event.clientY / height;
    pointer.at = performance.now();
  };

  const tick = (now: number) => {
    request = 0;
    if (stopped || !visible) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    // Drop the resolution if the device cannot keep up.
    if (started && now - started > 1500 && now - last > 24) slowFrames++;
    else slowFrames = Math.max(0, slowFrames - 0.5);
    if (slowFrames > 30 && quality > 0.7) {
      quality *= 0.8;
      slowFrames = 0;
      resize();
    }
    last = now;
    request = requestAnimationFrame(tick);

    if (walk) {
      // Walk in at a calm, even pace. Any scroll, touch or key gives control back.
      const t = Math.min(1, Math.max(0, (now - walk.start) / 1000 - READ_SECONDS) / WALK_SECONDS);
      const goal = walk.from + ((STOPS[0] - walk.from) * walkAt(t)) / STOPS[0];
      // Wait in the hallway if the room has not arrived yet.
      if (goal > SENSOR && !scene.isLoaded(0)) walk.start += dt * 1000;
      else window.scrollTo({ top: room.offsetTop + goal * height, behavior: "instant" });
      if (t >= 1) stopWalk();
    }
    u += (scrolled() - u) * (1 - Math.exp(-dt / 0.12));
    const seconds = now / 1000;
    const tall = width / height < 0.9;

    const nextPhase = phaseAt(u);
    if (nextPhase !== phase) setPhase((phase = nextPhase));
    if (u > DOORWAY[1] !== inside) setInside((inside = u > DOORWAY[1]));
    if (u > LEAD + 0.2 !== inScene) setInScene((inScene = u > LEAD + 0.2));
    fills.forEach((fill, index) => {
      fill.style.transform = `scaleX(${segmentFill(index, u)})`;
    });

    // The view leans towards the pointer and never stands completely still.
    const follow = 1 - Math.exp(-dt / 0.35);
    eased.x += (pointer.x - eased.x) * follow;
    eased.y += (pointer.y - eased.y) * follow;
    const shift: [number, number] = [
      (eased.x - 0.5) * -0.03 + Math.sin(seconds * 0.32) * 0.005,
      (eased.y - 0.5) * -0.02 + Math.cos(seconds * 0.24) * 0.004,
    ];

    // Without a moving pointer the look-through wanders by itself.
    const idle = now - pointer.at > 2600;
    const goal = idle
      ? tall
        ? { x: 0.5 + Math.sin(seconds * 0.5) * 0.3, y: 0.27 + Math.sin(seconds * 0.73 + 1) * 0.08 }
        : { x: 0.68 + Math.sin(seconds * 0.42) * 0.1, y: 0.52 + Math.sin(seconds * 0.61 + 1) * 0.08 }
      : pointer;
    const chase = 1 - Math.exp(-dt / (idle ? 0.9 : 0.09));
    brush.x += (goal.x - brush.x) * chase;
    brush.y += (goal.y - brush.y) * chase;

    const layers = layersAt(u);
    const camera = { ...cameraAt(u, tall) };
    const outside = u < LEAD;
    if (outside ? !scene.isDoorReady() : !scene.isLoaded(layers.from)) return;
    if (!started) {
      started = now;
      room.dataset.live = "";
    }
    brush.strength = outside ? 0 : Math.min(1, brush.strength + dt * 0.9);

    let entranceFrame: DoorFrame | undefined;
    if (outside) {
      const { zoom, ...view } = doorAt(u, width / height, roof, floor, beside);
      camera.zoom = zoom;
      const near = walk !== null || u > 0.08;
      const forced = openAt(u);
      door.granted = forced > 0 ? 1 : Math.min(1, Math.max(0, door.granted + (near ? dt : -dt) / (READ_SECONDS * 0.4)));
      const ready = near && (door.granted === 1 || door.slide > 0);
      const waited = !walk || now - walk.start > READ_SECONDS * 1000;
      door.slide = Math.min(1, Math.max(0, door.slide + (near ? (ready && waited ? dt : 0) : -dt) / SLIDE_SECONDS));
      // The second doors stay shut until there is a room to show behind them.
      const seen = scene.isLoaded(0);
      door.second = Math.min(1, Math.max(0, door.second + (seen && u > SENSOR ? dt : -dt) / SLIDE_SECONDS));
      // The view follows the pointer less where a wall is close.
      const [x0, y0, z] = view.eye;
      const sway = z > 0 ? 0.034 * z : 0.05 * Math.min(1, -z / 2) * Math.min(1, (z + HALL.end) / 2);
      const breath = Math.min(1, Math.abs(z), z + HALL.end);
      entranceFrame = {
        ...view,
        eye: [
          x0 + (eased.x - 0.5) * sway + Math.sin(seconds * 0.32) * 0.018 * breath,
          y0 - (eased.y - 0.5) * sway * 0.5 + Math.cos(seconds * 0.24) * 0.01 * breath,
          z,
        ],
        open: Math.max(glide(door.slide), forced),
        second: seen ? Math.max(glide(door.second), secondAt(u)) : 0,
        granted: door.granted * door.granted * (3 - 2 * door.granted),
        age: (now - started) / 1000,
      };
      const [x, y] = onScreen(entranceFrame, width / height, READER.x, READER.y);
      reader.style.transform = `translate3d(${(x * width).toFixed(1)}px, ${(y * height).toFixed(1)}px, 0)`;
    } else {
      door.slide = door.granted = door.second = 1;
    }
    reader.dataset.state = u > 0.3 ? "gone" : door.granted > 0.5 ? "open" : "waiting";

    // The hero text stands on the stone wall, so only the stage texts calm the room.
    const block = phase > 0 && phase % 2 === 0 ? blocks[phase / 2] : undefined;
    const ease = 1 - Math.exp(-dt / 0.18);
    copy.calm += ((block ? 1 : 0) - copy.calm) * ease;
    if (block) {
      const move = copy.calm < 0.1 ? 1 : ease;
      for (const key of ["x", "y", "w", "h"] as const) copy[key] += (block[key] - copy[key]) * move;
    }

    const frame: Frame = {
      ...layers,
      camera,
      shift,
      brush,
      copy,
      gain: 1.06 + smooth(LEAD + 4.6, LEAD + 5.6, u) * 0.06 + (1 - smooth(0.6, LEAD + 0.3, u)) * 0.05,
      time: seconds,
      dt,
      door: entranceFrame,
    };
    scene.render(frame);

    callouts.forEach((callout) => {
      const near = Math.abs(phase - (callout.stage + 1) * 2) < 2;
      let show = phase === (callout.stage + 1) * 2 && scene.isLoaded(callout.stage);
      if (near) {
        const [x, y] = scene.locate(frame, callout.stage, callout.u, callout.v);
        const px = x * width;
        const py = y * height;
        const left = tall ? x > 0.5 : callout.side === "left";
        const space = left ? px : width - px;
        // Keep clear of the header and of the copy at the bottom left.
        const lowest = tall ? 0.5 : x > 0.52 ? 0.74 : 0.56;
        show &&= px > 20 && px < width - 20 && space > callout.width && py > (tall ? 140 : 108) && py < height * lowest;
        // Keep clear of the concept label as well.
        if (!tall && (left ? px : px + callout.width) > badge.left) show &&= py > badge.bottom;
        callout.element.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
        callout.element.dataset.side = left ? "left" : "right";
      }
      callout.element.dataset.show = String(show);
    });
  };
  const wake = () => {
    if (request || stopped) return;
    last = performance.now();
    request = requestAnimationFrame(tick);
  };

  // Load what the visitor sees first, then the rest one by one.
  const first = layersAt(u);
  const queue = [...new Set([first.from, first.to, 0, 1, 2, 3])];
  (async () => {
    if (u < LEAD) await scene.loadDoor();
    for (const index of queue) await scene.load(index);
    if (!scene.isDoorReady()) await scene.loadDoor();
  })().catch((error) => {
    if (stopped) return;
    console.error(error);
    fallBack();
    stop();
  });

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  observer.observe(room);
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  window.addEventListener("pointermove", onPointer, { passive: true });
  const takeOver = ["wheel", "touchstart", "keydown"] as const;
  takeOver.forEach((name) => window.addEventListener(name, stopWalk, { passive: true }));
  wake();

  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(request);
    observer.disconnect();
    sizes.disconnect();
    window.removeEventListener("pointermove", onPointer);
    takeOver.forEach((name) => window.removeEventListener(name, stopWalk));
    walkIn.current = null;
    delete room.dataset.live;
    scene.dispose();
  };
  return stop;
}
