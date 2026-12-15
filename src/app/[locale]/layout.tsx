import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, JetBrains_Mono, Tajawal } from "next/font/google";
import { locale as rootLocale } from "next/root-params";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { ClientText } from "@/i18n/client-text";
import { getMessages, getTranslations } from "next-intl/server";
import { routing, localeDir } from "@/i18n/routing";
import { motionBootScript } from "@/lib/motion/motion-prefs";
import { noIndex, siteUrl, languageAlternates, ogLocale } from "@/lib/seo";
import { getContent } from "@/content";
import { SmoothScroll } from "@/providers/smooth-scroll";
import "../globals.css";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-plex-sans",
  display: "swap",
});

// Arabic pages only (phase 9). Not preloaded, so English pages never fetch it.
const tajawal = Tajawal({
  subsets: ["arabic"],
  weight: ["400", "500", "700"],
  variable: "--font-tajawal",
  display: "swap",
  preload: false,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await rootLocale();
  const t = await getTranslations("Meta");
  const { profile } = getContent(locale);
  return {
    metadataBase: new URL(siteUrl),
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${locale}`,
      languages: languageAlternates(""),
    },
    openGraph: {
      type: "profile",
      url: `/${locale}`,
      siteName: profile.name,
      title: t("title"),
      description: t("description"),
      locale: ogLocale(locale),
      alternateLocale: routing.locales.filter((l) => l !== locale).map(ogLocale),
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
    },
    robots: noIndex ? { index: false, follow: false } : undefined,
  };
}

export const viewport: Viewport = {
  themeColor: "#0a0f14",
  colorScheme: "dark",
};

export default async function LocaleLayout({
  children,
}: LayoutProps<"/[locale]">) {
  const locale = await rootLocale();
  if (!hasLocale(routing.locales, locale)) notFound();
  // Client components only read "UI"; the rest stays on the server.
  const { UI } = (await getMessages()) as { UI: Record<string, string> };

  return (
    <html
      lang={locale}
      dir={localeDir(locale)}
      className={`${plexSans.variable} ${jetbrainsMono.variable}${locale === "ar" ? ` ${tajawal.variable}` : ""}`}
      suppressHydrationWarning
    >
      <head>
        {/* Sets html.js / html.reduced-motion before first paint (no FOUC, no motion flash). */}
        <script dangerouslySetInnerHTML={{ __html: motionBootScript }} />
      </head>
      <body className="grain bg-ink-950 text-fg antialiased">
        <ClientText locale={locale} ui={UI}>
        <SmoothScroll>
          {/* Each page renders its own skip link + header, <main> and footer: with Cache
              Components a page left behind stays in the DOM (hidden <Activity>), so every
              in-page target must be unique to its page. */}
          {children}
        </SmoothScroll>
        </ClientText>
      </body>
    </html>
  );
}
