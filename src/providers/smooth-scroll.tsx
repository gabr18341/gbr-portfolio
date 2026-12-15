"use client";

/**
 * Smooth scrolling and ScrollTrigger housekeeping for the whole site.
 * Phase 8.1: neither GSAP nor Lenis is in the initial bundle. GSAP is fetched once the
 * page has hydrated; Lenis (./lenis-layer) is mounted after it. Until then, and
 * whenever reduced motion is active (system or on-site toggle), scrolling is native
 * and anchors are instant.
 */
import { useEffect, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { ScrollTrigger, loadMotionLib, useMotionLibReady } from "@/lib/motion/gsap";
import { useReducedMotion } from "@/lib/motion/motion-prefs";

const LenisLayer = dynamic(() => import("./lenis-layer"), { ssr: false });

function useRefreshOnLoad(ready: boolean) {
  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    const refresh = () => !cancelled && ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    if (document.readyState !== "complete") window.addEventListener("load", refresh, { once: true });

    // Page height changes without a resize (an archive opens, a filter hides cards):
    // re-measure triggers so reveals below fire at the right scroll position.
    let lastHeight = document.body.scrollHeight;
    let timer = 0;
    const ro = new ResizeObserver(() => {
      const h = document.body.scrollHeight;
      if (Math.abs(h - lastHeight) < 2) return;
      lastHeight = h;
      window.clearTimeout(timer);
      timer = window.setTimeout(refresh, 150);
    });
    ro.observe(document.body);

    return () => {
      cancelled = true;
      ro.disconnect();
      window.clearTimeout(timer);
      window.removeEventListener("load", refresh);
    };
  }, [ready]);
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const ready = useMotionLibReady();
  useRefreshOnLoad(ready);

  useEffect(() => {
    void loadMotionLib();
  }, []);

  useEffect(() => {
    // GSAP arrived, or Lenis mounted/unmounted → scroller behaviour changed.
    if (ready) ScrollTrigger.refresh();
  }, [reduced, ready]);

  // Lenis is mounted beside the page, never around it: toggling motion must not
  // remount the page tree (that would drop keyboard focus and component state).
  // The root instance is reachable everywhere through useLenis()'s root store.
  return (
    <>
      {!reduced && ready && <LenisLayer />}
      {children}
    </>
  );
}
