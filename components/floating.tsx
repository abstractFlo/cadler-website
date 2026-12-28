"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef } from "react";

/**
 * The masthead, which stays at the top of the window while the page scrolls. Not
 * over the stage of the home page, whose picture has the window to itself: there
 * it scrolls away and comes back below. `.floating` says that it lies on the page.
 */
export function Floating({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const pathname = usePathname();
  useEffect(() => {
    const masthead = ref.current!;
    const stage = document.querySelector(".stage");
    const update = () => {
      const isFloating = stage
        ? stage.getBoundingClientRect().bottom <= masthead.offsetHeight
        : window.scrollY > 0;
      masthead.classList.toggle("floating", isFloating);
    };
    update();
    const stop = new AbortController();
    window.addEventListener("scroll", update, { passive: true, signal: stop.signal });
    window.addEventListener("resize", update, { signal: stop.signal });
    return () => stop.abort();
  }, [pathname]);
  return (
    <header ref={ref} className="masthead">
      {children}
    </header>
  );
}
