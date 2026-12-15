import { defineRouting } from "next-intl/routing";

/**
 * English and Arabic (phase 9). "/" goes to the visitor's language (Accept-Language,
 * then the NEXT_LOCALE cookie set when they switch); anything else gets English.
 */
export const routing = defineRouting({
  locales: ["en", "ar"],
  defaultLocale: "en",
  localePrefix: "always",
});

export type AppLocale = (typeof routing.locales)[number];

const rtlLocales: readonly string[] = ["ar"];

export function localeDir(locale: string): "ltr" | "rtl" {
  return rtlLocales.includes(locale) ? "rtl" : "ltr";
}
