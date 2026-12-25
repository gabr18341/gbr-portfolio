import { useTranslations } from "next-intl";
import { useContent } from "@/content/use-content";
import { ArrowLink } from "@/components/ui/primitives";
import { Magnetic } from "@/components/motion/magnetic";
import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";

/** Who built the road: greeting, roles, introduction and every way to reach him. */
export function About() {
  const { profile } = useContent();
  const t = useTranslations("UI");
  return (
    <section id="about" aria-labelledby="about-title" className="relative px-5 py-24 md:px-8 md:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
        <div>
          <SplitHeading
            id="about-title"
            lines={[profile.greeting]}
            className="text-4xl font-semibold leading-[1.08] tracking-tight text-balance md:text-6xl"
          />
          <Reveal y={16} delay={0.1}>
            <ul className="mt-8 space-y-2 text-lg">
              {profile.roles.map((role) => (
                <li key={role} data-role="" className="border-s-2 border-signal ps-4">
                  {role}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
        <Reveal y={20} delay={0.1}>
          <p className="max-w-2xl text-lg leading-relaxed text-fg-muted">{profile.intro}</p>
          <dl className="mt-8 grid gap-x-10 gap-y-3 text-base sm:grid-cols-[auto_1fr]">
            <dt className="text-fg-muted">{t("email")}</dt>
            <dd>
              <a href={`mailto:${profile.email}`} className="inline-flex min-h-11 items-center hover:text-signal-text sm:min-h-6">
                {profile.email}
              </a>
            </dd>
            <dt className="text-fg-muted">{t("phone")}</dt>
            <dd>
              <a href={profile.phone.href} dir="ltr" className="inline-flex min-h-11 items-center hover:text-signal-text sm:min-h-6">
                {profile.phone.display}
              </a>
            </dd>
          </dl>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Magnetic>
              <ArrowLink href={profile.whatsapp} variant="primary" className="hero-cta">
                {t("letsTalk")}
              </ArrowLink>
            </Magnetic>
            <ArrowLink href="#portfolio" variant="outline">
              {t("viewWork")}
            </ArrowLink>
          </div>
          <ul aria-label={t("socialProfiles")} className="mt-6 flex flex-wrap gap-x-5 gap-y-1">
            {profile.socials.map((s) => (
              <li key={s.label}>
                <ArrowLink href={s.href} className="text-fg-muted">
                  {s.label}
                </ArrowLink>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
