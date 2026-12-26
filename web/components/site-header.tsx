"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { header } from "@/content/home";
import { isComplete } from "@/lib/parts";
import { doorPlace, isRoomInView, WALL_EVENT } from "@/lib/room/pinned";
import { Go } from "./go";

const SOLID_AFTER_PX = 16;

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  window.addEventListener(WALL_EVENT, onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener(WALL_EVENT, onChange);
    window.removeEventListener("resize", onChange);
  };
}

/** "home" is set on the home page, where the menu only scrolls. */
export function SiteHeader({ home = false }: { home?: boolean }) {
  const to = (href: string) => (home ? href : `/${href}`);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const solid = useSyncExternalStore(
    subscribe,
    () => window.scrollY > SOLID_AFTER_PX && !isRoomInView(),
    () => false,
  );
  // Over the light stone wall the header stays transparent but needs dark text. While the
  // visitor walks in it steps aside. Scrolling up, the mouse near the top of the screen or
  // the keyboard brings it back, on a solid background.
  const place = useSyncExternalStore(subscribe, doorPlace, () => (home ? "outside" : "page"));
  const [called, setCalled] = useState({ scroll: false, pointer: false, keyboard: false });
  const wanted = called.scroll || called.pointer || called.keyboard;
  const light = (solid || place !== "inside") && !open;
  const filled = light && (place === "inside" || (place === "page" && solid) || (place === "doorway" && wanted));

  useEffect(() => {
    let last = window.scrollY;
    const call = (key: "scroll" | "pointer", value: boolean) =>
      setCalled((state) => (state[key] === value ? state : { ...state, [key]: value }));
    const onScroll = () => {
      const moved = window.scrollY - last;
      if (Math.abs(moved) < 3) return;
      last = window.scrollY;
      call("scroll", moved < 0);
    };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "touch") call("pointer", event.clientY < 88);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);
  const fade = "transition-colors duration-300 ease-out";
  const focus = `focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 ${light ? "focus-visible:outline-secondary" : "focus-visible:outline-secondary-container"}`;

  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia("(min-width: 1024px)");
    const close = () => setOpen(false);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
      toggleRef.current?.focus();
    };
    document.documentElement.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    wide.addEventListener("change", close);
    return () => {
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
      wide.removeEventListener("change", close);
    };
  }, [open]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only rounded-sm bg-surface text-label-lg text-on-surface focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-gutter-md focus:py-2"
      >
        {header.skipLink}
      </a>

      <header
        data-solid={filled}
        data-aside={place === "doorway" && !open && !wanted}
        onFocus={(event) => {
          const keyboard = event.target.matches(":focus-visible");
          setCalled((state) => ({ ...state, keyboard }));
        }}
        onBlur={() => setCalled((state) => ({ ...state, keyboard: false }))}
        className={`site-header fixed inset-x-0 top-0 z-40 ${fade} ${light ? `text-on-surface ${filled ? "bg-surface/95" : ""}` : "text-on-primary"}`}
      >
        <div className="room-gutter relative z-10 flex h-16 items-center justify-between gap-gutter-sm lg:h-20 lg:gap-gutter-xl">
          <Go href={home ? "#hero" : "/"} className={`flex flex-col lg:flex-row lg:items-baseline lg:gap-3 ${focus}`}>
            <span className="font-display text-title-md leading-tight whitespace-nowrap lg:text-title-lg lg:tracking-tight">
              {header.brand}
            </span>
            <span className={`font-label text-label-sm leading-tight whitespace-nowrap uppercase ${fade} ${light ? (filled ? "text-secondary" : "text-on-secondary-container") : "text-on-primary/85"}`}>
              {header.brandNote}
            </span>
          </Go>

          {isComplete && (
            <>
              <nav aria-label="Primary navigation" className="ml-auto hidden items-center gap-5 lg:flex xl:gap-8">
                {header.nav.map((item) => (
                  <Go key={item.href} href={to(item.href)} className={`nav-link text-label-lg ${focus}`}>
                    {item.label}
                  </Go>
                ))}
              </nav>

              <div className="flex items-center gap-1 lg:gap-0">
                <Go
                  href={to(header.cta.href)}
                  onClick={() => setOpen(false)}
                  className={`inline-flex min-h-11 items-center rounded-sm border px-3.5 text-label-lg whitespace-nowrap ${fade} lg:px-5 ${focus} ${light ? "border-on-surface/40 hover:bg-primary hover:text-on-primary" : "border-on-primary/55 hover:bg-surface hover:text-on-surface"}`}
                >
                  <span className="lg:hidden">{header.cta.shortLabel}</span>
                  <span className="hidden lg:inline">{header.cta.label}</span>
                </Go>
                <button
                  ref={toggleRef}
                  type="button"
                  aria-expanded={open}
                  aria-controls="mobile-nav-drawer"
                  aria-label="Toggle navigation menu"
                  onClick={() => setOpen((value) => !value)}
                  className={`-mr-2.5 inline-flex size-11 cursor-pointer flex-col items-center justify-center gap-1.75 lg:hidden ${focus}`}
                >
                  <span className={`h-0.5 w-6 bg-current transition-transform duration-400 ease-out ${open ? "translate-y-[4.5px] rotate-45" : ""}`} />
                  <span className={`h-0.5 w-6 bg-current transition-transform duration-400 ease-out ${open ? "-translate-y-[4.5px] -rotate-45" : ""}`} />
                </button>
              </div>
            </>
          )}
        </div>

        {isComplete && (
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            data-open={open}
            className="menu fixed inset-x-0 top-0 flex h-(--screen) flex-col justify-end overflow-y-auto bg-[#08090a] pt-24 pb-[calc(var(--screen)-100svh+2.5rem)] text-on-primary lg:hidden"
          >
            <ul role="list" className="room-gutter">
              {header.nav.map((item, index) => (
                <li key={item.href} className="overflow-clip border-t border-on-primary/15">
                  <Go
                    href={to(item.href)}
                    onClick={() => setOpen(false)}
                    style={{ transitionDelay: open ? `${120 + index * 55}ms` : "0ms" }}
                    className={`menu-link block py-4 font-display text-[clamp(1.75rem,8.5vw,2.75rem)] leading-tight font-semibold tracking-tight ${focus}`}
                  >
                    {item.label}
                  </Go>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>
    </>
  );
}
