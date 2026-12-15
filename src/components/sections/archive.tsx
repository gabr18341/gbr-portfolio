import { useTranslations } from "next-intl";
import { projectHref, type Project, type Content } from "@/content";
import { useContent } from "@/content/use-content";
import { ArrowLink, PrivateSourceNote } from "@/components/ui/primitives";
import { RevealBatch } from "@/components/motion/reveal-batch";
import { ArchiveRecords } from "./archive-records";

/**
 * Archive as an ERP-style record grid inside native <details> (closed by default,
 * works without JS). Columns: Project / Type / Stack / Link.
 * Type chips (Flip) and the cursor preview live in <ArchiveRecords> (phase 6.5–6.6).
 */
function ArchiveRow({ project }: { project: Project }) {
  const { categoryLabels, linkLabels } = useContent();
  const t = useTranslations("UI");
  const label = linkLabels[project.link.kind];
  return (
    <article
      data-project={project.slug}
      data-category={project.category}
      aria-labelledby={`project-${project.slug}`}
      className="grid gap-3 border-t border-ink-800 py-6 md:grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)_minmax(0,1.2fr)_auto] md:items-start md:gap-6"
    >
      <div>
        <h3
          id={`project-${project.slug}`}
          className="text-lg font-semibold tracking-tight"
        >
          {project.title}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">
          {project.description}
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">
          <strong className="me-1 font-medium text-fg">{t("myContribution")}</strong>
          {project.contribution}
        </p>
      </div>
      <p className="font-mono text-xs uppercase tracking-[0.12em] text-signal-text md:pt-1.5">
        <span className="sr-only">{t("typePrefix")}</span>
        {categoryLabels[project.category]}
      </p>
      <p className="font-mono text-xs text-fg-muted md:pt-1.5">
        <span className="sr-only">{t("techPrefix")}</span>
        {project.tech.join(" · ")}
      </p>
      <div className="flex flex-wrap items-center gap-x-5 md:flex-col md:items-end md:gap-y-1">
        <ArrowLink
          href={projectHref(project)}
          ariaLabel={`${label}: ${project.title}`}
        >
          {label}
        </ArrowLink>
        {project.privateSource && <PrivateSourceNote label={t("privateSource")} />}
      </div>
    </article>
  );
}

/** One chip per type present in the group, in the order types first appear. */
function chipsFor(projects: readonly Project[], categoryLabels: Content["categoryLabels"]) {
  const counts = new Map<Project["category"], number>();
  for (const p of projects)
    counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  return [...counts].map(([value, count]) => ({
    value,
    label: categoryLabels[value],
    count,
  }));
}

export function Archive() {
  const { work, categoryLabels } = useContent();
  const t = useTranslations("UI");
  return (
    <RevealBatch className="mt-16 space-y-4">
      {work.archives.map((group) => (
        <details
          key={group.id}
          id={group.id}
          data-reveal-item=""
          className="group rounded-card border border-ink-800 bg-ink-850/40 open:bg-ink-850/70"
        >
          <summary className="flex min-h-16 cursor-pointer list-none items-center gap-4 px-5 py-4 md:px-8 [&::-webkit-details-marker]:hidden">
            <span className="text-lg font-semibold tracking-tight md:text-xl">
              {group.title}
            </span>
            <span className="rounded-pill border border-ink-800 px-2.5 py-0.5 font-mono text-[0.6875rem] text-fg-muted">
              {t("projectCount", { count: group.projects.length, n: String(group.projects.length) })}
            </span>
            <span
              aria-hidden="true"
              className="ms-auto font-mono text-lg text-fg-muted transition-transform duration-[var(--duration-hover)] group-open:rotate-45"
            >
              ＋
            </span>
          </summary>
          <div className="px-5 pb-4 md:px-8">
            <p className="max-w-3xl text-sm text-fg-muted">{group.intro}</p>
            <ArchiveRecords
              label={t("filterByType", { group: group.title })}
              chips={chipsFor(group.projects, categoryLabels)}
              allLabel={t("allTypes")}
              previews={group.projects.flatMap((p) =>
                p.image ? [{ slug: p.slug, image: p.image }] : [],
              )}
            >
              <div
                aria-hidden="true"
                className="mt-6 hidden font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-fg-muted md:grid md:grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)_minmax(0,1.2fr)_auto] md:gap-6"
              >
                <span>{t("colProject")}</span>
                <span>{t("colType")}</span>
                <span>{t("colStack")}</span>
                <span className="text-end">{t("colLink")}</span>
              </div>
              <div className="mt-2">
                {group.projects.map((p) => (
                  <ArchiveRow key={p.slug} project={p} />
                ))}
              </div>
            </ArchiveRecords>
          </div>
        </details>
      ))}
    </RevealBatch>
  );
}
