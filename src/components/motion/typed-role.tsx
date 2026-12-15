"use client";

/**
 * Typed role line (phase 4.4).
 * - Visual only (aria-hidden). The full role list stays in the DOM for screen
 *   readers and is what no-JS and reduced-motion visitors see (CSS in globals.css).
 * - Loops longer than 5s, so it has a visible Pause/Play control (WCAG 2.2.2),
 *   and it stops while off screen or in a background tab.
 * - Server-renders the first role in full, so there is no layout shift.
 */
import { useEffect, useRef, useState } from "react";
import { useUI } from "@/i18n/client-text";
import { useReducedMotion } from "@/lib/motion/motion-prefs";

const TYPE_MS = 45;
const DELETE_MS = 22;
const HOLD_MS = 1800;
const START_DELAY_MS = 1600; // after the hero entrance settles

export function TypedRole({ roles }: { roles: readonly string[] }) {
  const reduced = useReducedMotion();
  const t = useUI();
  const [text, setText] = useState(roles[0]);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  const state = useRef({ index: 0, deleting: true, started: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    io.observe(el);
    const onVis = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  useEffect(() => {
    if (reduced || paused || !visible) return;
    const s = state.current;
    const full = roles[s.index];
    let delay: number;
    if (!s.started) {
      delay = START_DELAY_MS;
    } else if (s.deleting) {
      delay = DELETE_MS;
    } else {
      delay = text === full ? HOLD_MS : TYPE_MS;
    }

    const timer = window.setTimeout(() => {
      s.started = true;
      if (s.deleting) {
        if (text.length > 0) {
          setText(text.slice(0, -1));
        } else {
          s.deleting = false;
          s.index = (s.index + 1) % roles.length;
          setText(roles[s.index].slice(0, 1));
        }
      } else if (text !== full) {
        setText(full.slice(0, text.length + 1));
      } else {
        s.deleting = true;
        setText(text.slice(0, -1));
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [text, paused, visible, reduced, roles]);

  return (
    <div ref={ref} data-typed="" className="typed-line mt-2 flex min-h-7 items-center gap-3 font-mono text-sm sm:text-base">
      <span aria-hidden="true" className="text-fg">
        {text}
        <span className={`typed-caret ${paused ? "is-paused" : ""}`} />
      </span>
      <button
        type="button"
        aria-pressed={paused}
        onClick={() => setPaused((p) => !p)}
        data-testid="typed-toggle"
        className="ms-auto inline-flex min-h-6 min-w-6 items-center rounded-[4px] border border-ink-800 px-2 text-[0.6875rem] uppercase tracking-[0.14em] text-fg-muted transition-colors duration-[var(--duration-hover)] hover:border-ink-700 hover:text-fg"
      >
        {paused ? t("play") : t("pause")}
        <span className="sr-only">{t("roleAnimation")}</span>
      </button>
    </div>
  );
}
