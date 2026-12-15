import Image from "next/image";
import type { ReactNode } from "react";
import { SharedFrame, NAV_FORWARD } from "@/components/motion/shared-frame";
import { useUI } from "@/i18n/client-text";
// Not "@/content": that index holds both languages and this card ships to the browser.
import { projectHref, type Project } from "@/content/en/projects";
import {
  ArrowLink,
  PrivateSourceNote,
  TechList,
} from "@/components/ui/primitives";

/** Typographic cover for projects without a screenshot, lit like the brand palette. */
function BrandCover({ title, category }: { title: string; category: string }) {
  return (
    <div className="relative flex aspect-[16/10] flex-col justify-end overflow-clip bg-ink-950 p-6 md:p-8">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(60%_80%_at_0%_100%,color-mix(in_oklab,var(--color-signal)_45%,transparent),transparent_70%),radial-gradient(55%_75%_at_100%_0%,color-mix(in_oklab,var(--color-ink-700)_70%,transparent),transparent_70%)]"
      />
      <span className="relative font-mono text-xs uppercase tracking-[0.18em] text-fg-muted">
        {category}
      </span>
      <span className="relative mt-2 text-3xl font-semibold tracking-tight text-fg md:text-5xl">
        {title}
      </span>
    </div>
  );
}

/** Browser-style frame label: the live domain, or the product name for the case-study image. */
function frameLabel(project: Project): string {
  if (project.link.kind === "case-study") return project.title;
  if (project.link.kind === "website")
    return new URL(project.link.href).hostname.replace(/^www\./, "");
  return project.title;
}

/** Only a project with a case page shares its frame with that page's hero. */
function Shared({
  slug,
  children,
}: {
  slug: string | null;
  children: ReactNode;
}) {
  return slug ? (
    <SharedFrame slug={slug}>{children}</SharedFrame>
  ) : (
    <>{children}</>
  );
}

export function ProjectCard({
  project,
  category,
  label,
  hidden = false,
}: {
  project: Project;
  /** This locale's category and link words, passed down so no content map ships twice. */
  category: string;
  label: string;
  hidden?: boolean;
}) {
  const t = useUI();
  const href = projectHref(project);

  return (
    <article
      data-project={project.slug}
      data-category={project.category}
      data-reveal-item=""
      aria-labelledby={`project-${project.slug}`}
      hidden={hidden}
      className="grid gap-8 border-t border-ink-800 py-12 first:border-t-0 md:grid-cols-[1.15fr_1fr] md:gap-12 md:py-16"
    >
      <Shared slug={project.link.kind === "case-study" ? project.slug : null}>
        <figure
          data-frame=""
          className="overflow-clip rounded-card border border-ink-800 bg-ink-850"
        >
          <figcaption className="flex h-9 items-center justify-center border-b border-ink-800 bg-ink-900 px-3">
            <span className="truncate rounded-[4px] bg-ink-950 px-3 py-0.5 font-mono text-[0.6875rem] text-fg-muted">
              {frameLabel(project)}
            </span>
          </figcaption>
          {project.image ? (
            <div data-parallax="" className="overflow-clip">
              <Image
                data-parallax-img=""
                src={project.image}
                alt={project.imageAlt ?? ""}
                placeholder="blur"
                sizes="(min-width: 1280px) 660px, (min-width: 768px) 52vw, 100vw"
                className="aspect-[16/10] h-auto w-full object-cover object-top"
                style={
                  project.imagePosition
                    ? { objectPosition: project.imagePosition }
                    : undefined
                }
              />
            </div>
          ) : (
            <BrandCover title={project.title} category={category} />
          )}
        </figure>
      </Shared>

      <div className="flex flex-col">
        <span className="font-mono text-xs uppercase tracking-[0.16em] text-signal-text">
          {category}
        </span>
        <h3
          id={`project-${project.slug}`}
          className="mt-3 text-3xl font-semibold leading-tight tracking-tight md:text-4xl"
        >
          {project.title}
        </h3>
        <p className="mt-4 leading-relaxed text-fg-muted">
          {project.description}
        </p>
        <p className="mt-4 text-sm leading-relaxed text-fg-muted">
          <strong className="me-1 font-medium text-fg">{t("myContribution")}</strong>
          {project.contribution}
        </p>
        <div className="mt-6">
          <TechList items={project.tech} label={t("technologies")} />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
          <ArrowLink
            href={href}
            transitionTypes={
              project.link.kind === "case-study" ? [NAV_FORWARD] : undefined
            }
            ariaLabel={
              project.link.kind === "case-study"
                ? undefined
                : `${label}: ${project.title}`
            }
          >
            {label}
          </ArrowLink>
          {project.privateSource && <PrivateSourceNote label={t("privateSource")} />}
        </div>
      </div>
    </article>
  );
}
