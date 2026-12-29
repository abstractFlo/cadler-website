import type { Locale } from "@/i18n/routing";
import parts from "@/content/measurements.json";

/**
 * How long cadler takes until a changed part is on the screen again. Copied by
 * `pnpm sync:cadler` from checks/comparison/values.json in the cadler repo: the
 * desktop app on Windows, up to the finished picture, median of 3 to 9 runs.
 */
export const measuredParts = parts;

/** All parts were measured in the same run; the newest date stands for it. */
export const measuredOn = parts.reduce((latest, part) => (part.date > latest ? part.date : latest), "");
export const measuredCommits = [...new Set(parts.map((part) => part.commit))];
export const measuringMachine = "AMD Ryzen 9 7900X3D, Windows";

/** cadler's report is in German; what its parts and changes are called in English. */
const english: Record<string, string> = {
  "Gehäuse mit 735 Flächen": "Enclosure with 735 faces",
  "Flansch mit Gewinde": "Flange with a thread",
  "Lochplatte mit 320 Löchern": "Plate with 320 holes",
  "Block mit 54 Löchern, ausgehöhlt": "Block with 54 holes, hollowed out",
  "Platte mit 80 Löchern": "Plate with 80 holes",
  Wandstärke: "Wall thickness",
  Höhe: "Height",
  "Durchmesser der Löcher": "Diameter of the holes",
  "Radius der Rundung": "Radius of the rounding",
  Rippen: "Ribs",
  "Dicke der Scheibe": "Thickness of the disc",
  "Alle oberen Kanten verrunden": "Rounding all top edges",
  "Radius ändern": "Changing the radius",
  Aushöhlen: "Hollowing out",
  "Wandstärke ändern": "Changing the wall thickness",
  "Radius aller Ränder": "Radius of all rims",
  "Höhe der Platte": "Height of the plate",
  "Eine Kante verrunden": "Rounding one edge",
};

/** The name of a part or a change. A new one without a translation ends the build. */
export function measuredName(locale: Locale, name: string) {
  if (locale === "de") return name;
  const translated = english[name];
  if (!translated) throw new Error(`lib/measurements.ts has no English for "${name}"`);
  return translated;
}

/** The quickest and the slowest change of one part. */
export function rangeOf(name: string) {
  const part = parts.find((entry) => entry.name === name);
  if (!part) throw new Error(`No measurement for ${name}`);
  const times = part.changes.map((change) => change.ms);
  return { from: Math.min(...times), to: Math.max(...times) };
}
