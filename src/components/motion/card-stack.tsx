"use client";

/**
 * Stacked case-study cards (phase 6.2). Cards marked [data-stack-card] stick under the
 * header (CSS, globals.css) and each one is quietened as the next slides over it.
 * Sticky needs every ancestor to be overflow visible or clip, never hidden/auto.
 * Phones, short screens, cards taller than the screen, reduced motion and no JS:
 * plain consecutive cards. Re-checked on every resize (useMotion re-runs on breakpoints;
 * ScrollTrigger refresh re-reads positions).
 */
import { useRef, type ReactNode } from "react";
import { gsap } from "@/lib/motion/gsap";
import { useMotion } from "@/lib/motion/use-motion";
import { scrub } from "@/lib/motion/tokens";
import { batchReveal } from "./reveal-batch";

/** Same condition as the sticky CSS. */
export const STACK_QUERY = "(min-width: 768px) and (min-height: 720px)";

export function CardStack({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useMotion(ref, ({ reduce }) => {
    const cards = gsap.utils.toArray<HTMLElement>("[data-stack-card]", ref.current);
    cards.forEach((c) => c.setAttribute("data-revealed", ""));
    if (reduce || cards.length === 0) return;
    const el = ref.current!;
    const top = (i: number) => parseFloat(getComputedStyle(document.documentElement).fontSize) * (4.5 + 1.5 + i);
    const fits = cards.every((c, i) => c.offsetHeight + top(i) + 24 <= window.innerHeight);
    if (!window.matchMedia(STACK_QUERY).matches || !fits) {
      batchReveal(cards);
      return;
    }
    el.setAttribute("data-stacked", "");
    cards.slice(0, -1).forEach((card, i) => {
      const next = cards[i + 1];
      const dim = card.querySelector("[data-dim]");
      gsap
        .timeline({
          defaults: { ease: "none" },
          // Only while the next card actually slides over this one (they overlap from ~half the screen).
          scrollTrigger: { trigger: next, start: "top 55%", end: "top 20%", scrub: scrub.default },
        })
        .to(card, { scale: 0.965, transformOrigin: "50% 0%" }, 0)
        .to(dim, { opacity: 0.5 }, 0);
    });
    return () => el.removeAttribute("data-stacked");
  });

  return (
    <div ref={ref} data-card-stack="" className={className}>
      {children}
    </div>
  );
}
