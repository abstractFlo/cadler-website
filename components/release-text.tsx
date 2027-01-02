import { Fragment, type ReactNode } from "react";
import { InlineCode } from "@/components/code";

/** Bold, code, a link, and an address on its own: what the texts of a release use within a line. */
const marks = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\((https:\/\/[^\s)]+)\)|(https:\/\/[^\s)]*[^\s).,])/g;

/** A line of a release on GitHub. They are written in English, whatever the language of the page. */
export function ReleaseText({ children }: { children: string }) {
  return <span lang="en">{readMarks(children)}</span>;
}

function readMarks(line: string): ReactNode[] {
  const parts: ReactNode[] = [];
  let end = 0;
  for (const match of line.matchAll(marks)) {
    const [whole, bold, code, label, address, bareAddress] = match;
    parts.push(line.slice(end, match.index));
    end = match.index + whole.length;
    if (bold) parts.push(<b>{readMarks(bold)}</b>);
    else if (code) parts.push(<InlineCode>{code}</InlineCode>);
    else parts.push(<a href={address ?? bareAddress}>{label ?? bareAddress}</a>);
  }
  parts.push(line.slice(end));
  return parts.map((part, index) => <Fragment key={index}>{part}</Fragment>);
}
