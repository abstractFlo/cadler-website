"use client";

import { type ReactNode, useState } from "react";

export type Choice = {
  name: string;
  file: string;
  alt: string;
  size: [width: number, height: number];
  caption: ReactNode;
};

/** Pictures of the app, one at a time: the list in the margin column picks it. On phones all are there. */
export function Picker({ choices }: { choices: Choice[] }) {
  const [picked, setPicked] = useState(0);
  return (
    <div className="picker">
      <ul>
        {choices.map((choice, index) => (
          <li key={choice.file}>
            <button type="button" aria-pressed={index === picked} onClick={() => setPicked(index)}>
              {choice.name}
            </button>
          </li>
        ))}
      </ul>
      <div className="pictures">
        {choices.map(({ file, alt, size: [width, height], caption }, index) => (
          <figure key={file} className={index === picked ? "shown" : undefined}>
            <div className="shot">
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, pictures are pre-sized */}
              <img
                src={`/pictures/${file}.webp`}
                alt={alt}
                width={width}
                height={height}
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption className="figure-caption">
              <span>{caption}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
