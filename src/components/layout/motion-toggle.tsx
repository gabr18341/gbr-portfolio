"use client";

import { useId } from "react";
import { setReducedMotion, useReducedMotion } from "@/lib/motion/motion-prefs";

type Props = { label: string; labelOn: string; hint: string };

export function MotionToggle({ label, labelOn, hint }: Props) {
  const reduced = useReducedMotion();
  const hintId = useId();

  return (
    <button
      type="button"
      aria-pressed={reduced}
      aria-describedby={hintId}
      onClick={() => setReducedMotion(!reduced)}
      data-testid="motion-toggle"
      className="inline-flex min-h-11 min-w-11 shrink-0 justify-center items-center gap-2 rounded-pill border border-ink-800 px-3 font-mono text-xs text-fg-muted transition-colors duration-[var(--duration-hover)] hover:border-ink-700 hover:text-fg "
    >
      <span
        aria-hidden="true"
        className={`relative inline-flex h-4 w-7 rounded-[4px] border transition-colors ${
          reduced ? "border-signal bg-signal-soft" : "border-ink-700"
        }`}
      >
        <span
          className={`absolute top-1/2 size-2.5 -translate-y-1/2 rounded-[2px] transition-[inset-inline-start] ${
            reduced ? "start-[0.85rem] bg-signal" : "start-0.5 bg-fg-muted"
          }`}
        />
      </span>
      <span className="sr-only sm:not-sr-only">
        {reduced ? labelOn : label}
      </span>
      <span id={hintId} className="sr-only">
        {hint}
      </span>
    </button>
  );
}
