/**
 * The shape every locale's content must have: the English content with its text widened
 * to `string`. Keys that are identifiers, not words (icons, record statuses, filter values,
 * ids, link kinds, categories, slugs, hrefs, step numbers), keep their exact values, so a
 * translation can never change behaviour. Projects are already typed with plain strings
 * (`Project`), so they pass through unchanged.
 */
type Keep = "icon" | "status" | "value" | "id" | "kind" | "category" | "slug" | "href" | "number";

export type Localized<T> = T extends string
  ? string
  : T extends { slug: string; link: unknown }
    ? T
    : T extends unknown[]
      ? Localized<T[number]>[]
      : T extends readonly unknown[]
        ? readonly Localized<T[number]>[]
        : T extends (...args: never[]) => unknown
          ? T
          : T extends object
            ? { [K in keyof T]: K extends Keep ? T[K] : Localized<T[K]> }
            : T;
