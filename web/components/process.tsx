"use client";

import Image from "next/image";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { hero, process } from "@/content/home";
import { stills } from "@/lib/model/stills";
import { isPinned, PINNED_QUERY, smallScreen, stepLength } from "@/lib/room/pinned";
import { Icon } from "./icons";
import { Model } from "./model";
import { Words } from "./words";

const label = "font-label text-label-sm uppercase";
/** Steps of scrolling for each phase. The section in the page is this long, plus one screen. */
const PER_PHASE = 0.62;
const PHASES = process.phases.length;

export function Process() {
  const sectionRef = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState(0);
  const [here, setHere] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const query = window.matchMedia(PINNED_QUERY);
    const look = () => {
      if (!isPinned(section)) return;
      const { top } = section.getBoundingClientRect();
      const passed = -top / stepLength();
      if (top < smallScreen() * 0.55) setHere(true);
      setPhase(Math.min(PHASES - 1, Math.max(0, Math.floor(passed / PER_PHASE))));
      const share = Math.min(1, Math.max(0, passed / (PER_PHASE * PHASES)));
      section.style.setProperty("--passed", share.toFixed(4));
    };
    look();
    window.addEventListener("scroll", look, { passive: true });
    window.addEventListener("resize", look);
    query.addEventListener("change", look);
    return () => {
      window.removeEventListener("scroll", look);
      window.removeEventListener("resize", look);
      query.removeEventListener("change", look);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="process-title"
      style={{ "--steps": PER_PHASE * PHASES } as CSSProperties}
      className="relative bg-surface-container-low text-on-surface pinned:h-[calc(var(--steps)*var(--step)+100svh)]"
    >
      <div id="process" tabIndex={-1} className="absolute top-0 outline-none pinned:top-20" />
      <div className="process-stage room-gutter relative py-section pinned:sticky pinned:top-0 pinned:h-svh pinned:overflow-clip">
        <div data-copy={here ? "on" : "before"} className="process-copy flex flex-col items-start gap-gutter-sm">
          <p className={`${label} rise text-secondary`}>{process.kicker}</p>
          <h2 id="process-title" className="type-section font-display font-semibold text-balance">
            <Words text={process.title} />
          </h2>
        </div>

        <div className="process-model hidden pinned:block" aria-hidden="true">
          <div className="process-frame">
            {stills.map((still, index) => (
              <Image
                key={index}
                src={still}
                alt=""
                sizes="(min-aspect-ratio: 9/10) 62vw, 110vw"
                quality={85}
                data-on={index === phase}
                className="absolute inset-0 size-full opacity-0 transition-opacity duration-500 data-[on=true]:opacity-100"
              />
            ))}
            <Model phase={phase} className="absolute inset-0 size-full" />
          </div>
          <p className={`${label} process-label flex items-center gap-2 rounded-sm bg-surface-container-low/90 px-2 py-1 text-secondary`}>
            <span className="size-1.5 rounded-full bg-secondary" />
            {hero.conceptLabel}
          </p>
        </div>

        <p className={`${label} mt-gutter-xl text-secondary pinned:hidden`}>{hero.conceptLabel}</p>
        <ol role="list" className="process-list mt-gutter-md flex flex-col gap-gutter-xl pinned:mt-0 pinned:gap-0">
          {process.phases.map((item, index) => (
            <li
              key={item.kicker}
              data-on={index === phase}
              style={{ "--at": index / PHASES, "--per": PHASES } as CSSProperties}
              className="process-item"
            >
              <Image
                src={stills[index]}
                alt={item.alt}
                sizes="(min-width: 768px) 50vw, 100vw"
                quality={85}
                className="mb-gutter-md h-auto w-full max-w-2xl pinned:hidden"
              />
              <span aria-hidden="true" className="process-line hidden pinned:block" />
              <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:gap-gutter-lg">
                <p className={`${label} shrink-0 text-secondary`}>{item.kicker}</p>
                <div>
                  <h3 className="process-title font-display text-title-lg">{item.title}</h3>
                  <div className="process-text">
                    <p className="max-w-[46ch] pt-1.5 text-body-sm text-pretty text-on-surface-variant lg:text-body-md">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ol>

        <a href={process.cta.href} className="process-cta button-line mt-gutter-lg">
          {process.cta.label}
          <Icon name="arrowForward" className="rotate-90 text-title-md" />
        </a>
      </div>
    </section>
  );
}
