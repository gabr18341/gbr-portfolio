import { useTranslations } from "next-intl";
import { useContent } from "@/content/use-content";
import { ArrowLink, StatusBadge } from "@/components/ui/primitives";
import { SystemDiagram } from "./system-diagram";
import { RecordStation } from "@/components/motion/record-station";
import { TypedRole } from "@/components/motion/typed-role";
import { Magnetic } from "@/components/motion/magnetic";
import type { CSSProperties } from "react";

const order = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * Hero. The h1 is the LCP element: server-rendered, visible at first paint,
 * never wrapped in a reveal. Roles are listed statically; phase 4 turns them
 * into the typed role line.
 */
export function Hero() {
  const { profile } = useContent();
  const t = useTranslations("UI");
  return (
    <section
      id="home"
      aria-labelledby="home-title"
      className="relative isolate overflow-clip"
    >
      <RecordStation status="Request" />
      {/* Static backdrop: palette glows (teal at the top end, ember at the bottom start). No motion, no image request. */}
      <div
        aria-hidden="true"
        data-hero-glow=""
        className="hero-glow pointer-events-none absolute inset-0 -z-10 rtl:-scale-x-100"
      />
      <div className="mx-auto grid min-h-svh max-w-7xl items-center gap-12 px-5 pb-20 pt-[calc(var(--header-height)+var(--status-strip)+3rem)] md:px-8 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <div data-hero-in="" style={order(0)}>
            <StatusBadge active>{t("requestReceived")}</StatusBadge>
          </div>

          <h1
            id="home-title"
            data-hero-in=""
            style={order(1)}
            className="mt-6 text-5xl font-semibold leading-[1.02] tracking-tight text-balance sm:text-6xl xl:text-7xl"
          >
            {profile.greeting}
          </h1>

          <div className="mt-6 max-w-md" data-hero-in="" style={order(2)}>
            <p className="text-fg-muted">{profile.rolesPrefix}</p>
            <ul
              data-roles=""
              className="mt-2 space-y-1 font-mono text-sm text-fg sm:text-base"
            >
              {profile.roles.map((role, i) => (
                <li
                  key={role}
                  data-role=""
                  className={i === 0 ? "text-fg" : "text-fg-muted"}
                >
                  {role}
                </li>
              ))}
            </ul>
            <TypedRole roles={profile.roles} />
          </div>

          <p
            data-hero-in=""
            style={order(3)}
            className="mt-8 max-w-2xl text-base leading-relaxed text-fg-muted sm:text-lg"
          >
            {profile.intro}
          </p>

          <dl
            data-hero-in=""
            style={order(4)}
            className="mt-8 grid gap-x-10 gap-y-3 font-mono text-sm sm:grid-cols-[auto_1fr]"
          >
            <dt className="text-fg-muted">{t("email")}</dt>
            <dd>
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex min-h-11 items-center hover:text-signal-text sm:min-h-6"
              >
                {profile.email}
              </a>
            </dd>
            <dt className="text-fg-muted">{t("phone")}</dt>
            <dd>
              <a
                href={profile.phone.href}
                className="inline-flex min-h-11 items-center hover:text-signal-text sm:min-h-6"
                dir="ltr"
              >
                {profile.phone.display}
              </a>
            </dd>
          </dl>

          <div
            data-hero-in=""
            style={order(5)}
            className="mt-10 flex flex-wrap items-center gap-3"
          >
            <Magnetic>
              <ArrowLink
                href={profile.whatsapp}
                variant="primary"
                className="hero-cta"
              >
                {t("letsTalk")}
              </ArrowLink>
            </Magnetic>
            <ArrowLink href="#portfolio" variant="outline">
              {t("viewWork")}
            </ArrowLink>
          </div>

          <ul
            aria-label={t("socialProfiles")}
            className="mt-8 flex flex-wrap gap-x-5 gap-y-1"
          >
            {profile.socials.map((s) => (
              <li key={s.label}>
                <ArrowLink
                  href={s.href}
                  className="font-mono text-xs uppercase tracking-[0.14em] text-fg-muted"
                >
                  {s.label}
                </ArrowLink>
              </li>
            ))}
          </ul>
        </div>

        <div
          data-hero-in=""
          style={order(3)}
          className="mx-auto hidden w-full max-w-md md:block lg:max-w-none"
        >
          <SystemDiagram />
        </div>
      </div>
    </section>
  );
}
