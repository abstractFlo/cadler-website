import { marksFor } from "./marks";
import type { Stage } from "./scene";
import { building, buildSteps, clamp, restingScenes, sceneAt, textRanges, wayLength } from "./way";
import type { Words } from "./words";

/**
 * Drives the stage: the scroll moves the part, the texts beside it come and go,
 * and the code follows what is being built. Works on the markup of stage.tsx.
 *
 * The stage is live while <html> has `data-live` (lib/live.ts sets it before
 * the first paint). Where the browser cannot draw it, or only slowly, the
 * attribute goes and the scenes stay as pictures, one below the other.
 */

/** Slower than this per picture, and still pictures are the better page. */
const tooSlow = 90;
/** Slower than this, and the stage draws fewer pixels. */
const ratherSlow = 13;

let hasGivenUp = false;

export function driveStage(root: HTMLElement, words: Words) {
  const page = document.documentElement;
  if (hasGivenUp || !("live" in page.dataset)) return () => {};

  const stop = new AbortController();
  const { signal } = stop;
  const find = <T extends Element>(selector: string) => root.querySelector<T>(selector)!;
  const pin = find<HTMLElement>(".pin");
  const panel = find<HTMLElement>(".panel");
  const marks = find<SVGElement>(".marks");
  const slider = find<HTMLInputElement>(".size input");
  const widthTexts = root.querySelectorAll("[data-width]");
  const says = [...root.querySelectorAll<HTMLElement>(".say")];
  const code = find<HTMLElement>(".run ol");
  const rows = [...code.children] as HTMLElement[];
  const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // ?3d in the address keeps the stage live however slow it is, for checks without a graphics card.
  const isForced = new URLSearchParams(window.location.search).has("3d");

  const canvas = document.createElement("canvas");
  pin.prepend(canvas);
  let stage: Stage | null = null;
  let shown = 0;
  let waiting = 0;
  let lastRow = -1;

  /** Shows the texts of a scene and the lines of code that are at work in it. */
  function speak(scene: number) {
    for (const say of says) {
      const [comes, isIn, leaves, isGone] = textRanges[say.dataset.scene!];
      const there = Math.min(
        clamp((scene - comes) / (isIn - comes || 1)),
        1 - clamp((scene - leaves) / (isGone - leaves || 1)),
      );
      const from = scene < isIn ? 1 : -1;
      say.style.opacity = String(there);
      say.style.transform = isCalm || there === 1 ? "" : `translateY(${(1 - there) * 28 * from}px)`;
      say.classList.toggle("off", there < 0.02);
    }
    panel.style.setProperty("--away", String((1 - clamp((scene - 0.42) / 0.46)) ** 3));

    const isBuilding = scene >= 1.1 && scene < building.to;
    const built = clamp((scene - building.from) / (building.to - building.from));
    const lines = isBuilding && Object.values(buildSteps).find((step) => built <= step.to)?.lines;
    let row = scene < building.to ? 0 : rows.length;
    if (lines) row = lines[1];
    if (row === lastRow) return;
    lastRow = row;
    rows.forEach((element, index) => {
      element.classList.toggle("now", !!lines && index + 1 >= lines[0] && index < row);
      element.classList.toggle("done", index < row);
    });
    // The line at work stays in the lower part of the window of the code.
    const box = code.parentElement!;
    const last = rows[clamp(row, 1, rows.length) - 1];
    const lineHeight = rows[0].offsetHeight;
    const wanted = last.offsetTop + last.offsetHeight - box.clientHeight * 0.66;
    const most = Math.max(code.scrollHeight - box.clientHeight, 0);
    code.style.transform = `translateY(${-clamp(Math.round(wanted / lineHeight) * lineHeight, 0, most)}px)`;
  }

  /** Follows the scroll, softly, and stops when it has caught up. */
  function follow() {
    waiting = 0;
    if (!stage) return;
    const way = -root.getBoundingClientRect().top / window.innerHeight;
    let goal = sceneAt(clamp(way, 0, wayLength));
    if (isCalm) {
      goal = restingScenes.reduce((best, scene) => (Math.abs(scene - goal) < Math.abs(best - goal) ? scene : best));
    }
    const left = Math.abs(goal - shown);
    shown = isCalm || left < 0.0008 || left > 1.6 ? goal : shown + (goal - shown) * 0.17;
    stage.show(shown);
    speak(shown);
    if (shown !== goal) ask();
  }
  function ask() {
    waiting ||= requestAnimationFrame(follow);
  }

  /** Once, on opening: the part comes up out of its drawing. */
  function rise({ state, render }: Stage) {
    const start = performance.now() + 450;
    state.rise = 0;
    render();
    const step = (now: number) => {
      if (signal.aborted) return;
      const t = window.scrollY > 0 ? 1 : clamp((now - start) / 1300);
      state.rise = 1 - (1 - t) ** 4;
      render();
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function showWidth(width: number) {
    slider.value = String(width);
    for (const text of widthTexts) text.textContent = String(width);
  }

  function giveUp(reason: unknown) {
    if (signal.aborted) return;
    console.info("cadler: the stage stays as pictures.", reason);
    hasGivenUp = true;
    end();
    const before = root.getBoundingClientRect().bottom;
    delete page.dataset.live;
    // Whoever is already below the stage stays where they are.
    if (before < window.innerHeight)
      window.scrollBy({ top: root.getBoundingClientRect().bottom - before, behavior: "instant" });
  }

  async function start() {
    const { makeStage } = await import("./scene");
    signal.throwIfAborted();
    const made = await makeStage(canvas, {
      signal,
      words,
      isModest: window.innerWidth * window.innerHeight < 3e5 || navigator.hardwareConcurrency < 4,
      fontFamily: getComputedStyle(root).getPropertyValue("--font-lettering"),
      panelWidth: () => panel.offsetWidth,
      opening: find<HTMLElement>(".hero"),
      onWidth: showWidth,
      onFrame: (frame) => {
        marks.innerHTML = marksFor(frame, words);
      },
    });
    stage = made;
    await made.prepare();
    if (!isForced) {
      const took = made.measure();
      if (took > tooSlow) throw new Error(`One picture takes ${Math.round(took)} ms.`);
      if (took > ratherSlow) made.easeOff();
    }
    made.state.scene = 0;
    made.setWidth(slider.valueAsNumber);
    made.render();

    canvas.addEventListener("webglcontextlost", () => giveUp("The graphics card is gone."), { signal });
    slider.addEventListener("input", () => made.setWidth(slider.valueAsNumber), { signal });
    window.addEventListener("scroll", ask, { passive: true, signal });
    window.addEventListener("resize", ask, { signal });
    follow();
    if (!isCalm && window.scrollY === 0) rise(made);
    canvas.classList.add("ready");
  }

  function end() {
    stop.abort();
    cancelAnimationFrame(waiting);
    stage?.dispose();
    stage = null;
    canvas.remove();
    marks.replaceChildren();
    code.style.transform = "";
    for (const row of rows) row.className = "done";
    for (const say of says) {
      say.style.opacity = "";
      say.style.transform = "";
    }
  }

  speak(0);
  start().catch(giveUp);
  return end;
}
