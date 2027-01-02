"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cookies, enquiry } from "@/content/home";
import { askAgain, choose, GA_ID, getChoice, isCounted, startAnalytics, subscribe, track } from "@/lib/analytics";

/** Asks once whether visits may be counted, and counts them only after a yes. See lib/analytics.ts. */
export function Analytics() {
  return GA_ID ? <Counter /> : null;
}

const useChoice = () => useSyncExternalStore(subscribe, getChoice, () => undefined);

function Counter() {
  const choice = useChoice();
  const isOn = choice === "all";

  useEffect(() => {
    if (!isOn || !isCounted()) return;
    startAnalytics();
    const onClick = (event: MouseEvent) => {
      const href = (event.target as Element | null)?.closest?.("a")?.getAttribute("href") ?? "";
      if (href.startsWith("tel:")) track("contact_click", { method: "phone" });
      if (href.startsWith("mailto:")) track("contact_click", { method: "email" });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [isOn]);

  return (
    <>
      {isOn && isCounted() && <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="lazyOnload" />}
      {(choice === null || choice === "ask") && <Message isAsked={choice === "ask"} />}
    </>
  );
}

function Message({ isAsked }: { isAsked: boolean }) {
  const path = usePathname();
  const ref = useRef<HTMLElement>(null);
  const [reached, setReached] = useState("");

  // The message never stands in front of the walk. On the home page it waits for the list of services.
  useEffect(() => {
    const look = () => {
      const list = document.getElementById("all-services");
      if (document.getElementById("room") && !(list && list.getBoundingClientRect().top < window.innerHeight * 0.6)) return;
      setReached(path);
      window.removeEventListener("scroll", look);
    };
    const timer = window.setTimeout(look, 1200);
    window.addEventListener("scroll", look, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", look);
    };
  }, [path]);
  useEffect(() => {
    if (isAsked) ref.current?.focus();
  }, [isAsked]);

  if (!isAsked && reached !== path) return null;
  const button = "min-h-11 flex-1 cursor-pointer border border-on-surface px-3 text-label-lg whitespace-nowrap transition-colors hover:bg-on-surface hover:text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary";
  return (
    <section ref={ref} tabIndex={-1} aria-label={cookies.title} className="cookie-message fixed z-40 border border-outline-variant bg-surface p-4 text-on-surface outline-none sm:p-5">
      <p className="text-body-sm text-pretty">
        {cookies.text}{" "}
        <a href={enquiry.privacy.href} className="underline underline-offset-4">
          {enquiry.privacy.label}
        </a>
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => choose("essential")} className={button}>
          {cookies.essential}
        </button>
        <button type="button" onClick={() => choose("all")} className={button}>
          {cookies.all}
        </button>
      </div>
    </section>
  );
}

/** In the footer: opens the message again. */
export function PrivacyChoices({ className }: { className: string }) {
  if (!GA_ID) return null;
  return (
    <button type="button" onClick={askAgain} className={`cursor-pointer ${className}`}>
      {cookies.again}
    </button>
  );
}
