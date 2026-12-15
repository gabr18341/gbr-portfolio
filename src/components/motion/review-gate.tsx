"use client";

/**
 * "Review before action" (phase 6.3): the record runs up to a review gate, stops,
 * turns from "In review" to "Reviewed", and only then passes through.
 * Server HTML, reduced motion and phones show the end state in words: the gate open,
 * the record past it, "Reviewed".
 */
import { useRef, useState } from "react";
import { gsap } from "@/lib/motion/gsap";
import { useMotion } from "@/lib/motion/use-motion";
import { dirSign } from "@/lib/motion/dir";
import { scrub } from "@/lib/motion/tokens";
import { RecordToken } from "./record-token";

const GATE_AT = 0.55; // gate position along the track (fraction of its width)

export function ReviewGate({ label }: { label: string }) {
  const root = useRef<HTMLDivElement>(null);
  const token = useRef<HTMLSpanElement>(null);
  const [status, setStatus] = useState("Reviewed");

  useMotion(root, ({ reduce, isDesktop }) => {
    const el = root.current;
    const tok = token.current;
    const gate = el?.querySelector<HTMLElement>("[data-gate-bar]");
    const card = el?.closest("article");
    if (!el || !tok || !gate || !card) return;
    if (reduce || !isDesktop) {
      setStatus("Reviewed");
      el.setAttribute("data-open", "");
      return;
    }
    const sign = dirSign(el);
    // The token rests at the inline end of the track; offsets are measured back from there.
    const rest = () => el.clientWidth - tok.offsetWidth;
    const atStart = () => -sign * rest();
    const beforeGate = () => -sign * (rest() - (el.clientWidth * GATE_AT - tok.offsetWidth - 12));

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      onUpdate: () => {
        const t = tl.progress();
        setStatus(t >= 0.5 ? "Reviewed" : "In review");
        el.toggleAttribute("data-open", t >= 0.6);
      },
      scrollTrigger: { trigger: card, start: "top 80%", end: "top 30%", scrub: scrub.default, invalidateOnRefresh: true },
    });
    tl.fromTo(tok, { x: atStart }, { x: beforeGate, duration: 0.45 }, 0)
      .to({}, { duration: 0.15 }, 0.45) // held at the gate while it is reviewed
      .to(tok, { x: 0, duration: 0.4 }, 0.6);
    setStatus("In review");
    el.removeAttribute("data-open");
  });

  return (
    <div
      ref={root}
      data-review-gate=""
      data-open=""
      aria-hidden="true"
      className="group/gate relative mt-8 h-14"
    >
      <span className="absolute inset-x-0 top-1/2 h-px bg-ink-700" />
      <span
        data-gate-bar=""
        style={{ insetInlineStart: `${GATE_AT * 100}%` }}
        className="absolute inset-y-0 flex w-px flex-col items-center bg-ink-700 transition-colors duration-[var(--duration-hover)] group-data-open/gate:bg-signal"
      >
        <span className="absolute -top-5 whitespace-nowrap font-mono text-[0.625rem] uppercase tracking-[0.14em] text-fg-muted">
          {label}
        </span>
      </span>
      <span className="absolute end-0 top-1/2 block -translate-y-1/2">
        <RecordToken ref={token} status={status} decorative />
      </span>
    </div>
  );
}
