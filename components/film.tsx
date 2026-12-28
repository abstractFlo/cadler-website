"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/**
 * A film of cadler at work, from public/pictures/<name>.webm, with its caption
 * and a button to play it. Until it plays it shows its last picture, the
 * finished part. It plays once when it comes into view, but not for who asked
 * for reduced motion.
 */
export function Film({
  name,
  label,
  actions,
  children,
}: {
  name: string;
  label: string;
  /** What the button says before the film, while it plays, when it was stopped and after its end. */
  actions: Record<"play" | "pause" | "resume" | "again", string>;
  children: ReactNode;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [action, setAction] = useState<keyof typeof actions>("play");

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        // A browser that forbids it leaves the picture and the button.
        video.play().catch(() => {});
      },
      { threshold: 0.6 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const toggle = () => {
    const video = ref.current!;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  return (
    <figure>
      <div className="shot">
        <video
          ref={ref}
          aria-label={label}
          poster={`/pictures/${name}.webp`}
          width={1600}
          height={900}
          muted
          playsInline
          preload="none"
          onPlay={() => setAction("pause")}
          onPause={(event) => setAction(event.currentTarget.ended ? "again" : "resume")}
        >
          <source src={`/pictures/${name}.webm`} type="video/webm" />
        </video>
      </div>
      <figcaption className="figure-caption">
        <span>{children}</span>
        <button type="button" onClick={toggle}>
          {actions[action]}
        </button>
      </figcaption>
    </figure>
  );
}
