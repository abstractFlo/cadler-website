import type { ReactNode } from "react";
import { InlineCode } from "@/components/code";
import { Link } from "@/i18n/navigation";
import { downloadUrl, repositoryUrl, webAppUrl } from "@/lib/site";

/**
 * The tags that texts in messages/ may use, for `t.rich(key, rich)`: marks
 * such as <code>, and <toWebApp> and the like for links. The addresses stay
 * here, so a text cannot get one wrong.
 */
export const rich = {
  b: (children: ReactNode) => <b>{children}</b>,
  code: (children: ReactNode) => <InlineCode>{children}</InlineCode>,
  kbd: (children: ReactNode) => <kbd>{children}</kbd>,
  toOrigin: (children: ReactNode) => <Link href="/" hash="origin">{children}</Link>,
  toWebApp: (children: ReactNode) => <a href={webAppUrl}>{children}</a>,
  toPrinting: (children: ReactNode) => <Link href="/3d-printing">{children}</Link>,
  toAi: (children: ReactNode) => <Link href="/ai">{children}</Link>,
  toOpenscad: (children: ReactNode) => <Link href="/openscad-alternative">{children}</Link>,
  toRepository: (children: ReactNode) => <a href={repositoryUrl}>{children}</a>,
  toDownload: (children: ReactNode) => <a href={downloadUrl}>{children}</a>,
  toHistory: (children: ReactNode) => <a href={`${repositoryUrl}/commits/main`}>{children}</a>,
  toSmlib: (children: ReactNode) => <a href="https://github.com/abstractFlo/smlib-rs">{children}</a>,
  toFlowcreate: (children: ReactNode) => <a href="https://flowcreate.de">{children}</a>,
};
