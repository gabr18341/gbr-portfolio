import * as en from "./en";
import * as ar from "./ar";
import type { Localized } from "./types";

export type Content = { [K in keyof typeof en]: Localized<(typeof en)[K]> };

const byLocale: Record<string, Content> = { en, ar };

/** The content for a locale; English for anything unknown. */
export function getContent(locale: string): Content {
  return byLocale[locale] ?? en;
}

export { projectHref, type Project, type ProjectCategory, type ProjectLink } from "./en/projects";
export type { Localized } from "./types";
