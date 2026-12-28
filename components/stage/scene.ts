import * as THREE from "three";
import { colours, hatched, makeRoom, makeShade, paper, plastic, softenBrightSpots } from "./materials";
import {
  housingFor,
  housingRule,
  insideOutline,
  knobAxis,
  knobRule,
  lidRule,
  loadBodies,
  plainHousingRule,
  type Shape,
} from "./part";
import { origin, Print, sheetSize } from "./print";
import { housingHeight, partHeight, width as widths } from "./sizes";
import { tallViews, viewAt, wideViews } from "./views";
import { building, type BuildStep, buildSteps, clamp, during, mix } from "./way";
import type { Words } from "./words";

/**
 * The stage: the part on its own technical drawing. Its bodies come from
 * cadler's kernel; here they are only lit, moved with the scroll and stretched
 * with the one parameter of the part.
 */

export type StageState = {
  /** Where on the way the picture is, see way.ts. */
  scene: number;
  width: number;
  /** How far the knob is turned, and how far the visitor has turned the part. */
  turn: number;
  orbit: number;
  /** From 0 to 1: the part comes up out of its drawing on opening. */
  rise: number;
  /** From 0 to 1: how far the bodies are apart, and how far the part is cut open. */
  apart: number;
  open: number;
};

export type Frame = {
  state: StageState;
  size: [width: number, height: number];
  /** Where a point of the part is in the picture, in pixels. */
  project: (x: number, y: number, z: number) => [number, number];
};

type Options = {
  signal: AbortSignal;
  /** Fewer lamps and pixels, for small windows and slow machines. */
  isModest: boolean;
  words: Words;
  fontFamily: string;
  /** How much of the picture the panel with the text covers, in pixels. */
  panelWidth: () => number;
  /** The text of the opening. In high windows the drawing begins below it. */
  opening: HTMLElement;
  onWidth: (width: number) => void;
  onFrame: (frame: Frame) => void;
};

export type Stage = Awaited<ReturnType<typeof makeStage>>;

export async function makeStage(canvas: HTMLCanvasElement, options: Options) {
  const { signal, words, fontFamily, panelWidth, opening, onWidth, onFrame } = options;
  let isModest = options.isModest;
  const isSmall = Math.min(window.innerWidth, window.innerHeight) < 600;

  const [bodies] = await Promise.all([
    loadBodies(signal),
    // The drawing is written with it; without it, another one does.
    document.fonts.load(`600 20px ${fontFamily}`).catch(() => {}),
  ]);
  signal.throwIfAborted();

  softenBrightSpots();
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    stencil: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.CustomToneMapping;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 20, 4000);
  camera.up.set(0, 0, 1);
  scene.environment = makeRoom(renderer);
  scene.environmentIntensity = 0.5;
  scene.add(...makeLamps(isSmall || isModest ? 3 : 6, isSmall));

  // The sheet lies so that the corner of the part is at 0, 0.
  const print = new Print(renderer, bodies, isSmall ? 7 : 10, fontFamily, words);
  const shade = makeShade(widths.start);
  const edge = new THREE.MeshStandardMaterial({ color: 0xcfcfcc, roughness: 1 });
  const top = paper(print.target.texture, shade);
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(...sheetSize, 0.4), [edge, edge, edge, edge, top, edge]);
  sheet.position.set(sheetSize[0] / 2 - origin[0], sheetSize[1] / 2 - origin[1], -0.22);
  sheet.receiveShadow = true;
  scene.add(sheet);

  // Planes that hide what is before the cut, and what the air slots have reached or not
  const cut = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1000);
  const withSlots = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 1000);
  const withoutSlots = new THREE.Plane(new THREE.Vector3(1, 0, 0), 1000);
  const materials = {
    housing: plastic("housing", [cut, withSlots], shade),
    plainHousing: plastic("housing", [cut, withoutSlots], shade),
    lid: plastic("lid", [cut], shade, 0.52),
    letters: plastic("knob", [cut], shade),
    knob: plastic("knob", [cut], shade, 0.42),
  };
  const addBody = (material: THREE.Material | THREE.Material[]) => {
    const mesh = new THREE.Mesh<THREE.BufferGeometry, THREE.Material | THREE.Material[]>(undefined, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  };
  const housing = addBody(materials.housing);
  const plainHousing = addBody(materials.plainHousing);
  const lid = addBody([materials.lid, materials.letters]);
  const knob = addBody([materials.knob, materials.knob]);
  const caps = [
    makeCap(housing, colours.housing.clone().lerp(new THREE.Color(0xffffff), 0.2), 1, cut, 10),
    makeCap(lid, colours.lid.clone().lerp(new THREE.Color(0xffffff), 0.05), -1, cut, 12),
    makeCap(knob, colours.knob.clone().lerp(new THREE.Color(0xffffff), 0.05), 1, cut, 14),
  ];
  for (const { counters, face } of caps) scene.add(...counters, face);

  const state: StageState = { scene: 0, width: widths.start, turn: 0, orbit: 0, rise: 1, apart: 0, open: 0 };
  let printedWidth = 0;

  /** Brings the part into the state of the scene. */
  function shapePart() {
    const { scene: at, width } = state;
    const isBuilding = at > 0.95 && at < building.to;
    const built = clamp((at - building.from) / (building.to - building.from));
    /** How far a step of the code is; while the part is not being built, all are done. */
    const done = (step: BuildStep) => {
      if (!isBuilding) return 1;
      const { from, to } = buildSteps[step];
      return during(built, from + (to - from) * 0.12, to);
    };

    // It sinks into its drawing before it is built, and at the end.
    let height = 1 - during(at, 4.5, 4.92);
    if (isBuilding) height = done("housing");
    else if (at <= 0.95) height = (1 - during(at, 0.25, 0.92)) * state.rise;

    shapeHousing(width, done("hollow"), done("slots"));
    shapeLid(width, done("lid"), done("rounding"), done("letters"));
    shapeKnob(done("knob"), done("cap"));
    for (const mesh of [housing, plainHousing, lid, knob]) {
      mesh.scale.z = Math.max(height, 0.001);
      if (height < 0.004) mesh.visible = false;
    }

    const coloured = done("colours");
    materials.housing.color.lerpColors(colours.plain, colours.housing, coloured);
    materials.plainHousing.color.copy(materials.housing.color);
    materials.lid.color.lerpColors(colours.plain, colours.lid, coloured);
    materials.letters.color.lerpColors(colours.plain, colours.knob, coloured);
    materials.knob.color.copy(materials.letters.color);

    const apart = during(at, 2.35, 2.95) * (1 - during(at, 3.4, 3.8));
    lid.position.z = 36 * apart;
    knob.position.set(...knobAxis(width), 74 * apart);
    knob.rotation.z = -state.turn;
    state.apart = apart;

    const open = during(at, 3.62, 4.02) * (1 - during(at, 4.35, 4.6));
    const cutAt = mix(-6, 27, open);
    cut.constant = open > 0 ? -cutAt : 1000;
    state.open = open;
    for (const cap of caps) cap.follow(open > 0, cutAt);

    // Inner sides are seen only where a plane cuts a body open.
    const isOpen = open > 0 || (housing.visible && plainHousing.visible);
    const side = isOpen ? THREE.DoubleSide : THREE.FrontSide;
    for (const material of Object.values(materials)) {
      if (material.side === side) continue;
      material.side = side;
      material.needsUpdate = true;
    }

    shade.partWidth.value = width;
    shade.knobDown.value = knob.visible ? (1 - apart) * done("knob") : 0;
    shade.lidDown.value = lid.visible ? (1 - apart) * done("lid") : 0;
    shade.standing.value = height;
    shade.cutAt.value = open > 0 ? cutAt : -100;

    if (printedWidth !== width) {
      printedWidth = width;
      print.draw(width);
    }
  }

  /** Pulled up, hollowed, then the air slots from left to right. */
  function shapeHousing(width: number, hollow: number, slots: number) {
    const finished = housingFor(bodies, width);
    finished.move(housingRule(width));
    housing.geometry = finished.geometry;
    housing.visible = slots > 0;
    plainHousing.visible = slots < 1;
    const reached = mix(8, width + 4, slots);
    withSlots.constant = slots < 1 ? reached : 1000;
    withoutSlots.constant = slots > 0 ? -reached : 1000;
    if (slots === 1) return;

    const plain = hollow > 0 ? bodies.shelled : bodies.block;
    plain.move((points) => {
      plainHousingRule(width)(points);
      if (hollow === 0) return;
      const floor = 2.4;
      for (let i = 2; i < points.length; i += 3) {
        if (Math.abs(points[i] - floor) < 0.01) points[i] = mix(housingHeight - 0.01, floor, hollow);
      }
    });
    plainHousing.geometry = plain.geometry;
  }

  /** Pulled up from the housing, its upper edge rounded, then the letters. */
  function shapeLid(width: number, up: number, rounding: number, letters: number) {
    let body: Shape = bodies.lidRaw;
    if (rounding > 0) body = bodies.lidPlain;
    if (letters > 0) body = bodies.lid;
    body.move((points) => {
      lidRule(width)(points);
      for (let i = 0; i < points.length; i += 3) {
        let z = points[i + 2];
        const isRounded = z > 28.4 && z <= partHeight + 0.001;
        if (isRounded && rounding > 0 && rounding < 1) {
          const { inset, out } = insideOutline(points[i], points[i + 1], width);
          if (inset < 1.6) {
            points[i] += out[0] * inset * (1 - rounding);
            points[i + 1] += out[1] * inset * (1 - rounding);
            z = partHeight - (partHeight - z) * rounding;
          }
        }
        if (z > partHeight + 0.001) z = partHeight + (z - partHeight) * letters;
        points[i + 2] = housingHeight + (z - housingHeight) * up;
      }
    });
    lid.geometry = body.geometry;
    lid.visible = up > 0;
  }

  /** Pulled up from the lid, then its cap. */
  function shapeKnob(up: number, cap: number) {
    const gripTop = 43;
    const body = cap > 0 ? bodies.knob : bodies.grip;
    body.move((points) => {
      knobRule(points);
      for (let i = 2; i < points.length; i += 3) {
        if (points[i] > gripTop + 0.001) points[i] = gripTop + (points[i] - gripTop) * cap;
        points[i] = partHeight + (points[i] - partHeight) * up;
      }
    });
    knob.geometry = body.geometry;
    knob.visible = up > 0;
  }

  // --- The picture --------------------------------------------------------------

  let views = wideViews;
  let size: [number, number] = [1, 1];
  let covered = 0;
  /** How much further away the camera has to be, so that everything fits beside or without the panel. */
  let further = { free: 1, docked: 1 };
  let shaped = "";
  let waiting = 0;
  /** The size of the drawing area, and what the views were made for. */
  let area = "";
  let fitted = "";

  const point = new THREE.Vector3();
  const project: Frame["project"] = (x, y, z) => {
    point.set(x, y, z).project(camera);
    return [((point.x + 1) / 2) * size[0], ((1 - point.y) / 2) * size[1]];
  };

  /** Puts the camera where a view wants it. */
  function place(view: ReturnType<typeof viewAt>, width: number, orbit: number) {
    const around = THREE.MathUtils.degToRad(view.around + orbit);
    const above = THREE.MathUtils.degToRad(view.above);
    const follows = 1 - view.fixed;
    const aim = [(width / 2) * follows + view.aim[0], view.aim[1], view.aim[2]] as const;
    const distance =
      view.distance *
      (1 + ((width - widths.start) / 330) * follows) *
      Math.max(view.nearest, mix(further.free, further.docked, view.docked));
    camera.position.set(
      aim[0] + distance * Math.sin(around) * Math.cos(above),
      aim[1] - distance * Math.cos(around) * Math.cos(above),
      aim[2] + distance * Math.sin(above),
    );
    camera.lookAt(...aim);
    const [wide, high] = size;
    const aside = view.aside * wide + (view.docked * covered) / 2;
    camera.setViewOffset(wide, high, -aside, -view.down * high, wide, high);
    camera.updateMatrixWorld();
  }

  /**
   * The opening in high windows: as far down, and as much smaller, as it takes
   * for the sheet to begin below the text and the part to stay in the window.
   */
  function belowText(first: (typeof tallViews)[number]) {
    const [wide, high] = size;
    const from = opening.offsetHeight;
    const [left, right, back] = [-origin[0], sheetSize[0] - origin[0], sheetSize[1] - origin[1]];
    for (let smaller = 1; ; smaller += 0.04) {
      const view = { ...first, distance: first.distance * smaller, down: 0 };
      let top = high;
      let bottom = 0;
      for (const width of [widths.start, widths.max]) {
        place(view, width, 0);
        const [leftX, leftY] = project(left, back, 0);
        const [rightX, rightY] = project(right, back, 0);
        const reach = Math.min(1, (wide - leftX) / (rightX - leftX));
        top = Math.min(top, mix(leftY, rightY, reach));
        // With the size in front of the part.
        bottom = Math.max(bottom, project(0, -16, 0)[1], project(width, -16, 0)[1]);
      }
      if (bottom - top > high - from && smaller < 1.6) continue;
      return { ...view, down: Math.max(first.down, (from - top) / high) };
    }
  }

  function render() {
    const now = [state.scene > 0.24 ? state.scene : 0, state.width, state.turn, state.rise].join();
    if (now !== shaped) {
      shaped = now;
      shapePart();
      renderer.shadowMap.needsUpdate = true;
    }
    place(viewAt(state.scene, views), state.width, state.orbit);
    renderer.render(scene, camera);
    onFrame({ state, project, size });
  }

  const ask = () => {
    waiting ||= requestAnimationFrame(() => {
      waiting = 0;
      render();
    });
  };

  /** Fits the picture to the window and the text. Says whether anything was different. */
  function fit() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return false;
    const mostPixels = isSmall ? 2 : 1.75;
    const pixels = Math.min(window.devicePixelRatio, isModest ? 1 : mostPixels);
    const nextArea = [box.width, box.height, pixels].join();
    const next = [nextArea, panelWidth(), opening.offsetHeight].join();
    if (next === fitted) return false;
    fitted = next;
    size = [box.width, box.height];
    const ratio = box.width / box.height;
    const isTall = ratio < 0.95;
    views = isTall ? tallViews : wideViews;
    covered = isTall ? 0 : panelWidth();
    const free = isTall ? clamp(0.5 / ratio, 0.62, 1.15) : Math.max(1, 1.52 / ratio);
    further = { free, docked: covered ? Math.max(1, (0.985 * box.height) / (box.width - covered)) : free };
    // This empties the picture.
    if (nextArea !== area) renderer.setDrawingBufferSize(box.width, box.height, pixels);
    area = nextArea;
    camera.aspect = ratio;
    camera.updateProjectionMatrix();
    if (isTall) views = [belowText(tallViews[0]), ...tallViews.slice(1)];
    return true;
  }
  const watcher = new ResizeObserver(() => {
    if (!fit()) return;
    // Drawn at once: the browser would show the empty picture until the next frame.
    cancelAnimationFrame(waiting);
    waiting = 0;
    render();
  });
  watcher.observe(canvas);
  watcher.observe(opening);
  fit();
  ask();

  // --- Taking hold of it ----------------------------------------------------------

  /** Degrees of the knob for the whole range of the parameter. */
  const knobRange = 1.6 * Math.PI;
  const widthRange = widths.max - widths.min;

  function setWidth(value: number) {
    const next = clamp(Math.round(value), widths.min, widths.max);
    state.turn = ((value - widths.start) / widthRange) * knobRange;
    if (next !== state.width) {
      state.width = next;
      onWidth(next);
    }
    ask();
  }

  const ray = new THREE.Raycaster();
  const isOnKnob = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    const at = new THREE.Vector2(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      1 - ((event.clientY - box.top) / box.height) * 2,
    );
    ray.setFromCamera(at, camera);
    return ray.intersectObjects([knob, lid, housing, sheet])[0]?.object === knob;
  };
  const angleOnKnob = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    const [x, y] = project(...knobAxis(state.width), 44);
    // The knob is seen at a slant: its circle is flatter than wide.
    return Math.atan2((event.clientY - box.top - y) * 1.9, event.clientX - box.left - x);
  };

  type Hold = { kind: "knob"; angle: number; width: number } | { kind: "part"; x: number; orbit: number };
  let hold: Hold | null = null;
  const isReachable = () => state.scene < 0.3;

  canvas.addEventListener(
    "pointerdown",
    (event) => {
      if (!isReachable()) return;
      if (isOnKnob(event)) {
        hold = { kind: "knob", angle: angleOnKnob(event), width: state.width };
        event.preventDefault();
      } else if (event.pointerType === "mouse") {
        hold = { kind: "part", x: event.clientX, orbit: state.orbit };
      } else {
        return;
      }
      canvas.setPointerCapture(event.pointerId);
    },
    { signal },
  );
  canvas.addEventListener(
    "pointermove",
    (event) => {
      if (!hold) {
        if (event.pointerType === "mouse") canvas.style.cursor = isReachable() && isOnKnob(event) ? "grab" : "";
        return;
      }
      if (hold.kind === "part") {
        state.orbit = clamp(hold.orbit - (event.clientX - hold.x) * 0.16, -50, 70);
        ask();
        return;
      }
      const angle = angleOnKnob(event);
      const turned = angle - hold.angle;
      // Across the seam at 180° the angle jumps by a whole turn.
      const by = turned - Math.round(turned / (2 * Math.PI)) * 2 * Math.PI;
      hold.angle = angle;
      hold.width = clamp(hold.width + (by / knobRange) * widthRange, widths.min, widths.max);
      canvas.style.cursor = "grabbing";
      setWidth(hold.width);
    },
    { signal },
  );
  for (const name of ["pointerup", "pointercancel"] as const) {
    canvas.addEventListener(
      name,
      () => {
        hold = null;
        canvas.style.cursor = "";
      },
      { signal },
    );
  }
  // While the knob is held, a finger turns it and does not scroll.
  canvas.addEventListener("touchstart", (event) => hold && event.preventDefault(), { passive: false, signal });

  // --- What the page does with it ---------------------------------------------------

  /** How long one picture takes, in milliseconds, waiting for the graphics card. */
  function timeOneFrame() {
    const context = renderer.getContext();
    const pixel = new Uint8Array(4);
    const start = performance.now();
    state.scene = 1.5 + Math.random() / 10;
    render();
    context.readPixels(0, 0, 1, 1, context.RGBA, context.UNSIGNED_BYTE, pixel);
    return performance.now() - start;
  }

  return {
    state,
    render,
    setWidth,
    show(at: number) {
      if (at === state.scene) return;
      state.scene = at;
      ask();
    },
    /** Readies everything the scenes need, so that nothing stops when they come. */
    async prepare() {
      for (const at of [0, 1.42, 4.1]) {
        state.scene = at;
        shapePart();
        await renderer.compileAsync(scene, camera);
        signal.throwIfAborted();
        render();
        // Lets the page answer in between.
        await new Promise((resolve) => setTimeout(resolve));
        signal.throwIfAborted();
      }
    },
    measure() {
      timeOneFrame();
      timeOneFrame();
      return Math.min(timeOneFrame(), timeOneFrame(), timeOneFrame());
    },
    /** Fewer pixels, where the graphics card is slow. */
    easeOff() {
      isModest = true;
      fit();
      ask();
    },
    dispose() {
      watcher.disconnect();
      cancelAnimationFrame(waiting);
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

/** One lamp from the upper left, as several points of it, so that its shadow is soft. */
function makeLamps(count: number, isSmall: boolean) {
  return Array.from({ length: count }, (_, index) => {
    const turn = (index / count) * 2 * Math.PI;
    const lamp = new THREE.SpotLight(0xfffdfa, 3.1 / count, 0, 0.4, 1, 0);
    lamp.position.set(-215 + 40 * Math.cos(turn), -175 + 40 * Math.sin(turn), 400 + 24 * Math.sin(turn * 2));
    lamp.target.position.set(66, 52, 0);
    lamp.castShadow = true;
    lamp.shadow.mapSize.setScalar(isSmall ? 1024 : 2048);
    lamp.shadow.camera.near = 200;
    lamp.shadow.camera.far = 760;
    lamp.shadow.radius = 5;
    lamp.shadow.normalBias = isSmall ? 1.1 : 0.7;
    lamp.shadow.bias = isSmall ? -0.0012 : -0.0006;
    return [lamp, lamp.target];
  }).flat();
}

/**
 * The cut face of a body. The stencil counts the inner and the outer sides
 * behind each pixel; where they do not cancel out, the cut goes through the
 * body, and the hatched plane is drawn there.
 */
function makeCap(body: THREE.Mesh, colour: THREE.Color, lean: 1 | -1, cut: THREE.Plane, order: number) {
  const count = (side: THREE.Side, operation: THREE.StencilOp) => {
    const material = new THREE.MeshBasicMaterial({
      side,
      clippingPlanes: [cut],
      colorWrite: false,
      depthWrite: false,
      depthTest: false,
      stencilWrite: true,
      stencilFunc: THREE.AlwaysStencilFunc,
      stencilFail: operation,
      stencilZFail: operation,
      stencilZPass: operation,
    });
    const mesh = new THREE.Mesh(body.geometry, material);
    mesh.renderOrder = order;
    mesh.frustumCulled = false;
    return mesh;
  };
  const counters = [
    count(THREE.BackSide, THREE.IncrementWrapStencilOp),
    count(THREE.FrontSide, THREE.DecrementWrapStencilOp),
  ];
  const face = new THREE.Mesh(new THREE.PlaneGeometry(400, 300), hatched(colour, lean));
  face.rotation.x = Math.PI / 2;
  face.renderOrder = order + 1;
  face.onAfterRender = (renderer) => renderer.clearStencil();

  const follow = (isCut: boolean, cutAt: number) => {
    face.visible = isCut && body.visible;
    face.position.set(60, cutAt + 0.01, 60);
    for (const counter of counters) {
      counter.visible = face.visible;
      counter.geometry = body.geometry;
      counter.position.copy(body.position);
      counter.rotation.copy(body.rotation);
      counter.scale.copy(body.scale);
    }
  };
  return { counters, face, follow };
}
