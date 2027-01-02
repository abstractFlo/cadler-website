import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  // `next build` puts a server with only the packages that it needs into .next/standalone, for the Dockerfile.
  output: "standalone",
  // No trailing slashes, so every page has exactly one URL: `/3d-druck/` leads to `/3d-druck`.
  trailingSlash: false,
  // Images on this site are pre-sized files, so they are served as they are.
  images: { unoptimized: true },
  poweredByHeader: false,
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
      ],
    },
  ],
  // The changelog once had several pages.
  redirects: async () =>
    ["/changelog", "/en/changelog"].map((changelog) => ({
      source: `${changelog}/:page(\\d+)`,
      destination: changelog,
      permanent: true,
    })),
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
