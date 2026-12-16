import { test, expect, type Page } from "@playwright/test";
import { waitForHeroConsole, waitForMotion } from "./helpers";
import AxeBuilder from "@axe-core/playwright";

const SECTION_IDS = ["home", "approach", "prsso-case-study", "portfolio", "skills", "contact"];

function collectConsole(page: Page) {
  const problems: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error" || msg.type() === "warning") problems.push(`${msg.type()}: ${msg.text()}`);
  });
  page.on("pageerror", (err) => problems.push(`pageerror: ${err.message}`));
  return problems;
}

async function open(page: Page) {
  await page.goto("/en");
  await page.evaluate(() => document.fonts.ready);
  await waitForMotion(page);
}

test("root redirects to the default locale", async ({ page }) => {
  const res = await page.goto("/");
  expect(res?.ok()).toBe(true);
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
});

test("all sections render in order with one h1", async ({ page }) => {
  await open(page);
  // The pinned Approach scene sits inside GSAP's pin-spacer.
  expect(await page.locator("main > section, main > .pin-spacer > section").evaluateAll((xs) => xs.map((x) => x.id))).toEqual(SECTION_IDS);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toBeVisible();
});

test("no console errors or warnings while scrolling the page", async ({ page }) => {
  const problems = collectConsole(page);
  await open(page);
  for (const id of SECTION_IDS) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
  }
  await page.waitForTimeout(500);
  expect(problems).toEqual([]);
});

test("no horizontal overflow", async ({ page }) => {
  await open(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("anchor navigation lands the section below the fixed header", async ({ page }, info) => {
  test.skip(info.project.name.startsWith("mobile") || info.project.name.startsWith("small") || info.project.name.startsWith("tablet"), "desktop nav only");
  await open(page);
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Skills" }).click();
  await expect
    .poll(async () => page.locator("#skills").evaluate((el) => Math.round(el.getBoundingClientRect().top)), { timeout: 5000 })
    .toBeGreaterThanOrEqual(60);
  await expect
    .poll(async () => page.locator("#skills").evaluate((el) => Math.round(el.getBoundingClientRect().top)), { timeout: 5000 })
    .toBeLessThan(140);
});

test("skip link is the first focus stop and targets main content", async ({ page, browserName }) => {
  await open(page);
  // Safari on macOS reaches links with Option+Tab (plain Tab visits form controls only).
  await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
});

test("content is readable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/en");
  for (const id of SECTION_IDS.slice(1)) {
    const heading = page.locator(`#${id}-title`);
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toBeVisible();
  }
  await context.close();
});

test("reveals finish: every section heading becomes visible", async ({ page }) => {
  await open(page);
  for (const id of SECTION_IDS.slice(1)) {
    const heading = page.locator(`#${id}-title`);
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toBeVisible();
    // Visible, and every split line (if any) has slid fully out of its mask.
    await expect
      .poll(() =>
        heading.evaluate((el) => {
          const settled = [...el.querySelectorAll<HTMLElement>(".split-line")].every((line) => {
            const t = getComputedStyle(line).transform;
            return t === "none" || t === "matrix(1, 0, 0, 1, 0, 0)";
          });
          return getComputedStyle(el).visibility === "visible" && settled;
        }),
      )
      .toBe(true);
  }
});

test("smooth scroll follows the motion preference", async ({ page }, info) => {
  await open(page);
  const html = page.locator("html");
  if (info.project.name === "reduced-motion") {
    await expect(html).toHaveClass(/reduced-motion/);
    await expect(html).not.toHaveClass(/lenis/);
    await expect(page.getByTestId("motion-toggle")).toHaveAttribute("aria-pressed", "true");
    return;
  }
  await expect(html).toHaveClass(/lenis/);
  // Toggle by keyboard: the page must not remount, so focus stays on the toggle.
  const toggle = page.getByTestId("motion-toggle");
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(html).toHaveClass(/reduced-motion/);
  await expect(html).not.toHaveClass(/lenis/);
  await expect(toggle).toBeFocused();
  await page.reload();
  await expect(html).toHaveClass(/reduced-motion/);
  await page.getByTestId("motion-toggle").click();
  await expect(html).toHaveClass(/lenis/);
});

test("interactive targets are at least 24×24px", async ({ page }) => {
  await open(page);
  const small = await page.locator("header a, header button").evaluateAll((els) =>
    els
      .filter((el) => (el as HTMLElement).offsetParent !== null)
      .map((el) => ({ text: el.textContent?.trim(), ...el.getBoundingClientRect().toJSON() }))
      .filter((r) => r.width < 24 || r.height < 24),
  );
  expect(small).toEqual([]);
});

test("no critical or serious axe violations", async ({ page }) => {
  await open(page);
  // Measure the settled page, not the hero mid-entrance (it fades up from opacity 0.1).
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => (a as CSSAnimation).animationName === "hero-in")
        .map((a) => a.finished),
    ),
  );
  await waitForHeroConsole(page);
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
  const serious = results.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
  expect(serious.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
});
