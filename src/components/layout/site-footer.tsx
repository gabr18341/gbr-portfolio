import { getLocale, getTranslations } from "next-intl/server";
import { getContent } from "@/content";

/** Rendered by each page; `top` is that page's own first section. */
export async function SiteFooter({ top }: { top: string }) {
  const t = await getTranslations("Common");
  const { profile } = getContent(await getLocale());

  return (
    <footer className="border-t border-ink-800 px-5 py-10 md:px-8">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 font-mono text-xs text-fg-muted">
        <p>
          © {profile.copyrightYear} {profile.name}
        </p>
        <p>{profile.tagline}</p>
        <a
          href={`#${top}`}
          className="inline-flex min-h-11 items-center hover:text-fg"
        >
          {t("backToTop")} <span aria-hidden="true">&nbsp;↑</span>
        </a>
      </div>
    </footer>
  );
}
