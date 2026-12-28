import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Link, pathOf, type Route } from "@/i18n/navigation";
import { exampleRoute, examples } from "@/lib/examples";
import { siteUrl } from "@/lib/site";

/** Where a subpage sits, as a trail and as BreadcrumbList JSON-LD. */
export function Breadcrumbs({ trail }: { trail: { href: Route; label: string }[] }) {
  const t = useTranslations("common");
  const locale = useLocale();
  const all: typeof trail = [{ href: "/", label: t("home") }, ...trail];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: `${siteUrl}${pathOf(locale, item.href)}`,
    })),
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <nav aria-label={t("breadcrumbs")} className="px-[var(--inset)] pt-6 font-lettering text-s font-medium">
        <ol className="flex flex-wrap gap-x-2 text-ink-2">
          {all.map((item, index) => (
            <li key={item.label} className="flex gap-x-2">
              {index > 0 && <span aria-hidden="true">/</span>}
              {index === all.length - 1 ? (
                <span aria-current="page">{item.label}</span>
              ) : (
                <Link href={item.href} className="text-ink-2 hover:text-link">
                  {item.label}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

/** A list of links to go on with, at the end of a page. */
export function NextSteps({ links }: { links: { href: Route; hash?: string; label: string; note: string }[] }) {
  return (
    <ul className="border-t-2 border-ink">
      {links.map((link) => (
        <li key={link.label} className="border-b border-rule">
          <Link href={link.href} hash={link.hash} className="group grid gap-0.5 py-3.5 no-underline">
            <span className="font-lettering text-[1.25rem] leading-snug font-semibold text-ink group-hover:underline">
              {link.label}
            </span>
            <span className="text-s text-ink-2">{link.note}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The examples of cadler's start screen with their pictures. `isFirst`: in view at once, load them now. */
export function ExampleList({ isFirst = false }: { isFirst?: boolean }) {
  const locale = useLocale();
  return (
    <ul className="examples">
      {examples.map((example, index) => (
        <li key={example.file}>
          <Link href={exampleRoute(example, locale)}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, pictures are pre-sized */}
            <img
              src={`/examples/${example.file}.webp`}
              alt=""
              width={480}
              height={320}
              loading={isFirst && index < 3 ? "eager" : "lazy"}
              fetchPriority={isFirst && index === 0 ? "high" : undefined}
              decoding="async"
            />
            <h3>{example.text[locale].title}</h3>
            <p>{example.text[locale].summary}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

const keywords = new Set([
  "const",
  "let",
  "return",
  "if",
  "else",
  "for",
  "of",
  "function",
  "number",
  "string",
  "true",
  "false",
  "import",
  "export",
  "from",
  "new",
]);

/**
 * cadler source with line numbers, the numbers and texts in it brighter than
 * the rest. Done here at build time, no client JavaScript.
 */
export function CodeBlock({ code, label }: { code: string; label: string }) {
  const lines = code.replace(/\n+$/, "").split("\n");
  return (
    <div className="border-2 border-rule bg-paper-2">
      <div className="border-b border-rule px-4 py-2 font-lettering text-s font-medium text-ink-2">{label}</div>
      <div className="max-h-[560px] overflow-auto py-3.5" tabIndex={0} role="region" aria-label={`Code: ${label}`}>
        <pre className="code">
          {lines.map((line, index) => (
            <span key={index} className="line">
              {highlight(line)}
            </span>
          ))}
        </pre>
      </div>
    </div>
  );
}

function highlight(line: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const token =
    /(?<comment>\/\/.*$)|(?<text>"(?:[^"\\]|\\.)*"|`[^`]*`)|(?<number>\b\d+(?:\.\d+)?\b)|(?<word>[A-Za-z_$][\w$]*)/g;
  let last = 0;
  for (const match of line.matchAll(token)) {
    const [found] = match;
    const kind = Object.entries(match.groups!).find(([, value]) => value !== undefined)![0];
    if (kind === "word" && !keywords.has(found)) continue;
    parts.push(
      line.slice(last, match.index),
      <span key={match.index} className={kind}>
        {found}
      </span>,
    );
    last = match.index + found.length;
  }
  parts.push(line.slice(last));
  return parts;
}
