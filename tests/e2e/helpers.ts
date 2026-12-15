import type { Page } from "@playwright/test";

/**
 * GSAP loads after hydration and the first setups run in slices, so the page's final
 * layout (the Approach pin adds two screens of height) arrives a little later, and
 * much later on a slow CI runner. Measure positions only after this.
 */
export async function waitForMotion(page: Page) {
  await page.waitForFunction(() => document.documentElement.hasAttribute("data-motion-ready"), null, {
    timeout: 20_000,
  });
}
