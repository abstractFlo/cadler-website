import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  // Static export: `next build` writes plain HTML/CSS/JS to `out/`, which any
  // static host can serve. The host must answer unknown URLs with `404.html`
  // and status 404.
  output: "export",
  // `/3d-druck` is emitted as `3d-druck.html`. No trailing slashes,
  // so every page has exactly one URL.
  trailingSlash: false,
  // next/image's default loader needs a server. Images on this site are
  // pre-sized files, so they are served as they are.
  images: { unoptimized: true },
  poweredByHeader: false,
  // Each language has its own root layout (app/(de), app/(en)/en), so the 404
  // page belongs to neither: app/global-not-found.tsx.
  experimental: { globalNotFound: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default createNextIntlPlugin("./i18n/request.ts")(nextConfig);
