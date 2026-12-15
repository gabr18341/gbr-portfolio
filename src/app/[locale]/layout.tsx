import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, JetBrains_Mono } from "next/font/google";
import { locale as rootLocale } from "next/root-params";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { routing, localeDir } from "@/i18n/routing";
import { motionBootScript } from "@/lib/motion/motion-prefs";
import { siteUrl } from "@/lib/seo";
import { SmoothScroll } from "@/providers/smooth-scroll";
import "../globals.css";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-plex-sans",
  display: "swap",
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
  const t = await getTranslations("Meta");
  return {
    metadataBase: new URL(siteUrl),
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: "/en",
      languages: { en: "/en", "x-default": "/en" },
    },
    openGraph: {
      type: "profile",
      url: "/en",
      siteName: "Gaber Ahmed",
      title: t("title"),
      description: t("description"),
      locale: "en",
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
    },
    robots:
      process.env.NOINDEX === "1" ? { index: false, follow: false } : undefined,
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

  return (
    <html
      lang={locale}
      dir={localeDir(locale)}
      className={`${plexSans.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Sets html.js / html.reduced-motion before first paint (no FOUC, no motion flash). */}
        <script dangerouslySetInnerHTML={{ __html: motionBootScript }} />
      </head>
      <body className="grain bg-ink-950 text-fg antialiased">
        <SmoothScroll>
          {/* Each page renders its own skip link + header, <main> and footer: with Cache
              Components a page left behind stays in the DOM (hidden <Activity>), so every
              in-page target must be unique to its page. */}
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
