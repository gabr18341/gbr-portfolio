"use client";

/**
 * Staggered reveal for lists of cards (phase 4.3).
 * Children mark themselves with `data-reveal-item`; items that enter together
 * are revealed together with a short stagger (ScrollTrigger.batch).
 * Pre-hiding, no-JS and reduced-motion behaviour match <Reveal>: items are only
 * hidden when JS runs and motion is allowed, with the same 3s CSS safety net.
 */
import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, ScrollTrigger, motionLibReady } from "@/lib/motion/gsap";
import { useMotion } from "@/lib/motion/use-motion";
import { duration, ease, revealStart, stagger } from "@/lib/motion/tokens";

type Props = {
  children: ReactNode;
  as?: ElementType;
  id?: string;
  className?: string;
};

export function RevealBatch({ children, as: Tag = "div", id, className }: Props) {
  const ref = useRef<HTMLElement>(null);

  useMotion(ref, ({ reduce }) => {
    const items = gsap.utils.toArray<HTMLElement>("[data-reveal-item]", ref.current);
    items.forEach((item) => item.setAttribute("data-revealed", ""));
    if (reduce || items.length === 0) return;

    batchReveal(items);
  });

  return (
    <Tag ref={ref} id={id} className={className}>
      {children}
    </Tag>
  );
}

/** Reveal items in batches as they enter (shared with scenes that only batch on phones). */
export function batchReveal(items: HTMLElement[]) {
  gsap.set(items, { y: 40, opacity: 0 });
  ScrollTrigger.batch(items, {
    start: revealStart,
    once: true,
    onEnter: (entered) => {
      const batch = entered.filter((el) => !el.hasAttribute("data-settled"));
      if (batch.length === 0) return;
      gsap.to(batch, {
        y: 0,
        opacity: 1,
        duration: duration.reveal,
        ease: ease.outStrong,
        stagger: stagger.cards,
        overwrite: true,
      });
    },
  });
}

/**
 * Show items at their final state now and keep their entrance from running later
 * (a filter is a deliberate choice: what it shows must not wait for a scroll reveal,
 * and a late reveal would interrupt the Flip moving it).
 */
export function settleReveal(items: HTMLElement[]) {
  for (const el of items) el.setAttribute("data-settled", "");
  if (motionLibReady()) gsap.set(items, { opacity: 1, y: 0 });
}
