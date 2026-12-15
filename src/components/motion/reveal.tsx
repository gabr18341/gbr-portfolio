"use client";

/**
 * Basic scroll reveal (foundation version; refined in phase 4.3).
 * - Opacity only (never visibility), so hidden content stays in the accessibility tree.
 * - Server HTML renders the content visible; `data-reveal` only hides it when
 *   JS runs and motion is allowed (see globals.css), with a 3s CSS safety net.
 * - Reduced motion: content is shown immediately, no tween.
 * Never wrap the hero headline (LCP element) in this.
 */
import { useRef, type ElementType, type ReactNode } from "react";
import { gsap } from "@/lib/motion/gsap";
import { useMotion } from "@/lib/motion/use-motion";
import { duration, ease, revealStart } from "@/lib/motion/tokens";

type Props = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** Vertical travel in px. */
  y?: number;
  delay?: number;
};

export function Reveal({ children, as: Tag = "div", className, y = 32, delay = 0 }: Props) {
  const ref = useRef<HTMLElement>(null);

  useMotion(ref, ({ reduce }) => {
    const el = ref.current;
    if (!el) return;
    el.setAttribute("data-revealed", "");

    if (reduce) {
      gsap.set(el, { clearProps: "all" });
      return;
    }

    gsap.fromTo(
      el,
      { y, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: duration.reveal,
        ease: ease.outStrong,
        delay,
        scrollTrigger: { trigger: el, start: revealStart, once: true },
      },
    );
  });

  return (
    <Tag ref={ref} data-reveal="" className={className}>
      {children}
    </Tag>
  );
}
