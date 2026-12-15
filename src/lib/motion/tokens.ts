/**
 * Motion tokens — single source of truth for GSAP timings.
 * Cinematic restraint: no bounce/elastic; transforms, opacity and short clip-paths only.
 * CSS equivalents live in globals.css (@theme).
 */
export const ease = {
  out: "power3.out",
  outStrong: "power4.out",
  expo: "expo.out",
  inOut: "expo.inOut",
  linear: "none",
} as const;

export const duration = {
  hover: 0.45, // 0.35–0.6
  reveal: 0.9, // 0.75–1.1
  revealLong: 1.1,
  fast: 0.3,
} as const;

export const stagger = {
  words: 0.05, // 0.035–0.07
  lines: 0.11, // 0.08–0.14
  cards: 0.08, // 0.06–0.1
} as const;

export const scrub = {
  soft: 0.8,
  default: 1,
  cinematic: 1.3, // 0.8–1.4
} as const;

/** Where scroll reveals start. */
export const revealStart = "top 82%";

/** Breakpoint at which pinned scenes are allowed (below = no pinning). */
export const pinMinWidth = 768;
