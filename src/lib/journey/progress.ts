"use client";

/** The stop the visitor is at, shared by the route, the phone strip and the record. */
import { useSyncExternalStore } from "react";

let stop = 0;
const listeners = new Set<() => void>();

export function setJourneyStop(next: number) {
  if (next === stop) return;
  stop = next;
  listeners.forEach((l) => l());
}

export function useJourneyStop() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => stop,
    () => 0,
  );
}
