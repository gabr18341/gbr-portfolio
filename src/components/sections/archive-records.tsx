"use client";

/**
 * One archive group's record grid (phases 6.5 and 6.6).
 * - Type chips filter the rows with Flip, then refresh ScrollTrigger. Reduced motion
 *   (or before Flip has loaded): instant. Without JS the chips are hidden, every row shows.
 * - With a fine pointer and full motion, a small screenshot follows the cursor over a
 *   row (quickTo). On touch no pointer listeners are added at all. Decorative only:
 *   every row already names and links its project.
 */
import Image, { type StaticImageData } from "next/image";
import { useRef, useState, type ReactNode } from "react";
import { useUI } from "@/i18n/client-text";
import { gsap, ScrollTrigger, motionLibReady } from "@/lib/motion/gsap";
import { useMotion } from "@/lib/motion/use-motion";
import { useReducedMotion } from "@/lib/motion/motion-prefs";
import { flipToggle, preloadFlip } from "@/lib/motion/flip";
import { ease } from "@/lib/motion/tokens";

type Chip = { value: string; label: string; count: number };
type Preview = { slug: string; image: StaticImageData };

export function ArchiveRecords({
  label,
  allLabel,
  chips,
  previews,
  children,
}: {
  label: string;
  allLabel: string;
  chips: Chip[];
  previews: Preview[];
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const t = useUI();
  const [filter, setFilter] = useState("all");
  const [active, setActive] = useState<string | null>(null);
  const total = chips.reduce((n, c) => n + c.count, 0);
  const shown = filter === "all" ? total : (chips.find((c) => c.value === filter)?.count ?? 0);

  const choose = (value: string) => {
    if (value === filter) return;
    flipToggle(
      rows(root.current),
      (row) => value === "all" || row.dataset.category === value,
      reduce,
      () => motionLibReady() && ScrollTrigger.refresh(),
    );
    setFilter(value);
  };

  useMotion(root, ({ reduce, finePointer }) => {
    const el = root.current;
    const box = el?.querySelector<HTMLElement>("[data-archive-preview]");
    if (!el || !box || reduce || !finePointer) return;
    const x = gsap.quickTo(box, "x", { duration: 0.45, ease: ease.out });
    const y = gsap.quickTo(box, "y", { duration: 0.45, ease: ease.out });
    let shownSlug: string | null = null;
    const rtl = getComputedStyle(el).direction === "rtl";

    const move = (e: PointerEvent) => {
      const row = (e.target as Element).closest<HTMLElement>("[data-project]");
      // Not over a row, or over its links: the preview must never sit on a control.
      const onControl = (e.target as Element).closest("a, button");
      const slug = row && !onControl ? row.dataset.project! : null;
      if (slug !== shownSlug) {
        shownSlug = slug;
        setActive(slug);
        gsap.to(box, { opacity: slug ? 1 : 0, scale: slug ? 1 : 0.96, duration: 0.3, ease: ease.out, overwrite: "auto" });
      }
      const r = el.getBoundingClientRect();
      const w = box.offsetWidth;
      // Beside the cursor on the inline-end side, kept inside the grid.
      const fromStart = rtl ? r.right - e.clientX : e.clientX - r.left;
      const at = Math.min(fromStart + 24, r.width - w);
      x(rtl ? -at : at);
      // Above the cursor, over the row before, so the row being read stays clear;
      // below it for the first row (never over the chips and headers).
      const h = box.offsetHeight;
      const firstTop = (el.querySelector("[data-project]:not([hidden])") as HTMLElement | null)?.getBoundingClientRect().top ?? r.top;
      const above = e.clientY - h - 20;
      y((above >= firstTop ? above : e.clientY + 24) - r.top);
    };
    const leave = () => {
      shownSlug = null;
      setActive(null);
      gsap.to(box, { opacity: 0, duration: 0.25, overwrite: "auto" });
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      setActive(null);
    };
  });

  return (
    <div ref={root} className="relative">
      {chips.length > 1 && (
        <div className="js-only mt-6 flex flex-wrap items-center gap-2">
          <div role="group" aria-label={label} className="flex flex-wrap gap-2">
            {[{ value: "all", label: allLabel, count: total }, ...chips].map((c) => (
              <button
                key={c.value}
                type="button"
                data-archive-filter={c.value}
                aria-pressed={filter === c.value}
                onClick={() => choose(c.value)}
                onPointerEnter={() => void preloadFlip()}
                onFocus={() => void preloadFlip()}
                className="min-h-11 rounded-[6px] border border-ink-800 px-3 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-fg-muted transition-colors duration-[var(--duration-hover)] hover:border-ink-700 hover:text-fg aria-pressed:border-signal aria-pressed:text-fg"
              >
                {c.label}
                <span className="ms-2 text-fg-muted">{c.count}</span>
              </button>
            ))}
          </div>
          <p aria-live="polite" data-archive-count="" className="ms-auto font-mono text-xs text-fg-muted">
            {t("showing", { v: String(shown), t: String(total) })}
          </p>
        </div>
      )}

      {children}

      <div
        data-archive-preview=""
        aria-hidden="true"
        className="pointer-events-none absolute start-0 top-0 z-20 hidden w-64 overflow-clip rounded-[6px] border border-ink-700 bg-ink-900 opacity-0 shadow-2xl [@media(hover:hover)_and_(pointer:fine)]:block"
      >
        {previews.map((p) => (
          <Image
            key={p.slug}
            src={p.image}
            alt=""
            sizes="256px"
            hidden={active !== p.slug}
            className="aspect-[16/10] w-full object-cover object-top"
          />
        ))}
      </div>
    </div>
  );
}

function rows(root: HTMLElement | null): HTMLElement[] {
  return root ? Array.from(root.querySelectorAll<HTMLElement>("[data-project]")) : [];
}
