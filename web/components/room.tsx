"use client";

import Image from "next/image";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { hero, transformation } from "@/content/home";
import { copyAt, HERO, smooth, stackedHero, STOPS, TRAVEL, widen, widthsAt } from "@/lib/room/panels";
import { PINNED_QUERY, ROOM_ID } from "@/lib/room/pinned";
import shell from "@/public/room/01-shell-2560.webp";
import services from "@/public/room/02-services-2560.webp";
import partitions from "@/public/room/03-partitions-2560.webp";
import finished from "@/public/room/04-finished-2560.webp";
import { Icon } from "./icons";
import { Words } from "./words";

const pictures = [shell, services, partitions, finished];
const { stages } = transformation;
const label = "font-label text-label-sm uppercase";
const order = (index: number) => ({ "--i": index }) as CSSProperties;
const copyState = (block: number, current: number) =>
  current === block ? "on" : current > block ? "after" : "before";

export function Room() {
  const roomRef = useRef<HTMLElement>(null);
  const [copy, setCopy] = useState(0);

  useEffect(() => {
    const room = roomRef.current;
    if (!room) return;
    const query = window.matchMedia(PINNED_QUERY);
    let stop: (() => void) | undefined;
    const sync = () => {
      stop?.();
      stop = query.matches ? play(room, setCopy) : undefined;
    };
    sync();
    query.addEventListener("change", sync);
    return () => {
      query.removeEventListener("change", sync);
      stop?.();
    };
  }, []);

  const goTo = (index: number) => {
    const room = roomRef.current;
    if (!room) return;
    if (window.matchMedia(PINNED_QUERY).matches) {
      window.scrollTo({ top: room.offsetTop + STOPS[index] * window.innerHeight });
    } else {
      room.querySelector(`#stage-${index + 1}`)?.scrollIntoView();
    }
  };

  return (
    <section
      id={ROOM_ID}
      ref={roomRef}
      aria-labelledby="room-title"
      style={{ "--travel": TRAVEL + 1 } as CSSProperties}
      className="room relative pinned:h-[calc(var(--travel)*100svh)]"
    >
      <div id="hero" className="absolute top-0" />
      <div id="transformation" className="absolute top-[calc(var(--copy)+var(--frame))] pinned:top-[calc(130svh+80px)]" />

      <div className="pinned:sticky pinned:top-0 pinned:h-svh pinned:overflow-hidden">
        {/* Hero */}
        <div data-copy={copyState(0, copy)} className="hero-copy room-copy room-gutter flex flex-col">
          <div className="flex grow flex-col justify-center gap-4 py-4 sm:gap-6 sm:py-6 lg:gap-8">
            <p className={`${label} rise text-secondary`}>{hero.divisionLabel}</p>
            <div className="flex flex-col gap-4 sm:gap-6 xl:flex-row xl:items-end xl:justify-between xl:gap-12">
              <h1 className="type-hero max-w-[13em] text-balance font-display font-semibold">
                <Words text={hero.title} />
              </h1>
              <div className="flex shrink-0 flex-col gap-4 sm:gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-12 xl:w-80 xl:flex-col xl:items-start xl:gap-5">
                <p className="rise max-w-[54ch] text-body-sm text-pretty text-on-surface-variant sm:text-body-md" style={order(4)}>
                  {hero.intro}
                </p>
                <div className="rise flex shrink-0 flex-wrap items-center gap-x-6 gap-y-1" style={order(8)}>
                  <a href={hero.enquiryCta.href} className="button-fill">
                    {hero.enquiryCta.label}
                    <Icon name="arrowForward" className="text-title-md" />
                  </a>
                  <a href={hero.sequenceCta.href} className="button-line">
                    {hero.sequenceCta.label}
                    <Icon name="arrowForward" className="rotate-90 text-title-md" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* The room, cut into its four stages */}
        <nav aria-label={transformation.stripLabel} className="room-frame bg-surface-container">
          {stages.map((stage, index) => (
            <div
              key={stage.title}
              data-panel={index}
              className="panel"
              style={{ "--edge": `var(--b${index})`, "--i": index } as CSSProperties}
            >
              <div className="panel-picture">
                <Image
                  src={pictures[index]}
                  alt=""
                  fill
                  loading="eager"
                  fetchPriority={index === 0 || index === 3 ? "high" : "auto"}
                  sizes="(max-aspect-ratio: 9/10) 160svh, 100vw"
                  quality={85}
                />
              </div>
              <button
                type="button"
                onClick={() => goTo(index)}
                aria-label={stage.shortTitle}
                aria-current={copy === index + 1 ? "step" : undefined}
                className="panel-button absolute inset-0 cursor-pointer outline-none"
              >
                <span className={`panel-tab ${label}`}>{stage.shortTitle}</span>
              </button>
            </div>
          ))}
          <p
            className={`${label} pointer-events-none absolute top-4 right-4 flex items-center gap-2 bg-surface px-2.5 py-1.5 pinned:right-[calc(13.5vw+1rem)] pinned:tall:top-0 pinned:tall:right-0`}
          >
            <span aria-hidden="true" className="size-1.5 rounded-full bg-secondary" />
            {hero.conceptLabel}
          </p>
        </nav>

        <h2 id="room-title" className="room-gutter type-stage pt-section font-display font-semibold pinned:sr-only">
          {transformation.title}
        </h2>
        <a
          href="#room-end"
          className="sr-only z-30 rounded-sm bg-primary text-label-lg text-on-primary focus:not-sr-only focus:absolute focus:right-5 focus:bottom-5 focus:px-gutter-md focus:py-2"
        >
          {transformation.skipLink}
        </a>

        {/* Stages 01 to 04 */}
        <ol role="list" className="flex flex-col gap-section py-section pinned:contents">
          {stages.map((stage, index) => (
            <li
              key={stage.title}
              id={`stage-${index + 1}`}
              data-copy={copyState(index + 1, copy)}
              style={{ "--past": index, "--next": 3 - index } as CSSProperties}
              className="stage-card scroll-mt-24 pinned:absolute pinned:bottom-6 pinned:left-[calc(var(--past)*4.5vw+1.5rem)] pinned:z-10 pinned:w-[min(30rem,40vw)] pinned:bg-surface pinned:p-7 pinned:tall:inset-x-4 pinned:tall:bottom-[calc(var(--next)*(100svh-var(--bar))*0.055+1rem)] pinned:tall:w-auto pinned:tall:max-w-[34rem] pinned:tall:p-5"
            >
              <Image
                src={pictures[index]}
                alt={stage.alt}
                sizes="100vw"
                quality={85}
                className="mb-gutter-lg h-auto w-full pinned:hidden"
              />
              <div className="room-gutter pinned:px-0">
                <p className={`${label} rise mb-3 text-secondary`}>{stage.kicker}</p>
                <h3 className="type-stage max-w-[11em] font-display font-semibold">
                  <Words text={stage.title} />
                </h3>
                <p className="rise mt-4 max-w-[54ch] text-body-sm text-pretty text-on-surface-variant lg:text-body-md" style={order(3)}>
                  {stage.description}
                </p>
                {index === stages.length - 1 && (
                  <div className="rise mt-5" style={order(6)}>
                    <a href={transformation.cta.href} className="button-fill">
                      {transformation.cta.label}
                      <Icon name="arrowForward" className="text-title-md" />
                    </a>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div id="room-end" tabIndex={-1} className="absolute bottom-0 outline-none" />
    </section>
  );
}

/** Moves the panels until the returned function is called. */
function play(room: HTMLElement, setCopy: (copy: number) => void) {
  const frame = room.querySelector<HTMLElement>(".room-frame")!;
  const panels = [...room.querySelectorAll<HTMLElement>("[data-panel]")];
  const amounts = panels.map(() => 0);
  let over = -1;
  let request = 0;
  let visible = true;
  let last = performance.now();
  let copy: number | undefined;
  const lean = { x: 0, y: 0, toX: 0, toY: 0 };

  const scrolled = () =>
    Math.min(TRAVEL, Math.max(0, -room.getBoundingClientRect().top / window.innerHeight));
  let u = scrolled();

  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const target = scrolled();
    u += (target - u) * (1 - Math.exp(-dt / 0.11));
    let moving = Math.abs(target - u) > 0.0004;
    if (!moving) u = target;

    const ease = 1 - Math.exp(-dt / 0.16);
    amounts.forEach((amount, index) => {
      const goal = index === over ? 1 : 0;
      amounts[index] = Math.abs(goal - amount) < 0.001 ? goal : amount + (goal - amount) * ease;
      moving ||= amounts[index] !== goal;
    });
    for (const [axis, to] of [["x", "toX"], ["y", "toY"]] as const) {
      const rest = lean[to] - lean[axis];
      lean[axis] = Math.abs(rest) < 0.02 ? lean[to] : lean[axis] + rest * (1 - Math.exp(-dt / 0.4));
      moving ||= lean[axis] !== lean[to];
    }

    const tall = window.innerWidth / window.innerHeight <= 0.9;
    const shown = (window.innerHeight - frame.offsetTop) / frame.offsetHeight;
    const widths = widen(
      tall ? widthsAt(u, 0.055, stackedHero(shown)) : widthsAt(u, 0.045, HERO),
      amounts,
      u,
    );
    let edge = 0;
    widths.slice(0, 3).forEach((width, index) => {
      edge += width;
      room.style.setProperty(`--b${index + 1}`, edge.toFixed(5));
    });
    room.style.setProperty("--p", smooth(0, 0.8, u).toFixed(5));
    room.style.setProperty("--x", `${lean.x.toFixed(2)}px`);
    room.style.setProperty("--y", `${lean.y.toFixed(2)}px`);
    const next = copyAt(u);
    if (next !== copy) setCopy((copy = next));

    request = moving && visible ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    if (request || !visible) return;
    last = performance.now();
    request = requestAnimationFrame(tick);
  };

  const onPointer = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const panel = (event.target as Element).closest?.<HTMLElement>("[data-panel]");
    over = panel ? Number(panel.dataset.panel) : -1;
    lean.toX = (event.clientX / window.innerWidth - 0.5) * -14;
    lean.toY = (event.clientY / window.innerHeight - 0.5) * -8;
    wake();
  };
  const onLeave = () => {
    over = -1;
    wake();
  };
  const onFocus = (event: FocusEvent) => {
    const panel = (event.target as Element).closest<HTMLElement>("[data-panel]");
    over = panel && event.target instanceof Element && event.target.matches(":focus-visible") ? Number(panel.dataset.panel) : -1;
    wake();
  };

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });
  observer.observe(room);
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", wake);
  window.addEventListener("pointermove", onPointer, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  room.addEventListener("focusin", onFocus);
  room.addEventListener("focusout", onLeave);
  wake();

  return () => {
    cancelAnimationFrame(request);
    observer.disconnect();
    window.removeEventListener("scroll", wake);
    window.removeEventListener("resize", wake);
    window.removeEventListener("pointermove", onPointer);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    room.removeEventListener("focusin", onFocus);
    room.removeEventListener("focusout", onLeave);
    ["--b1", "--b2", "--b3", "--p", "--x", "--y"].forEach((name) => room.style.removeProperty(name));
    setCopy(0);
  };
}
