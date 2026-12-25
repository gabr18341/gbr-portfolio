/**
 * Phase 7 — the PRSSO ERP case page and page transitions.
 * Content stays inside the evidenced wording; the card → hero morph runs where the
 * View Transitions API exists, and navigation works the same without it or without JS.
 */
import { readFileSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";
import { waitForMotion } from "./helpers";
import AxeBuilder from "@axe-core/playwright";

const CASE = "/en/work/prsso-erp";
const isReduced = (name: string) => name === "reduced-motion";

/** Record every view transition the page starts, with its types. */
async function watchTransitions(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __vt: string[][] };
    w.__vt = [];
    const start = document.startViewTransition?.bind(document);
    if (!start) return;
    document.startViewTransition = ((arg: unknown) => {
      const types = arg && typeof arg === "object" && "types" in arg ? [...((arg as { types: Iterable<string> }).types ?? [])] : [];
      w.__vt.push(types);
      return start(arg as never);
    }) as typeof document.startViewTransition;
  });
}

test("the case page only states what the evidenced case study states", async ({ page }) => {
  // docs/content-evidence.md bounds this file, and the page may add nothing to it.
  const source = readFileSync("src/content/en/case-study.ts", "utf8");
  const evidenced = [...source.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]);
  const home = `${evidenced.join(" ")} ${evidenced.join("")}`.replace(/\s+/g, " ");
  await page.goto(CASE);
  await waitForMotion(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("PRSSO ERP");
  await expect(page.locator("[data-case-hero] figcaption")).toHaveText(/sample data/i);
  await expect(page.locator("#case-main li svg[data-icon]")).toHaveCount(5);
  const texts = await page
    .locator("main > section:not(:has([data-next-project])) :is(p, li, h2, h1)")
    .evaluateAll((els) => els.map((e) => (e as HTMLElement).innerText.replace(/\s+/g, " ").trim()).filter(Boolean));
  const labels = ["The product", "My contribution", "The shipped outcome", "Featured case study", "Business Systems · In production"];
  const fresh = texts.filter((t) => !home.includes(t) && !labels.some((l) => t.toLowerCase().includes(l.toLowerCase())));
  expect(fresh).toEqual([]);
  expect(await page.locator("main").innerText()).not.toMatch(/\d+\s?%|revenue|faster|saved|hours/i);
});

test("case page metadata, sitemap entry and no-overflow layout", async ({ page, request }) => {
  await page.goto(CASE);
  await waitForMotion(page);
  await expect(page).toHaveTitle("PRSSO ERP case study | Gaber Ahmed");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/en\/work\/prsso-erp$/);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/en/work/prsso-erp");
  // Structured data: the case study is a CreativeWork by the same Person as the home page.
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
  const work = ld["@graph"].find((n: { "@type": string }) => n["@type"] === "CreativeWork");
  expect(work.author["@id"]).toMatch(/\/en#person$/);
  expect(ld["@graph"].some((n: { "@type": string }) => n["@type"] === "BreadcrumbList")).toBe(true);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("header links on the case page lead back to the home sections", async ({ page }) => {
  await page.goto(CASE);
  await waitForMotion(page);
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await expect(nav.locator("a").first()).toHaveAttribute("href", "/en#approach");
  await expect(page.getByRole("link", { name: "Gaber Ahmed home" })).toHaveAttribute("href", "/en#home");
  await page.goto("/en");
  await expect(nav.locator("a").first()).toHaveAttribute("href", "#approach");
});

test("card to case page: client navigation with the shared morph, and back", async ({ page, browserName }, info) => {
  await watchTransitions(page);
  await page.goto("/en");
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => ((window as unknown as { __same: boolean }).__same = true));
  const link = page.locator('[data-project="prsso-erp"] a[href="/en/work/prsso-erp"]');
  await link.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800); // prefetch
  const frameName = await page
    .locator('[data-project="prsso-erp"] [data-frame]')
    .evaluate((el) => getComputedStyle(el).viewTransitionName);
  expect(frameName).toBe("none"); // named only while a transition runs

  const vtAnimations = page.evaluate(
    () =>
      new Promise<number>((done) => {
        const check = () => {
          // Only animations that take time: under reduced motion the browser may still
          // hold zero-length placeholders on ::view-transition.
          const n = document.getAnimations().filter((a) => {
            const fx = a.effect as KeyframeEffect | null;
            return fx?.pseudoElement?.startsWith("::view-transition") && Number(fx.getTiming().duration) > 0;
          }).length;
          if (n > 0) done(n);
          else requestAnimationFrame(check);
        };
        requestAnimationFrame(check);
        setTimeout(() => done(0), 1500);
      }),
  );
  await link.click();
  await page.waitForURL("**/en/work/prsso-erp");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("PRSSO ERP");
  expect(await page.evaluate(() => (window as unknown as { __same?: boolean }).__same)).toBe(true); // no reload
  const started = await page.evaluate(() => (window as unknown as { __vt: string[][] }).__vt);
  expect(started.length).toBeGreaterThan(0);
  expect(started.flat()).toContain("nav-forward");
  const running = await vtAnimations;
  if (isReduced(info.project.name)) expect(running).toBe(0);
  // A loaded CI runner can finish WebKit's short transition between two samples; there
  // the started nav-forward transition (checked above) is the evidence.
  else if (!(process.env.CI && browserName === "webkit")) expect(running).toBeGreaterThan(0);
  await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBeLessThan(5);

  // Back via the page's own link: an instant swap (the morph is off for nav-back, and
  // a crossfade would show the page top before the hash scroll), landing at Selected Work.
  await page.getByRole("link", { name: "Back to selected work" }).click();
  await page.waitForURL("**/en#portfolio");
  await expect
    .poll(() => page.locator("#portfolio").evaluate((el) => Math.round(el.getBoundingClientRect().top)), { timeout: 6000 })
    .toBeLessThan(160);
  await expect.poll(() => page.locator("#portfolio").evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBeGreaterThan(20);
});

test("without the View Transitions API the same links simply navigate", async ({ page }) => {
  await page.addInitScript(() => {
    // @ts-expect-error simulate an unsupported browser
    delete Document.prototype.startViewTransition;
  });
  await page.goto("/en");
  const link = page.locator('[data-project="prsso-erp"] a[href="/en/work/prsso-erp"]');
  await link.scrollIntoViewIfNeeded();
  await link.click();
  await page.waitForURL("**/en/work/prsso-erp");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("PRSSO ERP");
  await expect(page.locator("[data-case-hero] img")).toBeVisible();
});

test("next project grows into place without sideways movement, and links out", async ({ page }, info) => {
  await page.goto(CASE);
  await waitForMotion(page);
  const next = page.locator("[data-next-project]");
  await expect(next).toHaveAttribute("data-next-project", "prsso-com");
  await expect(next.getByRole("heading", { name: "PRSSO.com" })).toBeVisible();
  await expect(next.getByRole("link", { name: "Visit Website: PRSSO.com" })).toHaveAttribute("href", "https://prsso.com/");
  await expect(next.getByRole("link", { name: "All selected work" })).toHaveAttribute("href", "/en#portfolio");
  const frame = next.locator("[data-next-frame]");
  const scaleAt = () => frame.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
  const motion = (page.viewportSize()?.width ?? 0) >= 768 && !isReduced(info.project.name);
  const top = await next.evaluate((el) => el.getBoundingClientRect().top + scrollY);
  const vh = await page.evaluate(() => innerHeight);
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top - vh * 0.9);
  await page.waitForTimeout(900);
  const early = await scaleAt();
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await page.waitForTimeout(1400);
  expect(await scaleAt()).toBeCloseTo(1, 2);
  if (motion) expect(early).toBeLessThan(0.95);
  else expect(early).toBe(1);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("case page: no critical or serious axe violations", async ({ page }) => {
  await page.goto(CASE);
  await waitForMotion(page);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200);
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
  const serious = results.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
  expect(serious.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the case page reads completely and every link is a real href", async ({ page }) => {
    await page.goto("/en");
    await expect(page.locator('[data-project="prsso-erp"] a')).toHaveAttribute("href", "/en/work/prsso-erp");
    await page.goto(CASE);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("PRSSO ERP");
    await expect(page.locator("[data-case-hero] img")).toBeVisible();
    await expect(page.locator("[data-review-gate] .sr-only")).toHaveText("Reviewed");
    await expect(page.getByRole("link", { name: "Back to selected work" })).toHaveAttribute("href", "/en#portfolio");
    await expect(page.locator("[data-next-project] h2")).toHaveText("PRSSO.com");
  });
});
