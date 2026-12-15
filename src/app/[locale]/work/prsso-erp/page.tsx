import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { caseStudy } from "@/content/en/case-study";
import { selectedProjects } from "@/content/en/projects";
import {
  Eyebrow,
  SectionHeading,
  StatusBadge,
  TechList,
} from "@/components/ui/primitives";
import { Icon } from "@/components/icons/icons";
import { Reveal } from "@/components/motion/reveal";
import { RevealBatch } from "@/components/motion/reveal-batch";
import { RecordStation } from "@/components/motion/record-station";
import { ReviewGate } from "@/components/motion/review-gate";
import { SharedFrame, NAV_BACK } from "@/components/motion/shared-frame";
import { NextProject } from "@/components/case/next-project";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { caseStudyJsonLd } from "@/lib/seo";

/**
 * PRSSO ERP case page (phase 7.1). Text comes only from content/en/case-study.ts, the
 * wording already bound by docs/content-evidence.md: modules, personal contribution,
 * review-bound approval and shipped workflows. No metrics, no new claims.
 * The hero frame is the destination of the shared morph from the home page card.
 */
const SLUG = "prsso-erp";
const PATH = "/en/work/prsso-erp";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("CasePage");
  const description = caseStudy.lead.paragraphs[1];
  return {
    title: t("metaTitle"),
    description,
    alternates: { canonical: PATH, languages: { en: PATH, "x-default": PATH } },
    openGraph: {
      type: "article",
      url: PATH,
      title: t("metaTitle"),
      description,
      locale: "en",
    },
    twitter: {
      card: "summary_large_image",
      title: t("metaTitle"),
      description,
    },
  };
}

export default async function PrssoErpCasePage() {
  const t = await getTranslations("CasePage");
  const { lead, image, product, contribution, outcome } = caseStudy;
  const index = selectedProjects.findIndex((p) => p.slug === SLUG);
  const next = selectedProjects[(index + 1) % selectedProjects.length];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(caseStudyJsonLd(PATH, lead.paragraphs[1])).replace(/</g, "\\u003c"),
        }}
      />
      <SiteHeader home={false} skipTo="case-top" />
      <main id="case-main">
        <section
          id="case-top"
          aria-labelledby="case-title"
          className="relative px-5 pb-20 pt-[calc(var(--header-height)+var(--status-strip)+2.5rem)] md:px-8 md:pb-28"
        >
          <RecordStation status="In review" />
          <div className="mx-auto max-w-7xl">
            <Link
              href="/en#portfolio"
              transitionTypes={[NAV_BACK]}
              aria-label={t("backLabel")}
              className="inline-flex min-h-11 items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-fg-muted transition-colors duration-[var(--duration-hover)] hover:text-fg"
            >
              <span
                aria-hidden="true"
                className="inline-block rtl:-scale-x-100"
              >
                ←
              </span>
              {t("back")}
            </Link>

            <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-end">
              <div>
                <Eyebrow index="02">{caseStudy.eyebrow}</Eyebrow>
                <h1
                  id="case-title"
                  className="mt-4 text-5xl font-semibold leading-[1.04] tracking-tight md:text-7xl"
                >
                  {caseStudy.title}
                </h1>
                <p className="mt-5 font-mono text-xs uppercase tracking-[0.16em] text-fg-muted">
                  {caseStudy.note}
                </p>
              </div>
              <Reveal y={16} delay={0.1}>
                <p className="text-2xl font-semibold leading-snug tracking-tight md:text-3xl">
                  {lead.title.join(" ")}
                </p>
              </Reveal>
            </div>

            <SharedFrame slug={SLUG}>
              <figure
                data-case-hero=""
                className="mt-12 overflow-clip rounded-card border border-ink-800 bg-ink-850 md:mt-16"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  placeholder="blur"
                  preload
                  fetchPriority="high"
                  sizes="(min-width: 1280px) 1216px, 100vw"
                  className="h-auto w-full"
                />
                <figcaption className="border-t border-ink-800 px-4 py-2.5 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-fg-muted">
                  {image.caption}
                </figcaption>
              </figure>
            </SharedFrame>

            <div className="mt-14 grid gap-10 md:grid-cols-[1fr_1.35fr] md:gap-16">
              <Reveal y={16}>
                <TechList items={lead.tags} />
              </Reveal>
              <Reveal y={20}>
                {lead.paragraphs.map((p) => (
                  <p
                    key={p}
                    className="mb-5 text-lg leading-relaxed text-fg-muted last:mb-0"
                  >
                    {p}
                  </p>
                ))}
              </Reveal>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="case-product"
          className="border-t border-ink-800 px-5 py-24 md:px-8 md:py-32"
        >
          <div className="mx-auto max-w-7xl">
            <SectionHeading
              id="case-product"
              index="01"
              eyebrow={t("productIndex")}
              title={product.title}
            />
            <RevealBatch
              as="ul"
              className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
            >
              {product.scope.map((item) => (
                <li
                  key={item.label}
                  data-reveal-item=""
                  className="flex min-h-36 flex-col justify-between gap-6 rounded-card border border-ink-800 bg-ink-850/60 p-5"
                >
                  <Icon name={item.icon} className="size-7 text-signal-text" />
                  <span className="text-fg">{item.label}</span>
                </li>
              ))}
            </RevealBatch>
          </div>
        </section>

        <section
          aria-labelledby="case-contribution"
          className="border-t border-ink-800 px-5 py-24 md:px-8 md:py-32"
        >
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_1.35fr]">
            <SectionHeading
              id="case-contribution"
              index="02"
              eyebrow={t("contributionIndex")}
              title={contribution.title}
            />
            <Reveal y={20}>
              <p className="text-lg leading-relaxed text-fg-muted">
                {contribution.body}
              </p>
            </Reveal>
          </div>
        </section>

        <section
          aria-labelledby="case-outcome"
          className="relative border-t border-ink-800 px-5 py-24 md:px-8 md:py-32"
        >
          <RecordStation status="Reviewed" />
          <div className="mx-auto max-w-7xl">
            <SectionHeading
              id="case-outcome"
              index="03"
              eyebrow={t("outcomeIndex")}
              title={outcome.title}
            />
            <article
              data-gate=""
              aria-labelledby="case-outcome"
              className="mt-14 rounded-card border border-signal/40 bg-ink-850/60 p-6 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] md:gap-12 md:p-10"
            >
              <div>
                <StatusBadge active>{outcome.status}</StatusBadge>
              </div>
              <div className="mt-6 md:mt-0">
                <p className="text-lg leading-relaxed text-fg-muted">
                  {outcome.body}
                </p>
                <p className="mt-5 text-fg">{outcome.muted}</p>
                <ReviewGate label={t("reviewGate")} />
              </div>
            </article>
          </div>
        </section>

        <NextProject project={next} label={t("next")} allWork={t("allWork")} />
      </main>
      <SiteFooter top="case-top" />
    </>
  );
}
