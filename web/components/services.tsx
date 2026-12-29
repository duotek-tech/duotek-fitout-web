"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { services } from "@/content/home";
import { watchContext } from "@/lib/room/context";
import { isPinned, PINNED_QUERY, ROOM_ID, SERVICES_ID, followTime, smallScreen, stepLength, WALL_EVENT, wallSlide } from "@/lib/room/pinned";
import { alongAt, arrive, isAwake, layOut, type Layout, LENGTH, placeAt, stepBack, textAt } from "@/lib/services/path";
import { createWall } from "@/lib/services/wall";
import { Go } from "./go";
import { Icon } from "./icons";
import { Words } from "./words";

const label = "font-label text-label-sm uppercase";
/** Seconds for the services to grow in, the fins to turn, and the last door to slide. */
const SECONDS = [3, 3, 2.2];
const READ_SECONDS = 0.55;
/**
 * The pictures that the wall needs. Their addresses stay the same in every version of the website, so
 * that a page which was opened before an update still finds them.
 */
const PICTURES = { light: "/services/light.webp", photo: "/tour/01-hall.webp" };

export function Services() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [text, setText] = useState(-1);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const room = document.getElementById(ROOM_ID);
    if (!section || !canvas || !room) return;

    const query = window.matchMedia(PINNED_QUERY);
    let running: (() => void) | undefined;
    const stop = () => {
      running?.();
      running = undefined;
    };
    const sync = () => {
      // The wall slides in front of the live room, so it cannot run without it.
      if ("static" in room.dataset) section.dataset.static = "";
      if (!isPinned(section)) stop();
      else running ??= play(section, canvas, room, setText, giveUp);
    };
    const giveUp = () => {
      section.dataset.static = "";
      sync();
    };
    sync();
    const watcher = new MutationObserver(sync);
    watcher.observe(room, { attributeFilter: ["data-static"] });
    query.addEventListener("change", sync);
    const unwatch = watchContext(canvas, stop, sync, giveUp);
    return () => {
      watcher.disconnect();
      query.removeEventListener("change", sync);
      unwatch();
      stop();
    };
  }, []);

  const copyState = (index: number) => (text === index * 2 ? "on" : text < index * 2 ? "before" : "after");

  return (
    <section
      id={SERVICES_ID}
      ref={sectionRef}
      aria-labelledby="services-title"
      className="relative z-10 border-b border-outline-variant bg-surface text-on-surface pinned:pointer-events-none pinned:-mt-[calc(var(--step)+var(--screen))] pinned:h-[calc(4.55*var(--step)+var(--screen))] pinned:border-0 pinned:bg-transparent"
    >
      <div id="services" tabIndex={-1} className="absolute top-0 outline-none pinned:top-[calc(0.85*var(--step)+80px)]" />
      <div className="pinned:sticky pinned:top-0 pinned:h-(--screen) pinned:overflow-clip">
        {/* Plain stone colour, in case the visitor is here before the wall has loaded. */}
        <div data-backing aria-hidden="true" className="absolute inset-y-0 left-0 hidden w-full translate-x-full bg-[#d8c9b3] pinned:block" />
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 hidden size-full pinned:block" />
        {/* The openings stand between this line and the bottom of the screen. */}
        <div data-roof aria-hidden="true" className="absolute top-20 h-0 w-0 lg:top-24" />

        <div className="room-gutter grid gap-gutter-xl py-section lg:grid-cols-12 pinned:contents">
          <div data-copy={copyState(0)} data-stand className="service-intro flex flex-col gap-gutter-sm lg:col-span-4">
            <p className={`${label} rise text-secondary pinned:text-on-surface`}>{services.kicker}</p>
            <h2 id="services-title" className="service-heading font-display text-headline-lg-mobile text-balance lg:text-headline-lg">
              <Words text={services.title} />
            </h2>
            <p className="service-text rise max-w-[54ch] text-body-md text-pretty text-on-surface-variant pinned:text-on-surface">
              {services.intro}
            </p>
          </div>

          <ol
            role="list"
            className="flex flex-col divide-y divide-outline-variant border-y border-outline-variant lg:col-span-8 pinned:contents"
          >
            {services.items.map((item, index) => (
              <li
                key={item.kicker}
                data-copy={copyState(index + 1)}
                data-stand
                className="service-item grid gap-gutter-xs py-gutter-lg md:grid-cols-[2fr_3fr] md:grid-rows-[auto_auto_1fr] md:gap-x-gutter-xl"
              >
                {/* The opening as a still, for the plain list. */}
                <Image
                  src={`/services/opening-${index + 1}.webp`}
                  alt={item.alt}
                  width={1264}
                  height={1344}
                  sizes="(min-width: 768px) 30vw, 100vw"
                  quality={85}
                  className="mb-gutter-sm h-auto w-full md:row-span-3 md:mb-0 pinned:hidden"
                />
                <p className={`${label} rise text-secondary pinned:text-on-surface`}>{item.kicker}</p>
                <h3 className="service-title text-title-md lg:text-title-lg">
                  <Words text={item.title} />
                </h3>
                <div>
                  <p className="service-text rise text-body-sm text-pretty text-on-surface-variant lg:text-body-md pinned:text-on-surface">
                    {item.description}
                  </p>
                  <Go href={`/services/${item.slug}`} className="service-more button-line rise pointer-events-auto">
                    {services.more}
                    <span className="sr-only">: {item.title}</span>
                    <Icon name="arrowForward" className="text-title-md" />
                  </Go>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/** Runs the wall until the returned function is called. */
function play(
  section: HTMLElement,
  canvas: HTMLCanvasElement,
  room: HTMLElement,
  setText: (text: number) => void,
  giveUp: () => void,
) {
  const stands = [...section.querySelectorAll<HTMLElement>("[data-stand]")];
  const line = section.querySelector<HTMLElement>("[data-roof]")!;
  const backing = section.querySelector<HTMLElement>("[data-backing]")!;
  let wall: ReturnType<typeof createWall> = null;
  let layout: Layout | undefined;
  let request = 0;
  let timer = 0;
  let visible = false;
  let stopped = false;
  let width = 1;
  let height = 1;
  let unit = 1; // pixels of scrolling for one step of the walk
  const quality = Math.min(window.devicePixelRatio, 1.75);
  const follows = followTime();
  let last = performance.now();
  let calm = false; // only the light and the breath of the view move
  let stood = 0;
  let text = -2;
  let v = 0;
  let here = 0; // how far the wall has slid in
  let drawn = false;
  const awake = [false, false, false, false];
  const state: [number, number, number, number] = [1, 0, 0, 0];
  let laser = 0;
  let granted = 0;

  const passed = () => Math.min(LENGTH, Math.max(0, -section.getBoundingClientRect().top / unit));

  const resize = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    width = box.width;
    height = box.height;
    unit = stepLength();
    const small = smallScreen();
    canvas.width = Math.round(width * quality);
    canvas.height = Math.round(height * quality);
    const tall = width / height < 0.9;
    const roof = line.offsetTop;
    section.style.setProperty("--roof", `${roof}px`);
    // Upright screens: the longest text decides how much height is left for the openings.
    const longest = Math.max(...stands.slice(1).map((stand) => stand.offsetHeight));
    const floor = tall ? small - longest - (small < 760 ? 20 : 36) : small - Math.max(36, small * 0.075);
    const gutter = parseFloat(getComputedStyle(stands[0]).paddingLeft) / width;
    layout = layOut(width / height, roof / height, floor / height, gutter, tall);
    const [across, down] = layout.view;
    const top = (0.5 - (2.2 - layout.middle) / down) * height;
    const bottom = (0.5 + layout.middle / down) * height;
    section.style.setProperty("--top", `${top}px`);
    section.style.setProperty("--bottom", `${height - bottom}px`);
    section.style.setProperty("--below", `${bottom + 20}px`);
    // Text beside an opening may use the space up to its frame.
    const left = 0.5 + (layout.bays[0] - layout.stops[1] - 1.032) / across;
    section.style.setProperty("--column", `${(left - gutter) * width - 40}px`);
  };

  const pointer = { x: 0.5, y: 0.5 };
  const eased = { x: 0.5, y: 0.5 };
  const seen = { x: 0.5, y: 0.5 };
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    pointer.x = event.clientX / width;
    pointer.y = event.clientY / height;
  };

  /** The header and the room need to know when the wall covers the room. */
  const tell = (covered: boolean) => {
    if (covered === "here" in section.dataset) return;
    if (covered) section.dataset.here = "";
    else delete section.dataset.here;
    window.dispatchEvent(new Event(WALL_EVENT));
  };

  const tick = (now: number) => {
    request = 0;
    if (stopped || !visible) return;
    request = requestAnimationFrame(tick);
    if (!layout) return;
    const still = calm && Math.abs(passed() - stood) < 1e-4 && pointer.x === seen.x && pointer.y === seen.y;
    if (drawn && wall && !wall.next(now, still)) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;

    v += (passed() - v) * (1 - Math.exp(-dt / follows));
    here = arrive(here, passed(), dt);
    wallSlide.value = here;
    tell(here === 1);
    const nextText = here > 0.45 ? textAt(v) : -1;
    if (nextText !== text) setText((text = nextText));
    const place = (placeAt(v) + 1) * here * here * (3 - 2 * here) - 1;
    const along = alongAt(place, layout);
    const zoom = 1 + stepBack(place);
    const across = layout.view[0] * zoom;

    // The texts are fixed to the wall.
    stands.forEach((stand, index) => {
      const shift = ((layout!.stops[index] - along) / across) * width;
      stand.style.transform = `translate3d(${shift.toFixed(2)}px, 0, 0) scale(${(1 / zoom).toFixed(4)})`;
    });
    if (!wall?.isReady()) {
      backing.style.translate = `${Math.max(0, 0.5 - along / across) * 100}%`;
      return;
    }

    awake.forEach((value, bay) => (awake[bay] = isAwake(bay, v, value)));
    laser = Math.max(0, awake[0] ? laser + dt : Math.min(laser, 0.3) - dt);
    granted = Math.min(1, Math.max(0, granted + (awake[3] ? dt : -dt) / (READ_SECONDS * 0.5)));
    for (let bay = 1; bay < 4; bay++) {
      const go = awake[bay] && (bay < 3 || granted === 1);
      state[bay] = Math.min(1, Math.max(0, state[bay] + (go ? dt : -dt * 1.6) / SECONDS[bay - 1]));
    }

    const follow = 1 - Math.exp(-dt / 0.4);
    eased.x += (pointer.x - eased.x) * follow;
    eased.y += (pointer.y - eased.y) * follow;
    Object.assign(seen, pointer);
    const seconds = now / 1000;
    const distance = Math.min(layout.view[1] / 0.83, 4.6) * zoom;
    // One last empty picture after the wall has left, then nothing.
    if (here === 0 && !drawn) return;
    drawn = here > 0;
    stood = passed();
    const isStill = (value: number) => value === 0 || value === 1;
    calm =
      isStill(here) &&
      Math.abs(stood - v) < 5e-4 &&
      Math.abs(pointer.x - eased.x) + Math.abs(pointer.y - eased.y) < 0.004 &&
      state.every(isStill) &&
      isStill(granted) &&
      (laser === 0 || laser > 3);
    wall.render({
      center: [along, layout.middle],
      view: [across, layout.view[1] * zoom],
      eye: [
        along + (eased.x - 0.5) * 0.5 + Math.sin(seconds * 0.32) * 0.03,
        1.25 - (eased.y - 0.5) * 0.2 + Math.cos(seconds * 0.24) * 0.015,
        distance,
      ],
      bays: layout.bays,
      state,
      laser,
      granted: granted * granted * (3 - 2 * granted),
      time: seconds,
    });
  };
  const wake = () => {
    if (request || stopped) return;
    last = performance.now();
    request = requestAnimationFrame(tick);
  };

  const start = () => {
    if (wall || stopped) return;
    window.clearTimeout(timer);
    startWatcher.disconnect();
    try {
      wall = createWall(canvas, PICTURES);
      if (!wall) throw new Error("WebGL2 is not available");
      wall.load().then(warmUp).catch(fail);
    } catch (error) {
      fail(error);
    }
  };
  // Wait for a quiet moment, unless the visitor is already here.
  let scrolledAt = 0;
  const onScroll = () => {
    scrolledAt = performance.now();
  };
  const warmUp = async () => {
    while (!stopped && !visible && performance.now() - scrolledAt < 700) {
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
    if (stopped || !wall) return;
    await wall.warmUp();
    if (!stopped) section.dataset.live = "";
  };
  const fail = (error: unknown) => {
    if (stopped) return;
    console.error(error);
    giveUp();
  };
  // Prepare the wall once the entrance runs, while the visitor is still looking at it.
  const prepare = () => {
    if ("live" in room.dataset && !timer) timer = window.setTimeout(start, 2500);
  };
  const startWatcher = new MutationObserver(prepare);
  startWatcher.observe(room, { attributeFilter: ["data-live"] });

  // A busy browser may hand over several messages at once. Only the newest one counts.
  const observer = new IntersectionObserver((entries) => {
    visible = entries.at(-1)!.isIntersecting;
    if (!visible) return;
    v = passed();
    // Someone who comes from a link or from below finds the wall already in place.
    here = v > 0.8 ? 1 : 0;
    start();
    wake();
  });
  resize();
  prepare();
  observer.observe(section);
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  document.fonts.ready.then(() => !stopped && resize());
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });

  return () => {
    if (stopped) return;
    stopped = true;
    window.clearTimeout(timer);
    cancelAnimationFrame(request);
    startWatcher.disconnect();
    observer.disconnect();
    sizes.disconnect();
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("scroll", onScroll);
    stands.forEach((stand) => (stand.style.transform = ""));
    delete section.dataset.live;
    tell(false);
    wallSlide.value = 0;
    wall?.dispose();
  };
}
