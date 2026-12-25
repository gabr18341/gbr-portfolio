"use client";

/**
 * Primary navigation: inline on desktop, disclosure menu below md.
 * - Menu: aria-expanded/aria-controls, Escape closes and returns focus,
 *   link click or outside click closes, closes when crossing the breakpoint.
 * - aria-current="location" follows the section in view.
 * Without JS the desktop list is shown and the mobile button is hidden
 * (html:not(.js)), so every link stays reachable.
 */
import { useEffect, useId, useRef, useState } from "react";
import { SectionLink } from "./section-link";

type Link = { href: `#${string}`; label: string };

export function SiteNav({
  links,
  label,
  menuLabel,
  home,
  homePath,
}: {
  links: Link[];
  label: string;
  menuLabel: string;
  /** Rendered on the home page: links are in-page anchors and the scroll spy runs. */
  home: boolean;
  homePath: string;
}) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const mq = window.matchMedia("(min-width: 768px)");
    const onMq = () => setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    mq.addEventListener("change", onMq);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
      mq.removeEventListener("change", onMq);
    };
  }, [open]);

  // Scroll spy: only the home page has these sections; elsewhere nothing is current.
  useEffect(() => {
    const sections = links
      .map((l) => document.querySelector<HTMLElement>(l.href))
      .filter((s): s is HTMLElement => !!s);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setCurrent(`#${entry.target.id}`);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [links]);

  return (
    <nav ref={navRef} aria-label={label} className="ms-auto">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        data-testid="menu-button"
        className="js-only inline-flex min-h-11 items-center gap-2 rounded-pill border border-ink-800 px-3 font-mono text-xs min-[360px]:px-4 text-fg md:hidden"
      >
        {menuLabel}
        <span
          aria-hidden="true"
          className={`transition-transform ${open ? "rotate-45" : ""}`}
        >
          ＋
        </span>
      </button>

      <ul
        id={listId}
        className={`nav-list absolute inset-x-0 top-full flex-col gap-1 border-b border-ink-800 bg-ink-950 px-5 py-4 shadow-2xl shadow-black/40 md:static md:shadow-none md:flex md:flex-row md:items-center md:border-0 md:bg-transparent md:p-0 ${
          open ? "flex" : "hidden"
        }`}
      >
        {links.map((link) => (
          <li key={link.href}>
            <SectionLink
              hash={link.href}
              home={home}
              homePath={homePath}
              onClick={() => setOpen(false)}
              aria-current={
                home && current === link.href ? "location" : undefined
              }
              className="inline-flex min-h-11 w-full items-center rounded-pill px-3 text-sm text-fg-muted transition-colors duration-[var(--duration-hover)] hover:text-fg aria-[current=location]:text-fg md:w-auto"
            >
              <span className="link-underline">{link.label}</span>
            </SectionLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
