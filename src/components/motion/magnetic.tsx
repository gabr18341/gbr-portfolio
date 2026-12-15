"use client";

/**
 * Light magnetic pull for primary calls to action (phase 4.6).
 * Fine pointers only (mouse/trackpad) and never under reduced motion.
 * Moves the wrapper with transforms via quickTo, capped at `max` px.
 */
import { useRef, type ReactNode } from "react";
import { gsap } from "@/lib/motion/gsap";
import { useMotion } from "@/lib/motion/use-motion";
import { ease } from "@/lib/motion/tokens";

export function Magnetic({
  children,
  strength = 0.25,
  max = 10,
  className = "",
}: {
  children: ReactNode;
  strength?: number;
  max?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useMotion(ref, ({ reduce, finePointer }) => {
    const el = ref.current;
    if (!el || reduce || !finePointer) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: ease.out });
    const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: ease.out });
    const clamp = gsap.utils.clamp(-max, max);

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo(clamp((e.clientX - (r.left + r.width / 2)) * strength));
      yTo(clamp((e.clientY - (r.top + r.height / 2)) * strength));
    };
    const leave = () => {
      xTo(0);
      yTo(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      gsap.set(el, { clearProps: "transform" });
    };
  });

  return (
    <span ref={ref} data-magnetic="" className={`inline-flex ${className}`}>
      {children}
    </span>
  );
}
