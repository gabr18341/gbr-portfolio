import Image from "next/image";
import { FlowSegment } from "@/components/motion/flow-segment";
import { RecordStation } from "@/components/motion/record-station";
import { ExpandFrame } from "@/components/motion/expand-frame";
import { CardStack } from "@/components/motion/card-stack";
import { ReviewGate } from "@/components/motion/review-gate";
import { useLocale, useTranslations } from "next-intl";
import { useContent } from "@/content/use-content";
import { statusLabel } from "@/lib/motion/status-labels";
import { ArrowLink, SectionHeading, StatusBadge, TechList } from "@/components/ui/primitives";
import { NAV_FORWARD } from "@/components/motion/shared-frame";
import { Icon } from "@/components/icons/icons";
import type { CSSProperties, ReactNode } from "react";

/** One card of the stack: title column + content column, quietened by [data-dim]. */
function StackCard({
  index,
  eyebrow,
  title,
  aside,
  children,
  gate = false,
}: {
  index: number;
  eyebrow: string;
  title: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
  gate?: boolean;
}) {
  return (
    <article
      data-stack-card=""
      data-reveal-item=""
      data-gate={gate ? "" : undefined}
      style={{ "--i": index } as CSSProperties}
      className={`relative rounded-card border bg-ink-850 p-6 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] md:gap-12 md:p-10 ${
        gate ? "border-signal/40" : "border-ink-800"
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-fg-muted">
            <span className="me-3 text-signal-text">0{index + 1}</span>
            {eyebrow}
          </p>
          {aside}
        </div>
        <h3 className="mt-4 text-2xl font-semibold leading-tight tracking-tight md:text-3xl">{title}</h3>
      </div>
      <div className="mt-6 md:mt-0">{children}</div>
      <span aria-hidden="true" data-dim="" className="pointer-events-none absolute inset-0 rounded-[inherit] bg-ink-950 opacity-0" />
    </article>
  );
}

/**
 * PRSSO ERP case study (phase 6): the image frame grows to full width, then four cards
 * stack (lead, product, contribution, outcome) and the record passes the review gate.
 * The image's own sample-data caption label stays visible throughout (scale, never clip).
 */
export function CaseStudy() {
  const { caseStudy } = useContent();
  const locale = useLocale();
  const t = useTranslations("UI");
  const c = useTranslations("CasePage");
  const { lead, image, product, contribution, outcome } = caseStudy;
  return (
    <section
      id="prsso-case-study"
      aria-labelledby="prsso-case-study-title"
      className="relative border-t border-ink-800 px-5 py-24 md:px-8 md:py-36"
    >
      <FlowSegment from="Validated" to="In review" reverse />
      <RecordStation status="In review" />
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          id="prsso-case-study-title"
          index="02"
          eyebrow={caseStudy.eyebrow}
          title={caseStudy.title}
          note={<span className="font-mono text-xs uppercase tracking-[0.16em]">{caseStudy.note}</span>}
        />

        <ExpandFrame className="mt-16">
          <figure data-case-image="" className="overflow-clip rounded-card border border-ink-800 bg-ink-850">
            <Image
              src={image.src}
              alt={image.alt}
              placeholder="blur"
              sizes="(min-width: 1280px) 1216px, 100vw"
              className="h-auto w-full"
            />
            <figcaption className="border-t border-ink-800 px-4 py-2.5 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-fg-muted">
              {image.caption}
            </figcaption>
          </figure>
        </ExpandFrame>

        <CardStack className="mt-20 space-y-6">
          <StackCard index={0} eyebrow={t("challenge")} title={lead.title.join(" ")}>
            {lead.paragraphs.map((p) => (
              <p key={p} className="mb-5 leading-relaxed text-fg-muted last:mb-0">
                {p}
              </p>
            ))}
            <div className="mt-6">
              <TechList items={lead.tags} label={t("technologies")} />
            </div>
          </StackCard>

          <StackCard index={1} eyebrow={product.eyebrow} title={product.title}>
            <ul className="space-y-3">
              {product.scope.map((item) => (
                <li key={item.label} className="flex items-center gap-3 text-fg-muted">
                  <Icon name={item.icon} className="size-5 text-signal-text" />
                  {item.label}
                </li>
              ))}
            </ul>
          </StackCard>

          <StackCard index={2} eyebrow={contribution.eyebrow} title={contribution.title}>
            <p className="leading-relaxed text-fg-muted">{contribution.body}</p>
          </StackCard>

          <StackCard
            index={3}
            gate
            eyebrow={outcome.eyebrow}
            title={outcome.title}
            aside={<StatusBadge active>{statusLabel(outcome.status, locale)}</StatusBadge>}
          >
            <RecordStation status="Reviewed" />
            <p className="leading-relaxed text-fg-muted">{outcome.body}</p>
            <p className="mt-5 text-sm text-fg">{outcome.muted}</p>
            <ReviewGate label={c("reviewGate")} />
          </StackCard>
        </CardStack>

        <div className="mt-12">
          <ArrowLink href={`/${locale}/work/prsso-erp`} transitionTypes={[NAV_FORWARD]}>
            {t("openCase")}
          </ArrowLink>
        </div>
      </div>
    </section>
  );
}
