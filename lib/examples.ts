/**
 * The examples of cadler's start screen, in its order. Code and pictures come
 * from `pnpm sync:cadler`; the texts are written here, in both languages. Each
 * `tries` entry is a change of the code that cadler's kernel builds: check that
 * again after a change of the examples.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Route } from "@/i18n/navigation";
import type { Locale, Localized } from "@/i18n/routing";

type ExampleText = { slug: string; title: string; summary: string; how: string[] };
type Try = { what: Localized<string>; from: string; to: string };

const entries: { file: string; text: Localized<ExampleText>; tries: Try[] }[] = [
  {
    file: "vase",
    text: {
      de: {
        slug: "gedrehte-vase",
        title: "Gedrehte Vase",
        summary: "Rillen, die sich auf dem Weg nach oben drehen und weiten, innen hohl.",
        how: [
          "Der Umriss am Boden ist eine einzige Form: ein Kreis mit 14 Rillen, 5 mm tief.",
          "Beim Hochziehen dreht er sich um 70 Grad. Die fünf Zahlen in scale sagen, wie weit die Vase auf dem Weg nach oben ist, dazwischen verläuft sie weich.",
          "Zum Schluss wird sie ausgehöhlt und bleibt oben offen.",
        ],
      },
      en: {
        slug: "twisted-vase",
        title: "Twisted vase",
        summary: "Grooves that turn and swell on their way up, hollow inside.",
        how: [
          "The outline on the ground is a single shape: a circle with 14 grooves, 5 mm deep.",
          "It turns by 70 degrees as it is pulled up. The five numbers in scale say how wide the vase is on the way, and it runs smoothly between them.",
          "In the end it is hollowed out and stays open at the top.",
        ],
      },
    },
    tries: [
      { what: { de: "Doppelt so stark gedreht", en: "Turned twice as far" }, from: "twist: 70", to: "twist: 140" },
      { what: { de: "Weiche Wellen statt scharfer Rillen", en: "Soft waves instead of sharp grooves" }, from: '"flute"', to: '"wave"' },
      { what: { de: "Dickere Wand", en: "A thicker wall" }, from: "shell(2,", to: "shell(3," },
    ],
  },
  {
    file: "pen-holder",
    text: {
      de: {
        slug: "stifthalter",
        title: "Stifthalter",
        summary: "Ein Block mit acht Löchern, gesetzt von zwei Schleifen.",
        how: [
          "Ein Rechteck mit runden Ecken wird zum Block.",
          "Zwei Schleifen setzen vier mal zwei Kreise auf seine Oberseite. Aus allen acht wird in einem Schritt ein Loch.",
          "Die Rundung oben braucht nur eine Kante: An den runden Ecken läuft sie von selbst weiter.",
        ],
      },
      en: {
        slug: "pen-holder",
        title: "Pen holder",
        summary: "A block with eight holes, placed by two loops.",
        how: [
          "A rectangle with round corners becomes the block.",
          "Two loops place four by two circles on its top. All eight become holes in one step.",
          "The rounding at the top names a single edge: at the round corners it runs on by itself.",
        ],
      },
    },
    tries: [
      { what: { de: "Löcher für dickere Stifte", en: "Holes for thicker pens" }, from: "j * 18, 12)", to: "j * 18, 14)" },
      { what: { de: "Höherer Block", en: "A taller block" }, from: "extrude(base, 45)", to: "extrude(base, 60)" },
      { what: { de: "Tiefere Löcher", en: "Deeper holes" }, from: "cut: 38", to: "cut: 42" },
    ],
  },
  {
    file: "screw",
    text: {
      de: {
        slug: "schraube",
        title: "Schraube M8",
        summary: "Sechskantkopf und ein echtes metrisches Gewinde.",
        how: [
          "Der Kopf ist ein Sechseck mit 13 mm Schlüsselweite.",
          "Auf seiner Oberseite steht ein Zapfen, 8 mm dick und 30 mm lang.",
          "Das Gewinde ist eine Zeile. Die Größe nennst du beim Namen, die Steigung kennt cadler.",
        ],
      },
      en: {
        slug: "screw",
        title: "M8 screw",
        summary: "A hexagon head and a real metric thread.",
        how: [
          "The head is a hexagon, 13 mm across the flats.",
          "A post stands on top of it, 8 mm wide and 30 mm long.",
          "The thread is one line. You call the size by its name, and cadler knows the pitch.",
        ],
      },
    },
    tries: [
      { what: { de: "Längere Schraube", en: "A longer screw" }, from: "extrude(stem, 30)", to: "extrude(stem, 50)" },
      { what: { de: "Feingewinde", en: "A fine thread" }, from: '"M8"', to: '"M8x1"' },
      { what: { de: "Flachere Flanken, die ohne Stützen drucken", en: "Flatter flanks that print without support" }, from: '"M8"', to: '"M8", { profile: "print" }' },
    ],
  },
  {
    file: "spring",
    text: {
      de: {
        slug: "feder",
        title: "Feder",
        summary: "Ein Befehl, Windungen und Steigung am Regler.",
        how: [
          "Eine Feder ist ein eigener Befehl. Du gibst Durchmesser, Steigung, Windungen und Drahtstärke an.",
          "Windungen und Steigung sind Parameter und haben deshalb einen Regler.",
        ],
      },
      en: {
        slug: "spring",
        title: "Spring",
        summary: "One command, with turns and pitch on sliders.",
        how: [
          "A spring is a command of its own. You give it diameter, pitch, turns and wire.",
          "Turns and pitch are parameters, so each has a slider.",
        ],
      },
    },
    tries: [
      { what: { de: "Dickerer Draht", en: "Thicker wire" }, from: "wire: 2.4", to: "wire: 3" },
      { what: { de: "Weitere Feder", en: "A wider spring" }, from: "diameter: 24", to: "diameter: 30" },
    ],
  },
  {
    file: "name-tag",
    text: {
      de: {
        slug: "namensschild",
        title: "Namensschild",
        summary: "Name und Breite sind Parameter, die Schrift steht erhaben.",
        how: [
          "Der Name ist ein Parameter aus Text und wird zum Textfeld.",
          "Der Kreis im Umriss wird von selbst zum Loch für den Schlüsselring.",
          "Die Schrift steht mittig auf der Platte und 1,6 mm heraus.",
        ],
      },
      en: {
        slug: "name-tag",
        title: "Name tag",
        summary: "Name and width are parameters, and the letters are raised.",
        how: [
          "The name is a parameter that holds text, so it becomes a text field.",
          "The circle inside the outline becomes the hole for the key ring by itself.",
          "The letters sit in the middle of the plate and stand out by 1.6 mm.",
        ],
      },
    },
    tries: [
      { what: { de: "Ein anderer Name", en: "Another name" }, from: '"Anna"', to: '"Florian"' },
      { what: { de: "Vertieft statt erhaben", en: "Engraved instead of raised" }, from: "extrude(top, 1.6)", to: "extrude(top, { cut: 0.6 })" },
      { what: { de: "Dickere Platte", en: "A thicker plate" }, from: "extrude(base, 3)", to: "extrude(base, 4)" },
    ],
  },
  {
    file: "box-with-lid",
    text: {
      de: {
        slug: "dose-mit-deckel",
        title: "Dose mit Deckel",
        summary: "Zwei Körper in einem Teil, mit Spiel zwischen Deckel und Dose.",
        how: [
          "Breite, Tiefe und Höhe sind Parameter. Dose und Deckel richten sich beide danach.",
          "Der Deckel ist ein eigener Körper und liegt neben der Dose, so wie beides gedruckt wird.",
          "Das Spiel zwischen beiden hat einen Namen und steht an einer Stelle. Sitzt der Deckel zu stramm, änderst du nur diese Zahl.",
        ],
      },
      en: {
        slug: "box-with-lid",
        title: "Box with a lid",
        summary: "Two bodies in one part, with play between lid and box.",
        how: [
          "Width, depth and height are parameters. Box and lid both follow them.",
          "The lid is a body of its own and lies beside the box, the way both are printed.",
          "The play between them has a name and stands in one place. If the lid is too tight, this is the only number you change.",
        ],
      },
    },
    tries: [
      { what: { de: "Lockerer Deckel", en: "A looser lid" }, from: "play = 0.2", to: "play = 0.3" },
      { what: { de: "Höherer Rand am Deckel", en: "A taller rim on the lid" }, from: "extrude(rim, 4)", to: "extrude(rim, 6)" },
    ],
  },
];

/** A `param` of the code as the app lists it. `value` is a number, or the words of a text. */
export type ExampleParam = { label: string; value: number | string; min?: number; max?: number; step?: number };

/** Every `const name = param(value, { … });` of the code. */
function readParams(code: string): ExampleParam[] {
  return [...code.matchAll(/^const (\w+) = param\(("[^"]*"|[^,)]+)(?:, \{(.*)\})?\);/gm)].map(([, name, value, options = ""]) => {
    const option = (key: string) => {
      const found = new RegExp(`\\b${key}: (-?[\\d.]+)`).exec(options)?.[1];
      return found === undefined ? undefined : Number(found);
    };
    return {
      label: /label: "([^"]*)"/.exec(options)?.[1] ?? name,
      value: value.startsWith('"') ? value.slice(1, -1) : Number(value),
      min: option("min"),
      max: option("max"),
      step: option("step"),
    };
  });
}

export const examples = entries.map(({ file, text, tries }) => {
  const code = readFileSync(join(process.cwd(), "content/examples", `${file}.cdlr`), "utf8");
  return { file, text, tries, code, params: readParams(code), slug: { de: text.de.slug, en: text.en.slug } };
});

export type Example = (typeof examples)[number];

export const exampleBySlug = (locale: Locale, slug: string) => examples.find((example) => example.slug[locale] === slug);

/** The page of an example; its address differs by language. */
export const exampleRoute = (example: Example, locale: Locale) =>
  ({ pathname: "/examples/[slug]", params: { slug: example.slug[locale] } }) satisfies Route;
