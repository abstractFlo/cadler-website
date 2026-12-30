import type { Locale, Localized } from "@/i18n/routing";

/**
 * Feature comparison with other code-CAD tools, for the "Im Vergleich"
 * section. Source: research of 2026-10-30 from the projects' own
 * documentation, none of it tried out. "?" marks what the documentation does not say. cadler's own
 * column is v2, as of `comparisonVersion`.
 *
 * Do not turn this into a claim of being the only one: Zoo Design Studio
 * also writes code from work in the 3D view.
 */

export const comparisonDate = "2026-10-30";

/** The version of cadler that its column was checked against. By hand: a new release does not check it again. */
export const comparisonVersion = "0.2.0";

export const comparisonTools = ["cadler", "Zoo Design Studio", "OpenSCAD", "CadQuery / build123d", "replicad"] as const;

/**
 * How a cell compares within its row: "good" the tool covers it, "partial"
 * in part, "none" not at all, "neutral" a fact without a better or worse
 * (the language), or unknown. Judged the same way for every tool, cadler's
 * weak spots included.
 */
export type Rating = "good" | "partial" | "none" | "neutral";
/** The same words in every language, or each its own. */
type Text = string | Localized<string>;
type Cell = [text: Text, rating: Rating];

export const inLanguage = (text: Text, locale: Locale) => (typeof text === "string" ? text : text[locale]);

export const comparisonRows: { label: Text; cells: [Cell, Cell, Cell, Cell, Cell] }[] = [
  {
    label: { de: "Sprache", en: "Language" },
    cells: [
      ["JavaScript, TypeScript", "neutral"],
      [{ de: "KCL, eigene", en: "KCL, its own" }, "neutral"],
      [{ de: "eigene", en: "its own" }, "neutral"],
      ["Python", "neutral"],
      ["TypeScript", "neutral"],
    ],
  },
  {
    label: { de: "Geometrie", en: "Geometry" },
    cells: [
      [{ de: "exakt", en: "exact" }, "good"],
      [{ de: "exakt", en: "exact" }, "good"],
      [{ de: "nur Netz", en: "mesh only" }, "partial"],
      [{ de: "exakt", en: "exact" }, "good"],
      [{ de: "exakt", en: "exact" }, "good"],
    ],
  },
  {
    label: { de: "3D-Ansicht schreibt Code", en: "3D view writes code" },
    cells: [
      [{ de: "ja", en: "yes" }, "good"],
      [{ de: "ja", en: "yes" }, "good"],
      [{ de: "nein", en: "no" }, "none"],
      [{ de: "nein", en: "no" }, "none"],
      [{ de: "nein", en: "no" }, "none"],
    ],
  },
  {
    label: { de: "Skizzen mit Constraints", en: "Sketches with constraints" },
    cells: [
      [{ de: "ja", en: "yes" }, "good"],
      [{ de: "ja", en: "yes" }, "good"],
      [{ de: "nein", en: "no" }, "none"],
      [{ de: "teilweise", en: "partial" }, "partial"],
      [{ de: "nein", en: "no" }, "none"],
    ],
  },
  {
    label: { de: "Läuft ohne Internet", en: "Works offline" },
    cells: [
      [{ de: "noch nicht, in Arbeit", en: "not yet (in progress)" }, "none"],
      [{ de: "nein, Cloud", en: "no, cloud" }, "none"],
      [{ de: "ja", en: "yes" }, "good"],
      [{ de: "ja", en: "yes" }, "good"],
      [{ de: "ja, im Browser", en: "yes, in the browser" }, "good"],
    ],
  },
  {
    label: { de: "STEP-Export", en: "STEP export" },
    cells: [
      [{ de: "ja", en: "yes" }, "good"],
      [{ de: "unklar", en: "unclear" }, "neutral"],
      [{ de: "nein", en: "no" }, "none"],
      [{ de: "ja", en: "yes" }, "good"],
      [{ de: "ja", en: "yes" }, "good"],
    ],
  },
  {
    label: { de: "Export für den Slicer", en: "Slicer export" },
    cells: [
      [{ de: "3MF mit Farben, STL", en: "3MF with colors, STL" }, "good"],
      ["?", "neutral"],
      ["3MF, STL", "good"],
      ["3MF, STL", "good"],
      ["STL", "partial"],
    ],
  },
  {
    label: { de: "KI", en: "AI" },
    cells: [
      [{ de: "geplant, deine eigene", en: "planned, bring your own" }, "none"],
      [{ de: "Zookeeper, Cloud", en: "Zookeeper, cloud" }, "good"],
      ["–", "none"],
      ["–", "none"],
      ["–", "none"],
    ],
  },
  {
    label: { de: "Quellcode", en: "Source code" },
    cells: [
      [{ de: "MIT oder Apache 2.0, Repository folgt", en: "MIT or Apache 2.0, repository not public yet" }, "partial"],
      [{ de: "Kern geschlossen", en: "closed-source kernel" }, "partial"],
      ["GPL", "good"],
      ["Apache 2.0", "good"],
      ["MIT", "good"],
    ],
  },
  {
    label: { de: "Reife", en: "Maturity" },
    cells: [
      [{ de: "vor Version 1", en: "pre-1.0" }, "none"],
      ["Version 1", "good"],
      [{ de: "sehr reif", en: "very mature" }, "good"],
      [{ de: "reif", en: "mature" }, "good"],
      [{ de: "stabil", en: "stable" }, "good"],
    ],
  },
];

/** Where each tool's entries come from (the research's own sources). */
export const comparisonSources: { tool: string; links: { label: Text; url: string }[] }[] = [
  {
    tool: "Zoo Design Studio",
    links: [
      { label: "FAQ", url: "https://zoo.dev/docs/faq" },
      { label: { de: "Code-Editor", en: "Code editor" }, url: "https://zoo.dev/docs/zoo-design-studio/features/workspace/code-editor" },
      { label: "GitHub", url: "https://github.com/KittyCAD/modeling-app" },
    ],
  },
  {
    tool: "OpenSCAD",
    links: [
      { label: { de: "Manifold-Backend", en: "Manifold backend" }, url: "https://fosstodon.org/@OpenSCAD/113256867413539398" },
      { label: { de: "Forschungsprototyp", en: "Research prototype" }, url: "https://arxiv.org/html/2408.01801v1" },
    ],
  },
  {
    tool: "CadQuery / build123d",
    links: [{ label: "build123d, Viewer", url: "https://build123d.readthedocs.io/en/latest/external.html" }],
  },
  {
    tool: "replicad",
    links: [{ label: { de: "Dokumentation", en: "Documentation" }, url: "https://replicad.xyz/docs/use-as-a-library" }],
  },
];
