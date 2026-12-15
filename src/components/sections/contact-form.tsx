"use client";

/**
 * No backend: prepares an email draft in the visitor's mail app and never
 * claims delivery. Native validation (required, type=email) runs first.
 */
import type { FormEvent } from "react";
import { useUI } from "@/i18n/client-text";
import type { Content } from "@/content";
import { Magnetic } from "@/components/motion/magnetic";
import { RecordToken } from "@/components/motion/record-token";

const fieldBase =
  "w-full rounded-xl border border-ink-800 bg-ink-950 px-4 py-3 text-fg placeholder:text-fg-muted/60 transition-colors duration-[var(--duration-hover)] hover:border-ink-700 focus:border-signal focus:outline-none";
const field = `mt-2 ${fieldBase}`;

/** Text and address come from the server parent, so only this page's language ships. */
export function ContactForm({ form: f, email }: { form: Content["contact"]["form"]; email: string }) {
  const t = useUI();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const name = String(data.get("name")).trim();
    const subject = t("mailSubject", { topic: String(data.get("topic")), name });
    const body = `${String(data.get("message")).trim()}\n\n${t("mailName")}: ${name}\n${t("mailEmail")}: ${String(data.get("email")).trim()}`;
    const href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    form.dataset.draft = href; // inspectable hook for tests
    // Tests set data-dry-run so the browser never hands the mailto: link to the OS mail app.
    if (!("dryRun" in form.dataset)) window.location.href = href;
  }

  return (
    <form
      id="contact-form"
      action={`mailto:${email}`}
      method="post"
      encType="text/plain"
      onSubmit={onSubmit}
      className="overflow-clip rounded-card border border-signal/40 bg-ink-850/60"
    >
      {/* The record arrives here (phase 6.8): its final status is plain server HTML. */}
      <div
        data-contact-record=""
        className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-800 bg-ink-900/60 px-6 py-3 md:px-8"
      >
        <span className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-fg-muted">
          {t("nextStep")}
        </span>
        <RecordToken status="Ready to discuss" />
      </div>
      <div className="p-6 md:p-8">
        <p className="text-sm text-fg-muted">{f.note}</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <label className="block text-sm">
            {f.name}
            <input
              id="contact-name"
              name="name"
              required
              autoComplete="name"
              className={field}
            />
          </label>
          <label className="block text-sm">
            {f.email}
            <input
              id="contact-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className={field}
            />
          </label>
        </div>
        <label className="mt-5 block text-sm">
          {f.topic}
          {/* appearance-none: Safari otherwise draws its own 23px control and ignores the padding. */}
          <span className="relative mt-2 block">
            <select id="contact-topic" name="topic" className={`${fieldBase} appearance-none pe-11`}>
              {f.topics.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <svg
              viewBox="0 0 24 24"
              aria-hidden
              className="pointer-events-none absolute end-4 top-1/2 size-4 -translate-y-1/2 text-fg-muted"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </span>
        </label>
        <label className="mt-5 block text-sm">
          {f.message}
          <textarea
            id="contact-message"
            name="message"
            required
            rows={5}
            className={field}
          />
        </label>
        <Magnetic className="mt-6">
          <button
            type="submit"
            className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-signal px-6 font-medium text-ink-950 transition-colors duration-[var(--duration-hover)] hover:bg-signal-text"
          >
            {f.submit} <span aria-hidden="true" className="inline-block rtl:-scale-x-100">↗</span>
          </button>
        </Magnetic>
      </div>
    </form>
  );
}
