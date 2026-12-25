"use client";

import Image from "next/image";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { header, hero, tour } from "@/content/home";
import { type DoorFrame, onScreen, READER } from "@/lib/room/door";
import { watchContext } from "@/lib/room/context";
import { isPinned, isWallHere, PINNED_QUERY, ROOM_ID, wallSlide } from "@/lib/room/pinned";
import { createRoomRenderer } from "@/lib/room/renderer";
import {
  frameAt,
  inHallway,
  openAt,
  partAt,
  phaseAt,
  secondAt,
  SENSOR,
  standAt,
  stepAt,
  TALL,
  TRAVEL,
  walkAt,
} from "@/lib/room/timeline";
import { canPlay } from "@/lib/tour/film";
import entranceLight from "@/public/room/entrance-light.webp";
import hallLight from "@/public/room/hall-light.webp";
import entranceTall from "@/public/room/entrance-tall.webp";
import entrance from "@/public/room/entrance.webp";
import lobbySmall from "@/public/room/lobby-small.webp";
import lobby from "@/public/room/lobby.webp";
import glimpse from "@/public/tour/glimpse.webp";
import hallPicture from "@/public/tour/01-hall.webp";
import cabinPicture from "@/public/tour/02-cabins.webp";
import meetingPicture from "@/public/tour/03-meeting.webp";
import seniorPicture from "@/public/tour/04-senior.webp";
import { Icon } from "./icons";
import { Words } from "./words";

const pictures = [hallPicture, cabinPicture, meetingPicture, seniorPicture];
/** Files in public/tour. A new film needs a new name, because browsers keep the old one. */
const FILMS = { wide: "/tour/walk-wide-4.bin", tall: "/tour/walk-tall-5.bin" };
/** The card is read, the doors slide, and the visitor walks in. */
const READ_SECONDS = 0.45;
const SLIDE_SECONDS = 1.7;
const WALK_SECONDS = 17;
const label = "font-label text-label-sm uppercase";
const order = (index: number) => ({ "--i": index }) as CSSProperties;
const copyState = (block: number, phase: number) =>
  phase === block * 2 ? "on" : phase < block * 2 ? "before" : "after";

export function Room() {
  const roomRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState(0);
  const walkIn = useRef<(() => void) | null>(null);

  useEffect(() => {
    const room = roomRef.current;
    const canvas = canvasRef.current;
    if (!room || !canvas) return;

    const query = window.matchMedia(PINNED_QUERY);
    let running: (() => void) | undefined;
    const stop = () => {
      running?.();
      running = undefined;
    };
    const sync = () => {
      if (!isPinned(room)) stop();
      else running ??= play(room, canvas, setPhase, walkIn, giveUp);
    };
    /** Turns the walk into the plain page with pictures and text. */
    const giveUp = () => {
      room.dataset.static = "";
      // The doors only introduce the live scene. The plain page opens on the finished office.
      room.querySelectorAll<HTMLSourceElement>("picture source").forEach((source) => {
        source.media = "not all";
      });
      sync();
    };
    sync();
    query.addEventListener("change", sync);
    const unwatch = watchContext(canvas, stop, sync, giveUp);
    return () => {
      query.removeEventListener("change", sync);
      unwatch();
      stop();
    };
  }, []);

  return (
    <section
      id={ROOM_ID}
      ref={roomRef}
      aria-labelledby="room-title"
      className="relative bg-surface text-on-surface pinned:h-[815svh] pinned:bg-[#cdc2b2]"
    >
      <div id="hero" className="absolute top-0" />
      <div id="transformation" className="absolute top-[max(100svh,560px)] pinned:top-[calc(255svh+80px)]" />

      <div className="pinned:sticky pinned:top-0 pinned:h-svh pinned:overflow-hidden">
        <picture>
          <source media={`${PINNED_QUERY} and (max-aspect-ratio: 9/10)`} srcSet={entranceTall.src} />
          <source media={PINNED_QUERY} srcSet={entrance.src} />
          {/* The scene swaps this still for the live canvas, which next/image cannot express. */}
          <img
            src={hallPicture.src}
            alt={hero.imageAlt}
            fetchPriority="high"
            className="room-poster absolute inset-x-0 top-0 h-[max(100svh,560px)] w-full object-cover pinned:h-full"
          />
        </picture>
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 hidden size-full pinned:block" />
        <div aria-hidden="true" className="room-scrim pointer-events-none absolute inset-x-0 top-0 h-[max(100svh,560px)] pinned:hidden" />

        <p
          className={`${label} room-gutter pointer-events-none absolute inset-x-0 top-20 z-10 flex justify-start text-on-primary md:justify-end lg:top-24`}
        >
          <span data-concept className="flex items-center gap-2 rounded-sm bg-primary/75 px-2.5 py-1.5">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-secondary-container" />
            {hero.conceptLabel}
          </span>
        </p>

        {/* Hero */}
        <div
          data-copy={copyState(0, phase)}
          className="hero-copy room-gutter relative z-10 flex min-h-[max(100svh,560px)] flex-col justify-end pt-32 pb-8 text-on-primary lg:pb-10 pinned:pointer-events-none pinned:absolute pinned:inset-0 pinned:min-h-0"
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
          {tour.title}
        </h2>
        <a
          href="#services"
          className="sr-only z-30 rounded-sm bg-surface text-label-lg text-on-surface focus:not-sr-only focus:absolute focus:right-5 focus:bottom-24 focus:px-gutter-md focus:py-2"
        >
          {tour.skipLink}
        </a>

        {/* Each room has a small sign, like the plate beside a door. */}
        <ol role="list" className="room-gutter grid gap-gutter-xl py-section md:grid-cols-2 pinned:contents">
          {tour.rooms.map((room, index) => (
            <li key={room.name} data-copy={copyState(index + 1, phase)} className="sign">
              <Image
                src={pictures[index]}
                alt={room.alt}
                sizes="(min-width: 768px) 50vw, 100vw"
                quality={85}
                className="mb-gutter-md h-auto w-full pinned:hidden"
              />
              <div className="sign-plate">
                <p className={`${label} sign-number text-secondary`}>{room.number}</p>
                <div>
                  <h3 className="sign-name font-display text-headline-lg-mobile">
                    <Words text={room.name} />
                  </h3>
                  <p className="sign-text rise mt-1.5 max-w-[46ch] text-body-sm text-pretty text-on-surface-variant" style={order(3)}>
                    {room.description}
                  </p>
                  {index === tour.rooms.length - 1 && (
                    <div className="rise pointer-events-auto mt-4" style={order(6)}>
                      <a href={tour.cta.href} className="button-fill button-dark">
                        {tour.cta.label}
                        <Icon name="arrowForward" className="text-title-md" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Runs the live walk until the returned function is called. */
function play(
  room: HTMLElement,
  canvas: HTMLCanvasElement,
  setPhase: (phase: number) => void,
  walkIn: { current: (() => void) | null },
  giveUp: () => void,
) {
  const fail = (error?: unknown) => {
    if (stopped) return;
    if (error) console.error(error);
    giveUp();
  };
  let stopped = false;
  const box = canvas.getBoundingClientRect();
  const upright = box.width / box.height < TALL;
  let renderer: ReturnType<typeof createRoomRenderer> = null;
  try {
    if (canPlay()) {
      renderer = createRoomRenderer(
        canvas,
        {
          light: entranceLight.src,
          hall: hallLight.src,
          glimpse: glimpse.src,
          lobby: (box.width < 600 ? lobbySmall : lobby).src,
          sign: header.brand,
          film: upright ? FILMS.tall : FILMS.wide,
          keep: 20,
        },
        fail,
      );
    }
  } catch (error) {
    console.error(error);
  }
  if (!renderer) {
    // Wait until this effect is done, so that the plain page can take over cleanly.
    queueMicrotask(() => fail());
    return () => {
      stopped = true;
    };
  }
  const scene = renderer;

  let request = 0;
  let visible = true;
  let width = 1;
  let height = 1;
  let roof = 0;
  let floor = 0;
  let beside = 0;
  const quality = Math.min(window.devicePixelRatio, 1.75);
  let last = performance.now();
  let calm = false; // only the light and the breath of the view move
  let stood = 0;
  let moved = 0; // when the visitor last walked
  let hidden = 0; // since when the services wall stands in front
  let started = 0;
  let phase = -1;

  const passed = () => -room.getBoundingClientRect().top / height;
  const scrolled = () => Math.min(TRAVEL, Math.max(0, passed()));
  const resize = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    // An upright screen has a film of its own, so turning the device starts again.
    if (box.width / box.height < TALL !== upright) {
      window.setTimeout(restart);
      return;
    }
    width = box.width;
    height = box.height;
    scene.resize(width * quality, height * quality);
    // Upright screens: the doors stand between the concept label and the headline, or next
    // to the label if that space is too low. offsetTop ignores the animation of the text.
    const concept = room.querySelector("[data-concept]")!.getBoundingClientRect();
    floor = (room.querySelector<HTMLElement>(".hero-label")!.offsetTop - 18) / height;
    roof = (concept.bottom - box.top + 10) / height;
    beside = 0;
    if (floor - roof < 0.22) {
      roof = (concept.top - box.top) / height;
      beside = concept.right / width;
    }
  };
  let next: (() => void) | undefined;
  const restart = () => {
    if (stopped) return;
    stop();
    next = play(room, canvas, setPhase, walkIn, giveUp);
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
  const pointer = { x: 0.5, y: 0.5 };
  const eased = { x: 0.5, y: 0.5 };
  const seen = { x: 0.5, y: 0.5 };
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    pointer.x = event.clientX / width;
    pointer.y = event.clientY / height;
  };

  const tick = (now: number) => {
    request = 0;
    if (stopped || !visible) return;
    request = requestAnimationFrame(tick);
    const still = calm && Math.abs(scrolled() - stood) < 1e-4 && pointer.x === seen.x && pointer.y === seen.y;
    if (started && !scene.next(now, still)) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const aspect = width / height;
    const stand = (at: number) => standAt(at, aspect, roof, floor, beside);

    if (walk) {
      // Walk at a calm, even pace. Any scroll, touch or key gives control back.
      const t = Math.min(1, Math.max(0, (now - walk.start) / 1000 - READ_SECONDS) / WALK_SECONDS);
      const goal = walk.from + ((TRAVEL - walk.from) * walkAt(t)) / TRAVEL;
      // Wait in the hallway, or where the visitor is, if the film has not arrived yet.
      const { place } = stand(goal);
      if (place > SENSOR && !scene.has(frameAt(place, aspect) + 12)) walk.start += dt * 1000;
      else window.scrollTo({ top: room.offsetTop + goal * height, behavior: "instant" });
      if (t >= 1) stopWalk();
    }
    u += (scrolled() - u) * (1 - Math.exp(-dt / 0.12));
    const seconds = now / 1000;

    const nextPhase = phaseAt(u);
    if (nextPhase !== phase) setPhase((phase = nextPhase));
    // Behind the services wall nothing needs to be drawn. After a while the film gives its memory back.
    const isHidden = isWallHere() || passed() > TRAVEL + 0.98;
    if (isHidden !== hidden > 0) {
      hidden = isHidden ? now : 0;
      canvas.style.visibility = isHidden ? "hidden" : "";
    }
    if (isHidden && now - hidden > 3000) scene.rest();
    if (isHidden || !scene.isReady()) return;
    // While the wall slides in, the graphics card is there for the wall.
    if (calm && wallSlide.value > 0) return;
    if (!started) {
      started = now;
      room.dataset.live = "";
    }

    // The view leans towards the pointer and never stands completely still.
    const follow = 1 - Math.exp(-dt / 0.35);
    eased.x += (pointer.x - eased.x) * follow;
    eased.y += (pointer.y - eased.y) * follow;
    Object.assign(seen, pointer);

    const { place, ...view } = stand(u);
    const hallway = inHallway(place, aspect);
    const target = frameAt(place, aspect);
    const near = walk !== null || u > 0.06;
    const forced = openAt(u);
    if (hallway) {
      door.granted = forced > 0 ? 1 : Math.min(1, Math.max(0, door.granted + (near ? dt : -dt) / (READ_SECONDS * 0.4)));
      const ready = near && (door.granted === 1 || door.slide > 0);
      const waited = !walk || now - walk.start > READ_SECONDS * 1000;
      door.slide = Math.min(1, Math.max(0, door.slide + (near ? (ready && waited ? dt : 0) : -dt) / SLIDE_SECONDS));
      // The glass doors stay shut until there is an office to show behind them.
      const here = scene.has(target + 2);
      door.second = Math.min(1, Math.max(0, door.second + (here && place > SENSOR ? dt : -dt) / SLIDE_SECONDS));
    } else {
      door.slide = door.granted = door.second = 1;
    }
    reader.dataset.state = u > 0.26 ? "gone" : door.granted > 0.5 ? "open" : "waiting";

    // The view follows the pointer less where a wall is close.
    const [x0, y0, z] = view.eye;
    const inside = Math.min(1, Math.max(0, z / -2));
    const sway = z > 0 ? 0.034 * z : 0.05 * inside;
    const breath = Math.min(1, Math.abs(z));
    view.eye = [
      x0 + (eased.x - 0.5) * sway + Math.sin(seconds * 0.32) * 0.018 * breath,
      y0 - (eased.y - 0.5) * sway * 0.5 + Math.cos(seconds * 0.24) * 0.01 * breath,
      z,
    ];
    let entranceFrame: DoorFrame | undefined;
    if (hallway) {
      entranceFrame = {
        ...view,
        open: Math.max(glide(door.slide), forced),
        second: scene.has(target + 2) ? Math.max(glide(door.second), secondAt(place)) : 0,
        granted: door.granted * door.granted * (3 - 2 * door.granted),
        age: (now - started) / 1000,
      };
      const [x, y] = onScreen(entranceFrame, aspect, READER.x, READER.y);
      reader.style.transform = `translate3d(${(x * width).toFixed(1)}px, ${(y * height).toFixed(1)}px, 0)`;
    }

    stood = scrolled();
    if (walk || Math.abs(stood - u) > 5e-4) moved = now;
    calm =
      !walk &&
      Math.abs(stood - u) < 5e-4 &&
      Math.abs(pointer.x - eased.x) + Math.abs(pointer.y - eased.y) < 0.004 &&
      [door.granted, door.slide, door.second].every((value) => value === 0 || value === 1) &&
      Math.abs(scene.shown() - target) < 0.01;
    scene.render({
      film: target,
      part: partAt(view, aspect),
      step: stepAt(view),
      time: seconds,
      stands: now - moved > 250,
      door: entranceFrame,
    });
    const frame = String(Math.round(scene.shown()));
    if (room.dataset.frame !== frame) room.dataset.frame = frame;
  };
  const wake = () => {
    if (request || stopped) return;
    last = performance.now();
    request = requestAnimationFrame(tick);
  };

  scene.load().catch(fail);

  // A busy browser may hand over several messages at once. Only the newest one counts.
  const observer = new IntersectionObserver((entries) => {
    visible = entries.at(-1)!.isIntersecting;
    if (visible) wake();
    else scene.rest();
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
    canvas.style.visibility = "";
    scene.dispose();
  };
  return () => {
    stop();
    next?.();
  };
}
