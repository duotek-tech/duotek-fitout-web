"use client";

import Image from "next/image";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { hero, tour } from "@/content/home";
import { type DoorFrame, onScreen, READER } from "@/lib/room/door";
import { watchContext } from "@/lib/room/context";
import { isPinned, isWallHere, PINNED_QUERY, ROOM_ID, followTime, stepLength, wallSlide } from "@/lib/room/pinned";
import { createRoomRenderer } from "@/lib/room/renderer";
import {
  atEntrance,
  frameAt,
  openAt,
  partAt,
  phaseAt,
  standAt,
  stepAt,
  TALL,
  TRAVEL,
  walkAt,
} from "@/lib/room/timeline";
import { isComplete } from "@/lib/parts";
import { canPlay } from "@/lib/tour/film";
import entranceLight from "@/public/room/entrance-light.webp";
import entranceTall from "@/public/room/entrance-tall.webp";
import entrance from "@/public/room/entrance.webp";
import receptionPicture from "@/public/tour/00-reception.webp";
import hallPicture from "@/public/tour/01-hall.webp";
import cabinPicture from "@/public/tour/02-cabins.webp";
import meetingPicture from "@/public/tour/03-meeting.webp";
import seniorPicture from "@/public/tour/04-senior.webp";
import receptionTall from "@/public/tour/tall/00-reception.webp";
import hallTall from "@/public/tour/tall/01-hall.webp";
import cabinTall from "@/public/tour/tall/02-cabins.webp";
import meetingTall from "@/public/tour/tall/03-meeting.webp";
import seniorTall from "@/public/tour/tall/04-senior.webp";
import { Icon } from "./icons";
import { Words } from "./words";

const pictures = [receptionPicture, hallPicture, cabinPicture, meetingPicture, seniorPicture];
/** The same rooms for upright screens. */
const tallPictures = [receptionTall, hallTall, cabinTall, meetingTall, seniorTall];
/** Files in public/tour. A new film needs a new name, because browsers keep the old one. */
const FILMS = { wide: "/tour/walk-wide-6.bin", tall: "/tour/walk-tall-6.bin" };
/** The card is read, the doors slide, and the visitor walks in. */
const READ_SECONDS = 0.45;
const SLIDE_SECONDS = 1.7;
const WALK_SECONDS = 19;
/** Until the film has arrived, the visitor stops here, in front of the closed doors. */
const WAIT = 0.45;
const label = "font-label text-label-sm uppercase";
const order = (index: number) => ({ "--i": index }) as CSSProperties;
const copyState = (block: number, phase: number) =>
  phase === block * 2 ? "on" : phase < block * 2 ? "before" : "after";

export function Room() {
  const roomRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState(0);
  /** The room whose sign is unfolded. Only phones have small signs that unfold. */
  const [unfolded, setUnfolded] = useState(-1);
  const walkIn = useRef<(() => void) | null>(null);

  useEffect(() => {
    const room = roomRef.current;
    const canvas = canvasRef.current;
    if (!room || !canvas) return;

    const showPhase = (next: number) => {
      setPhase(next);
      setUnfolded(-1);
    };
    const query = window.matchMedia(PINNED_QUERY);
    let running: (() => void) | undefined;
    const stop = () => {
      running?.();
      running = undefined;
    };
    const sync = () => {
      if (!isPinned(room)) stop();
      else running ??= play(room, canvas, showPhase, walkIn, giveUp);
    };
    /** Turns the walk into the plain page with pictures and text. */
    const giveUp = () => {
      room.dataset.static = "";
      // The doors only introduce the live scene. The plain page opens on the finished reception.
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
      // The last step belongs to the services wall, which slides in front of the room. Without it the page
      // ends in the last room. The spare height of the pictures on phones is then left out at the bottom.
      className={`relative bg-surface text-on-surface pinned:bg-[#cdc2b2] ${isComplete ? "pinned:h-[calc(7.15*var(--step)+var(--screen))]" : "pinned:mb-[calc(100svh-var(--screen))] pinned:h-[calc(6.25*var(--step)+var(--screen))]"}`}
    >
      {/* As tall as the small screen and as one step of the walk, see lib/room/pinned.ts. */}
      <div id="hero" className="pointer-events-none absolute top-0 h-svh w-0" />
      <div id="walk-step" className="pointer-events-none absolute top-0 h-(--step) w-0" />
      <div id="office-tour" className="absolute top-[100svh] pinned:top-[calc(1.32*var(--step)+80px)]" />

      <div className="pinned:sticky pinned:top-0 pinned:h-(--screen) pinned:overflow-hidden">
        {/* On the plain page this is the first screen: the stone wall, and the doors that open to the reception. */}
        <div className="hero-wall pinned:contents">
          <picture>
            <source media={`${PINNED_QUERY} and (max-aspect-ratio: 9/10)`} srcSet={entranceTall.src} />
            <source media={PINNED_QUERY} srcSet={entrance.src} />
            {/* The scene swaps this still for the live canvas, which next/image cannot express. */}
            <img
              src={receptionPicture.src}
              alt={hero.imageAlt}
              fetchPriority="high"
              className="room-poster absolute object-cover"
            />
          </picture>
          <canvas ref={canvasRef} aria-hidden="true" className="room-scene absolute inset-0 hidden size-full pinned:block" />
          <div aria-hidden="true" className="doorway pointer-events-none absolute overflow-clip pinned:hidden">
            <span />
            <span />
          </div>

          {/* On upright screens the doors stand between this line and the headline. */}
          <div data-roof aria-hidden="true" className="absolute top-20 h-0 w-0 lg:top-24" />

          {/* Hero */}
          <div
            data-copy={copyState(0, phase)}
            className="hero-copy room-gutter relative z-10 flex min-h-svh flex-col justify-end pb-8 lg:pb-10 pinned:pointer-events-none pinned:absolute pinned:inset-x-0 pinned:top-0 pinned:h-svh pinned:min-h-0"
          >
            <p className={`${label} hero-label rise mb-5 lg:mb-7`}>{hero.divisionLabel}</p>
            <h1 className="type-hero max-w-[9.6em] font-display font-semibold">
              <Words text={hero.title} />
            </h1>
            <div className="hero-row mt-7 flex flex-col gap-6 lg:mt-10 lg:flex-row lg:items-end lg:justify-between">
              <p className="hero-intro rise max-w-[54ch] text-body-md text-pretty lg:text-body-lg" style={order(4)}>
                {hero.intro}
              </p>
              <div className="rise pointer-events-auto flex flex-wrap items-center gap-x-7 gap-y-3" style={order(8)}>
                {isComplete && (
                  <a href={hero.enquiryCta.href} className="button-fill">
                    {hero.enquiryCta.label}
                    <Icon name="arrowForward" className="text-title-md" />
                  </a>
                )}
                <a
                  href={hero.sequenceCta.href}
                  onClick={(event) => {
                    if (!walkIn.current || event.metaKey || event.ctrlKey || event.shiftKey) return;
                    event.preventDefault();
                    walkIn.current();
                  }}
                  className={isComplete ? "button-line" : "button-fill"}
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
        </div>

        <h2 id="room-title" className="sr-only">
          {tour.title}
        </h2>
        {isComplete && (
          <a
            href="#services"
            className="sr-only z-30 rounded-sm bg-surface text-label-lg text-on-surface focus:not-sr-only focus:absolute focus:right-5 focus:bottom-24 pinned:focus:bottom-[calc(var(--screen)-100svh+6rem)] focus:px-gutter-md focus:py-2"
          >
            {tour.skipLink}
          </a>
        )}

        {/* Each room has a small sign, like the plate beside a door. */}
        <ol role="list" className="pinned:contents">
          {tour.rooms.map((room, index) => (
            <li key={room.name} data-copy={copyState(index + 1, phase)} className="sign">
              <Image
                src={pictures[index]}
                alt={room.alt}
                sizes="100vw"
                quality={85}
                className="sign-picture sign-picture-wide pinned:hidden"
              />
              <Image src={tallPictures[index]} alt={room.alt} sizes="100vw" quality={85} className="sign-picture sign-picture-tall pinned:hidden" />
              <div className="sign-plate" data-unfolded={unfolded === index}>
                <p className={`${label} sign-number text-secondary`}>{room.number}</p>
                <div>
                  <h3 className="sign-name font-display text-headline-lg-mobile">
                    <Words text={room.name} />
                  </h3>
                  <div className="sign-more" id={`room-${room.number}`}>
                    <p className="sign-text rise mt-1.5 max-w-[46ch] text-body-sm text-pretty text-on-surface-variant" style={order(3)}>
                      {room.description}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={`${tour.more}: ${room.name}`}
                  aria-expanded={unfolded === index}
                  aria-controls={`room-${room.number}`}
                  onClick={() => setUnfolded(unfolded === index ? -1 : index)}
                  className="sign-toggle hidden"
                >
                  <Icon name="add" />
                </button>
                {isComplete && index === tour.rooms.length - 1 && (
                  <div className="sign-cta rise pointer-events-auto" style={order(6)}>
                    <a href={tour.cta.href} className="button-fill button-dark">
                      {tour.cta.label}
                      <Icon name="arrowForward" className="text-title-md" />
                    </a>
                  </div>
                )}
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
  let unit = 1; // pixels of scrolling for one step of the walk
  let roof = 0;
  let floor = 0;
  const quality = Math.min(window.devicePixelRatio, 1.75);
  const follows = followTime();
  let last = performance.now();
  let calm = false; // only the light and the breath of the view move
  let stood = 0;
  let moved = 0; // when the visitor last walked
  let hidden = 0; // since when the services wall stands in front
  let started = 0;
  let phase = -1;

  const passed = () => -room.getBoundingClientRect().top / unit;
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
    unit = stepLength();
    scene.resize(width * quality, height * quality);
    // Upright screens: the doors stand between the header and the headline. offsetTop ignores
    // the animation of the text.
    floor = (room.querySelector<HTMLElement>(".hero-label")!.offsetTop - 18) / height;
    roof = room.querySelector<HTMLElement>("[data-roof]")!.offsetTop / height;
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
  const door = { granted: 0, slide: 0 };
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
    const stand = (at: number) => standAt(at, aspect, roof, floor);

    if (walk) {
      // Walk at a calm, even pace. Any scroll, touch or key gives control back.
      const t = Math.min(1, Math.max(0, (now - walk.start) / 1000 - READ_SECONDS) / WALK_SECONDS);
      const goal = walk.from + ((TRAVEL - walk.from) * walkAt(t)) / TRAVEL;
      // Wait where the visitor is if the film has not arrived yet.
      if (goal > WAIT && !scene.has(frameAt(stand(goal).place, aspect) + 12)) walk.start += dt * 1000;
      else window.scrollTo({ top: room.offsetTop + goal * unit, behavior: "instant" });
      if (t >= 1) stopWalk();
    }
    const isOpen = scene.has(0);
    // After a reload half way, the still picture stays until the film can show that place.
    if (!started && !isOpen && scrolled() > WAIT) {
      last = now;
      return;
    }
    if (!started) u = scrolled();
    u += ((isOpen ? scrolled() : Math.min(WAIT, scrolled())) - u) * (1 - Math.exp(-dt / follows));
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
    if (!started) started = now;

    // The view leans towards the pointer and never stands completely still.
    const follow = 1 - Math.exp(-dt / 0.35);
    eased.x += (pointer.x - eased.x) * follow;
    eased.y += (pointer.y - eased.y) * follow;
    Object.assign(seen, pointer);

    const { place, ...view } = stand(u);
    const outside = atEntrance(place, aspect);
    const target = frameAt(place, aspect);
    const near = walk !== null || u > 0.06;
    const forced = isOpen ? openAt(u) : 0;
    if (outside) {
      door.granted = forced > 0 ? 1 : Math.min(1, Math.max(0, door.granted + (near ? dt : -dt) / (READ_SECONDS * 0.4)));
      // The doors stay shut until there is a room to show behind them.
      const ready = isOpen && near && (door.granted === 1 || door.slide > 0);
      const waited = !walk || now - walk.start > READ_SECONDS * 1000;
      door.slide = Math.min(1, Math.max(0, door.slide + (near ? (ready && waited ? dt : 0) : -dt) / SLIDE_SECONDS));
    } else {
      door.slide = door.granted = 1;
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
    if (outside) {
      entranceFrame = {
        ...view,
        open: Math.max(glide(door.slide), forced),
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
      [door.granted, door.slide].every((value) => value === 0 || value === 1) &&
      Math.abs(scene.shown() - target) < 0.01;
    scene.render({
      film: target,
      part: partAt(view, aspect),
      step: stepAt(view),
      time: seconds,
      stands: now - moved > 250,
      door: entranceFrame,
    });
    // The canvas takes over from the still picture once something is drawn on it, never while it is black.
    if (outside || scene.shown() >= 0) room.dataset.live ??= "";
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
