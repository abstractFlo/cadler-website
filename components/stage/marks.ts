import type { Frame } from "./scene";
import { housingHeight, partHeight } from "./sizes";
import { clamp } from "./way";
import type { Words } from "./words";

/** What points at the part: position numbers while it is apart, wall and lid while it is cut open. */

type Point = [x: number, y: number, z: number];

const number = (value: number) => value.toFixed(1);
/** A line with a dark edge, so that it can be seen on the paper and beside it. */
const line = (path: string) => `<path class="halo" d="${path}"/><path d="${path}"/>`;
const dot = (x: number, y: number) => `<circle cx="${number(x)}" cy="${number(y)}" r="3.5"/>`;
const group = (opacity: number, content: string[]) =>
  opacity > 0.02 ? `<g opacity="${opacity.toFixed(2)}">${content.join("")}</g>` : "";

export function marksFor({ state, project, size: [windowWidth] }: Frame, words: Words) {
  const { width, apart, open } = state;
  const isNarrow = windowWidth < 700;
  const partRight = project(width, 32, partHeight)[0];

  const positions = () => {
    const bodies: { position: number; at: Point }[] = [
      { position: 3, at: [width - 13, 32, 36.5 + 74] },
      { position: 2, at: [width, 40, housingHeight + 2 + 36] },
      { position: 1, at: [width, 40, 14] },
    ];
    return bodies.map(({ position, at }) => {
      const [x, y] = project(...at);
      const ringX = Math.min(Math.max(partRight + (isNarrow ? 34 : 64), x + 30), windowWidth - 26);
      const ringY = y - 26;
      return (
        line(`M${number(x)} ${number(y)}L${number(ringX - 15)} ${number(ringY + 9)}`) +
        dot(x, y) +
        `<circle class="ring" cx="${number(ringX)}" cy="${number(ringY)}" r="18"/>` +
        `<text x="${number(ringX)}" y="${number(ringY + 6.5)}">${position}</text>`
      );
    });
  };

  const thicknesses = () => {
    const sizes: { text: string; at: Point; rise: number }[] = [
      { text: words.wall, at: [width - 1.2, 27, 14], rise: 34 },
      { text: words.lid, at: [width - 6, 27, housingHeight + 2], rise: -34 },
    ];
    return sizes.map(({ text, at, rise }) => {
      const [x, y] = project(...at);
      const wide = isNarrow ? 66 : 80;
      const textX = Math.min(partRight + (isNarrow ? 16 : 54), windowWidth - wide - (isNarrow ? 8 : 16));
      const textY = y + rise;
      return (
        line(`M${number(x)} ${number(y)}L${number(textX)} ${number(textY)}h${wide}`) +
        dot(x, y) +
        `<rect class="plate" x="${number(textX)}" y="${number(textY - 27)}" width="${wide}" height="25"/>` +
        `<text x="${number(textX + 4)}" y="${number(textY - 8)}">${text}</text>`
      );
    });
  };

  return (
    (apart > 0 ? group(clamp(apart * 3 - 2), positions()) : "") +
    (open > 0 ? group(clamp(open * 4 - 3), thicknesses()) : "")
  );
}
