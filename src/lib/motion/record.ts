"use client";

/**
 * The Traveling Record: one small record whose status follows the story down the page.
 * Statuses are stages, never metrics.
 *
 * Each section declares its station (<RecordStation>); whichever station spans the
 * reading line sets the current status. The mobile header badge reads it.
 */
import { useSyncExternalStore } from "react";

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

/** Widest status, in characters: StatusMorph keeps this fixed width. */
export const STATUS_CELLS = Math.max(...recordStatuses.map((s) => s.length));

let current: RecordStatus = "Request";
const listeners = new Set<() => void>();

export function setRecordStatus(status: RecordStatus) {
  if (status === current) return;
  current = status;
  listeners.forEach((l) => l());
}

export function useRecordStatus(): RecordStatus {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
    () => "Request",
  );
}
