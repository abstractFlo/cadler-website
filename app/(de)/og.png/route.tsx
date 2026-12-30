import { renderOgImage } from "@/lib/og-image";

// Rendered once at build time. A route handler, so that the picture keeps one plain address (lib/og-image.tsx).
export const dynamic = "force-static";

export const GET = () => renderOgImage("de");
