import { getLocale, getTranslations } from "next-intl/server";
import { MotionToggle } from "./motion-toggle";
import { SiteNav } from "./site-nav";
import { HeaderRecord } from "./header-record";
import { SectionLink } from "./section-link";

const linkKeys = [
  { href: "#approach", key: "approach" },
  { href: "#prsso-case-study", key: "caseStudy" },
  { href: "#portfolio", key: "work" },
  { href: "#skills", key: "skills" },
  { href: "#contact", key: "contact" },
] as const;

/**
 * Rendered by each page (not the layout), which says whether it is the home page and
 * which element of its own the skip link jumps to.
 */
export async function SiteHeader({
  home,
  skipTo,
  path = "",
}: {
  home: boolean;
  skipTo: string;
  /** This page's path after the locale ("" or "/work/prsso-erp"), for the language link. */
  path?: string;
}) {
  const t = await getTranslations("Nav");
  const m = await getTranslations("Motion");
  const c = await getTranslations("Common");
  const homePath = `/${await getLocale()}`;
  const lang = await getTranslations("Lang");
  const other = lang("otherLocale");
  const links = linkKeys.map((l) => ({ href: l.href, label: t(l.key) }));

  return (
    <>
      <a
        href={`#${skipTo}`}
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[70] focus:rounded-pill focus:bg-signal focus:px-4 focus:py-2 focus:font-medium focus:text-ink-950"
      >
        {c("skipLink")}
      </a>
      <header
        style={{ viewTransitionName: "site-header" }}
        className="fixed inset-x-0 top-0 z-50 border-b border-ink-800/60 bg-ink-950/90 backdrop-blur-md"
      >
        <div className="relative mx-auto flex h-[var(--header-height)] max-w-7xl items-center gap-2 px-4 min-[360px]:gap-3 min-[360px]:px-5 md:px-8">
          <SectionLink
            hash="#home"
            home={home}
            homePath={homePath}
            aria-label={t("home")}
            className="inline-flex min-h-11 items-center font-mono text-sm font-semibold tracking-tight text-fg"
          >
            gaber.ahmed
          </SectionLink>

          <SiteNav
            links={links}
            label={t("label")}
            menuLabel={t("menu")}
            home={home}
            homePath={homePath}
          />

          {/* Plain link, so the other language loads whole (its own lang, dir and font). */}
          <a
            href={`/${other}${path}`}
            hrefLang={other}
            lang={other}
            aria-label={lang("otherLabel")}
            data-lang-switch=""
            className="inline-flex min-h-11 shrink-0 items-center px-1 text-sm text-fg-muted transition-colors hover:text-fg"
          >
            {lang("other")}
          </a>

          <MotionToggle
            label={m("reduce")}
            labelOn={m("reduceOn")}
            hint={m("hint")}
          />
        </div>
        <HeaderRecord journey={home} />
        {/* Reading progress: CSS scroll-driven animation; hidden under reduced motion. */}
        <div
          aria-hidden="true"
          data-progress=""
          className="scroll-progress absolute inset-x-0 bottom-0 h-px bg-signal"
        />
      </header>
    </>
  );
}
