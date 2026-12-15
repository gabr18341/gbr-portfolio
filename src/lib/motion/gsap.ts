"use client";

/**
 * The one entry point to GSAP. Import { gsap, ScrollTrigger, SplitText } from here,
 * never from "gsap" directly.
 *
 * Phase 8.1: GSAP is not in the initial bundle. `loadMotionLib()` (called once the
 * page has hydrated) fetches ./gsap-impl as its own chunk and fills these live
 * bindings. useMotion waits for it, so code inside a motion setup can use them freely;
 * code outside one (click handlers) checks `motionLibReady()` first and falls back to
 * the final state. Until then the page is fully readable: pre-hidden items show after
 * the CSS safety timeout, and the hero entrance is CSS.
 */
import { useSyncExternalStore } from "react";
import type * as Impl from "./gsap-impl";

type Lib = typeof Impl;

// Live bindings, filled once on load.
export let gsap: Lib["gsap"];
export let ScrollTrigger: Lib["ScrollTrigger"];
export let SplitText: Lib["SplitText"];

let ready = false;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

export function loadMotionLib(): Promise<void> {
  loading ??= import("./gsap-impl").then((m) => {
    gsap = m.gsap;
    ScrollTrigger = m.ScrollTrigger;
    SplitText = m.SplitText;
    ready = true;
    listeners.forEach((l) => l());
  });
  return loading;
}

export const motionLibReady = () => ready;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Re-renders once GSAP has arrived; false on the server and during hydration. */
export function useMotionLibReady(): boolean {
  return useSyncExternalStore(subscribe, motionLibReady, () => false);
}
