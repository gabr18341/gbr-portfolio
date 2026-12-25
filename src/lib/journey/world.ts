/**
 * The journey: one order travels from the client's shop at night to the client's door in
 * the morning. Every building, person and prop was modelled for this story in Blender and
 * lit offline (path traced, then stored in textures), so a phone only has to draw it.
 *
 * Runs in a worker where the browser allows it (see worker.ts), otherwise on the page.
 * Metres; x right, y up, z towards the visitor. Stop i stands at x = -30 i.
 */
import {
  AdditiveBlending,
  Color,
  Group,
  type IUniform,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  RepeatWrapping,
  Scene,
  type ShaderMaterial,
  ShaderMaterial as RawShader,
  Sprite,
  SpriteMaterial,
  type Texture,
  Vector3,
  Vector4,
  WebGLRenderer,
} from "three";
import { loadGeometry, loadTexture, type Glow } from "./files";
import { bakedMaterial, color, crossfadeMaterial, drawn, randomFrom, VERTEX } from "./kit";
import { bikeAt, clamp, ease, frameAt, mix, PITCH, STOPS, type Framing } from "./route";
import { ACTS, type Act } from "./stops";
import type { World, WorldOptions } from "./types";

/** Sky colours per stop [zenith, horizon]: the skies the scenes were lit with. */
const SKIES = (
  [["#061b34", "#266780"], ["#0d3758", "#4da1b0"], ["#3a5f87", "#dba793"], ["#6f9cc6", "#f3b99a"], ["#86c5d8", "#f3dfc0"], ["#6fc5da", "#f7e8cd"]] as const
).map((pair) => pair.map(color));
/** The five bridges between the stops, tinted for the hour. */
const BRIDGE_TINTS = ["#4a6f8c", "#8a8fa0", "#e2b39a", "#f6dcc0", "#ffffff"].map(color);
const WHITE = color("#ffffff");
/** Stop 3, departments as [x from, x to, y from, y to], in the order they are reached. */
const ROOMS = [
  [2.17, 5.79, 0.1, 2.9],
  [-1.81, 1.81, 0.1, 2.9],
  [-5.79, -2.17, 0.1, 2.9],
  [-5.79, 0.33, 3.5, 6.3],
  [0.67, 5.79, 3.5, 6.3],
] as const;

const BIKE_Z = 2.3;
const WHEEL_RADIUS = 0.36;
const MOVERS = ["trike", "wheel", "box"] as const;

type StopScene = { group: Group; map: Texture; uploaded: boolean; act?: Act };

export async function createWorld(options: WorldOptions): Promise<World> {
  const { canvas, base, lang, small, top, onEvent } = options;
  const mirrored = lang === "en";
  const abort = new AbortController();
  let disposed = false;

  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const large = !small && renderer.capabilities.maxTextureSize >= 8192;
  canvas.addEventListener("webglcontextlost", (event: Event) => {
    event.preventDefault();
    if (!disposed) onEvent("fail");
  });

  const texture = (name: string) => loadTexture(`${base}/${name}.webp`, abort.signal, anisotropy);
  const localTexture = (name: string) => texture(`${lang}/${name}`);
  const geometry = async (name: string) => (await loadGeometry(`${base}/${name}.bin`, abort.signal)).geometry;

  const scene = new Scene();
  const camera = new PerspectiveCamera(26, 1, 0.5, 400);
  let { width, height, dpr } = options;
  let wide = true;
  let progress = clamp(options.progress, 0, STOPS);
  let current = progress;
  let shown = true;
  const haze: IUniform<Color> = { value: new Color() };
  const random = randomFrom(9);

  /* ---------- sky, far town, mist ---------- */
  const sky = new Mesh(new PlaneGeometry(2, 2), skyMaterial());
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  scene.add(sky);
  const far = [0, 1].map((layer) => {
    const map = farTown(random, layer);
    map.wrapS = RepeatWrapping;
    map.repeat.x = 4;
    const mesh = new Mesh(
      new PlaneGeometry(520, 32.5),
      new MeshBasicMaterial({ alphaMap: map, transparent: true, depthWrite: false, opacity: layer ? 0.4 : 0.55 }),
    );
    mesh.position.set(-75, layer ? 9 : 6, layer ? -62 : -40);
    mesh.renderOrder = -8 - layer;
    scene.add(mesh);
    return mesh;
  });
  const puff = radial(256, [[0, "rgba(255,255,255,.9)"], [0.5, "rgba(255,255,255,.34)"], [1, "rgba(255,255,255,0)"]]);
  const halo = radial(128, [[0, "rgba(255,214,150,1)"], [0.18, "rgba(255,180,95,.42)"], [1, "rgba(255,150,60,0)"]]);
  const mist = Array.from({ length: 34 }, (_, i) => {
    const sprite = new Sprite(new SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 0.5 }));
    const size = 10 + random() * 12;
    sprite.scale.set(size, size * 0.36, 1);
    const x = 18 - i * 5.6;
    sprite.position.set(x, -3.6 - random() * 1.4, 6.2 + random() * 2.6);
    scene.add(sprite);
    return { sprite, x, phase: random() * 6 };
  });

  /* ---------- the delivery bike and the order ---------- */
  const light: Record<(typeof MOVERS)[number] | "shadow", Texture[]> = { trike: [], wheel: [], box: [], shadow: [] };
  const loadLight = async (i: number) => {
    const [trike, wheel, box, shadow] = await Promise.all([
      texture(`trike_s${i + 1}`),
      texture(`wheel_s${i + 1}`),
      localTexture(`box_s${i + 1}`),
      texture(`shadow_s${i + 1}`),
    ]);
    light.trike[i] = trike;
    light.wheel[i] = wheel;
    light.box[i] = box;
    light.shadow[i] = shadow;
  };

  const labels = localTexture("labels");
  const firstStop = loadStopFiles(0);
  const [trikeShape, wheelShape, boxShape] = await Promise.all([geometry("trike"), geometry("wheel"), geometry(`${lang}/box`), loadLight(0)]);

  const bike = new Group();
  const paint = MOVERS.map((name) => crossfadeMaterial(light[name][0]));
  const body = new Mesh(trikeShape, paint[0]);
  bike.add(body);
  const wheels = [[1, 0.8], [1, -0.8], [-1.66, 0]].map(([x, z]) => {
    const wheel = new Mesh(wheelShape, paint[1]);
    wheel.position.set(x, WHEEL_RADIUS, z);
    bike.add(wheel);
    return wheel;
  });
  const order = new Mesh(boxShape, paint[2]);
  const shade = new Mesh(new PlaneGeometry(6.4, 3.8), shadowMaterial(light.shadow[0]));
  shade.rotation.x = -Math.PI / 2;
  shade.position.y = 0.045;
  const additive = { map: halo, transparent: true, depthWrite: false, blending: AdditiveBlending } as const;
  const headlamp = new Sprite(new SpriteMaterial(additive));
  headlamp.scale.set(1.9, 1.9, 1);
  headlamp.position.set(-1.95, 1.22, 0.1);
  const lightPool = new Mesh(new PlaneGeometry(6, 2.6), new MeshBasicMaterial(additive));
  lightPool.rotation.x = -Math.PI / 2;
  lightPool.position.set(-4.6, 0.06, 0);
  bike.add(shade, headlamp, lightPool);
  scene.add(bike, order);

  /* ---------- stops and bridges ---------- */
  const stops: (StopScene | undefined)[] = [];
  const bridges: Mesh<PlaneGeometry, ShaderMaterial>[] = [];
  const rooms: IUniform<number[]> = { value: [0, 0, 0, 0, 0] };

  function loadStopFiles(i: number) {
    return Promise.all([loadGeometry(`${base}/${lang}/s${i + 1}.bin`, abort.signal), localTexture(`s${i + 1}_${large ? "l" : "s"}`)]);
  }

  async function addStop(i: number, files = loadStopFiles(i)) {
    const [{ geometry: shape, glow }, map] = await files;
    if (disposed) return;
    const group = new Group();
    group.position.x = -PITCH * i;
    group.visible = false;
    group.add(new Mesh(shape, i === 2 ? departmentsMaterial(map, haze, rooms) : bakedMaterial(map, haze)));
    if (i < 3) addGlow(group, glow, halo, i === 2 ? 0.3 : 0.55);
    scene.add(group);
    const stop: StopScene = { group, map, uploaded: true };
    if (Math.abs(current - i) < 2.2) renderer.initTexture(map);
    stops[i] = stop;
    stop.act = await ACTS[i]({
      group,
      mirrored,
      random: randomFrom(101 + i),
      labels: await labels,
      halo,
      puff,
      haze,
      rooms,
      texture: (name) => (name.startsWith("screen-") ? texture(name) : localTexture(name)),
      geometry: (name) => geometry(`${lang}/${name}`),
    });
  }

  /* ---------- one frame ---------- */
  const framing: Framing = [0, 0, 0, 0, 0, 0];
  const target = new Vector3();
  const onCounter = new Vector3(0.35, 1.19, -2.72);
  const onBike = new Vector3();
  const atDoor = new Vector3(-PITCH * 5 + 0.15, 0.13, -1.5);
  let pointerX = 0;
  let pointerY = 0;
  let lastX: number | null = null;
  let rolled = 0;
  let speed = 0;

  const hop = (from: Vector3, to: Vector3, t: number, arc: number) => {
    order.position.lerpVectors(from, to, t);
    order.position.y += Math.sin(t * Math.PI) * arc;
  };

  function draw(q: number, dt: number, time: number, settled = false) {
    const f = clamp(q, 0, STOPS - 1);
    const i = Math.min(STOPS - 2, Math.floor(f));
    const k = ease(0.5, 1, f - i);
    const day = ease(2.4, 3.6, q);

    // Light of the day
    const s = sky.material.uniforms;
    s.zenith.value.lerpColors(SKIES[i][0], SKIES[i + 1][0], k);
    s.horizon.value.lerpColors(SKIES[i][1], SKIES[i + 1][1], k);
    haze.value.copy(s.horizon.value);
    s.stars.value = 1 - ease(1.2, 2.6, q);
    s.ratio.value = width / height;
    // Phones: the moon hangs between the words and the shop, then climbs as the words leave.
    const moonY = wide ? 0.86 : mix(0.58, 0.8, ease(0.5, 1, q));
    s.disc.value.set(
      wide ? mix(0.2, 0.14, q / 5) : mix(0.13, 0.84, ease(1.5, 3, q)),
      q < 2.6 ? mix(moonY, 0.6, ease(1, 2.6, q)) : mix(0.5, moonY, ease(2.6, 5, q)),
      mix(wide ? 0.034 : 0.024, wide ? 0.06 : 0.036, day) * (q > 2.2 && q < 2.9 ? ease(0, 0.35, Math.abs(q - 2.55)) : 1),
      day,
    );
    const x = bikeAt(q);
    far.forEach((mesh, layer) => {
      mesh.material.color.lerpColors(haze.value, s.zenith.value, layer ? 0.16 : 0.3);
      mesh.position.x = -75 + (x + 75) * (layer ? 0.55 : 0.34);
    });
    for (const m of mist) {
      m.sprite.material.color.copy(haze.value).lerp(WHITE, 0.22 + 0.3 * day);
      m.sprite.position.x = m.x + Math.sin(time * 0.12 + m.phase) * 1.6;
    }

    // The bike
    const moved = lastX === null ? 0 : x - lastX;
    lastX = x;
    rolled += moved / WHEEL_RADIUS;
    speed = mix(speed, dt > 0 ? moved / dt : 0, 0.12);
    bike.position.set(x, 0, BIKE_Z);
    body.position.y = settled ? 0 : Math.sin(x * 5.1) * 0.012 + Math.sin(x * 2.3) * 0.01;
    body.rotation.z = clamp(-speed * 0.0016, -0.03, 0.03);
    wheels.forEach((wheel) => (wheel.rotation.z = -rolled));
    const night = 1 - ease(1.8, 2.8, q);
    headlamp.visible = lightPool.visible = night > 0;
    headlamp.material.opacity = 0.9 * night;
    lightPool.material.opacity = 0.55 * night;
    const between = (maps: Texture[], uniforms: ShaderMaterial["uniforms"]) => {
      uniforms.a.value = maps[i] ?? maps[0];
      uniforms.b.value = maps[i + 1] ?? uniforms.a.value;
      uniforms.t.value = k;
    };
    MOVERS.forEach((name, n) => between(light[name], paint[n].uniforms));
    between(light.shadow, shade.material.uniforms);
    bridges.forEach((bridge, n) => {
      bridge.visible = Math.abs(q - (n + 0.95)) < 1.1;
      bridge.material.uniforms.tint.value.copy(BRIDGE_TINTS[n]);
    });

    // The order: shop counter → bike → the client's door
    onBike.set(x + 0.95, 0.72 + body.position.y, BIKE_Z);
    const loaded = ease(0.08, 0.34, q);
    const handed = ease(5.06, 5.33, q);
    if (handed > 0) hop(onBike, atDoor, handed, 2.6);
    else if (loaded < 1) hop(onCounter, onBike, loaded, 1.5);
    else order.position.copy(onBike);
    order.rotation.y = (handed || loaded) * Math.PI * 2;
    order.visible = q < 5.36 || !stops[5]?.act;
    paint[2].uniforms.gain.value.setRGB(mix(4.2, 1, loaded), mix(3.1, 1, loaded), mix(1.7, 1, loaded));
    order.scale.setScalar(mix(0.8, 1, loaded) * mix(1, 1.12, handed));

    // Only the nearest stops are drawn, and far ones give their memory back.
    stops.forEach((stop, n) => {
      if (!stop) return;
      const distance = Math.abs(q - n - 0.35);
      if (distance > 2.3 && stop.uploaded) {
        stop.map.dispose();
        stop.uploaded = false;
      } else if (distance < 1.9 && !stop.uploaded) {
        renderer.initTexture(stop.map);
        stop.uploaded = true;
      }
      stop.group.visible = distance < 1.12;
      if (stop.group.visible) stop.act?.(q - n, time);
    });

    // Camera: fit the subject into the part of the screen the words leave free.
    frameAt(q, wide, framing);
    const [cx, cy, fitWidth, fitHeight, turn, tilt] = framing;
    const hero = 1 - ease(0.5, 0.8, q);
    // Phones: between the header and the slip; `floor` is where the slip starts.
    const header = top / height;
    const short = !wide && height / width < 1.95;
    const floor = short ? 0.52 : 0.61;
    const roomX = wide ? 0.62 : 0.96;
    const roomY = wide ? 0.86 : mix(0.49, floor - header, hero);
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    const distance = Math.max(fitHeight / 2 / tan / roomY, fitWidth / 2 / (tan * camera.aspect) / roomX);
    const azimuth = turn + (wide && !settled ? pointerX * 0.1 : 0);
    const elevation = tilt + (wide && !settled ? -pointerY * 0.04 : 0);
    target.set(cx, cy, -1.6);
    camera.position.set(
      target.x + Math.sin(azimuth) * Math.cos(elevation) * distance,
      Math.max(0.7, target.y + Math.sin(elevation) * distance),
      target.z + Math.cos(azimuth) * Math.cos(elevation) * distance,
    );
    camera.lookAt(target);
    if (wide) camera.setViewOffset(width, height, width * 0.17, mix(0, -height * 0.07, hero), width, height);
    else camera.setViewOffset(width, height, 0, height * mix(0.145, (floor + header) / 2 - 0.5, hero), width, height);
    renderer.render(scene, camera);
  }

  function resize(nextWidth: number, nextHeight: number) {
    width = Math.max(1, nextWidth);
    height = Math.max(1, nextHeight);
    wide = width >= 820 && width > height;
    camera.aspect = width / height;
    camera.fov = wide ? 24 : 26;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
  }

  /* ---------- running ---------- */
  let frame = 0;
  let last = 0;
  let time = 0;
  let complete = false;
  const pace = { frames: 0, seconds: 0, longest: 0 };

  /**
   * Every two seconds or so, look at the usual frame (without the longest one, which is
   * a texture arriving). Slower than ~40 fps: draw fewer pixels, never fewer than one per
   * CSS pixel. Still under ~8 fps with that: say so, and the page shows its pictures.
   */
  function adapt(elapsed: number) {
    pace.frames++;
    pace.seconds += elapsed;
    pace.longest = Math.max(pace.longest, elapsed);
    if (pace.seconds < 2 || pace.frames < 10) return;
    const usual = (pace.seconds - pace.longest) / (pace.frames - 1);
    pace.frames = pace.seconds = pace.longest = 0;
    if (usual > 0.026 && dpr > 1) {
      dpr = usual > 0.05 ? 1 : Math.max(1, dpr - 0.25);
      resize(width, height);
    } else if (usual > 0.12 && complete) onEvent("slow");
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const elapsed = Math.min(0.5, last ? (now - last) / 1000 : 0);
    const dt = Math.min(0.05, elapsed); // what moves by itself never leaps
    last = now;
    time += dt;
    current += (progress - current) * (1 - Math.exp(-elapsed * 7)); // the road keeps up with the words
    if (Math.abs(progress - current) < 0.0003) current = progress;
    draw(current, dt, time);
    if (elapsed) adapt(elapsed);
  }
  const run = (on: boolean) => {
    cancelAnimationFrame(frame);
    last = 0;
    if (on && !disposed) frame = requestAnimationFrame(tick);
  };

  await addStop(0, firstStop);
  if (disposed) throw new Error("disposed");
  resize(width, height);
  draw(current, 0, 0);
  onEvent("ready");
  run(shown);

  // The rest of the road arrives while the visitor reads, nearest stop first.
  void (async () => {
    const bridge = Promise.all([geometry("bridge"), texture("bridge")]).then(([shape, map]) => {
      for (let i = 0; i < STOPS - 1; i++) {
        const mesh = new Mesh(shape, bakedMaterial(map, haze, { fadeBelow: -5.6 })) as unknown as Mesh<PlaneGeometry, ShaderMaterial>;
        mesh.position.x = -PITCH * i - 15;
        scene.add(mesh);
        bridges.push(mesh);
      }
    });
    const waiting = [1, 2, 3, 4, 5];
    while (waiting.length && !disposed) {
      waiting.sort((a, b) => Math.abs(a - current - 0.4) - Math.abs(b - current - 0.4));
      const i = waiting.shift()!;
      await Promise.all([addStop(i), loadLight(i)]);
    }
    await bridge;
    complete = true;
    if (!disposed) onEvent("full");
  })().catch(() => !disposed && onEvent("fail"));

  return {
    progress: (q) => (progress = clamp(q, 0, STOPS)),
    resize,
    pointer: (x, y) => {
      pointerX = mirrored ? -x : x;
      pointerY = y;
    },
    visible: (on) => {
      if (on === shown) return;
      shown = on;
      run(on);
    },
    still: (q) => {
      run(false);
      lastX = null;
      draw(q, 0, 0.6, true);
    },
    dispose: () => {
      disposed = true;
      abort.abort();
      cancelAnimationFrame(frame);
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

/* ---------- drawn textures and special materials ---------- */

function radial(size: number, stops: [number, string][]) {
  return drawn(size, size, (g) => {
    const r = size / 2;
    const gradient = g.createRadialGradient(r, r, 0, r, r, r);
    stops.forEach(([at, value]) => gradient.addColorStop(at, value));
    g.fillStyle = gradient;
    g.fillRect(0, 0, size, size);
  });
}

/** A skyline of flat roofs, domes and palms, white on black (used as an alpha map). */
function farTown(random: () => number, layer: number) {
  return drawn(2048, 512, (g) => {
    const [w, h] = [2048, 512];
    g.fillStyle = "#000";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#fff";
    for (let x = 0; x < w; ) {
      const house = 40 + random() * 90;
      const top = 40 + random() * (layer ? 110 : 80);
      g.fillRect(x, h - top, house + 1, top);
      if (random() > 0.55) g.fillRect(x + house * 0.3, h - top - 22, 26, 24);
      if (random() > 0.72) {
        g.beginPath();
        g.arc(x + house / 2, h - top, house * 0.3, Math.PI, 0);
        g.fill();
      }
      if (random() > 0.66) {
        const px = x + house + 8;
        const ph = top * 0.7 + 50;
        g.fillRect(px, h - ph, 5, ph);
        for (let i = 0; i < 9; i++) {
          g.save();
          g.translate(px + 2, h - ph);
          g.rotate(-2.9 + i * 0.34);
          g.beginPath();
          g.ellipse(24, 4, 26, 5, 0.3, 0, 7);
          g.fill();
          g.restore();
        }
      }
      x += house + (random() > 0.6 ? random() * 70 : 0);
    }
    g.globalCompositeOperation = "multiply";
    const gradient = g.createLinearGradient(0, h * 0.35, 0, h);
    gradient.addColorStop(0, "#fff");
    gradient.addColorStop(1, "#000");
    g.fillStyle = gradient;
    g.fillRect(0, 0, w, h);
  });
}

function addGlow(group: Group, glow: Glow, map: Texture, opacity: number) {
  for (const [x, y, z, energy] of glow) {
    const lamp = new Sprite(new SpriteMaterial({ map, transparent: true, depthWrite: false, blending: AdditiveBlending, opacity }));
    const size = energy > 150 ? 2.6 : energy > 60 ? 1.5 : 0.62;
    lamp.scale.set(size, size, 1);
    lamp.position.set(x, y + 0.05, z + 0.12);
    group.add(lamp);
  }
}

/** Stop 3: the five departments stay dim until the order reaches them. */
function departmentsMaterial(map: Texture, haze: IUniform<Color>, lit: IUniform<number[]>) {
  return bakedMaterial(map, haze, {
    uniforms: { rooms: { value: ROOMS.map((r) => new Vector4(...r)) }, lit },
    head: "uniform vec4 rooms[5]; uniform float lit[5];",
    body: `vec3 l = w - vec3(${-PITCH * 2}., 0., 0.);
if (l.z < -1.86 && l.y < 6.4) for (int k = 0; k < 5; k++) { vec4 r = rooms[k];
  if (l.x > r.x - .02 && l.x < r.y + .02 && l.y > r.z && l.y < r.w) c = mix(c * vec3(.1, .15, .24), c, lit[k]); }`,
  });
}

function shadowMaterial(map: Texture) {
  return new RawShader({
    transparent: true,
    depthWrite: false,
    uniforms: { a: { value: map }, b: { value: map }, t: { value: 0 } },
    vertexShader: VERTEX,
    fragmentShader: `uniform sampler2D a, b; uniform float t; varying vec2 u; varying vec3 w;
void main(){ float k = mix(texture2D(a, u).r, texture2D(b, u).r, t);
vec2 e = smoothstep(vec2(0.), vec2(.12), u) * smoothstep(vec2(0.), vec2(.12), 1. - u);
gl_FragColor = vec4(.02, .03, .05, (1. - k) * e.x * e.y); }`,
  });
}

/** Gradient, moon turning into sun, stars that fade before dawn, a little dither. */
function skyMaterial() {
  return new RawShader({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      zenith: { value: new Color() },
      horizon: { value: new Color() },
      disc: { value: new Vector4(0.3, 0.8, 0.05, 0) },
      ratio: { value: 1 },
      stars: { value: 1 },
    },
    vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 1., 1.); }",
    fragmentShader: `uniform vec3 zenith, horizon; uniform vec4 disc; uniform float ratio, stars; varying vec2 u;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5); }
void main(){
  vec3 c = mix(horizon, zenith, smoothstep(.34, 1.02, u.y));
  float l = length((u - disc.xy) * vec2(ratio, 1.));
  c += mix(vec3(.35, .5, .6), vec3(1., .72, .4), disc.w) * exp(-l * 5.) * mix(.32, .16, disc.w);
  c = mix(c, mix(vec3(.93, .96, 1.), vec3(1., .95, .82), disc.w), smoothstep(disc.z, disc.z - .004, l));
  vec2 cell = floor(u * vec2(ratio, 1.) * 150.); vec2 f = fract(u * vec2(ratio, 1.) * 150.) - .5;
  c += stars * step(.9965, h(cell)) * smoothstep(.22, 0., length(f)) * smoothstep(.5, .8, u.y) * .8;
  c += (h(gl_FragCoord.xy) - .5) / 200.;
  gl_FragColor = vec4(c, 1.);
#include <colorspace_fragment>
}`,
  });
}
