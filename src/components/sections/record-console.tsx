import { useLocale, useTranslations } from "next-intl";
import { statusLabel } from "@/lib/motion/status-labels";
import type { RecordStatus } from "@/lib/motion/status-labels";
import { Icon, type IconName } from "@/components/icons/icons";
import { ConsoleMotion } from "@/components/motion/console-motion";

/**
 * Hero visual (2026-12-16, replaces the node diagram): a small business-system window,
 * the kind of screen the owner builds. A new request (REC-001, the page's travelling
 * record) arrives at the top of the approvals inbox, and its route through workflow,
 * data, interface and review is laid out below it.
 *
 * - Illustrative records only: no figures or amounts. No sample-data chip (owner, 2026-12-16).
 * - One image to assistive tech (role="img" + label); the window is not interactive.
 * - Server-rendered complete: readable without JS and under reduced motion.
 * - md and up only; phones keep the header status strip (owner decision, 2026-12-15).
 * Hooks for ConsoleMotion: [data-console-window], [data-module], [data-row],
 * [data-record], [data-record-body], [data-stage], [data-stage-fill], [data-next].
 */
const modules: { icon: IconName; key: string; active?: boolean }[] = [
  { icon: "sales", key: "modSales" },
  { icon: "purchasing", key: "modPurchasing" },
  { icon: "inventory", key: "modInventory" },
  { icon: "manufacturing", key: "modManufacturing" },
  { icon: "approvals", key: "modApprovals", active: true },
];

const rows: { id: string; key: string; status: RecordStatus; record?: boolean }[] = [
  { id: "REC-001", key: "recNew", status: "Request", record: true },
  { id: "TR-064", key: "recTransfer", status: "In review" },
  { id: "PO-118", key: "recPurchase", status: "Delivered" },
];

const stages: { icon: IconName; key: string }[] = [
  { icon: "request", key: "nodeRequest" },
  { icon: "workflow", key: "nodeWorkflow" },
  { icon: "data", key: "nodeData" },
  { icon: "interface", key: "nodeInterface" },
  { icon: "review", key: "nodeReview" },
];

export function RecordConsole() {
  const t = useTranslations("UI");
  const locale = useLocale();
  return (
    <ConsoleMotion>
      <div
        role="img"
        aria-label={t("diagramTitle")}
        data-console=""
        className="relative pb-28 pe-6 [perspective:1400px] lg:pe-10"
      >
        {/* One image: the label above says it all; the window's text is not read twice. */}
        <div
          aria-hidden="true"
          data-console-window=""
          className="console-window relative rounded-2xl border border-ink-800 bg-ink-900/85 backdrop-blur-sm"
        >
          {/* Title bar: workspace path. (The sample-data chip was removed at the owner's request, 2026-12-16.) */}
          <div className="flex h-10 items-center justify-between gap-4 rounded-t-2xl border-b border-ink-800 bg-ink-950/60 px-4 font-mono text-[0.6875rem] uppercase tracking-[0.14em]">
            <span className="flex items-center gap-2 text-fg-muted">
              <Icon name="code" className="size-3.5" />
              <span>
                gaber.ahmed <span className="text-ink-700">/</span> {t("consoleWorkspace")}
              </span>
            </span>
          </div>

          <div className="grid grid-cols-[auto_1fr]">
            {/* Module rail: the ERP areas this kind of request touches. */}
            <ul className="flex flex-col gap-1 border-e border-ink-800 p-2 lg:p-3">
              {modules.map((m) => (
                <li
                  key={m.key}
                  data-module=""
                  className={`relative flex items-center gap-2.5 rounded-md px-2 py-2 text-xs ${
                    m.active ? "bg-signal-soft text-signal-text" : "text-fg-muted"
                  }`}
                >
                  {m.active && (
                    <span className="absolute inset-y-1.5 start-0 w-0.5 rounded-full bg-signal" />
                  )}
                  <Icon name={m.icon} className="size-4" />
                  <span className="hidden 2xl:inline">{t(m.key)}</span>
                </li>
              ))}
            </ul>

            <div className="min-w-0 p-4 lg:p-5">
              <p className="flex items-center justify-between font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-fg-muted">
                <span>{t("consoleInbox")}</span>
                <span className="text-signal-text">{t("modApprovals")}</span>
              </p>

              <ul className="mt-3 space-y-2">
                {rows.map((r) => (
                  <li
                    key={r.id}
                    data-row={r.record ? "new" : ""}
                  >
                    <div
                      className={`relative grid grid-cols-[auto_1fr_auto] items-center gap-3 overflow-hidden rounded-lg border px-3.5 py-3 ${
                        r.record
                          ? "console-record border-signal/60 bg-signal-soft"
                          : "border-ink-800 bg-ink-950/40"
                      }`}
                    >
                      {r.record && <span className="absolute inset-y-0 start-0 w-0.5 bg-signal" />}
                      <span
                        className={`font-mono text-[0.6875rem] tracking-[0.08em] ${
                          r.record ? "text-signal-text" : "text-fg-muted"
                        }`}
                      >
                        {r.id}
                      </span>
                      <span className={`truncate text-sm lg:text-[0.9375rem] ${r.record ? "text-fg" : "text-fg-muted"}`}>
                        {t(r.key)}
                      </span>
                      <span
                        className={`rounded-[4px] border px-2 py-0.5 font-mono text-[0.625rem] uppercase tracking-[0.12em] ${
                          r.record
                            ? "border-signal/60 text-signal-text"
                            : "border-ink-800 text-fg-muted"
                        }`}
                      >
                        {statusLabel(r.status, locale)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              {/* REC-001's route: five stages, the first one reached. */}
              <div className="mt-4 rounded-lg border border-ink-800 bg-ink-950/40 p-3 lg:p-4">
                <p className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-fg-muted">
                  {t("consoleRoute")} <span className="text-ink-700">·</span>{" "}
                  <span className="text-signal-text">REC-001</span>
                </p>
                <ol className="mt-3 grid grid-cols-5 gap-1.5">
                  {stages.map((s, i) => (
                    <li key={s.key} data-stage="" className="min-w-0">
                      <span className="relative block h-1 overflow-hidden rounded-full bg-ink-800">
                        {i === 0 && (
                          <span data-stage-fill="" className="absolute inset-0 rounded-full bg-signal" />
                        )}
                      </span>
                      <span
                        className={`mt-2.5 flex flex-col items-start gap-1.5 text-[0.6875rem] leading-tight ${
                          i === 0 ? "text-signal-text" : "text-fg-muted"
                        }`}
                      >
                        <Icon name={s.icon} className="size-3.5" />
                        <span className="max-w-full truncate">{t(s.key)}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          {/* The visitor's own request, lifted out of the inbox past the window's outer corner. This is
              the travelling record: it leaves the hero on the first scroll. */}
          <div
            data-record=""
            className="absolute top-[calc(100%-2.5rem)] -end-6 w-64 [transform:translateZ(60px)] lg:-end-10 lg:w-72"
          >
            <div
              data-record-body=""
              className="console-card rounded-xl border border-signal/60 bg-ink-850/95 p-4 backdrop-blur-md"
            >
              <div className="flex items-center justify-between gap-3 font-mono text-[0.6875rem] tracking-[0.1em]">
                <span className="text-signal-text">REC-001</span>
                <span className="rounded-[4px] border border-signal/60 bg-signal-soft px-2 py-0.5 uppercase tracking-[0.12em] text-signal-text">
                  {statusLabel("Request", locale)}
                </span>
              </div>
              <p className="mt-3 text-base font-medium text-fg">{t("recNew")}</p>
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 border-t border-ink-800 pt-3 text-xs">
                <dt className="text-fg-muted">{t("consoleFrom")}</dt>
                <dd className="text-fg">{t("consoleYou")}</dd>
              </dl>
              <p
                data-next=""
                className="mt-3 flex items-center gap-2 font-mono text-[0.6875rem] tracking-[0.08em] text-fg-muted"
              >
                <span className="inline-block text-signal-text rtl:-scale-x-100">→</span>
                {t("consoleNext", { stage: t("nodeWorkflow") })}
                <span className="console-caret h-3.5 w-1.5 bg-signal-text/80" />
              </p>
            </div>
          </div>
        </div>
      </div>
    </ConsoleMotion>
  );
}
