import { useLocale, useTranslations } from "next-intl";
import { Code } from "@/components/code";
import { Link, pathOf, type Route } from "@/i18n/navigation";
import { siteUrl, webAppUrl } from "@/lib/site";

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

/** A list of links to go on with, at the end of a page. The web app is always the last. */
export function NextSteps({ links }: { links: { href: Route; hash?: string; label: string; note: string }[] }) {
  const t = useTranslations("common.webApp");
  const look = "group grid gap-0.5 py-3.5 no-underline";
  return (
    <ul className="border-t-2 border-ink">
      {links.map(({ href, hash, ...words }) => (
        <li key={words.label} className="border-b border-rule">
          <Link href={href} hash={hash} className={look}>
            <NextStep {...words} />
          </Link>
        </li>
      ))}
      <li className="border-b border-rule">
        <a href={webAppUrl} className={look}>
          <NextStep label={t("open")} note={t("note")} />
        </a>
      </li>
    </ul>
  );
}

function NextStep({ label, note }: { label: string; note: string }) {
  return (
    <>
      <span className="font-lettering text-[1.25rem] leading-snug font-semibold text-ink group-hover:underline">
        {label}
      </span>
      <span className="text-s text-ink-2">{note}</span>
    </>
  );
}

/** cadler source with line numbers, as in cadler's editor. */
export function CodeBlock({ code, label }: { code: string; label: string }) {
  const lines = code.replace(/\n+$/, "").split("\n");
  return (
    <div className="border-2 border-rule bg-paper-2">
      <div className="border-b border-rule px-4 py-2 font-lettering text-s font-medium text-ink-2">{label}</div>
      <div className="max-h-[560px] overflow-auto py-3.5" tabIndex={0} role="region" aria-label={`Code: ${label}`}>
        <pre className="code">
          {lines.map((line, index) => (
            <span key={index} className="line">
              <Code code={line} />
            </span>
          ))}
        </pre>
      </div>
    </div>
  );
}
