/**
 * Where the baked scenes live (public/journey/<version>). The files are cached for a
 * year (next.config.ts), so a changed file needs a new version folder.
 */
export const SCENES = "/journey/1";

/** Same rule as the camera in world.ts: a wide screen puts the words beside the scene. */
export const WIDE_SCREEN = "(min-width: 820px) and (min-aspect-ratio: 1/1)";

export const sceneUrl = (locale: string, file: string) => `${SCENES}/${locale === "ar" ? "ar" : "en"}/${file}`;
