/**
 * The highlights of cadler v2, for /changelog: only what people notice, written
 * by hand from the `feat` commits of its git log, up to the commit in
 * content/release.json. The full changelog belongs to cadler's GitHub
 * repository. Newest day first; the pages follow from the length of the list.
 */
import type { Route } from "@/i18n/navigation";
import type { Localized } from "@/i18n/routing";

type ChangelogDay = { date: string; text: Localized<{ title: string; entries: string[] }> };

export const changelogDays: ChangelogDay[] = [
  {
    date: "2026-12-27",
    text: {
      de: {
        title: "Freie Kurven",
        entries: [
          "Eine freie Kurve lässt sich offen zeichnen und läuft ohne Knick aus der Linie weiter, an der sie beginnt.",
          "Eine Rechnung in einer Schleife oder Funktion änderst du im Feld, für alles, was daraus entsteht.",
          "Auch wenn die Leisten am Rand liegen, lassen sich Karten herausziehen und schweben dort, wo du sie loslässt.",
        ],
      },
      en: {
        title: "Free curves",
        entries: [
          "A free curve can be drawn open, and runs on without a kink from the line where it begins.",
          "A calculation inside a loop or a function can be changed in its field, for everything that comes from it.",
          "With the panels at the edge, cards can still be pulled out and float where you let go.",
        ],
      },
    },
  },
  {
    date: "2026-12-26",
    text: {
      de: {
        title: "Flächen verändern, Filamente zuordnen",
        entries: [
          "Flächen eines fertigen Körpers verschiebst, löschst und ersetzt du, im Code und mit der Maus.",
          "Ein Teil mit Farben fragt, welches Filament im Slicer zu welcher Farbe gehört, und schlägt das ähnlichste vor.",
          "Ist der Slicer schon offen, kommt das Teil in dieses Fenster.",
          "Vertippst du dich bei einem Namen oder einer Option, nennt cadler die, die du wohl gemeint hast.",
        ],
      },
      en: {
        title: "Changing faces, matching filaments",
        entries: [
          "Faces of a finished body can be moved, deleted and replaced, in the code and with the mouse.",
          "A part with colours asks which filament in the slicer goes with which colour, and proposes the most similar one.",
          "If the slicer is already open, the part arrives in that window.",
          "Mistype a name or an option, and cadler names the one you probably meant.",
        ],
      },
    },
  },
  {
    date: "2026-12-25",
    text: {
      de: {
        title: "STEP laden, Teilen, Tabs",
        entries: [
          "STEP-Dateien werden geladen, mit Baugruppen, Farben und Namen.",
          "Ein Körper lässt sich an einer Ebene, einer Fläche oder einer Linie in zwei Hälften teilen.",
          "Mehrere Teile sind gleichzeitig offen, jedes in einem eigenen Tab.",
          "Die Explosionsansicht zieht die Körper auseinander, ohne das Teil zu ändern.",
          "Körper lassen sich zu Gruppen zusammenfassen.",
          "Beim ersten Start richtest du cadler in vier Schritten ein.",
        ],
      },
      en: {
        title: "Loading STEP, splitting, tabs",
        entries: [
          "STEP files can be loaded, with their assemblies, colours and names.",
          "A body can be split in two at a plane, a face or a line.",
          "Several parts are open at once, each in a tab of its own.",
          "The exploded view takes the bodies apart without changing the part.",
          "Bodies can be put together in groups.",
          "On the first start you set cadler up in four steps.",
        ],
      },
    },
  },
  {
    date: "2026-12-24",
    text: {
      de: {
        title: "Farben, SVG und DXF, eigene Einheiten",
        entries: [
          "Körper und Flächen bekommen eine Farbe, und die 3MF-Datei nimmt sie mit.",
          "SVG- und DXF-Dateien fügst du in eine Skizze ein, ganz oder in einzelnen Formen.",
          "Ein Teil sagt selbst, ob es in Millimetern, Zentimetern oder Zoll geschrieben ist.",
          "Muster aus Formen oder Körpern folgen einem Weg.",
          "Ebenen und Achsen können einen Namen haben.",
          "Einzelne Schritte schaltest du aus und wieder ein, ihr Code bleibt stehen.",
          "Leisten liegen links, rechts oder unten am Rand.",
        ],
      },
      en: {
        title: "Colours, SVG and DXF, units",
        entries: [
          "Bodies and faces take a colour, and the 3MF file carries it.",
          "SVG and DXF files can be inserted into a sketch, as a whole or as single shapes.",
          "A part says for itself whether it is written in millimetres, centimetres or inches.",
          "Patterns of shapes or bodies follow a path.",
          "Planes and axes can have a name.",
          "Single steps can be switched off and on again while their code stays.",
          "Panels dock at the left, the right or the bottom.",
        ],
      },
    },
  },
  {
    date: "2026-12-23",
    text: {
      de: {
        title: "Konfigurator, Slicer, Designs",
        entries: [
          "Der Konfigurator ändert freigegebene Werte, ohne den Code anzufassen, und merkt sich Varianten.",
          "Ein Teil geht direkt an den Slicer. cadler findet ihn, oder du wählst ihn aus.",
          "Fünf Designs und ein eigenes aus bis zu sechs Farben.",
          "Ein Startbildschirm mit den letzten Teilen, Ordnern, Projekten und Beispielen.",
          "Die Schnittansicht schneidet an einer Ebene, einer Fläche oder einer Kante.",
          "cadler läuft auch ohne Fenster, als Dienst oder damit eine KI in einer Datei baut.",
        ],
      },
      en: {
        title: "Configurator, slicers, themes",
        entries: [
          "The configurator changes the values you release without touching the code, and remembers variants.",
          "A part goes straight to the slicer. cadler finds it, or you choose one.",
          "Five themes, and one of your own made from up to six colours.",
          "A start screen with recent parts, folders, projects and examples.",
          "The section view cuts at a plane, a face or an edge.",
          "cadler also runs without a window, as a service or so that an AI can build in a file.",
        ],
      },
    },
  },
  {
    date: "2026-12-22",
    text: {
      de: {
        title: "Parameter, Text, freie Formen",
        entries: [
          "Parameter bekommen einen eigenen Befehl und einen Dialog, in dem du sie verwaltest.",
          "Text in Skizzen, erhaben oder vertieft, mit vier Schriften oder deinen eigenen.",
          "Ellipsen und freie Kurven, dazu Kürzen und Verlängern in der Skizze.",
          "Zahlenfelder rechnen mit, zum Beispiel width / 2.",
          "Der Export ist ein Dialog, schreibt 3MF und zeigt vorher, wie groß die Datei wird.",
        ],
      },
      en: {
        title: "Parameters, text, free shapes",
        entries: [
          "Parameters get a command of their own and a dialog to manage them.",
          "Text in sketches, raised or engraved, in four fonts or your own.",
          "Ellipses and free curves, and trimming and extending in sketches.",
          "Number fields calculate, for example width / 2.",
          "The export is a dialog that writes 3MF and shows the size of the file beforehand.",
        ],
      },
    },
  },
  {
    date: "2026-12-21",
    text: {
      de: {
        title: "Mehrere Körper, Rohre und Federn",
        entries: [
          "Ein Teil kann aus mehreren Körpern bestehen, die du verschiebst, drehst, spiegelst und kopierst.",
          "Rohre entlang eines Wegs, Übergänge zwischen Formen und Federn.",
          "Abstände, Winkel und Durchmesser misst du mit einem Klick.",
          "Jeder Befehl ist auf Deutsch und Englisch erklärt.",
        ],
      },
      en: {
        title: "Several bodies, tubes and springs",
        entries: [
          "A part can have several bodies that you move, turn, mirror and copy.",
          "Tubes along a path, blends between shapes, and springs.",
          "Distances, angles and diameters are measured with a click.",
          "Every command is explained in English and German.",
        ],
      },
    },
  },
  {
    date: "2026-12-20",
    text: {
      de: {
        title: "Schrauben, Gewinde, STEP",
        entries: [
          "Löcher für Schrauben, Gewinde, gedrehte Körper und schräge Wände.",
          "Körper aushöhlen, beim Hochziehen drehen und verjüngen.",
          "Aus einer Zahl wird mit einem Klick ein Regler.",
          "Skizzen mit Regeln, die alle Maße festlegen.",
          "Ein Teil lässt sich als STEP-Datei exportieren.",
        ],
      },
      en: {
        title: "Screws, threads, STEP",
        entries: [
          "Holes for screws, threads, turned bodies and leaning walls.",
          "Bodies can be hollowed out, and turned and tapered as they are pulled up.",
          "A number becomes a slider with one click.",
          "Sketches with rules that settle every dimension.",
          "A part can be exported as a STEP file.",
        ],
      },
    },
  },
  {
    date: "2026-12-19",
    text: {
      de: {
        title: "Runden, Verlauf, zwei Sprachen",
        entries: [
          "Kanten runden, mit einem Klick, im Code oder durch eine KI.",
          "Maße ziehst du am Pfeil.",
          "Ein Verlauf der Schritte, Dateien speichern und öffnen, STL-Export.",
          "cadler spricht Deutsch und Englisch.",
        ],
      },
      en: {
        title: "Rounding, history, two languages",
        entries: [
          "Edges can be rounded with a click, in the code or by an AI.",
          "Sizes are pulled with an arrow.",
          "A history of the steps, saving and opening files, STL export.",
          "cadler speaks English and German.",
        ],
      },
    },
  },
  {
    date: "2026-12-18",
    text: {
      de: {
        title: "Ein Teil ist sein Code",
        entries: [
          "Das Teil ist ab jetzt ein Text, mit Editor daneben.",
          "KI-Programme bauen im offenen Fenster mit.",
          "Skizzen auf den Flächen des Teils, die ihrer Fläche folgen.",
          "Kanten fasen.",
        ],
      },
      en: {
        title: "A part is its code",
        entries: [
          "From now on a part is a text, with an editor beside it.",
          "AI programs build along in the open window.",
          "Sketches on the faces of the part, which follow their face.",
          "Edges can be bevelled.",
        ],
      },
    },
  },
  {
    date: "2026-12-17",
    text: {
      de: {
        title: "Der Neuanfang",
        entries: [
          "cadler beginnt von vorn: eine neue App für den Desktop und den Browser. Alles, was der Proof of Concept gelehrt hat, fließt ein.",
          "Die Oberfläche ist neu in React gebaut. Vorher war sie reines TypeScript, ohne Framework.",
          "Geschwindigkeit zählt von Anfang an: Bei einer Änderung baut der Kern auf dem auf, was schon fertig ist, statt alles neu zu rechnen.",
          "Der neue Geometriekern baut die ersten Quader, Zylinder, Schnitte und Vereinigungen, und jede Fläche hat einen Namen.",
        ],
      },
      en: {
        title: "The fresh start",
        entries: [
          "cadler starts over: a new app for the desktop and the browser. Everything the proof of concept taught goes into it.",
          "The interface is built anew in React. Before, it was plain TypeScript without a framework.",
          "Speed counts from the start: after a change, the kernel builds on what is already there instead of computing everything again.",
          "The new geometry kernel builds its first boxes, cylinders, cuts and unions, and every face has a name.",
        ],
      },
    },
  },
];

const daysPerPage = 5;

export const changelogPages: ChangelogDay[][] = Array.from(
  { length: Math.ceil(changelogDays.length / daysPerPage) },
  (_, index) => changelogDays.slice(index * daysPerPage, (index + 1) * daysPerPage),
);

/** The params of the pages after the first one. */
export const olderChangelogPages = changelogPages.slice(1).map((_, index) => ({ page: String(index + 2) }));

/** A page of the changelog, counted from 1. */
export const changelogRoute = (page: number): Route =>
  page === 1 ? "/changelog" : { pathname: "/changelog/[page]", params: { page: String(page) } };
