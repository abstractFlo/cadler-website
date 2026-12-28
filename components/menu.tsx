"use client";

import type { ReactNode } from "react";

/** The navigation behind a button, for windows too narrow for it. Closes when a link is followed. */
export function Menu({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details
      className="menu"
      onClick={(event) => {
        if ((event.target as Element).closest("a")) event.currentTarget.open = false;
      }}
    >
      <summary>{label}</summary>
      {children}
    </details>
  );
}
