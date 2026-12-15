"use client";

/**
 * The Traveling Record: one small record whose status follows the story down the page.
 * Statuses are stages, never metrics.
 *
 * Each section declares its station (<RecordStation>); whichever station spans the
 * reading line sets the current status. The mobile header badge reads it.
 */
import { useSyncExternalStore } from "react";
import {
  RECORD_ID,
  recordStatuses,
  statusLabels,
  statusLabel,
  statusCells,
  STATUS_CELLS,
  type RecordStatus,
} from "./status-labels";

export { RECORD_ID, recordStatuses, statusLabels, statusLabel, statusCells, STATUS_CELLS, type RecordStatus };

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
