/**
 * The road: six stops, 30 metres apart, travelled from x = 0 towards negative x
 * (right to left). English shows the whole canvas mirrored, so it reads left to right.
 * Pure numbers: no three.js here.
 */
export const STOPS = 6;
export const PITCH = 30;
/** Share of a chapter spent at its stop; the rest is the drive to the next one. */
export const DWELL = 0.62;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** smoothstep between a and b */
export const ease = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** [centre x, centre y, width to fit, height to fit, turn, tilt] in metres and radians */
export type Framing = [number, number, number, number, number, number];

type Stop = {
  /** Where the bike stands when it arrives and when it leaves. */
  bike: [number, number];
  wide: [Framing, Framing];
  phone: [Framing, Framing];
};

const ROAD: Stop[] = [
  // 1 the shop
  {
    bike: [-1.7, -2.0],
    wide: [[0, 2.75, 11, 7, 0.1, 0.09], [-0.2, 2.3, 8.4, 5.2, -0.16, 0.1]],
    phone: [[0.1, 2.7, 8.6, 6.6, 0.08, 0.08], [0, 2.2, 7.0, 5.6, -0.14, 0.09]],
  },
  // 2 the workflow board
  {
    bike: [3.4, 0.1],
    wide: [[0.6, 2.9, 11.4, 6.4, 0.2, 0.13], [0, 2.6, 10.4, 6.2, -0.1, 0.18]],
    phone: [[2.3, 2.8, 6.2, 6, 0.2, 0.13], [-1.7, 2.6, 6.4, 6, -0.1, 0.18]],
  },
  // 3 PRSSO ERP: five departments
  {
    bike: [1.2, -5.2],
    wide: [[2.4, 3.4, 9.6, 8.4, 0.2, 0.13], [0, 5.0, 13, 12.2, -0.1, 0.12]],
    phone: [[2.6, 3.4, 7.4, 9.0, 0.16, 0.13], [0, 5.0, 13.4, 11.9, -0.08, 0.12]],
  },
  // 4 Mizan ERP: the supermarket
  {
    bike: [3.6, 2.6],
    wide: [[0.2, 4.9, 11.2, 10.8, 0.16, 0.11], [-1.9, 5.4, 13, 11.4, -0.12, 0.06]],
    phone: [[0.2, 4.8, 9.9, 10.8, 0.12, 0.12], [-1.9, 5.3, 12.6, 11.8, -0.1, 0.1]],
  },
  // 5 three company websites
  {
    bike: [3.3, -7.9],
    wide: [[4.4, 3.7, 8.8, 9.0, 0.16, 0.14], [-4.6, 3.7, 8.8, 9.0, -0.14, 0.14]],
    phone: [[5.5, 3.55, 5.8, 8.6, 0.1, 0.16], [-5.7, 3.55, 5.8, 8.6, -0.1, 0.16]],
  },
  // 6 the client's door
  {
    bike: [4.6, 4.4],
    wide: [[-1.4, 3.7, 10.4, 9.4, 0.12, 0.09], [-1.7, 2.9, 9.4, 7.2, -0.06, 0.08]],
    phone: [[-0.6, 3.2, 9.6, 8, 0.1, 0.07], [-1.5, 2.4, 8.4, 6, -0.05, 0.06]],
  },
];

const at = (q: number) => {
  const i = Math.min(STOPS - 1, Math.floor(q));
  return { i, p: clamp(q - i), x: -PITCH * i };
};

/** x of the bike at progress q */
export function bikeAt(q: number): number {
  const { i, p, x } = at(q);
  const [arrive, leave] = ROAD[i].bike;
  if (i === STOPS - 1) return x + mix(arrive, leave, ease(0, 0.3, p));
  if (p < DWELL) return x + mix(arrive, leave, i === 0 ? ease(0.3, DWELL, p) : ease(0.02, DWELL, p));
  return mix(x + leave, x - PITCH + ROAD[i + 1].bike[0], ease(DWELL, 1, p));
}

/** Camera framing at progress q, written into `out`. */
export function frameAt(q: number, wide: boolean, out: Framing): Framing {
  const { i, p, x } = at(q);
  const kind = wide ? "wide" : "phone";
  const [first, last] = ROAD[i][kind];
  const blend = (a: Framing, b: Framing, t: number, ax: number, bx: number) => {
    for (let n = 0; n < 6; n++) out[n] = mix(a[n] + (n ? 0 : ax), b[n] + (n ? 0 : bx), t);
    return out;
  };
  if (i === STOPS - 1) return blend(first, last, ease(0, 0.5, p), x, x);
  if (p < DWELL) {
    // Stop 5 pans along its three windows; the others settle while the slip is still there.
    const t = i === 4 ? clamp(p / DWELL) : ease(i === 2 ? 0.26 : 0.04, i === 0 ? DWELL : 0.52, p);
    return blend(first, last, t, x, x);
  }
  const t = ease(DWELL, 1, p);
  blend(last, ROAD[i + 1][kind][0], t, x, x - PITCH);
  // Between stops: come down close and ride along with the bike over the bridge.
  const ride = Math.sin(t * Math.PI) ** 0.8;
  out[0] = mix(out[0], bikeAt(q) - 0.6, ride);
  out[1] = mix(out[1], 1.6, ride * 0.92);
  out[2] = mix(out[2], wide ? 9 : 5.4, ride);
  out[3] = mix(out[3], wide ? 5 : 4.6, ride);
  out[4] = mix(out[4], Math.sin(t * Math.PI * 2) * 0.42, ride);
  out[5] = mix(out[5], 0.045, ride);
  return out;
}

/** The settled moment of each chapter: the still images are taken here. */
export const SETTLED = [0, 1.56, 2.54, 3.5, 4.36, 5.8] as const;
