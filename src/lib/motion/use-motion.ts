"use client";

import { useEffect, useLayoutEffect, type RefObject } from "react";
import { gsap, ScrollTrigger, loadMotionLib, useMotionLibReady } from "./gsap";
import { useReducedMotion } from "./motion-prefs";
import { pinMinWidth } from "./tokens";

export type MotionContext = {
  /** System or on-site "reduce motion" is active: render final states, no pin/scrub. */
  reduce: boolean;
  /** Wide enough for pinned scenes. */
  isDesktop: boolean;
  /** Fine pointer with hover (mouse/trackpad): cursor-driven effects allowed. */
  finePointer: boolean;
};

const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/*
 * First page load (phase 8.2): ~40 setups create triggers, split text and read layout.
 * Run in the hydration commit they made one long main-thread task, so until the page
 * has settled they are queued and run in short slices, in mount order, with one
 * ScrollTrigger.refresh at the end. Afterwards (client navigation, motion toggle) a
 * setup runs at once in its layout effect, as before. Nothing is lost by the wait:
 * pre-hidden items stay hidden by CSS until their reveal, and the hero entrance is CSS.
 */
const SLICE_MS = 12;
let initialLoad = true;
const queue: Array<{ run: () => void }> = [];
let flushTimer = 0;

function flush() {
  flushTimer = 0;
  const start = performance.now();
  while (queue.length && performance.now() - start < SLICE_MS)
    queue.shift()!.run();
  if (queue.length) {
    flushTimer = window.setTimeout(flush, 0);
  } else {
    ScrollTrigger.refresh();
    // Every queued setup has run and layout is final (pins included). Tests wait on it.
    document.documentElement.setAttribute("data-motion-ready", "");
    // Sections can hydrate in more than one pass: keep queueing until the page has
    // loaded, so a late pass is sliced too.
    if (document.readyState === "complete") initialLoad = false;
    else window.addEventListener("load", () => (initialLoad = queue.length > 0), { once: true });
  }
}

function enqueue(job: { run: () => void }) {
  queue.push(job);
  if (!flushTimer) flushTimer = window.setTimeout(flush, 0);
}

/**
 * The only way sections should create GSAP animations.
 * - Runs once GSAP has loaded (it is fetched after hydration), then in a layout effect
 *   as before; on later client navigations it is already there and runs at once.
 * - Scoped to `scope` (gsap.context) and reverted on unmount.
 * - Re-created when the reduced-motion preference or `dependencies` change.
 * - Responsive via gsap.matchMedia.
 */
export function useMotion(
  scope: RefObject<HTMLElement | null>,
  setup: (ctx: MotionContext) => void | (() => void),
  dependencies: unknown[] = [],
) {
  const reduced = useReducedMotion();
  const ready = useMotionLibReady();

  useEffect(() => {
    void loadMotionLib();
  }, []);

  useIsoLayoutEffect(() => {
    if (!ready) return;
    let ctx: ReturnType<typeof gsap.context> | null = null;
    const create = () => {
      ctx = gsap.context(() => {
        const mm = gsap.matchMedia();
        mm.add(
          {
            // matchMedia only runs a setup when at least one condition matches:
            // this one always does, so phones without a fine pointer get it too.
            any: "all",
            isDesktop: `(min-width: ${pinMinWidth}px)`,
            finePointer: "(hover: hover) and (pointer: fine)",
          },
          (c) => {
            const { isDesktop, finePointer } = c.conditions as Record<
              string,
              boolean
            >;
            // `reduced` already follows the system setting unless the on-site toggle overrides it.
            return setup({ reduce: reduced, isDesktop, finePointer });
          },
        );
        return () => mm.revert();
      }, scope.current ?? undefined);
    };
    if (!initialLoad) {
      create();
      return () => ctx?.revert();
    }
    const job = { run: create };
    enqueue(job);
    return () => {
      const i = queue.indexOf(job);
      if (i >= 0) queue.splice(i, 1); // never ran: nothing to revert
      ctx?.revert();
    };
  }, [ready, reduced, ...dependencies]);
}
