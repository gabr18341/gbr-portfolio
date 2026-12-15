import { defineRouting } from "next-intl/routing";

/**
 * English only for launch. Arabic ("ar", RTL) is added in phase 9 by
 * appending it here and adding messages/ar.json + src/content/ar.
 */
export const routing = defineRouting({
  locales: ["en"],
  defaultLocale: "en",
  localePrefix: "always",
});

export type AppLocale = (typeof routing.locales)[number];

const rtlLocales: readonly string[] = ["ar"];

export function localeDir(locale: string): "ltr" | "rtl" {
  return rtlLocales.includes(locale) ? "rtl" : "ltr";
}
