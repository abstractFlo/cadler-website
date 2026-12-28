/**
 * Writes the favicon and app icons from the logo in lib/logo.ts.
 * Run after changing the logo: `pnpm icons`. The outputs are committed, so
 * the regular build does not render them again.
 *
 *   app/icon.svg            favicon for current browsers
 *   app/favicon.ico         16, 32 and 48 px for everything else
 *   app/apple-icon.png      180 px, full bleed (iOS rounds the corners itself)
 *   public/icons/icon-*.png 192 and 512 px for the web app manifest
 */
import { writeFile, mkdir } from "node:fs/promises";
import { createElement } from "react";
import { ImageResponse } from "next/og.js";
import { logoSvg } from "../lib/logo.ts";

const logoDataUri = `data:image/svg+xml;base64,${Buffer.from(logoSvg).toString("base64")}`;

async function renderPng(size: number, fullBleed = false): Promise<Buffer> {
  const image = createElement("img", { src: logoDataUri, width: size, height: size, alt: "" });
  const root = createElement(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        // The logo's own background colour, so its rounded corners vanish.
        background: fullBleed ? "#141415" : "transparent",
      },
    },
    image,
  );
  const response = new ImageResponse(root, { width: size, height: size });
  return Buffer.from(await response.arrayBuffer());
}

/** An ICO file that embeds PNG images (supported by every current browser). */
function ico(images: { size: number; png: Buffer }[]): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const entries = images.map(({ size, png }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += png.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...images.map(({ png }) => png)]);
}

await mkdir("public/icons", { recursive: true });
await writeFile("app/icon.svg", `${logoSvg}\n`);

const icoSizes = [16, 32, 48];
const icoImages = await Promise.all(
  icoSizes.map(async (size) => ({ size, png: await renderPng(size) })),
);
await writeFile("app/favicon.ico", ico(icoImages));
await writeFile("app/apple-icon.png", await renderPng(180, true));
await writeFile("public/icons/icon-192.png", await renderPng(192));
await writeFile("public/icons/icon-512.png", await renderPng(512));

console.log("Icons written.");
