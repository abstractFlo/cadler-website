/**
 * Checks that every language has the same texts, with the same tags and the
 * same values: `pnpm check:messages`. TypeScript finds missing texts by itself,
 * but neither extra ones nor a lost tag.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "../messages");
const [reference, ...others] = ["de", "en"];

/** Every text of a language by its place, "home.why.exact.text". */
function textsOf(locale: string) {
  const texts = new Map<string, string>();
  const collect = (place: string, value: unknown) => {
    if (typeof value === "string") texts.set(place, value);
    else for (const [key, child] of Object.entries(value as object)) collect(`${place}.${key}`, child);
  };
  for (const file of readdirSync(join(root, locale)).filter((name) => name.endsWith(".json"))) {
    collect(file.slice(0, -".json".length), JSON.parse(readFileSync(join(root, locale, file), "utf8")));
  }
  return texts;
}

/** The tags and values of a text, sorted: a translation may use them in another order. */
const slotsOf = (text: string) => (text.match(/<\/?\w+>|\{\w+/g) ?? []).sort().join(" ");

const problems: string[] = [];
const expected = textsOf(reference);
for (const locale of others) {
  const actual = textsOf(locale);
  for (const [place, text] of expected) {
    const translated = actual.get(place);
    if (translated === undefined) problems.push(`${locale}: ${place} is missing`);
    else if (!translated.trim()) problems.push(`${locale}: ${place} is empty`);
    else if (slotsOf(text) !== slotsOf(translated)) problems.push(`${locale}: ${place} has other tags or values than ${reference}`);
  }
  for (const place of actual.keys()) if (!expected.has(place)) problems.push(`${locale}: ${place} is not in ${reference}`);
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`${expected.size} texts, alike in ${[reference, ...others].join(" and ")}`);
