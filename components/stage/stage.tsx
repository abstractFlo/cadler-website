import { readFileSync } from "node:fs";
import { join } from "node:path";
import { useLocale, useTranslations } from "next-intl";
import type { CSSProperties, ReactNode } from "react";
import { Code } from "@/components/code";
import { release } from "@/lib/release";
import { rich } from "@/lib/rich";
import { webAppUrl } from "@/lib/site";
import { LiveStage } from "./live-stage";
import { width } from "./sizes";
import "./stage.css";
import { wayLength, wayTo } from "./way";
import type { Words } from "./words";

const code = readFileSync(join(process.cwd(), "components/stage/part.cdlr"), "utf8").trimEnd().split("\n");
const drawingWords = ["name", "part", "scale", "units", "madeWith", "size", "sheet", "wall", "lid"] as const;

/**
 * The opening of the home page: one part, standing on its own technical
 * drawing. Scrolling takes it down to the drawing, builds it from its code,
 * pulls it apart and cuts it open. drive.ts moves it; without 3D the same
 * scenes are pictures below each other (stage.css).
 */
export function StageOpening() {
  const t = useTranslations("stage");
  const common = useTranslations("common");
  const words = {
    ...Object.fromEntries(drawingWords.map((word) => [word, t(`drawing.${word}`)])),
    version: release.version,
  } as Words;
  return (
    <LiveStage words={words} className="stage" style={{ "--way": wayLength } as CSSProperties}>
      <div className="pin">
        <div className="panel" />
        <svg className="marks" aria-hidden="true" />

        <div className="say hero" data-scene="0">
          <h1>{t("title")}</h1>
          <p className="lead">{t("lead")}</p>
          <p className="go">
            <a className="button" href={webAppUrl}>
              {common("webApp.open")}
            </a>
          </p>
          <label className="size">
            <output>
              <CodeLine line={`const width = ${width.start};`} />
            </output>
            <input
              type="range"
              min={width.min}
              max={width.max}
              defaultValue={width.start}
              aria-label={t("width")}
            />
            <span>{t("hint")}</span>
          </label>
          <Still scene={0} alt={t("picture")} />
        </div>

        <Scene scene={1} id="code" title={t("code.title")}>
          <p>{t.rich("code.text", rich)}</p>
          <div className="run">
            <ol>
              {code.map((line, index) => (
                <li key={index} className="done">
                  <CodeLine line={line} />
                </li>
              ))}
            </ol>
          </div>
          <Still scene={2} alt={t("code.picture")} />
        </Scene>

        <Scene scene={3} id="assemblies" title={t("assemblies.title")}>
          <p>{t("assemblies.text")}</p>
          <table>
            <caption className="sr-only">{t("assemblies.table")}</caption>
            <thead>
              <tr>
                <th scope="col">{t("assemblies.position")}</th>
                <th scope="col">{t("assemblies.name")}</th>
                <th scope="col">{t("assemblies.inCode")}</th>
                <th scope="col">{t("assemblies.colour")}</th>
              </tr>
            </thead>
            <tbody>
              <Position number={3} name={t("assemblies.knob")} code="knob" colour="#e0782f" />
              <Position number={2} name={t("assemblies.lid")} code="lid" colour="#e9e4da" />
              <Position number={1} name={t("assemblies.housing")} code="housing" colour="#2f3640" />
            </tbody>
          </table>
          <Still scene={3} alt={t("assemblies.picture")} />
        </Scene>

        <Scene scene={4} id="section" title={t("section.title")}>
          <p>{t("section.text")}</p>
          <Still scene={4} alt={t("section.picture")} />
        </Scene>

        <Scene scene={5} id="step" title={t("step.title")}>
          <p>{t("step.text")}</p>
          <p className="fine">{t("step.note")}</p>
          <Still scene={5} alt={t("step.picture")} />
        </Scene>
      </div>

      {/* Where links into the stage lead: down the way while it is live, else to the section itself. */}
      <Target id="code" row={2} scene={1.12} />
      <Target id="assemblies" row={3} scene={3.1} />
      <Target id="section" row={4} scene={4.1} />
    </LiveStage>
  );
}

function Scene({ scene, id, title, children }: { scene: number; id: string; title: string; children: ReactNode }) {
  return (
    <section className="say off" data-scene={scene} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      {children}
    </section>
  );
}

function Target({ id, row, scene }: { id: string; row: number; scene: number }) {
  return <span className="target" id={id} style={{ "--row": row, "--at": wayTo(scene) } as CSSProperties} />;
}

const stillSizes = { 0: [982, 437], 2: [1108, 562], 3: [1091, 641], 4: [1194, 513], 5: [714, 505] } as const;

/** The scene as a picture, for browsers without 3D; all others never load it. */
function Still({ scene, alt }: { scene: keyof typeof stillSizes; alt: string }) {
  const [wide, high] = stillSizes[scene];
  const locale = useLocale();
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static export, pictures are pre-sized
    <img className="still" src={`/stage/${locale}/still-${scene}.webp`} alt={alt} width={wide} height={high} loading="lazy" />
  );
}

function Position({ number, name, code, colour }: { number: number; name: string; code: string; colour: string }) {
  return (
    <tr>
      <td>{number}</td>
      <th scope="row">{name}</th>
      <td>
        <code>{code}</code>
      </td>
      <td>
        <code>{colour}</code>
      </td>
    </tr>
  );
}

/** A line of the code; colours show themselves, and the width follows the slider. */
function CodeLine({ line }: { line: string }) {
  const hasWidth = line.startsWith("const width = ");
  return (
    <Code
      code={line}
      show={(word, colour) => {
        if (hasWidth && word === String(width.start)) {
          return (
            <b data-width className={colour}>
              {word}
            </b>
          );
        }
        const [, paint] = /^"(#[0-9a-f]{6})"$/.exec(word) ?? [];
        if (!paint) return undefined;
        return (
          <>
            <i style={{ background: paint }} />
            <span className={colour}>{word}</span>
          </>
        );
      }}
    />
  );
}
