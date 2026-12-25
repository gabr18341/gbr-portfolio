import type { ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useContent } from "@/content/use-content";
import { Icon } from "@/components/icons/icons";
import { NAV_FORWARD } from "@/components/motion/shared-frame";
import { ArrowLink } from "@/components/ui/primitives";
import { statusLabel, type RecordStatus } from "@/lib/motion/status-labels";
import { ScenePicture } from "./scene-picture";
import { JourneyStage } from "./journey-stage";
import { JourneyRoute } from "./journey-route";

/**
 * The home page's story: six chapters over one 3D road (src/lib/journey).
 *
 * Every word is server HTML in ordinary sections, so it reads without the scene. The
 * scene is a sticky stage behind them that follows the scroll. With reduced motion,
 * without JavaScript, or where 3D cannot run, each chapter shows a still picture of its
 * stop instead (globals.css, "Journey").
 */
export function Journey() {
  const { journey: j, approach } = useContent();
  const locale = useLocale();
  const t = useTranslations("UI");
  const chapters = [
    { id: "home", name: j.shop.name },
    { id: "approach", name: j.workflow.name },
    { id: "prsso-case-study", name: j.prsso.name },
    { id: "mizan", name: j.mizan.name },
    { id: "company-websites", name: j.sites.name },
    { id: "delivery", name: j.delivery.name },
  ];

  return (
    <div data-journey="" className="journey">
      <JourneyStage lang={locale === "ar" ? "ar" : "en"} />
      <JourneyRoute label={j.label} chapters={chapters} />

      <div className="journey-chapters">
        <section id="home" data-chapter="Request" aria-labelledby="home-title" className="chapter chapter-hero">
          <div className="chapter-pin">
            <ScenePicture stop={1} alt={j.shop.picture} locale={locale} />
            <div className="chapter-words">
              <h1 id="home-title" className="text-balance font-bold tracking-tight">
                {j.shop.title}
              </h1>
              <p>{j.shop.body}</p>
              <a href="#portfolio" className="chapter-skip">
                {j.skip}
              </a>
            </div>
            <p className="chapter-hint" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 4v16M5 13l7 7 7-7" />
              </svg>
              {j.hint}
            </p>
          </div>
        </section>

        <Chapter id="approach" stop={2} status={j.workflow.status} picture={j.workflow.picture} title={approach.title.join(" ")} paper="lemon">
          <ol className="slip-steps">
            {approach.steps.map((step) => (
              <li key={step.number} data-step={step.number}>
                <Icon name={step.icon} className="size-6" />
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Chapter>

        <Chapter id="prsso-case-study" stop={3} status={j.prsso.status} picture={j.prsso.picture} title={j.prsso.title} paper="rose">
          <p>{j.prsso.body}</p>
          <Role label={j.roleLabel}>{j.prsso.role}</Role>
          <ArrowLink href={`/${locale}/work/prsso-erp`} transitionTypes={[NAV_FORWARD]} className="slip-link">
            {t("openCase")}
          </ArrowLink>
        </Chapter>

        <Chapter id="mizan" stop={4} status={j.mizan.status} picture={j.mizan.picture} title={j.mizan.title} paper="sky">
          <p>{j.mizan.body}</p>
          <Role label={j.roleLabel}>{j.mizan.role}</Role>
          <ArrowLink href="https://mizan-erp-sd.com/" className="slip-link">
            mizan-erp-sd.com
          </ArrowLink>
        </Chapter>

        <Chapter id="company-websites" stop={5} status={j.sites.status} picture={j.sites.picture} title={j.sites.title} paper="white">
          <ul className="slip-sites">
            {j.sites.items.map((site) => (
              <li key={site.href}>
                <ArrowLink href={site.href} className="slip-link">
                  {site.title}
                </ArrowLink>
                <p>{site.body}</p>
              </li>
            ))}
          </ul>
        </Chapter>

        <Chapter id="delivery" stop={6} status={j.delivery.status} picture={j.delivery.picture} title={j.delivery.title} paper="lemon">
          <p>{j.delivery.body}</p>
          <a href="#contact" className="slip-action">
            {j.delivery.action}
          </a>
        </Chapter>
      </div>
    </div>
  );
}

/** One stop: a paper slip with the words, stamped with the record's stage. */
function Chapter({
  id,
  stop,
  status,
  picture,
  title,
  paper,
  children,
}: {
  id: string;
  stop: number;
  status: RecordStatus;
  picture: string;
  title: string;
  paper: "lemon" | "rose" | "sky" | "white";
  children: ReactNode;
}) {
  const locale = useLocale();
  return (
    <section id={id} data-chapter={status} aria-labelledby={`${id}-title`} className="chapter">
      <div className="chapter-pin">
        <ScenePicture stop={stop} alt={picture} locale={locale} />
        <div className="slip" data-paper={paper}>
          <h2 id={`${id}-title`} className="text-balance font-bold tracking-tight">
            {title}
          </h2>
          <span className="slip-stamp" data-stamp="">
            {statusLabel(status, locale)}
          </span>
          {children}
        </div>
      </div>
    </section>
  );
}

function Role({ label, children }: { label: string; children: ReactNode }) {
  return (
    <dl className="slip-role">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </dl>
  );
}
