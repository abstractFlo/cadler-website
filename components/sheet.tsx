import type { ReactNode } from "react";

/**
 * Building blocks of a page: a drawing sheet with a frame, an opening with a
 * stamp in the margin column, and parts whose title stands in that column. The
 * layout closes the frame with the title block.
 */

/** The frame around all parts of a page. `isWhole`: closed below, for a page without the title block. */
export function Sheet({ isWhole = false, children }: { isWhole?: boolean; children: ReactNode }) {
  return (
    <div className={isWhole ? "sheet whole" : "sheet"}>
      <div className="sheet-columns" aria-hidden="true">
        {Array.from({ length: 8 }, (_, index) => (
          <span key={index}>{index + 1}</span>
        ))}
      </div>
      {children}
    </div>
  );
}

/** The opening of a subpage: stamp left, the page's h1 and lead right. */
export function Opening({
  titleId = "page-title",
  stamp,
  title,
  children,
}: {
  titleId?: string;
  stamp: ReactNode;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section aria-labelledby={titleId} className="opening sheet-field">
      <p className="stamp">{stamp}</p>
      <div>
        <h1 id={titleId} className="max-w-[18ch] font-lettering text-title font-semibold tracking-[-0.018em]">
          {title}
        </h1>
        {children}
      </div>
    </section>
  );
}

/** The lead paragraph(s) under the h1. */
export function Lead({ children }: { children: ReactNode }) {
  return <div className="prose mt-[26px] max-w-[58ch] text-lead">{children}</div>;
}

/** Row of calls to action: a button and quieter links. */
export function Actions({ children }: { children: ReactNode }) {
  return <div className="mt-[30px] flex flex-wrap items-center gap-x-6 gap-y-3.5 font-medium">{children}</div>;
}

/**
 * A section with its h2 in the margin column. `wide` content follows the body
 * across the whole sheet, margin column included: for what needs the room.
 */
export function Part({
  id,
  title,
  children,
  wide,
}: {
  id: string;
  title: ReactNode;
  children: ReactNode;
  wide?: ReactNode;
}) {
  const headingId = `${id}-title`;
  return (
    <section id={id} aria-labelledby={headingId} className="part sheet-field">
      <h2 id={headingId}>{title}</h2>
      <div className="part-body">{children}</div>
      {wide && <div className="part-wide">{wide}</div>}
    </section>
  );
}

/** Terms on the left and what they mean on the right, ruled like a parts list. */
export function Terms({ items }: { items: { title: ReactNode; text: ReactNode }[] }) {
  return (
    <dl className="terms">
      {items.map((item, index) => (
        <div key={index}>
          <dt>{item.title}</dt>
          <dd>{item.text}</dd>
        </div>
      ))}
    </dl>
  );
}
