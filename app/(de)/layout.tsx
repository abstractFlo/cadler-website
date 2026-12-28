import type { ReactNode } from "react";
import { SiteLayout } from "@/views/site-layout";

export { layoutMetadata as metadata, viewport } from "@/lib/metadata";

export default function RootLayout({ children }: { children: ReactNode }) {
  return <SiteLayout locale="de">{children}</SiteLayout>;
}
