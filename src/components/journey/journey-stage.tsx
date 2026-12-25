"use client";

/**
 * The stage behind the chapters: reads how far the visitor has scrolled and drives the
 * 3D road with it.
 *
 * The page never waits for the scene. A picture of the first stop is painted with the
 * page; three.js and the baked scenes are fetched after the page has loaded, and run in
 * a worker, so the main thread stays free. If anything fails, or motion is reduced, the
 * journey shows its still pictures (data-mode="still").
 */
import { useEffect, useLayoutEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/motion/motion-prefs";
import { setRecordStatus, type RecordStatus } from "@/lib/motion/record";
import { SCENES, sceneUrl, WIDE_SCREEN } from "@/lib/journey/assets";
import { setJourneyStop } from "@/lib/journey/progress";
import type { JourneyLang, WorkerRequest, World, WorldEvent, WorldOptions } from "@/lib/journey/types";

type Remote = Pick<World, "progress" | "resize" | "pointer" | "visible" | "dispose">;

/** Give up on a scene that has not opened by then and show the pictures. */
const PATIENCE_MS = 30_000;
/** The stamp lands, and the slip leaves, at these points of a chapter. */
const STAMP_AT = 0.36;
const LEAVE_FROM = 0.56;
const LEAVE_OVER = 0.08;

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** For tests and for looking: `?scene=3d` runs the scene even where it would be slow, `?scene=pictures` never does. */
const asked = () => new URLSearchParams(location.search).get("scene");

function canRun3D() {
  if (typeof DecompressionStream === "undefined" || typeof createImageBitmap === "undefined") return false;
  if (asked() === "3d") return true;
  if (asked() === "pictures") return false;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (saveData) return false;
  // Without a real graphics chip the browser would draw every frame on the processor.
  // Some browsers say so when asked for a context, others only in the renderer's name.
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
}

/** The scene in a worker where the browser can draw from one, else on this thread. */
function open(options: Omit<WorldOptions, "onEvent" | "canvas"> & { canvas: HTMLCanvasElement }, onEvent: (e: WorldEvent) => void): Remote {
  const { canvas } = options;
  if (typeof canvas.transferControlToOffscreen === "function" && typeof Worker !== "undefined") {
    const worker = new Worker(new URL("../../lib/journey/worker.ts", import.meta.url), { type: "module" });
    const send = (request: WorkerRequest, transfer: Transferable[] = []) => worker.postMessage(request, transfer);
    worker.onmessage = (message: MessageEvent<WorldEvent>) => onEvent(message.data);
    worker.onerror = () => onEvent("fail");
    const offscreen = canvas.transferControlToOffscreen();
    send({ type: "init", options: { ...options, canvas: offscreen } }, [offscreen]);
    return {
      progress: (q) => send({ type: "progress", q }),
      resize: (width, height) => send({ type: "resize", width, height }),
      pointer: (x, y) => send({ type: "pointer", x, y }),
      visible: (on) => send({ type: "visible", on }),
      dispose: () => worker.terminate(),
    };
  }
  let world: World | null = null;
  let gone = false;
  const latest = { q: options.progress, width: options.width, height: options.height, on: true };
  import("@/lib/journey/world")
    .then(({ createWorld }) => createWorld({ ...options, onEvent }))
    .then((created) => {
      world = created;
      if (gone) return world.dispose();
      world.resize(latest.width, latest.height);
      world.progress(latest.q);
      world.visible(latest.on);
    })
    .catch(() => !gone && onEvent("fail"));
  return {
    progress: (q) => (world ? world.progress(q) : (latest.q = q)),
    resize: (width, height) => (world ? world.resize(width, height) : Object.assign(latest, { width, height })),
    pointer: (x, y) => world?.pointer(x, y),
    visible: (on) => (world ? world.visible(on) : (latest.on = on)),
    dispose: () => {
      gone = true;
      world?.dispose();
    },
  };
}

/** Run once the page has loaded and the browser has a quiet moment. */
function whenQuiet(run: () => void) {
  let cancelled = false;
  let timer = 0;
  const idle = () => {
    if (cancelled) return;
    if ("requestIdleCallback" in window) window.requestIdleCallback(() => !cancelled && run(), { timeout: 1200 });
    else timer = setTimeout(run, 200) as unknown as number;
  };
  if (document.readyState === "complete") idle();
  else window.addEventListener("load", idle, { once: true });
  return () => {
    cancelled = true;
    clearTimeout(timer);
    window.removeEventListener("load", idle);
  };
}

export function JourneyStage({ lang }: { lang: JourneyLang }) {
  const stage = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const remote = useRef<Remote | null>(null);
  /** Where the visitor is: chapter + 0…1 inside it, or pixels below the journey. */
  const place = useRef({ q: 0, inside: true, below: 0 });
  const layout = useRef<{ read: () => void; settle: () => void } | null>(null);
  const shownReduced = useRef<boolean | null>(null);
  const reduced = useReducedMotion();

  // Follow the scroll: words, stamps, route and record on every mode; the scene if it runs.
  useLayoutEffect(() => {
    const root = stage.current?.closest<HTMLElement>("[data-journey]");
    if (!root) return;
    const chapters = [...root.querySelectorAll<HTMLElement>("[data-chapter]")];
    const pins = chapters.map((c) => c.querySelector<HTMLElement>(".chapter-pin")!);
    let tops: number[] = [];
    let heights: number[] = [];
    let end = 0;
    const isStill = () => reduced || root.dataset.mode === "still";

    const scrollFor = (q: number) => {
      const i = Math.min(chapters.length - 1, Math.floor(q));
      const last = i === chapters.length - 1;
      return tops[i] + (q - i) * (last ? Math.max(1, heights[i] - innerHeight) : heights[i]);
    };

    const measure = () => {
      const offset = root.getBoundingClientRect().top + scrollY;
      tops = chapters.map((c) => offset + c.offsetTop);
      heights = chapters.map((c) => c.offsetHeight);
      end = offset + root.offsetHeight;
    };

    const read = () => {
      let i = 0;
      tops.forEach((top, n) => {
        if (scrollY >= top - 1) i = n;
      });
      const last = i === chapters.length - 1;
      const span = last ? heights[i] - innerHeight : heights[i];
      const q = i + clamp((scrollY - tops[i]) / Math.max(1, span));
      const inside = scrollY < end - innerHeight * 0.4;
      const leaving = place.current.inside && !inside;
      place.current = { q, inside, below: scrollY - end };
      const still = isStill();
      let stop = 0;
      chapters.forEach((chapter, n) => {
        const reached = still ? scrollY + innerHeight * 0.55 >= tops[n] : q >= n + (n === chapters.length - 1 ? 0.5 : STAMP_AT);
        chapter.toggleAttribute("data-on", reached);
        if (reached) stop = n;
        const gone = still || n === chapters.length - 1 ? 0 : clamp((q - n - LEAVE_FROM) / LEAVE_OVER);
        pins[n].style.setProperty("--leave", String(gone));
      });
      // The route marks where the bike is heading, the record what has been stamped.
      setJourneyStop(still ? stop : Math.min(chapters.length - 1, Math.floor(q + 0.2)));
      if (inside || leaving) setRecordStatus(chapters[stop].dataset.chapter as RecordStatus);
      remote.current?.progress(q);
    };

    // Going from scene to pictures, or back, changes the height of every chapter: keep the
    // visitor at the same stop, or at the same place below the journey.
    const settle = () => {
      const { q, inside, below } = place.current;
      measure();
      if (!inside) window.scrollTo({ top: end + below, behavior: "instant" });
      else if (q > 0.05) window.scrollTo({ top: scrollFor(isStill() ? Math.floor(q + 0.3) : Math.floor(q) + 0.45), behavior: "instant" });
      read();
    };
    // First show, or back from another page: wherever the browser put the page is right.
    if (shownReduced.current !== null && shownReduced.current !== reduced) settle();
    else {
      measure();
      read();
    }
    shownReduced.current = reduced;
    layout.current = { read, settle };

    const observer = new ResizeObserver(() => {
      measure();
      read();
    });
    observer.observe(root);
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    return () => {
      observer.disconnect();
      removeEventListener("scroll", read);
      removeEventListener("resize", read);
      layout.current = null;
    };
  }, [reduced]);

  // The scene itself.
  useEffect(() => {
    const el = stage.current;
    const root = el?.closest<HTMLElement>("[data-journey]");
    const slot = host.current;
    if (!el || !root || !slot || reduced) return;
    const showPictures = () => {
      if (root.dataset.mode === "still") return;
      layout.current?.read(); // the browser may have jumped to an anchor and not said so yet
      root.dataset.mode = "still";
      layout.current?.settle();
    };
    if (root.dataset.mode === "still" || !canRun3D()) {
      showPictures();
      return;
    }

    const cleanups: (() => void)[] = [];
    const close = () => cleanups.splice(0).forEach((fn) => fn());
    const giveUp = () => {
      close();
      showPictures();
    };

    const cancel = whenQuiet(() => {
      const canvas = document.createElement("canvas");
      canvas.className = "journey-canvas";
      slot.append(canvas);
      const patience = window.setTimeout(giveUp, PATIENCE_MS);
      const small = Math.min(innerWidth, innerHeight) < 700;
      const world = open(
        {
          canvas,
          width: el.clientWidth,
          height: el.clientHeight,
          dpr: Math.min(devicePixelRatio || 1, small ? 2 : 1.75),
          small,
          top: document.querySelector("header")?.offsetHeight ?? 0,
          base: new URL(SCENES, location.href).href,
          lang,
          progress: place.current.q,
        },
        (event) => {
          if (event === "slow" && asked() === "3d") return;
          if (event === "fail" || event === "slow") return giveUp();
          root.dataset.scene = event; // "ready", then "full"; tests wait on it
          if (event === "ready") clearTimeout(patience);
        },
      );
      remote.current = world;
      // Tests hold a frame still while they look at it.
      if (asked() === "3d") Object.assign(window, { journeyScene: world });

      const size = new ResizeObserver(() => world.resize(el.clientWidth, el.clientHeight));
      size.observe(el);
      const seen = new IntersectionObserver(([entry]) => world.visible(entry.isIntersecting));
      seen.observe(el);
      const point = (e: PointerEvent) => world.pointer(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
      if (matchMedia("(hover: hover) and (pointer: fine)").matches) addEventListener("pointermove", point, { passive: true });
      cleanups.push(() => {
        clearTimeout(patience);
        size.disconnect();
        seen.disconnect();
        removeEventListener("pointermove", point);
        world.dispose();
        remote.current = null;
        canvas.remove();
        delete root.dataset.scene;
      });
    });

    return () => {
      cancel();
      close();
    };
  }, [lang, reduced]);

  return (
    <div ref={stage} className="journey-stage" aria-hidden="true">
      <picture>
        <source media={WIDE_SCREEN} srcSet={sceneUrl(lang, "still-1-wide.webp")} />
        <img src={sceneUrl(lang, "still-1-phone.webp")} alt="" fetchPriority="high" decoding="async" className="journey-poster" />
      </picture>
      <div ref={host} />
    </div>
  );
}
