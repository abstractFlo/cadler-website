import * as THREE from "three";
import { outlineShader } from "./part";

/** What the surfaces of the stage are made of, and the lamps they mirror. */

export const colours = {
  /** A body before its line with `color()` has run. */
  plain: new THREE.Color(0x9a9fa6),
  housing: new THREE.Color(0x2f3640),
  lid: new THREE.Color(0xe9e4da),
  knob: new THREE.Color(0xe0782f),
};

/** Values the shaders share: how the part stands, for the shade it throws on itself and on the paper. */
export const makeShade = (partWidth: number) => ({
  partWidth: { value: partWidth },
  knobDown: { value: 1 },
  lidDown: { value: 1 },
  standing: { value: 1 },
  /** Where the cut is, far away while there is none. */
  cutAt: { value: -100 },
});
export type Shade = ReturnType<typeof makeShade>;

/** Bright spots bend softly towards white; everything darker keeps its colour as it is. */
export function softenBrightSpots() {
  THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(
    "vec3 CustomToneMapping( vec3 color ) { return color; }",
    `vec3 CustomToneMapping( vec3 color ) {
      color *= toneMappingExposure;
      float peak = max(color.r, max(color.g, color.b));
      if (peak < 0.76) return color;
      float bent = 1.0 - 0.0576 / (peak - 0.52);
      return mix(color * bent / peak, vec3(bent), 0.12 * (1.0 - 1.0 / (peak + 0.24)));
    }`,
  );
}

/** Adds lines after the named chunks of three's shader. */
function extend(shader: string, additions: Record<string, string>) {
  return Object.entries(additions).reduce(
    (text, [chunk, addition]) => text.replace(`#include <${chunk}>`, `#include <${chunk}>\n${addition}`),
    shader,
  );
}

/** How much light reaches the places where bodies are close to each other. */
const nearness = {
  housing: `1.0 - (1.0 - smoothstep(-0.2, 0.2, outline(vPart.xy, partWidth, 2.3)))
    * mix(0.72, 0.1, smoothstep(2.0, 26.0, vPart.z)) * mix(0.55, 1.0, lidDown)`,
  lid: `1.0 - 0.62 * knobDown * step(29.9, vPart.z)
    * exp(-max(length(vPart.xy - vec2(partWidth - 30.0, 32.0)) - 16.6, 0.0) * 0.42)`,
  knob: "1.0 - 0.45 * knobDown * exp(-max(vPart.z - 30.0, 0.0) * 0.5)",
};

/** Plastic with the fine layers a printer leaves, seen where the picture is close enough for them. */
export function plastic(
  kind: keyof typeof nearness,
  planes: THREE.Plane[],
  shade: Shade,
  roughness = 0.46,
): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    color: colours.plain,
    roughness,
    clearcoat: 0.18,
    clearcoatRoughness: 0.4,
    clippingPlanes: planes,
    clipShadows: true,
    side: THREE.FrontSide,
    shadowSide: THREE.DoubleSide,
  });
  material.customProgramCacheKey = () => kind;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shade);
    shader.vertexShader = extend(shader.vertexShader, {
      common: "varying vec3 vPart;\nvarying float vWall;",
      begin_vertex: "vPart = position;\nvWall = 1.0 - abs(normal.z);",
    });
    shader.fragmentShader = extend(shader.fragmentShader, {
      common: `varying vec3 vPart;
        varying float vWall;
        uniform float partWidth;
        uniform float knobDown;
        uniform float lidDown;
        ${outlineShader}`,
      aomap_fragment: `float near = ${nearness[kind]};
        reflectedLight.indirectDiffuse *= near;
        reflectedLight.directDiffuse *= mix(1.0, near, 0.55);
        reflectedLight.indirectSpecular *= near;`,
      normal_fragment_maps: `float layer = vPart.z / 0.3;
        float seen = smoothstep(0.55, 0.18, fwidth(layer)) * vWall;
        vec3 upwards = normalize((viewMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz);
        normal = normalize(normal + upwards * sin(layer * 6.2832) * 0.16 * seen);`,
    });
  };
  return material;
}

/** The paper under the part: the print, blank and shaded where the part stands. */
export function paper(print: THREE.Texture, shade: Shade) {
  const material = new THREE.MeshStandardMaterial({ map: print, roughness: 0.92, envMapIntensity: 0.55 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shade);
    shader.vertexShader = extend(shader.vertexShader, {
      common: "varying vec2 vAt;",
      begin_vertex: "vAt = (modelMatrix * vec4(position, 1.0)).xy;",
    });
    shader.fragmentShader = extend(shader.fragmentShader, {
      common: `varying vec2 vAt;
        uniform float partWidth;
        uniform float standing;
        uniform float cutAt;
        ${outlineShader}`,
      map_fragment: `float under = 1.0 - smoothstep(0.7, 0.9, outline(vAt, partWidth, 0.0));
        float behindCut = cutAt > -3.0 ? smoothstep(cutAt - 0.5, cutAt + 0.5, vAt.y) : 1.0;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.879), standing * under * behindCut);`,
      aomap_fragment: `float off = max(outline(vAt, partWidth, 0.0), 0.0);
        float shaded = mix(1.0, smoothstep(cutAt - 1.0, cutAt + 5.0, vAt.y), step(-3.0, cutAt));
        float light = 1.0 - standing * shaded * (0.42 * exp(-off * 0.6) + 0.22 * exp(-off * 0.09));
        reflectedLight.indirectDiffuse *= light;
        reflectedLight.directDiffuse *= light;`,
    });
  };
  return material;
}

/** A cut face: the colour of its body, hatched as drawings have it. `lean` says to which side. */
export function hatched(colour: THREE.Color, lean: 1 | -1) {
  const material = new THREE.MeshStandardMaterial({
    color: colour,
    roughness: 0.8,
    side: THREE.DoubleSide,
    stencilWrite: true,
    stencilRef: 0,
    stencilFunc: THREE.NotEqualStencilFunc,
    stencilFail: THREE.ReplaceStencilOp,
    stencilZFail: THREE.ReplaceStencilOp,
    stencilZPass: THREE.ReplaceStencilOp,
  });
  material.customProgramCacheKey = () => `hatched${lean}`;
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = extend(shader.vertexShader, {
      common: "varying vec3 vAt;",
      begin_vertex: "vAt = (modelMatrix * vec4(position, 1.0)).xyz;",
    });
    shader.fragmentShader = extend(shader.fragmentShader, {
      common: "varying vec3 vAt;",
      color_fragment: `float hatch = (vAt.x ${lean > 0 ? "+" : "-"} vAt.z) / 1.9;
        float off = abs(fract(hatch) - 0.5);
        float drawn = 1.0 - smoothstep(0.075, 0.075 + fwidth(hatch), off);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.012), drawn);`,
    });
  };
  return material;
}

/** Large soft lamps around a dark room: what the plastic mirrors. */
export function makeRoom(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  const walls = new THREE.MeshBasicMaterial({ color: 0x26272b, side: THREE.BackSide });
  room.add(new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), walls));

  const lamp = (
    [wide, high]: [number, number],
    at: [number, number, number],
    power: number,
    tint: number = 0xffffff,
  ) => {
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(tint).multiplyScalar(power),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(wide, high), material);
    mesh.position.set(...at);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  lamp([30, 18], [-18, -12, 28], 6.5, 0xfffcf7);
  lamp([4, 36], [30, 2, 10], 12, 0xf3f6ff);
  lamp([34, 4], [0, 34, 13], 8);
  lamp([44, 9], [-6, -40, 13], 2.6);
  lamp([3, 26], [-34, -8, 8], 6);

  const maker = new THREE.PMREMGenerator(renderer);
  const { texture } = maker.fromScene(room, 0.025);
  maker.dispose();
  room.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.geometry.dispose();
      object.material.dispose();
    }
  });
  return texture;
}
