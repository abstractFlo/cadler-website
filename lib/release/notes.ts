/**
 * Reads the text of a release on GitHub, which is Markdown: an opening sentence,
 * then topics as headings with one change per list entry.
 */

/** What changed under one heading; the heading is null where the text has none. */
export type Topic = { title: string | null; changes: string[] };

/** Headings that say where to get cadler, not what changed. */
const notAboutChanges = /^Get cadler$/i;

/** The opening of a text where it begins in bold, which is how a release says what it is about. */
export function readSummary(text: string): string | null {
  const first = text.split(/\r?\n/).find((line) => line.trim() !== "")?.trim() ?? "";
  return first.startsWith("**") ? first : null;
}

/** All changes by topic. A topic without a list counts as one change: its first paragraph. */
function readTopics(text: string): Topic[] {
  const topics: (Topic & { paragraph: string | null })[] = [{ title: null, changes: [], paragraph: null }];
  for (const line of text.split(/\r?\n/)) {
    const title = /^#{2,3} (.+)$/.exec(line)?.[1].trim();
    if (title) {
      topics.push({ title, changes: [], paragraph: null });
      continue;
    }
    const topic = topics[topics.length - 1];
    const change = /^[-*] (.+)$/.exec(line)?.[1].trim();
    if (change) topic.changes.push(change);
    else if (topic.title && line.trim()) topic.paragraph ??= line.trim();
  }
  return topics
    .filter(({ title }) => !title || !notAboutChanges.test(title))
    .map(({ title, changes, paragraph }) => ({
      title,
      changes: changes.length === 0 && paragraph ? [paragraph] : changes,
    }))
    .filter(({ changes }) => changes.length > 0);
}

/** The changes of a text by topic, in its order: those seen at once, and all the others. */
export type Changes = { highlights: Topic[]; more: Topic[] };

/**
 * The highlights are `limit` changes: each topic gives its first before any
 * gives its second, so that a long topic hides none.
 */
export function readChanges(text: string, limit: number): Changes {
  const topics = readTopics(text);
  const counts = topics.map(() => 0);
  let left = limit;
  for (let round = 0; left > 0 && topics.some(({ changes }) => changes.length > round); round++) {
    topics.forEach(({ changes }, index) => {
      if (left === 0 || changes.length <= round) return;
      counts[index]++;
      left--;
    });
  }
  const cutTopics = (cut: (changes: string[], count: number) => string[]) =>
    topics
      .map(({ title, changes }, index) => ({ title, changes: cut(changes, counts[index]) }))
      .filter(({ changes }) => changes.length > 0);
  return {
    highlights: cutTopics((changes, count) => changes.slice(0, count)),
    more: cutTopics((changes, count) => changes.slice(count)),
  };
}
