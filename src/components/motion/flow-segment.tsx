"use client";

/**
 * One leg of the record's journey (phase 5.6), drawn along the top border of a section.
 *
 * Never one path for the whole page: each section owns its segment and its own
 * ScrollTrigger, so heights, re-wrapping and resizes only need refresh().
 * Legs alternate direction (forward = inline-start → inline-end), so the record leaves
 * one border at the side where the next one picks it up. Straight legs grow with scaleX.
 *
 * - The record changes status halfway along the leg (StatusMorph).
 * - Phones: the line is drawn; the record itself lives in the header badge.
 * - Server HTML / reduced motion: line fully drawn, record parked at the end with the
 *   new status.
 * Place it as the first child of a `relative` section with the standard padding
 * (px-5 md:px-8, content max-w-7xl): the leg spans the content width.
 */
import { useRef, useState } from "react";
import { gsap } from "@/lib/motion/gsap";
import { useMotion } from "@/lib/motion/use-motion";
import { dirSign } from "@/lib/motion/dir";
import { scrub } from "@/lib/motion/tokens";
import type { RecordStatus } from "@/lib/motion/record";
import { RecordToken } from "./record-token";

type Props = { from: RecordStatus; to: RecordStatus; reverse?: boolean };

export function FlowSegment({ from, to, reverse = false }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const token = useRef<HTMLSpanElement>(null);
  const [status, setStatus] = useState<RecordStatus>(to);

  useMotion(root, ({ reduce }) => {
    const el = root.current;
    const tok = token.current;
    const line = el?.querySelector<HTMLElement>("[data-flow-line]");
    const section = el?.closest("section");
    if (!el || !tok || !line || !section) return;
    if (reduce) {
      setStatus(to);
      return;
    }

    // Distance from the start of the leg to the token's resting place at its end.
    const startX = () => (reverse ? 1 : -1) * dirSign(el) * Math.max(0, el.clientWidth - tok.offsetWidth);

    // A straight line grows from where the leg starts (scaleX: cheaper and exact,
    // where a stretched SVG would distort DrawSVG's dash lengths).
    const fromInlineStart = !reverse === (dirSign(el) === 1);
    gsap.set(line, { transformOrigin: fromInlineStart ? "0% 50%" : "100% 50%" });

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      // Follows the (scrubbed) animation, so the label changes where the record is.
      onUpdate: () => setStatus(tl.progress() >= 0.5 ? to : from),
      scrollTrigger: {
        trigger: section,
        start: "top 88%",
        end: "top 22%",
        scrub: scrub.default,
        invalidateOnRefresh: true,
      },
    });
    tl.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0)
      .fromTo(tok, { x: startX }, { x: 0, duration: 1 }, 0)
      .fromTo(tok, { opacity: 0 }, { opacity: 1, duration: 0.08 }, 0);
    setStatus(from);
  });

  return (
    <div
      ref={root}
      data-flow-segment={`${from}->${to}`}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-5 top-0 z-10 md:inset-x-[max(2rem,calc((100%_-_80rem)/2))]"
    >
      <span data-flow-line="" className="absolute inset-x-0 -top-px block h-[1.5px] bg-signal" />
      <span className={`absolute top-0 hidden -translate-y-1/2 md:block ${reverse ? "start-0" : "end-0"}`}>
        <RecordToken ref={token} status={status} decorative />
      </span>
    </div>
  );
}
