"use client";

/**
 * End of a case page (phase 7.3): the next selected project. Its screenshot grows from
 * 72% to full width as it rises into view (desktop, full motion, scrub); nothing moves
 * sideways and nothing is pinned. Everywhere else, and without JS, it is a plain
 * card with ordinary links.
 */
import Image from "next/image";
import { useRef } from "react";
import { gsap } from "@/lib/motion/gsap";
import { useMotion } from "@/lib/motion/use-motion";
import { scrub } from "@/lib/motion/tokens";
import Link from "next/link";
import { ArrowLink } from "@/components/ui/primitives";
import { useClientLocale as useLocale } from "@/i18n/client-text";
import { projectHref, type Project } from "@/content/en/projects";
import { NAV_BACK } from "@/components/motion/shared-frame";

export function NextProject({
  project,
  label,
  allWork,
  category,
  action,
}: {
  project: Project;
  label: string;
  allWork: string;
  /** This locale's words, passed from the page so no content map ships to the browser. */
  category: string;
  action: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const locale = useLocale();

  useMotion(ref, ({ reduce, isDesktop }) => {
    const frame = ref.current?.querySelector("[data-next-frame]");
    if (!frame || reduce || !isDesktop) return;
    gsap.fromTo(
      frame,
      { scale: 0.72, transformOrigin: "50% 100%" },
      {
        scale: 1,
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top bottom", end: "top 25%", scrub: scrub.default },
      },
    );
  });

  return (
    <section aria-labelledby="next-project" className="border-t border-ink-800 px-5 py-24 md:px-8 md:py-32">
      <div ref={ref} data-next-project={project.slug} className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-fg-muted">
              {label} <span className="ms-2 text-signal-text">{category}</span>
            </p>
            <h2 id="next-project" className="mt-4 text-4xl font-semibold tracking-tight md:text-6xl">
              {project.title}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-x-6">
            <ArrowLink href={projectHref(project)} ariaLabel={`${action}: ${project.title}`}>
              {action}
            </ArrowLink>
            <Link
              href={`/${locale}#portfolio`}
              transitionTypes={[NAV_BACK]}
              className="inline-flex min-h-11 items-center text-sm text-fg-muted transition-colors duration-[var(--duration-hover)] hover:text-fg"
            >
              {allWork}
            </Link>
          </div>
        </div>
        {project.image && (
          <figure data-next-frame="" className="mt-12 overflow-clip rounded-card border border-ink-800 bg-ink-850">
            <Image
              src={project.image}
              alt={project.imageAlt ?? ""}
              placeholder="blur"
              sizes="(min-width: 1280px) 1216px, 100vw"
              className="aspect-[16/9] h-auto w-full object-cover object-top"
            />
          </figure>
        )}
      </div>
    </section>
  );
}
