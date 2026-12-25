/**
 * What happens at each stop while the order stands there. Every function adds its moving
 * things to the stop's group and returns `act(p, time)`: p is the progress inside the
 * chapter, so scrolling back rewinds everything.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  type BufferGeometry,
  CapsuleGeometry,
  CatmullRomCurve3,
  CurvePath,
  CylinderGeometry,
  DoubleSide,
  Euler,
  Group,
  InstancedMesh,
  type IUniform,
  LineCurve3,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  QuadraticBezierCurve3,
  Quaternion,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  type Texture,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type Color,
} from "three";
import { bakedMaterial, color, crop, drawn, label, plane } from "./kit";
import { INVOICE, noteRect, OFFLINE, RECORD, SYNCED } from "./labels";
import { clamp, ease, mix } from "./route";

export type Act = (p: number, time: number) => void;

export type StopKit = {
  group: Group;
  mirrored: boolean;
  random: () => number;
  labels: Texture;
  halo: Texture;
  puff: Texture;
  haze: IUniform<Color>;
  /** Brightness of the five departments of stop 3. */
  rooms: IUniform<number[]>;
  texture: (name: string) => Promise<Texture>;
  geometry: (name: string) => Promise<BufferGeometry>;
};

const v = new Vector3();
const w = new Vector3();
const euler = new Euler();
const turn = new Quaternion();
const matrix = new Matrix4();
const ONE = new Vector3(1, 1, 1);
const glowing = (map: Texture, opacity = 1) =>
  new SpriteMaterial({ map, transparent: true, depthWrite: false, blending: AdditiveBlending, opacity });

async function picture(kit: StopKit, name: string, width: number, height: number) {
  return crop(plane(width, height, await kit.texture(name)), kit.mirrored);
}

/** 2 · Scattered notes find their column: requirements, business rules, permissions. */
function board({ group, mirrored, random, labels }: StopKit): Act {
  const pinColors = ["#b8432a", "#15606a", "#2b3c86"];
  const notes = [0, 1, 2].flatMap((column) =>
    [0, 1, 2].map((row) => {
      const mesh = label(2.36, 0.855, labels, noteRect(column, row), mirrored, { transparent: false });
      const pin = new Mesh(new SphereGeometry(0.055, 12, 10), new MeshBasicMaterial({ color: pinColors[column] }));
      pin.position.set(0, 0.35, 0.05);
      mesh.add(pin);
      group.add(mesh);
      return {
        mesh,
        x: 3 - column * 3,
        y: 3.88 - row * 0.92,
        z: -5.74,
        tilt: (random() - 0.5) * 0.05,
        angle: random() * 6.28,
        spread: random(),
        start: column * 0.105 + row * 0.035,
      };
    }),
  );

  const SHEETS = 46;
  const loose = new InstancedMesh(new PlaneGeometry(0.36, 0.48), new MeshBasicMaterial({ side: DoubleSide }), SHEETS);
  loose.frustumCulled = false;
  const papers = Array.from({ length: SHEETS }, (_, i) => {
    loose.setColorAt(i, color(["#efe9da", "#f3dc92", "#eebcc0", "#cfe0e6"][i % 4]));
    return {
      angle: random() * 6.28,
      radius: 1.5 + random() * 4.4,
      y: 1.2 + random() * 4,
      z: -4.6 + random() * 3.6,
      delay: random(),
      height: i % 23,
      onTable: i < 23,
    };
  });
  group.add(loose);

  const threads = [0, 1, 2].map((r) => {
    const y = 4.23 - r * 0.92;
    const curve = new QuadraticBezierCurve3(new Vector3(3, y, -5.66), new Vector3(0, y - 0.1, -5.62), new Vector3(-3, y, -5.66));
    const mesh = new Mesh(new TubeGeometry(curve, 60, 0.014, 6), new MeshBasicMaterial({ color: "#d8432e" }));
    group.add(mesh);
    return mesh;
  });
  const threadLength = threads[0].geometry.index!.count;

  return (p, time) => {
    for (const n of notes) {
      const t = ease(n.start, n.start + 0.2, p);
      const a = n.angle + time * 0.25 + p * 3;
      const off = 1 - t;
      n.mesh.position.set(
        mix(Math.cos(a) * (3.4 + n.spread * 1.4), n.x, t),
        mix(2.9 + Math.sin(a * 1.3) * 1.5, n.y, t),
        mix(-3.2 + Math.sin(a) * 1.4, n.z, t) + Math.sin(t * Math.PI) * 1.1,
      );
      n.mesh.rotation.set(off * Math.sin(a * 1.7) * 0.7, off * Math.sin(a), n.tilt + off * Math.sin(a * 0.9) * 0.8);
    }
    papers.forEach((d, i) => {
      const t = ease(d.delay * 0.25, d.delay * 0.25 + 0.24, p);
      const a = d.angle + time * 0.35 + p * 4;
      const off = 1 - t;
      v.set(
        mix(Math.cos(a) * d.radius, d.onTable ? 0.62 : 3.6, t),
        mix(d.y + Math.sin(time + d.angle) * 0.2, 0.99 + d.height * 0.008 - (d.onTable ? 0 : 0.8), t),
        mix(d.z, d.onTable ? -3.1 : -3.0, t),
      );
      euler.set(mix(a, -Math.PI / 2, t), off * a * 0.8, off * a + t * (d.delay - 0.5) * 0.5);
      loose.setMatrixAt(i, matrix.compose(v, turn.setFromEuler(euler), ONE));
    });
    loose.instanceMatrix.needsUpdate = true;
    threads.forEach((mesh, r) => {
      const f = ease(0.36 + r * 0.04, 0.46 + r * 0.04, p);
      mesh.visible = f > 0;
      mesh.geometry.setDrawRange(0, Math.floor((threadLength * f) / 36) * 36);
    });
  };
}

/** 3 · The order passes through five departments, then the dashboard comes on. */
async function departments(kit: StopKit): Promise<Act> {
  const { group, labels, mirrored, halo, rooms } = kit;
  const corners = [[5.2, 0.9], [5.95, 0.9], [5.95, 3.2], [-5.95, 3.2], [-5.95, 6.57], [5.95, 6.57], [5.95, 7.6], [4.4, 7.6]].map(
    ([x, y]) => new Vector3(x, y, -1.74),
  );
  const path = new CurvePath<Vector3>();
  for (let i = 1; i < corners.length; i++) path.add(new LineCurve3(corners[i - 1], corners[i]));
  const tube = (radius: number, value: string) => {
    // TubeGeometry only needs the Curve methods, which CurvePath has.
    const mesh = new Mesh(new TubeGeometry(path as never, 320, radius, 8), new MeshBasicMaterial({ color: value }));
    group.add(mesh);
    return mesh;
  };
  tube(0.045, "#5b4a52");
  const flow = tube(0.062, "#ffb03a");
  const flowLength = flow.geometry.index!.count;

  const paper = label(0.86, 1.12, labels, RECORD, mirrored);
  const spark = new Sprite(glowing(halo));
  spark.scale.set(3.4, 3.4, 1);
  const screen = await picture(kit, "screen-prsso-erp", 4.94, 3.09);
  screen.position.set(1.6, 8.97, -3.24);
  group.add(paper, spark, screen);

  // Where along the pipe each department is reached.
  const length = path.getLength();
  const reached = [0.02, 9.25 / length, 13.25 / length, 21.72 / length, 27.72 / length];

  return (p, time) => {
    const f = ease(0, 0.44, p) * 0.999 + 0.0005;
    flow.geometry.setDrawRange(0, Math.floor((flowLength * f) / 48) * 48);
    path.getPointAt(f, v);
    paper.position.copy(v);
    paper.position.z += 0.18;
    paper.rotation.z = Math.sin(time * 2) * 0.05;
    paper.visible = p < 0.47;
    spark.position.copy(v);
    spark.material.opacity = 0.75 * (1 - ease(0.43, 0.47, p));
    reached.forEach((r, k) => (rooms.value[k] = ease(r - 0.02, r + 0.05, f)));
    screen.material.color.setScalar(mix(0.05, 1, ease(0.42, 0.5, p)));
  };
}

/** 4 · The line drops, the sale does not; then every invoice syncs once. */
async function offlineSales(kit: StopKit): Promise<Act> {
  const { group, labels, mirrored, puff } = kit;
  const screen = await picture(kit, "screen-mizan", 4.66, 2.68);
  screen.position.set(-1.6, 6.94, -1.74);
  group.add(screen);

  const [offline, synced] = [OFFLINE, SYNCED].map((rect) => {
    const sign = label(4.4, 0.92, labels, rect, mirrored);
    sign.position.set(-1.9, 9.5, -1.6);
    sign.renderOrder = 5;
    group.add(sign);
    return sign;
  });

  const lamp = new Sprite(new SpriteMaterial({ map: puff, transparent: true, depthWrite: false }));
  lamp.scale.set(1.5, 1.5, 1);
  lamp.position.set(-7.6, 10.4, -3.5);
  group.add(lamp);
  const waves = [1, 1.7, 2.4].flatMap((radius) =>
    [0, Math.PI].map((side) => {
      const mesh = new Mesh(new TorusGeometry(radius, 0.06, 6, 22, 1.2), new MeshBasicMaterial({ color: "#17a673", transparent: true }));
      mesh.rotation.z = side - 0.6;
      mesh.position.copy(lamp.position);
      group.add(mesh);
      return { mesh, radius };
    }),
  );

  const bills = Array.from({ length: 7 }, () => {
    const mesh = label(0.74, 1.04, labels, INVOICE, mirrored);
    mesh.renderOrder = 4;
    group.add(mesh);
    return mesh;
  });
  const line = new CatmullRomCurve3(
    Array.from({ length: 12 }, (_, i) => new Vector3(mix(-5.2, 4.9, i / 11), 5.05 - Math.sin((i / 11) * 3.14) * 0.45, -1.2)),
  );
  group.add(new Mesh(new TubeGeometry(line, 40, 0.014, 5), new MeshBasicMaterial({ color: "#4a3b33" })));

  const { beam, arm, pans } = scales();
  beam.position.set(4.45, 7.45, -3.2);
  group.add(beam);

  return (p, time) => {
    const online = ease(0.33, 0.36, p);
    offline.visible = online < 0.5;
    synced.visible = online >= 0.5;
    offline.position.y = 9.5 + Math.sin(time * 2) * 0.04;
    offline.scale.setScalar(ease(0.02, 0.07, p) || 0.001);
    synced.scale.setScalar(1 + 0.12 * (1 - ease(0.36, 0.42, p)));
    lamp.material.color.set(online > 0.5 ? "#43e6a0" : "#ff4a35");
    // A slow pulse (under one a second), never a flash.
    lamp.material.opacity = online > 0.5 ? 0.95 : 0.7 + 0.3 * Math.sin(time * 3);
    for (const { mesh, radius } of waves) {
      mesh.visible = online > 0.5;
      mesh.material.opacity = 0.3 + 0.7 * Math.max(0, Math.sin(time * 3.4 - radius * 2.2));
    }
    bills.forEach((bill, i) => {
      const up = ease(0.03 + i * 0.032, 0.11 + i * 0.032, p);
      const go = ease(0.36 + i * 0.018, 0.45 + i * 0.018, p);
      const x = 4.0 - i * 1.32;
      v.set(-1.95, 1.7, -2.4);
      w.set(x, 5.05 - Math.sin(((x + 5.2) / 10.1) * 3.14) * 0.45 - 0.5, -1.15);
      v.lerp(w, up);
      v.y += Math.sin(up * Math.PI) * 0.4;
      v.z += Math.sin(up * Math.PI) * 1.2;
      v.lerp(w.copy(lamp.position), go);
      v.y += Math.sin(go * Math.PI) * 1.2;
      bill.position.copy(v);
      bill.visible = up > 0 && go < 1;
      bill.scale.setScalar((0.35 + 0.65 * up) * (1 - go * 0.9) || 0.0001);
      bill.rotation.z = (1 - go) * Math.sin(time * 1.6 + i) * 0.05 * up + go * 1.2;
    });
    const lean = mix(0.2 + Math.sin(time * 1.2) * 0.04, Math.sin(time) * 0.008, online);
    arm.rotation.z = lean;
    pans.forEach((pan) => (pan.rotation.z = -lean));
  };
}

/** The scales on the roof (mizan means scales): tilted offline, level once synced. */
function scales() {
  const dark = color("#7a4f14");
  const light = color("#ffdc83");
  const gold = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide });
  const part = (geometry: BufferGeometry, x = 0, y = 0, z = 0, rotation = 0) => {
    geometry.rotateZ(rotation);
    geometry.translate(x, y, z);
    const normal = geometry.attributes.normal;
    const colors = new Float32Array(normal.count * 3);
    for (let i = 0; i < normal.count; i++) {
      const k = clamp(0.42 + 0.38 * normal.getY(i) + 0.3 * normal.getX(i) + 0.15 * normal.getZ(i));
      colors.set([mix(dark.r, light.r, k), mix(dark.g, light.g, k), mix(dark.b, light.b, k)], i * 3);
    }
    geometry.setAttribute("color", new BufferAttribute(colors, 3));
    return new Mesh(geometry, gold);
  };
  const beam = new Group();
  const arm = new Group();
  arm.add(part(new CapsuleGeometry(0.075, 2.7, 6, 14), 0, 0, 0, Math.PI / 2), part(new SphereGeometry(0.2, 20, 16)));
  const pans = [-1, 1].map((side) => {
    const pan = new Group();
    pan.position.x = side * 1.36;
    for (let k = 0; k < 3; k++) {
      const a = k * 2.094 + 0.5;
      const cord = part(new CylinderGeometry(0.013, 0.013, 1.18, 5), 0, -0.56, 0);
      cord.rotation.set(Math.sin(a) * 0.42, 0, -Math.cos(a) * 0.42);
      pan.add(cord);
    }
    pan.add(part(new SphereGeometry(0.56, 28, 12, 0, 6.3, Math.PI * 0.62, Math.PI * 0.38), 0, -0.88, 0));
    const rim = new TorusGeometry(0.52, 0.028, 8, 34);
    rim.rotateX(Math.PI / 2);
    pan.add(part(rim, 0, -1.09, 0));
    arm.add(pan);
    return pan;
  });
  beam.add(arm);
  return { beam, arm, pans };
}

/** 5 · Three shop windows, three real sites: the blinds go up one by one. */
async function shopWindows(kit: StopKit): Promise<Act> {
  const screens = await Promise.all(["screen-prsso", "screen-flavor", "screen-trp"].map((name) => picture(kit, name, 4.02, 2.38)));
  const blinds = screens.map((screen, i) => {
    const x = 5.6 - 5.6 * i;
    screen.position.set(x, 4.12, -2.2);
    const blind = plane(4.02, 2.38, null, { color: "#f4f1ea" });
    blind.position.set(x, 4.12, -2.19);
    kit.group.add(screen, blind);
    return blind;
  });
  return (p) =>
    blinds.forEach((blind, i) => {
      const t = ease(-0.12 + i * 0.2, i * 0.2, p);
      blind.scale.y = Math.max(0.0001, 1 - t);
      blind.position.y = 4.12 + t * 1.19;
    });
}

/** 6 · The box is opened at the door and a working system comes out of it. */
async function delivery(kit: StopKit): Promise<Act> {
  const { group, halo, haze, random } = kit;
  const [geometry, map, screen] = await Promise.all([
    kit.geometry("open"),
    kit.texture("open_s6"),
    picture(kit, "screen-prsso-erp", 3.28, 2.05),
  ]);
  const opened = new Mesh(geometry, bakedMaterial(map, haze));
  opened.position.set(0.15, 0.13, -1.5);
  opened.visible = false;
  group.add(opened);

  const tablet = new Group();
  tablet.add(
    plane(3.5, 2.24, drawn(700, 448, (g) => {
      g.fillStyle = "#1c262b";
      g.beginPath();
      g.roundRect(0, 0, 700, 448, 34);
      g.fill();
    })),
  );
  screen.position.z = 0.01;
  const tick = crop(
    plane(0.86, 0.86, drawn(200, 200, (g) => {
      g.fillStyle = "#0f7a5a";
      g.beginPath();
      g.arc(100, 100, 92, 0, 7);
      g.fill();
      g.strokeStyle = "#fff";
      g.lineWidth = 20;
      g.lineCap = g.lineJoin = "round";
      g.beginPath();
      g.moveTo(58, 104);
      g.lineTo(88, 134);
      g.lineTo(144, 70);
      g.stroke();
    })),
    kit.mirrored,
  );
  tick.position.set(-1.7, 1.05, 0.03);
  tablet.add(screen, tick);
  const rays = new Sprite(glowing(halo, 0.7));
  rays.scale.set(6, 6, 1);
  rays.position.set(0.15, 1.9, -1.9);
  group.add(tablet, rays);

  const PIECES = 60;
  const confetti = new InstancedMesh(new PlaneGeometry(0.1, 0.16), new MeshBasicMaterial({ side: DoubleSide }), PIECES);
  confetti.frustumCulled = false;
  const pieces = Array.from({ length: PIECES }, (_, i) => {
    confetti.setColorAt(i, color(["#e06a2c", "#2f8f8b", "#f0c23c", "#df7a68", "#17245c"][i % 5]));
    return { angle: random() * 6.28, reach: 1 + random() * 2.6, height: 2.6 + random() * 2.8, spin: random() * 6 };
  });
  group.add(confetti);

  return (p, time) => {
    const rise = ease(0.38, 0.62, p);
    opened.visible = p >= 0.36;
    tablet.visible = rays.visible = rise > 0.01;
    tablet.position.set(0.15, mix(0.4, 2.45, rise), mix(-1.55, -0.9, rise));
    tablet.scale.setScalar(mix(0.2, 1, rise));
    tablet.rotation.y = mix(1.6, -0.08, rise) + Math.sin(time * 0.8) * 0.03;
    tick.scale.setScalar(ease(0.62, 0.7, p) || 0.001);
    rays.material.opacity = 0.55 * rise;
    confetti.visible = p > 0.36 && p < 0.98;
    const k = ease(0.38, 0.95, p);
    const out = Math.min(1, k * 2.2);
    pieces.forEach((c, i) => {
      v.set(
        0.15 + Math.cos(c.angle) * c.reach * out,
        0.8 + c.height * Math.sin(Math.min(1, k * 1.05) * Math.PI * 0.86) - k * 0.7,
        -1.4 + Math.sin(c.angle) * c.reach * 0.6 * out,
      );
      euler.set(c.spin + k * 9, c.spin * 2 + k * 7, k * 5);
      confetti.setMatrixAt(i, matrix.compose(v, turn.setFromEuler(euler), ONE));
    });
    confetti.instanceMatrix.needsUpdate = true;
  };
}

/** By stop index; the first stop has nothing of its own (the order itself hops out). */
export const ACTS: ((kit: StopKit) => Act | Promise<Act>)[] = [() => () => {}, board, departments, offlineSales, shopWindows, delivery];
