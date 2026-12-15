"use client";

/**
 * The case-study image frame grows to full width as it enters (phase 6.1).
 * Scale, never clip: the image's own "Concept preview" / sample-data labels and the
 * caption below it stay fully visible through the whole movement.
 * Phones and reduced motion: the frame simply sits at its final size.
 */
import { useRef, type ReactNode } from "react";
import { gsap } from "@/lib/motion/gsap";
import { useMotion } from "@/lib/motion/use-motion";
import { scrub } from "@/lib/motion/tokens";

export function ExpandFrame({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useMotion(ref, ({ reduce, isDesktop }) => {
    const el = ref.current;
    const frame = el?.firstElementChild;
    if (!el || !frame || reduce || !isDesktop) return;
    gsap.fromTo(
      frame,
      { scale: 0.82, transformOrigin: "50% 0%" },
      {
        scale: 1,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top 92%", end: "top 30%", scrub: scrub.default },
      },
    );
  });

  return (
    <div ref={ref} data-expand-frame="" className={className}>
      {children}
    </div>
  );
}
