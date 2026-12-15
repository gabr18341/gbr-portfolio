"use client";

/**
 * Reduced-motion preference = system setting, overridable by the on-site toggle.
 * Stored in localStorage under STORAGE_KEY as "reduce" | "full" (absent = follow system).
 * The inline head script (see motionBootScript) applies `html.reduced-motion` before
 * first paint; this module keeps it in sync afterwards.
 */
import { useSyncExternalStore } from "react";

export const STORAGE_KEY = "gbr-motion";
const CLASS = "reduced-motion";
const QUERY = "(prefers-reduced-motion: reduce)";

/** Runs in <head> before paint. Keep it tiny and dependency-free. */
export const motionBootScript = `(function(){var d=document.documentElement;d.classList.add('js');try{var p=localStorage.getItem('${STORAGE_KEY}');if(p==='reduce'||(p!=='full'&&matchMedia('${QUERY}').matches))d.classList.add('${CLASS}')}catch(e){}})();`;

type Listener = () => void;
const listeners = new Set<Listener>();

function stored(): "reduce" | "full" | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "reduce" || v === "full" ? v : null;
  } catch {
    return null;
  }
}

function compute(): boolean {
  const pref = stored();
  if (pref) return pref === "reduce";
  return window.matchMedia(QUERY).matches;
}

function apply() {
  document.documentElement.classList.toggle(CLASS, compute());
  listeners.forEach((l) => l());
}

let mql: MediaQueryList | null = null;

function subscribe(listener: Listener) {
  listeners.add(listener);
  if (!mql) {
    mql = window.matchMedia(QUERY);
    mql.addEventListener("change", apply);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && mql) {
      mql.removeEventListener("change", apply);
      mql = null;
    }
  };
}

function getSnapshot() {
  return document.documentElement.classList.contains(CLASS);
}

/** Server and first hydration render assume full motion; the client corrects it. */
function getServerSnapshot() {
  return false;
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function setReducedMotion(reduce: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, reduce ? "reduce" : "full");
  } catch {
    /* private mode — class still toggles for this visit */
  }
  apply();
}

/** Non-reactive read, for use inside GSAP callbacks. */
export function isReducedMotion(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.classList.contains(CLASS);
}
