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

/**
 * Wait until the hero console has finished opening (its rows fade in). Contrast checks
 * must not measure half-faded text. No-op where it does not open: phones (hidden),
 * reduced motion, other pages.
 */
export async function waitForHeroConsole(page: Page) {
  await page.waitForFunction(
    () => {
      const m = document.querySelector("[data-console-motion]");
      if (!m || m.getBoundingClientRect().width === 0) return true;
      if (document.documentElement.classList.contains("reduced-motion")) return true;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
      return m.hasAttribute("data-opened");
    },
    null,
    { timeout: 20_000 },
  );
}
