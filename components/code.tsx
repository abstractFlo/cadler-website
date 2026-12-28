import { Fragment, type ReactNode } from "react";

const keywords = "const|let|return|if|else|for|of|function|import|export|from|new|true|false";

/**
 * How cadler's own editor tells the words of the code apart (words.ts there):
 * what is called is a function, what follows a dot or names an option is a
 * member. All that is left are names, in the ink around them.
 */
const word = new RegExp(
  [
    String.raw`(?<comment>\/\/.*)`,
    String.raw`(?<text>"(?:[^"\\]|\\.)*"|\`[^\`]*\`)`,
    String.raw`(?<number>(?<![\w$])\d+(?:\.\d+)?)`,
    String.raw`(?<member>(?<=[\w$)\]]\.)[A-Za-z_$][\w$]*(?!\s*\(|[\w$])|(?<![\w$.])(?!(?:true|false)\b)[A-Za-z_$][\w$]*(?=\s*:))`,
    String.raw`(?<keyword>(?<![\w$.])(?:${keywords})(?![\w$]))`,
    String.raw`(?<function>(?<![\w$])[A-Za-z_$][\w$]*(?=\s*\())`,
    String.raw`(?<name>[A-Za-z_$][\w$]*)`,
    String.raw`(?<sign>[^\s\w$"\`]+?(?=\/\/|[\s\w$"\`]|$))`,
  ].join("|"),
  "gm",
);

const colours: Record<string, string | undefined> = {
  comment: "text-code-comment",
  text: "text-code-text",
  number: "text-code-number",
  member: "text-code-member",
  keyword: "text-code-keyword",
  function: "text-code-function",
  sign: "text-code-sign",
};

/**
 * cadler source in the colours of cadler's editor. Done at build time, no
 * client JavaScript. `show` draws a word in a way of its own; what it returns
 * nothing for looks as usual.
 */
export function Code({
  code,
  show,
}: {
  code: string;
  show?: (word: string, colour: string | undefined) => ReactNode | undefined;
}) {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of code.matchAll(word)) {
    const [found] = match;
    const kind = Object.entries(match.groups!).find(([, value]) => value !== undefined)![0];
    const colour = colours[kind];
    const own = show?.(found, colour);
    if (own === undefined && !colour) continue;
    parts.push(
      code.slice(last, match.index),
      <Fragment key={match.index}>{own ?? <span className={colour}>{found}</span>}</Fragment>,
    );
    last = match.index + found.length;
  }
  parts.push(code.slice(last));
  return parts;
}

/** Code within a text: what stands between <code> and </code> in messages/. */
export function InlineCode({ children }: { children: ReactNode }) {
  const parts = Array.isArray(children) ? children : [children];
  return <code>{parts.every((part) => typeof part === "string") ? <Code code={parts.join("")} /> : children}</code>;
}
