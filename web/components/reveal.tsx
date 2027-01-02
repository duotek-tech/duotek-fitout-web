"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/**
 * Lets the words and texts inside move in when the visitor reaches them. It uses the same
 * movement as the room and the services wall: see "data-copy" in app/globals.css. Without
 * scripting or with reduced motion everything is simply there. "early" is for the end of a page,
 * where the visitor cannot scroll any further.
 */
export function Reveal({ children, className = "", early = false }: { children: ReactNode; className?: string; early?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [here, setHere] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1)!;
        // It also counts as here when the visitor has jumped past it.
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
        setHere(true);
        observer.disconnect();
      },
      { rootMargin: early ? "0px" : "0px 0px -18% 0px" },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, [early]);

  return (
    <div ref={ref} data-copy={here ? "on" : "before"} className={`reveal ${className}`}>
      {children}
    </div>
  );
}
