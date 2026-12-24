"use client";

import { useEffect, useRef, useState } from "react";
import { header } from "@/content/home";

const focus =
  "focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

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

      <header className="fixed inset-x-0 top-0 z-40 bg-surface text-on-surface">
        <div className="room-gutter relative z-10 flex h-16 items-center justify-between gap-gutter-sm lg:h-20 lg:gap-gutter-xl">
          <a href="#hero" className={`flex flex-col lg:flex-row lg:items-baseline lg:gap-3 ${focus}`}>
            <span className="font-display text-title-md leading-tight whitespace-nowrap lg:text-title-lg lg:tracking-tight">
              {header.brand}
            </span>
            <span className="font-label text-label-sm leading-tight whitespace-nowrap uppercase text-secondary">
              {header.brandNote}
            </span>
          </a>

          <nav aria-label="Primary navigation" className="ml-auto hidden items-center gap-5 lg:flex xl:gap-8">
            {header.nav.map((item) => (
              <a key={item.href} href={item.href} className={`nav-link text-label-lg ${focus}`}>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1 lg:gap-0">
            <a
              href={header.cta.href}
              onClick={() => setOpen(false)}
              className={`inline-flex min-h-11 items-center rounded-sm border px-3.5 text-label-lg whitespace-nowrap border-on-surface/40 transition-colors duration-300 ease-out hover:bg-primary hover:text-on-primary lg:px-5 ${focus}`}
            >
              <span className="lg:hidden">{header.cta.shortLabel}</span>
              <span className="hidden lg:inline">{header.cta.label}</span>
            </a>
            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls="mobile-nav-drawer"
              aria-label="Toggle navigation menu"
              onClick={() => setOpen((value) => !value)}
              className={`-mr-2.5 inline-flex size-11 cursor-pointer flex-col items-center justify-center gap-1.75 lg:hidden ${focus}`}
            >
              <span className={`h-0.5 w-6 bg-current transition-transform duration-400 ease-out ${open ? "translate-y-1.125 rotate-45" : ""}`} />
              <span className={`h-0.5 w-6 bg-current transition-transform duration-400 ease-out ${open ? "-translate-y-1.125 -rotate-45" : ""}`} />
            </button>
          </div>
        </div>

        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          data-open={open}
          className="menu fixed inset-0 flex h-dvh flex-col justify-end overflow-y-auto bg-surface pt-24 pb-10 lg:hidden"
        >
          <ul role="list" className="room-gutter">
            {header.nav.map((item, index) => (
              <li key={item.href} className="overflow-clip border-t border-on-surface/15">
                <a
                  href={item.href}
                  onClick={() => setOpen(false)}
                  style={{ transitionDelay: open ? `${120 + index * 55}ms` : "0ms" }}
                  className={`menu-link block py-4 font-display text-[clamp(1.75rem,8.5vw,2.75rem)] leading-tight font-semibold tracking-tight ${focus}`}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
    </>
  );
}
