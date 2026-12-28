import { renderOgImage } from "@/lib/og-image";

// Rendered once at build time and written to out/en/og.png. A route handler
// instead of the opengraph-image convention, because the static export
// writes that one without a file extension, and static hosts then serve
// it without an image content type.
export const dynamic = "force-static";

export const GET = () => renderOgImage("en");
