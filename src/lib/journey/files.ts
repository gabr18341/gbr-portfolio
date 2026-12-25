/** Loading the baked scenes: geometry (.bin, delta coded and deflated) and textures (.webp). */
import { BufferAttribute, BufferGeometry, SRGBColorSpace, Texture } from "three";

type GeometryHeader = {
  /** vertices, indices */
  n: number;
  m: number;
  lo: [number, number, number];
  hi: [number, number, number];
  /** byte lengths of the three deflated blocks: positions, uvs, indices */
  len: [number, number, number];
  /** lamps baked into the scene: x, y, z, energy */
  glow?: [number, number, number, number][];
};

export type Glow = NonNullable<GeometryHeader["glow"]>;

async function get(url: string, signal: AbortSignal) {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res;
}

const inflate = (bytes: Uint8Array<ArrayBuffer>) =>
  new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer();

/** Undo the per-component delta coding: planar deltas in, interleaved values out. */
function undelta<A extends Uint16Array | Int32Array>(deltas: A, out: A, components: number): A {
  const count = out.length / components;
  for (let c = 0; c < components; c++) {
    let v = 0;
    for (let i = 0; i < count; i++) {
      v += deltas[c * count + i];
      out[i * components + c] = v;
    }
  }
  return out;
}

export async function loadGeometry(url: string, signal: AbortSignal) {
  const file = await (await get(url, signal)).arrayBuffer();
  const headerLength = new DataView(file).getUint32(0, true);
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, headerLength))) as GeometryHeader;
  let offset = 4 + headerLength;
  const blocks = header.len.map((length) => {
    const block = new Uint8Array(file, offset, length);
    offset += length;
    return inflate(block);
  });
  const [p, u, i] = await Promise.all(blocks);
  const { n, m, lo, hi } = header;
  const quantised = undelta(new Uint16Array(p), new Uint16Array(n * 3), 3);
  const position = new Float32Array(n * 3);
  for (let a = 0; a < quantised.length; a++) {
    const c = a % 3;
    position[a] = lo[c] + (quantised[a] / 65535) * (hi[c] - lo[c]);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("uv", new BufferAttribute(undelta(new Uint16Array(u), new Uint16Array(n * 2), 2), 2, true));
  geometry.setIndex(new BufferAttribute(new Uint32Array(undelta(new Int32Array(i), new Int32Array(m), 1)), 1));
  return { geometry, glow: header.glow ?? [] };
}

export async function loadTexture(url: string, signal: AbortSignal, anisotropy: number) {
  const blob = await (await get(url, signal)).blob();
  const texture = new Texture(await createImageBitmap(blob, { imageOrientation: "flipY" }));
  texture.flipY = false; // the bitmap already is
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}
