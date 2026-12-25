/** Materials and small helpers shared by the stops. The light is already in the textures. */
import {
  CanvasTexture,
  Color,
  DoubleSide,
  type IUniform,
  Mesh,
  MeshBasicMaterial,
  type MeshBasicMaterialParameters,
  PlaneGeometry,
  ShaderMaterial,
  SRGBColorSpace,
  type Texture,
} from "three";
import { SHEET, type Rect } from "./labels";

export const color = (value: string) => new Color(value);

export const VERTEX = `varying vec2 u; varying vec3 w;
void main(){ u = uv; vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`;

/** A baked surface: its texture as it is, melting into the haze below street level. */
export function bakedMaterial(
  map: Texture,
  haze: IUniform<Color>,
  { fadeBelow = -0.74, uniforms = {}, head = "", body = "" }: { fadeBelow?: number; uniforms?: Record<string, IUniform>; head?: string; body?: string } = {},
) {
  return new ShaderMaterial({
    side: DoubleSide,
    uniforms: { map: { value: map }, haze, tint: { value: color("#fff") }, low: { value: fadeBelow }, ...uniforms },
    vertexShader: VERTEX,
    fragmentShader: `uniform sampler2D map; uniform vec3 haze, tint; uniform float low; varying vec2 u; varying vec3 w; ${head}
void main(){ vec3 c = texture2D(map, u).rgb * tint; ${body}
c = mix(c, haze, 1. - smoothstep(low, low * .24, w.y)); gl_FragColor = vec4(c, 1.);
#include <colorspace_fragment>
}`,
  });
}

/** Moving parts carry one texture per stop and cross-fade between the two nearest. */
export function crossfadeMaterial(map: Texture) {
  return new ShaderMaterial({
    side: DoubleSide,
    uniforms: { a: { value: map }, b: { value: map }, t: { value: 0 }, gain: { value: color("#fff") } },
    vertexShader: VERTEX,
    fragmentShader: `uniform sampler2D a, b; uniform float t; uniform vec3 gain; varying vec2 u; varying vec3 w;
void main(){ gl_FragColor = vec4(min(mix(texture2D(a, u).rgb, texture2D(b, u).rgb, t) * gain, 1.), 1.);
#include <colorspace_fragment>
}`,
  });
}

type Context2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** A small drawn texture (no lettering: fonts are not available in the worker). */
export function drawn(width: number, height: number, draw: (g: Context2D) => void) {
  let canvas: HTMLCanvasElement | OffscreenCanvas;
  if (typeof OffscreenCanvas !== "undefined") canvas = new OffscreenCanvas(width, height);
  else {
    canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
  }
  const g = canvas.getContext("2d") as Context2D | null;
  if (!g) throw new Error("no 2d context");
  draw(g);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function plane(width: number, height: number, map: Texture | null, options: MeshBasicMaterialParameters = {}) {
  return new Mesh(
    new PlaneGeometry(width, height),
    new MeshBasicMaterial({ map, transparent: true, side: DoubleSide, ...options }),
  );
}

/**
 * Show part of a picture on a plane. English draws the whole canvas mirrored, so
 * pictures are flipped here once and read correctly again on screen.
 */
export function crop(
  mesh: Mesh<PlaneGeometry, MeshBasicMaterial>,
  mirrored: boolean,
  rect: Rect = [0, 0, 1, 1],
  sheet: { width: number; height: number } = { width: 1, height: 1 },
) {
  const uv = mesh.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const u = mirrored ? 1 - uv.getX(i) : uv.getX(i);
    uv.setXY(i, (rect[0] + u * rect[2]) / sheet.width, 1 - (rect[1] + (1 - uv.getY(i)) * rect[3]) / sheet.height);
  }
  return mesh;
}

export const label = (width: number, height: number, sheet: Texture, rect: Rect, mirrored: boolean, options?: MeshBasicMaterialParameters) =>
  crop(plane(width, height, sheet, options), mirrored, rect, SHEET);

/** Same numbers every visit: scattered things look the same on every device. */
export function randomFrom(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
