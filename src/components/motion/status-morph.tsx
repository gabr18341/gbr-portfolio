"use client";

/**
 * Status label that changes by "leftovers" (phase 5.3): letters shared by the old and
 * new word slide to their new place, the others leave upward and arrive from below.
 *
 * - Fixed width: monospaced cells, sized for the widest status, so the container
 *   never changes width while the text changes.
 * - Arabic text is never split (letters must stay joined): it crossfades instead.
 * - The visible letters are aria-hidden; one plain copy of the value is read instead.
 *   Not a live region: the status changes with scrolling and must not chatter.
 * - Reduced motion: the text swaps with no animation.
 */
import { useLayoutEffect, useRef } from "react";
import { gsap, motionLibReady } from "@/lib/motion/gsap";
import { useReducedMotion } from "@/lib/motion/motion-prefs";
import { ease } from "@/lib/motion/tokens";

const ARABIC = /[؀-ۿ]/;
const DURATION = 0.5;

/** Longest common subsequence: pairs of [oldIndex, newIndex] for letters that stay. */
function sharedLetters(a: string, b: string): [number, number][] {
  const A = a.toUpperCase();
  const B = b.toUpperCase();
  const dp = Array.from({ length: A.length + 1 }, () => new Array<number>(B.length + 1).fill(0));
  for (let i = A.length - 1; i >= 0; i--)
    for (let j = B.length - 1; j >= 0; j--)
      dp[i][j] = A[i] === B[j] && A[i] !== " " ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const pairs: [number, number][] = [];
  let i = 0;
  let j = 0;
  while (i < A.length && j < B.length) {
    if (A[i] === B[j] && A[i] !== " ") {
      pairs.push([i, j]);
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  return pairs;
}

export function StatusMorph({
  value,
  cells,
  align = "start",
  className = "",
}: {
  value: string;
  cells: number;
  /** "end" right-aligns the letters inside the fixed width (e.g. against an edge). */
  align?: "start" | "end";
  className?: string;
}) {
  const reduced = useReducedMotion();
  const live = useRef<HTMLSpanElement>(null);
  const ghost = useRef<HTMLSpanElement>(null);
  const previous = useRef(value);

  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = value;
    const liveEl = live.current;
    const ghostEl = ghost.current;
    if (!liveEl || !ghostEl || from === value || reduced) return;
    // The status can change before GSAP arrives (a page opened at an anchor): just swap.
    if (!motionLibReady()) return;

    const letters = Array.from(liveEl.children) as HTMLElement[];
    gsap.killTweensOf(letters);
    ghostEl.replaceChildren();

    if (ARABIC.test(from) || ARABIC.test(value)) {
      gsap.fromTo(liveEl, { opacity: 0 }, { opacity: 1, duration: DURATION, ease: ease.out });
      return;
    }

    const cell = letters[0]?.getBoundingClientRect().width || 8;
    // Cell offset of each word inside the fixed width.
    const shiftFrom = align === "end" ? cells - from.length : 0;
    const shiftTo = align === "end" ? cells - value.length : 0;
    const pairs = sharedLetters(from, value);
    const keptNew = new Map(pairs.map(([o, n]) => [n, o]));
    const keptOld = new Set(pairs.map(([o]) => o));

    letters.forEach((letter, n) => {
      const o = keptNew.get(n);
      if (o !== undefined) {
        gsap.fromTo(letter, { x: (o + shiftFrom - (n + shiftTo)) * cell, y: 0, opacity: 1 }, { x: 0, duration: DURATION, ease: ease.out });
      } else {
        gsap.fromTo(
          letter,
          { yPercent: 100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: DURATION, ease: ease.out, delay: 0.08 },
        );
      }
    });

    // Leaving letters: drawn once more where they were, then lifted out.
    [...from].forEach((ch, o) => {
      if (keptOld.has(o) || ch === " ") return;
      const span = document.createElement("span");
      span.textContent = ch;
      span.className = "status-morph-ghost";
      span.style.transform = `translateX(${(o + shiftFrom) * cell}px)`;
      ghostEl.appendChild(span);
      gsap.to(span, {
        yPercent: -100,
        opacity: 0,
        duration: DURATION * 0.8,
        ease: ease.out,
        onComplete: () => span.remove(),
      });
    });
  }, [value, reduced, align, cells]);

  const arabic = ARABIC.test(value);
  return (
    <span className={`status-morph ${className}`} style={{ "--cells": cells } as React.CSSProperties}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" dir={arabic ? "rtl" : "ltr"} className="status-morph-track" style={{ textAlign: align }}>
        <span ref={live} className="status-morph-live">
          {arabic ? (
            <span>{value}</span>
          ) : (
            [...value].map((ch, i) => <span key={`${i}-${ch}`}>{ch}</span>)
          )}
        </span>
        <span ref={ghost} className="status-morph-ghosts" />
      </span>
    </span>
  );
}
