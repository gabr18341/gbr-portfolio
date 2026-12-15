"use client";

/**
 * Hero opening (phase 5.2): edges draw from Request, then the record is born there;
 * on the first scroll it drifts toward the next section, where the first flow segment
 * picks it up. Ends ≤ 1.6s after first paint (delay 0.35 + edges + record ≈ 1.4s).
 * The SVGs are server-rendered complete; reduced motion leaves them as they are.
 */
import { useRef, type ReactNode } from "react";
import { gsap } from "@/lib/motion/gsap";
import { useMotion } from "@/lib/motion/use-motion";
import { ease, scrub } from "@/lib/motion/tokens";

export function DiagramMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useMotion(ref, ({ reduce }) => {
    const el = ref.current;
    if (!el || reduce) return;

    // Only the layout on screen (the other is display: none).
    const svg = [...el.querySelectorAll<SVGSVGElement>("[data-diagram]")].find((s) => s.getBoundingClientRect().width > 0);
    if (!svg) return;
    const edges = svg.querySelectorAll("[data-edge]");
    const dashed = svg.querySelector("[data-edge-dashed]");
    const record = svg.querySelector("[data-record]");
    const body = svg.querySelector("[data-record-body]");

    const tl = gsap.timeline({
      delay: 0.35,
      onComplete: () => {
        el.setAttribute("data-opened", "");
        performance.mark("hero-opened"); // e2e: opening must end ≤ 1.6s after LCP
      },
    });
    tl.from(edges, { drawSVG: "0%", duration: 0.6, ease: ease.out, stagger: 0.08 });
    if (dashed) tl.from(dashed, { opacity: 0, duration: 0.4, ease: ease.out }, 0.4);
    if (body) {
      tl.from(body, { opacity: 0, scale: 0.6, transformOrigin: "50% 50%", duration: 0.5, ease: ease.expo }, 0.55);
      // Leaving: a short drift (inner layer) and a fade (outer layer), so neither tween
      // shares a property with the birth tween. Short enough to clear every node.
      const leave = {
        trigger: el.closest("section") ?? el,
        start: "top top",
        end: "bottom 30%",
        scrub: scrub.default,
      };
      gsap.to(body, { y: 20, ease: "none", scrollTrigger: leave });
      if (record) gsap.to(record, { opacity: 0, ease: "none", scrollTrigger: { ...leave } });
    }
  });

  return (
    <div ref={ref} data-diagram-motion="">
      {children}
    </div>
  );
}
