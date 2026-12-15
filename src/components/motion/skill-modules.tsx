"use client";

/**
 * Skill modules (phase 6.7): each module's icon draws itself once as it enters
 * (DrawSVG on the icon's [data-draw] paths), and with a fine pointer a light runs along
 * the card's edge under the cursor (CSS [data-spotlight], position from --spot-x/y).
 * Reduced motion / no JS: icons drawn, no light. Touch: no pointer listeners.
 */
import { useRef, type ReactNode } from "react";
import { gsap } from "@/lib/motion/gsap";
import { useMotion } from "@/lib/motion/use-motion";
import { ease, revealStart } from "@/lib/motion/tokens";

export function SkillModules({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useMotion(ref, ({ reduce, finePointer }) => {
    const el = ref.current;
    if (!el || reduce) return;
    const cards = gsap.utils.toArray<HTMLElement>("[data-skill-group]", el);

    for (const card of cards) {
      const paths = card.querySelectorAll("svg [data-draw]");
      gsap.from(paths, {
        drawSVG: "0%",
        duration: 0.9,
        ease: ease.out,
        stagger: 0.12,
        delay: 0.2,
        scrollTrigger: { trigger: card, start: revealStart, once: true },
      });
    }

    if (!finePointer) return;
    const move = (e: PointerEvent) => {
      const card = (e.target as Element).closest<HTMLElement>("[data-spotlight]");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--spot-x", `${e.clientX - r.left}px`);
      card.style.setProperty("--spot-y", `${e.clientY - r.top}px`);
    };
    el.addEventListener("pointermove", move);
    el.setAttribute("data-spotlight-on", "");
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeAttribute("data-spotlight-on");
    };
  });

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
