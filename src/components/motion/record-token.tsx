"use client";

/**
 * The record card itself: "REC-001 · <STATUS>" in a squared chip (no dots).
 * Its status label morphs (StatusMorph) and keeps a fixed width.
 */
import { forwardRef, type CSSProperties } from "react";
import { useClientLocale as useLocale } from "@/i18n/client-text";
import { RECORD_ID, statusCells, statusLabel } from "@/lib/motion/record";
import { StatusMorph } from "./status-morph";

type Props = {
  status: string;
  className?: string;
  style?: CSSProperties;
  /** Decorative copies (the same status is stated in text nearby) hide from assistive tech. */
  decorative?: boolean;
};

export const RecordToken = forwardRef<HTMLSpanElement, Props>(function RecordToken(
  { status, className = "", style, decorative = false },
  ref,
) {
  const locale = useLocale();
  return (
    <span
      ref={ref}
      data-record-token=""
      aria-hidden={decorative || undefined}
      style={style}
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-[6px] border border-signal bg-ink-850 px-2.5 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-fg shadow-[0_6px_24px_-8px_rgb(0_0_0/0.6)] ${className}`}
    >
      <span className="text-fg-muted">{RECORD_ID}</span>
      <span aria-hidden="true" className="h-3 w-px bg-ink-700" />
      <StatusMorph value={statusLabel(status, locale)} cells={statusCells(locale)} className="text-signal-text" />
    </span>
  );
});
