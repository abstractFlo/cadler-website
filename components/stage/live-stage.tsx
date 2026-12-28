"use client";

import { type ComponentProps, useEffect, useRef } from "react";
import { driveStage } from "./drive";
import type { Words } from "./words";

/** The element the stage is driven in; what is inside comes from the server (stage.tsx). */
export function LiveStage({ words, children, ...rest }: ComponentProps<"div"> & { words: Words }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => driveStage(root.current!, words), [words]);
  return (
    <div ref={root} {...rest}>
      {children}
    </div>
  );
}
