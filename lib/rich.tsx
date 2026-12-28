import { useLocale } from "next-intl";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { exampleRoute, examples } from "@/lib/examples";

const box = examples.find((example) => example.file === "box-with-lid")!;

function LinkToBox({ children }: { children: ReactNode }) {
  return <Link href={exampleRoute(box, useLocale())}>{children}</Link>;
}

/**
 * The tags that texts in messages/ may use, for `t.rich(key, rich)`: marks
 * such as <code>, and <toExamples> and the like for links. The addresses stay
 * here, so a text cannot get one wrong.
 */
export const rich = {
  b: (children: ReactNode) => <b>{children}</b>,
  code: (children: ReactNode) => <code>{children}</code>,
  kbd: (children: ReactNode) => <kbd>{children}</kbd>,
  toOrigin: (children: ReactNode) => <Link href="/" hash="origin">{children}</Link>,
  toGetStarted: (children: ReactNode) => <Link href="/" hash="get-started">{children}</Link>,
  toExamples: (children: ReactNode) => <Link href="/examples">{children}</Link>,
  toBox: (children: ReactNode) => <LinkToBox>{children}</LinkToBox>,
  toPrinting: (children: ReactNode) => <Link href="/3d-printing">{children}</Link>,
  toAi: (children: ReactNode) => <Link href="/ai">{children}</Link>,
  toOpenscad: (children: ReactNode) => <Link href="/openscad-alternative">{children}</Link>,
  toSmlib: (children: ReactNode) => <a href="https://github.com/abstractFlo/smlib-rs">{children}</a>,
  toFlowcreate: (children: ReactNode) => <a href="https://flowcreate.de">{children}</a>,
};
