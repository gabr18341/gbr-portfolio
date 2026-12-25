/**
 * The live 3D scene. `?scene=3d` runs it even where there is no graphics chip, and the
 * flags below let Chrome draw it on the processor. Slow, so one wide and one phone run.
 */
import { test, expect as baseExpect, type Page } from "@playwright/test";

// A wide frame takes most of a second on the processor and unfinished frames queue up,
// so every wait is long; what must come true is the same.
const expect = baseExpect.configure({ timeout: 25_000 });

// The flags are Chrome's own: another engine does not start with them.
test.skip(({ browserName }) => browserName !== "chromium", "needs Chrome to draw on the processor");
test.use({ launchOptions: { args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] } });

const CHAPTERS = ["home", "approach", "prsso-case-study", "mizan", "company-websites", "delivery"];
const journey = (page: Page) => page.locator("[data-journey]");

async function openScene(page: Page, path = "/en") {
  await page.goto(`${path}?scene=3d`);
  await expect(journey(page)).toHaveAttribute("data-scene", "full", { timeout: 60_000 });
}

/** Scroll to chapter i, p of the way through it. */
async function visit(page: Page, i: number, p: number) {
  await page.evaluate(
    ([i, p]) => {
      const el = document.querySelectorAll<HTMLElement>("[data-chapter]")[i];
      const span = i === 5 ? el.offsetHeight - innerHeight : el.offsetHeight;
      window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + p * span, behavior: "instant" });
    },
    [i, p],
  );
}

test.describe("the live scene", () => {
  test.beforeEach(async ({ page }, info) => {
    test.skip(!["desktop-1440", "mobile-375"].includes(info.project.name), "drawn on the processor here: one wide and one phone run");
    test.setTimeout(150_000);
    if (info.project.name === "desktop-1440") await page.setViewportSize({ width: 1100, height: 720 }); // still the wide layout
  });

  test("opens without errors and stamps the record at every stop", async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
    page.on("pageerror", (e) => problems.push(e.message));
    await openScene(page);
    await expect(page.locator(".journey-canvas")).toBeVisible();
    await expect(page.locator(".chapter-still").first()).toBeHidden();
    for (let i = 1; i < CHAPTERS.length; i++) {
      const chapter = page.locator(`#${CHAPTERS[i]}`);
      await visit(page, i, 0.1);
      await expect(chapter).not.toHaveAttribute("data-on");
      await visit(page, i, 0.52);
      await expect(chapter).toHaveAttribute("data-on", "");
      await expect(chapter.locator(".slip")).toBeInViewport({ ratio: 0.95 });
      await expect(chapter.locator("[data-stamp]")).toHaveCSS("opacity", "1");
    }
    expect(problems).toEqual([]);
  });

  test("an anchor to a chapter lands where the stop has settled", async ({ page }) => {
    await openScene(page);
    await page.evaluate(() => (location.hash = "#mizan"));
    await expect(page.locator("#mizan")).toHaveAttribute("data-on", "");
    await expect(page.locator("#mizan .slip")).toBeInViewport({ ratio: 0.95 });
    await expect(page.locator("#mizan .chapter-pin")).toHaveCSS("opacity", "1");
  });

  test("turning motion off closes the scene and keeps the visitor at the same stop", async ({ page }) => {
    await openScene(page);
    await visit(page, 3, 0.45);
    await page.getByTestId("motion-toggle").click();
    await expect(page.locator(".journey-canvas")).toHaveCount(0);
    await expect(page.locator("#mizan .chapter-still img")).toBeVisible();
    await expect(page.locator("#mizan .slip")).toBeInViewport();
  });

  test("a scene that cannot load gives way to the pictures", async ({ page }) => {
    await page.route("**/journey/**/*.bin", (route) => route.abort());
    await page.goto("/en?scene=3d");
    await expect(journey(page)).toHaveAttribute("data-mode", "still", { timeout: 30_000 });
    await expect(page.locator("#home .chapter-still img")).toBeVisible();
  });

  test("the renderer stays within its budget and out of the page's own scripts", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop-1440", "one measurement is enough");
    const scripts = new Map<string, number>();
    page.on("response", async (r) => {
      if (r.url().endsWith(".js")) scripts.set(r.url(), (await r.body().catch(() => Buffer.alloc(0))).length);
    });
    await page.goto("/en", { waitUntil: "networkidle" });
    const before = new Set(scripts.keys());
    await openScene(page);
    const extra = [...scripts].filter(([url]) => !before.has(url)).reduce((sum, [, size]) => sum + size, 0);
    test.info().annotations.push({ type: "scene JS", description: `${Math.round(extra / 1024)} KB before compression` });
    expect(extra).toBeGreaterThan(0); // three.js is only fetched for the scene
    expect(extra).toBeLessThanOrEqual(800 * 1024);
  });
});
