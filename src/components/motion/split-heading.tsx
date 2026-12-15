"use client";

/**
 * Section heading revealed line by line from behind a mask (phase 4.1).
 * - Splits into lines only, never characters, so Arabic shaping and
 *   letter joins stay intact when the Arabic locale arrives.
 * - autoSplit re-splits after font loading and resizes; the returned tween
 *   keeps its progress across re-splits.
 * - aria "auto": SplitText puts the full text in aria-label and hides the
 *   line wrappers from assistive tech.
 * - Reduced motion: no split at all; the heading renders as plain text.
 * Never use for the hero h1 (LCP element).
 */
import { Fragment, useRef } from "react";
import { gsap, SplitText } from "@/lib/motion/gsap";
import { useMotion } from "@/lib/motion/use-motion";
import { duration, ease, revealStart, stagger } from "@/lib/motion/tokens";

type Props = {
  id: string;
  /** One entry per intended line; joined with <br> (lines may still wrap further). */
  lines: readonly string[];
  className?: string;
};

export function SplitHeading({ id, lines, className }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);

  useMotion(ref, ({ reduce }) => {
    const el = ref.current;
    if (!el) return;
    el.setAttribute("data-revealed", "");
    if (reduce) return;

    const split = SplitText.create(el, {
      type: "lines",
      mask: "lines",
      linesClass: "split-line",
      autoSplit: true,
      aria: "auto",
      onSplit(self) {
        return gsap.from(self.lines, {
          yPercent: 110,
          duration: duration.revealLong,
          ease: ease.expo,
          stagger: stagger.lines,
          scrollTrigger: { trigger: el, start: revealStart, once: true },
        });
      },
    });
    return () => split.revert();
  });

  return (
    <h2 ref={ref} id={id} data-reveal="" className={className}>
      {lines.map((line, i) => (
        <Fragment key={line}>
          {line}
          {/* The space keeps words apart in textContent (SplitText's aria-label). */}
          {i < lines.length - 1 && (
            <>
              {" "}
              <br />
            </>
          )}
        </Fragment>
      ))}
    </h2>
  );
}
