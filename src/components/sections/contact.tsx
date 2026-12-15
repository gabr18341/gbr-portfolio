import { useLocale, useTranslations } from "next-intl";
import { useContent } from "@/content/use-content";
import { statusLabel } from "@/lib/motion/status-labels";
import { FlowSegment } from "@/components/motion/flow-segment";
import { RecordStation } from "@/components/motion/record-station";
import {
  ArrowLink,
  SectionHeading,
  StatusBadge,
} from "@/components/ui/primitives";
import { ContactForm } from "./contact-form";
import { Reveal } from "@/components/motion/reveal";

export function Contact() {
  const { contact, profile } = useContent();
  const locale = useLocale();
  const t = useTranslations("UI");
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative border-t border-ink-800 bg-ink-900 px-5 py-24 md:px-8 md:py-36"
    >
      <FlowSegment from="Delivered" to="Ready to discuss" reverse />
      <RecordStation status="Ready to discuss" />
      <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <SectionHeading
            id="contact-title"
            index="05"
            eyebrow={contact.eyebrow}
            title={contact.title}
          />
          <Reveal y={20} delay={0.15}>
            <div className="mt-6">
              <StatusBadge active>{statusLabel(contact.status, locale)}</StatusBadge>
            </div>
            <p className="mt-8 max-w-lg text-lg leading-relaxed text-fg-muted">
              {contact.body}
            </p>
            <a
              href={`mailto:${profile.email}`}
              className="mt-8 inline-flex min-h-11 items-center gap-2 break-all text-2xl font-semibold tracking-tight hover:text-signal-text md:text-3xl"
            >
              {profile.email} <span aria-hidden="true" className="inline-block rtl:-scale-x-100">↗</span>
            </a>
            <div className="mt-6 flex flex-wrap gap-x-6">
              <ArrowLink href={profile.linkedin}>LinkedIn</ArrowLink>
              <ArrowLink href={profile.github}>GitHub</ArrowLink>
              <ArrowLink href={profile.phone.href}>{t("phone")}</ArrowLink>
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <ContactForm form={contact.form} email={profile.email} />
        </Reveal>
      </div>
    </section>
  );
}
