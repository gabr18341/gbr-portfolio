"use client";

/**
 * The root Lenis instance and its bridge to GSAP's ticker (phase 4), in its own chunk
 * (phase 8.1): SmoothScroll mounts it only after GSAP has loaded and when motion is on.
 * Lenis moves the real window scroll, so no scrollerProxy is needed and pinType
 * "fixed" keeps working.
 */
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { ReactLenis, useLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import { gsap, ScrollTrigger } from "@/lib/motion/gsap";

function LenisGsapBridge() {
  const lenis = useLenis(ScrollTrigger.update);
  const pathname = usePathname();

  useEffect(() => {
    if (!lenis) return;
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
    };
  }, [lenis]);

  // Lenis caches the page height and re-measures it on a delay. Pins add scroll space
  // on every ScrollTrigger refresh, so re-measure right then: an anchor clicked soon
  // after load must not be capped at the old, shorter height.
  useEffect(() => {
    if (!lenis) return;
    const sync = () => lenis.resize();
    ScrollTrigger.addEventListener("refresh", sync);
    sync();
    return () => ScrollTrigger.removeEventListener("refresh", sync);
  }, [lenis]);

  // New route: start at the top. Only on a change of route, never when Lenis first
  // mounts: it mounts after GSAP has loaded, and the visitor may already be scrolling.
  const shownPath = useRef(pathname);
  useEffect(() => {
    if (!lenis || shownPath.current === pathname) return;
    shownPath.current = pathname;
    if (!window.location.hash) lenis.scrollTo(0, { immediate: true, force: true });
  }, [lenis, pathname]);

  return null;
}

export default function LenisLayer() {
  return (
    <>
      <ReactLenis
        root
        options={{
          autoRaf: false,
          lerp: 0.1,
          anchors: true, // honours html scroll-padding-top (header offset)
          stopInertiaOnNavigate: true,
        }}
      />
      <LenisGsapBridge />
    </>
  );
}
