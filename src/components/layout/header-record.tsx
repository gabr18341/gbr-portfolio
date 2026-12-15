"use client";

/**
 * Phones only (phase 5.7): the record's current status in a slim strip under the header,
 * standing in for the flow-segment cards that desktop shows.
 * Decorative (aria-hidden): every section states its own content. Its height is part of
 * --status-strip, so anchored headings and focused elements land below it.
 */
import { useClientLocale as useLocale } from "@/i18n/client-text";
import { RECORD_ID, statusCells, statusLabel, useRecordStatus } from "@/lib/motion/record";
import { StatusMorph } from "@/components/motion/status-morph";

export function HeaderRecord() {
  const status = useRecordStatus();
  const locale = useLocale();
  return (
    <div
      aria-hidden="true"
      data-header-record=""
      className="js-only border-t border-ink-800/60 md:hidden"
    >
      <div className="flex h-[var(--status-strip)] items-center justify-between px-5 font-mono text-[0.6875rem] uppercase tracking-[0.12em]">
        <span className="text-fg-muted">{RECORD_ID}</span>
        <StatusMorph
          value={statusLabel(status, locale)}
          cells={statusCells(locale)}
          align="end"
          className="text-signal-text"
        />
      </div>
    </div>
  );
}
