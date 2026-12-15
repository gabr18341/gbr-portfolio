/**
 * Direction helpers for horizontal motion.
 * Every x / xPercent / skewX / directional rotation must be multiplied by dirSign()
 * so the motion mirrors in RTL (Arabic, phase 9).
 */
export type Direction = "ltr" | "rtl";

export function getDirection(el: Element | null = null): Direction {
  if (typeof document === "undefined") return "ltr";
  const node = el ?? document.documentElement;
  return getComputedStyle(node).direction === "rtl" ? "rtl" : "ltr";
}

/** 1 in LTR, -1 in RTL. */
export function dirSign(el: Element | null = null): 1 | -1 {
  return getDirection(el) === "rtl" ? -1 : 1;
}
