"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef } from "react";

/**
 * The masthead, which stays at the top of the window while the page scrolls.
 * `.floating` says that it lies on the page.
 */
export function Floating({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const pathname = usePathname();
  useEffect(() => {
    const masthead = ref.current!;
    const update = () => masthead.classList.toggle("floating", window.scrollY > 0);
    update();
    const stop = new AbortController();
    window.addEventListener("scroll", update, { passive: true, signal: stop.signal });
    return () => stop.abort();
  }, [pathname]);
  return (
    <header ref={ref} className="masthead">
      {children}
    </header>
  );
}
