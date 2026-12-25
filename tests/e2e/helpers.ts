import type { Page } from "@playwright/test";

/**
 * GSAP loads after hydration and the first setups run in slices, so the page's final
 * layout arrives a little later, and much later on a slow CI runner. Measure positions
 * only after this.
 *
 * The test browsers draw without a graphics chip, so the journey shows its still
 * pictures there, as it does for such visitors. journey.spec.ts turns the scene on.
 */
export async function waitForMotion(page: Page) {
  await page.waitForFunction(() => document.documentElement.hasAttribute("data-motion-ready"), null, {
    timeout: 20_000,
  });
}
