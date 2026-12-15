import type { ReactNode } from "react";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";

/** Mono status pill used by the Traveling Record (Request → … → Ready to discuss). */
export function StatusBadge({
  children,
  active = false,
}: {
  children: ReactNode;
  active?: boolean;
}) {
  return (
    <span
      data-status=""
      className={`inline-flex items-center rounded-[4px] border px-2.5 py-1 font-mono text-[0.6875rem] uppercase tracking-[0.16em] ${
        active
          ? "border-signal/60 bg-signal-soft text-signal-text"
          : "border-ink-800 text-fg-muted"
      }`}
    >
      {children}
    </span>
  );
}

export function Eyebrow({
  index,
  children,
}: {
  index?: string;
  children: ReactNode;
}) {
  return (
    <p className="font-mono text-xs uppercase tracking-[0.2em] text-fg-muted">
      {index && <span className="text-signal-text">{index} — </span>}
      {children}
    </p>
  );
}

/** Section heading: numbered eyebrow, h2 (one line per array item), optional note. */
export function SectionHeading({
  id,
  index,
  eyebrow,
  title,
  note,
}: {
  id: string;
  index: string;
  eyebrow: string;
  title: string | readonly string[];
  note?: ReactNode;
}) {
  const lines = typeof title === "string" ? [title] : title;
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
      <div>
        <Reveal y={12}>
          <Eyebrow index={index}>{eyebrow}</Eyebrow>
        </Reveal>
        <SplitHeading
          id={id}
          lines={lines}
          className="mt-4 text-4xl font-semibold leading-[1.08] tracking-tight text-balance md:text-6xl"
        />
      </div>
      {note && (
        <Reveal y={16} delay={0.2} className="max-w-sm text-sm text-fg-muted">
          {note}
        </Reveal>
      )}
    </div>
  );
}

export function TechList({
  items,
  label,
}: {
  items: readonly string[];
  /** "Technologies" in the page's language (shared by server and client callers). */
  label: string;
}) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-2">
      {items.map((t) => (
        <li
          key={t}
          className="rounded-pill border border-ink-800 bg-ink-950/40 px-2.5 py-1 font-mono text-[0.6875rem] text-fg-muted"
        >
          {t}
        </li>
      ))}
    </ul>
  );
}

/** Text link with an arrow; ≥ 44px tall target. External links open in a new tab. */
export function ArrowLink({
  href,
  children,
  ariaLabel,
  variant = "text",
  className = "",
  transitionTypes,
}: {
  href: string;
  children: ReactNode;
  ariaLabel?: string;
  variant?: "text" | "primary" | "outline";
  className?: string;
  /** Internal routes only: view-transition types for the navigation (phase 7.2). */
  transitionTypes?: string[];
}) {
  const external = /^https?:\/\//.test(href);
  const isFile = /\.(png|jpe?g|webp|avif)$/i.test(href);
  const route = href.startsWith("/") && !isFile; // another page of this site
  const styles = {
    text: "text-fg hover:text-signal-text",
    primary:
      "rounded-pill bg-signal px-5 font-medium text-ink-950 hover:bg-signal-text",
    outline:
      "rounded-pill border border-ink-700 px-5 text-fg hover:border-fg-muted",
  }[variant];
  const classes = `group inline-flex min-h-11 items-center gap-1.5 text-sm transition-colors duration-[var(--duration-hover)] ${styles} ${className}`;
  const content = (
    <>
      {variant === "text" ? (
        <span className="link-underline">{children}</span>
      ) : (
        children
      )}
      <span
        aria-hidden="true"
        className={`inline-block transition-transform duration-[var(--duration-hover)] rtl:-scale-x-100 ${
          route
            ? "group-hover:translate-x-0.5"
            : "group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        }`}
      >
        {route ? "→" : "↗"}
      </span>
    </>
  );
  if (route) {
    // Client navigation, prefetched, so the shared morph can form. Internal hrefs carry
    // their locale (content/<locale> is per language), so no locale hook is needed.
    return (
      <Link
        href={href}
        aria-label={ariaLabel}
        transitionTypes={transitionTypes}
        className={classes}
      >
        {content}
      </Link>
    );
  }
  return (
    <a
      href={href}
      aria-label={ariaLabel}
      {...(external || isFile
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {})}
      className={classes}
    >
      {content}
    </a>
  );
}

/** Noninteractive label for owner-confirmed private repositories. */
export function PrivateSourceNote({ label }: { label: string }) {
  return (
    <span
      data-source-note=""
      className="font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-fg-muted"
    >
      {label}
    </span>
  );
}
