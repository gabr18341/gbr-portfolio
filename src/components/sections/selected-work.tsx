"use client";

/**
 * Selected work with category filters (phase 6.4). Filters apply only to the five
 * selected projects; the archives below keep their own totals. Without JS all five show
 * and the filter bar is hidden (.js-only).
 *
 * Motion, desktop with full motion only:
 * - each screenshot is uncovered top to bottom as its row enters (the frame's label bar
 *   above it is never clipped, so sample-data caption stays readable);
 * - a slow parallax inside the frame while the row crosses the screen;
 * - with a fine pointer, the frame tilts a few degrees towards the cursor.
 * Filtering uses Flip; under reduced motion (or before Flip has loaded) it is instant.
 */
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, motionLibReady } from "@/lib/motion/gsap";
import { useMotion } from "@/lib/motion/use-motion";
import { useReducedMotion } from "@/lib/motion/motion-prefs";
import { flipToggle, preloadFlip } from "@/lib/motion/flip";
import { ease, revealStart, scrub } from "@/lib/motion/tokens";
import { RevealBatch, settleReveal } from "@/components/motion/reveal-batch";
import { useUI } from "@/i18n/client-text";
import type { Content, Project } from "@/content";
import { ProjectCard } from "./project-card";

const TILT = 3; // degrees, at the frame's edge

/** Content comes from the server parent (one language only), never from @/content here. */
export function SelectedWork({
  selectedProjects,
  filters,
  categoryLabels,
  linkLabels,
}: {
  selectedProjects: Project[];
  filters: Content["work"]["filters"];
  categoryLabels: Content["categoryLabels"];
  linkLabels: Content["linkLabels"];
}) {
  const t = useUI();
  const [filter, setFilter] = useState<string>("all");
  const root = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const visible = selectedProjects.filter(
    (p) => filter === "all" || p.category === filter,
  ).length;
  const total = selectedProjects.length;

  useEffect(() => {
    const id = window.setTimeout(() => void preloadFlip(), 1500);
    return () => window.clearTimeout(id);
  }, []);

  const choose = (value: string) => {
    if (value === filter) return;
    const items = cards(root.current);
    settleReveal(items);
    flipToggle(
      items,
      (el) => value === "all" || el.dataset.category === value,
      reduce,
      () => motionLibReady() && ScrollTrigger.refresh(),
    );
    setFilter(value);
  };

  useMotion(root, ({ reduce, isDesktop, finePointer }) => {
    if (reduce || !isDesktop) return;
    const cleanups: (() => void)[] = [];

    for (const card of cards(root.current)) {
      const frame = card.querySelector<HTMLElement>("[data-frame]");
      const box = card.querySelector<HTMLElement>("[data-parallax]");
      const img = card.querySelector<HTMLElement>("[data-parallax-img]");
      if (!frame || !box || !img) continue;

      gsap.set(img, { scale: 1.1 });
      gsap.fromTo(
        box,
        { clipPath: "inset(0% 0% 100% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.1,
          ease: ease.outStrong,
          clearProps: "clipPath",
          scrollTrigger: { trigger: card, start: revealStart, once: true },
        },
      );
      gsap.fromTo(
        img,
        { yPercent: -4 },
        {
          yPercent: 4,
          ease: "none",
          scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: scrub.cinematic },
        },
      );

      if (!finePointer) continue;
      gsap.set(frame, { transformPerspective: 1000 });
      const rx = gsap.quickTo(frame, "rotationX", { duration: 0.5, ease: ease.out });
      const ry = gsap.quickTo(frame, "rotationY", { duration: 0.5, ease: ease.out });
      const move = (e: PointerEvent) => {
        const r = frame.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        rx(-py * 2 * TILT);
        ry(px * 2 * TILT);
      };
      const leave = () => {
        rx(0);
        ry(0);
      };
      frame.addEventListener("pointermove", move);
      frame.addEventListener("pointerleave", leave);
      cleanups.push(() => {
        frame.removeEventListener("pointermove", move);
        frame.removeEventListener("pointerleave", leave);
      });
    }
    return () => cleanups.forEach((fn) => fn());
  });

  return (
    <div ref={root}>
      <div
        role="group"
        aria-label={t("filterProjects")}
        className="js-only mt-12 flex flex-wrap gap-2"
      >
        {filters.map((f) => (
          <button
            key={f.value}
            type="button"
            data-filter={f.value}
            aria-pressed={filter === f.value}
            onClick={() => choose(f.value)}
            onPointerEnter={() => void preloadFlip()}
            onFocus={() => void preloadFlip()}
            className="min-h-11 rounded-pill border border-ink-800 px-4 text-sm text-fg-muted transition-colors duration-[var(--duration-hover)] hover:border-ink-700 hover:text-fg aria-pressed:border-signal aria-pressed:bg-signal-soft aria-pressed:text-fg"
          >
            {f.label}
          </button>
        ))}
      </div>
      <p
        data-project-count=""
        aria-live="polite"
        className="mt-5 font-mono text-xs text-fg-muted"
      >
        {t("showingSelected", { v: visible, t: total })}
      </p>

      <RevealBatch id="selected-projects" className="relative mt-6">
        {selectedProjects.map((project) => (
          // `hidden` is owned by flipToggle (DOM), so React never hides a card mid-fade.
          <ProjectCard
            key={project.slug}
            project={project}
            category={categoryLabels[project.category]}
            label={linkLabels[project.link.kind]}
          />
        ))}
      </RevealBatch>
    </div>
  );
}

function cards(root: HTMLElement | null): HTMLElement[] {
  return root ? Array.from(root.querySelectorAll<HTMLElement>("[data-project]")) : [];
}
