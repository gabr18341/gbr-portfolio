/**
 * Record statuses and their words in each language. Plain module (no "use client"), so
 * server components can label a status too.
 */
export const RECORD_ID = "REC-001";

export const recordStatuses = [
  "Request",
  "Understood",
  "Connected",
  "Validated",
  "In review",
  "Reviewed",
  "Delivered",
  "Ready to discuss",
] as const;

export type RecordStatus = (typeof recordStatuses)[number];

/** What each status reads as. The English words are also the identifiers. */
export const statusLabels: Record<"en" | "ar", Record<RecordStatus, string>> = {
  en: Object.fromEntries(recordStatuses.map((s) => [s, s])) as Record<RecordStatus, string>,
  ar: {
    Request: "طلب",
    Understood: "تم الفهم",
    Connected: "تم الربط",
    Validated: "تم التحقق",
    "In review": "قيد المراجعة",
    Reviewed: "تمت المراجعة",
    Delivered: "تم التسليم",
    "Ready to discuss": "جاهز للنقاش",
  },
};

function labels(locale: string) {
  return statusLabels[locale as "en" | "ar"] ?? statusLabels.en;
}

/** The label for a status in a locale (unknown strings pass through). */
export function statusLabel(status: string, locale: string): string {
  return labels(locale)[status as RecordStatus] ?? status;
}

/** Widest status in a locale, in characters: StatusMorph keeps this fixed width. */
export function statusCells(locale: string): number {
  return Math.max(...Object.values(labels(locale)).map((s) => s.length));
}

/** English width, for callers without a locale. */
export const STATUS_CELLS = statusCells("en");
