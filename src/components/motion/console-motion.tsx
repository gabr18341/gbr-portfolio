"use client";

/**
 * Hero console opening (2026-12-16): the inbox settles, the new request REC-001 drops
 * in at the top, its route draws stage by stage and the first stage fills. Ends about
 * 1.15s after first paint (delay 0.2 + 0.95s), inside the 1.6s-after-LCP budget.
 * On the first scroll the record drifts down and fades: it leaves the hero, and the
 * first flow segment picks it up. With a mouse the window tilts a little toward the
 * pointer (under 4°). Reduced motion: the server-rendered final state, nothing moves.
 */
import { useRef, type ReactNode } from "react";
import { gsap } from "@/lib/motion/gsap";
import { useMotion } from "@/lib/motion/use-motion";
import { dirSign } from "@/lib/motion/dir";
import { ease, scrub } from "@/lib/motion/tokens";

const TILT = 3.5;

export function ConsoleMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useMotion(ref, ({ reduce, finePointer }) => {
    const el = ref.current;
    if (!el || reduce || el.getBoundingClientRect().width === 0) return;
    const dir = dirSign(el);
    const q = <T extends Element>(s: string) => [...el.querySelectorAll<T>(s)];
    const win = el.querySelector<HTMLElement>("[data-console-window]");
    const record = el.querySelector("[data-record]");
    const body = el.querySelector("[data-record-body]");
    const others = q('[data-row=""]');
    const newRow = el.querySelector('[data-row="new"]');
    const bars = q("[data-stage] > span:first-child");
    const fill = el.querySelector("[data-stage-fill]");
    const origin = dir === 1 ? "0% 50%" : "100% 50%";

    const tl = gsap.timeline({
      delay: 0.2,
      onComplete: () => {
        el.setAttribute("data-opened", "");
        performance.mark("hero-opened"); // e2e: opening must end ≤ 1.6s after LCP
      },
    });
    tl.from(q("[data-module]"), { opacity: 0, x: -10 * dir, duration: 0.45, ease: ease.out, stagger: 0.05 }, 0)
      .from(others, { opacity: 0, y: 10, duration: 0.5, ease: ease.out, stagger: 0.08 }, 0.1);
    if (newRow) {
      tl.from(newRow, { opacity: 0, y: -16, duration: 0.5, ease: ease.expo }, 0.25)
        // The rows below make room: a short nudge, so the arrival reads as "new on top".
        .from(others, { y: -8, duration: 0.5, ease: ease.expo }, 0.25);
    }
    // Then the request lifts out of the inbox toward the reader.
    if (body) tl.from(body, { opacity: 0, y: -40, x: 30 * dir, scale: 0.92, duration: 0.55, ease: ease.expo }, 0.4);
    tl.from(bars, { scaleX: 0, transformOrigin: origin, duration: 0.4, ease: ease.out, stagger: 0.06 }, 0.45);
    if (fill) tl.from(fill, { scaleX: 0, transformOrigin: origin, duration: 0.35, ease: ease.outStrong }, 0.75);
    tl.from(el.querySelector("[data-next]"), { opacity: 0, x: -8 * dir, duration: 0.35, ease: ease.out }, 0.8);

    // Leaving: drift (inner layer) and fade (outer layer), so neither shares a property
    // with the arrival tween on the same element.
    if (body && record) {
      const leave = { trigger: el.closest("section") ?? el, start: "top top", end: "bottom 30%", scrub: scrub.default };
      gsap.to(body, { y: 40, ease: "none", scrollTrigger: leave });
      gsap.to(record, { opacity: 0, ease: "none", scrollTrigger: { ...leave } });
    }

    if (!finePointer || !win) return;
    const section = el.closest("section") ?? el;
    const rx = gsap.quickTo(win, "rotationX", { duration: 0.8, ease: ease.out });
    const ry = gsap.quickTo(win, "rotationY", { duration: 0.8, ease: ease.out });
    const move = (e: PointerEvent) => {
      const r = win.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width * 1.5)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height * 1.5)));
      ry(nx * TILT);
      rx(-ny * TILT);
    };
    const reset = () => {
      rx(0);
      ry(0);
    };
    section.addEventListener("pointermove", move as EventListener);
    section.addEventListener("pointerleave", reset);
    return () => {
      section.removeEventListener("pointermove", move as EventListener);
      section.removeEventListener("pointerleave", reset);
      gsap.set(win, { clearProps: "transform" });
    };
  });

  return (
    <div ref={ref} data-console-motion="">
      {children}
    </div>
  );
}
