/**
 * Phase 4 — core motion system: split headings, hero entrance, card reveals,
 * typed role, reading progress. Every check has a reduced-motion counterpart.
 */
import { test, expect, type Browser, type Page } from "@playwright/test";
import { waitForMotion } from "./helpers";

const isReduced = (name: string) => name === "reduced-motion";

async function open(page: Page) {
  await page.goto("/en");
  await page.evaluate(() => document.fonts.ready);
  await waitForMotion(page);
}

test("section headings split into masked lines, keep their accessible name, or stay plain when reduced", async ({
  page,
}, info) => {
  await open(page);
  const heading = page.locator("#approach-title");
  await heading.scrollIntoViewIfNeeded();
  if (isReduced(info.project.name)) {
    await expect(heading.locator(".split-line")).toHaveCount(0);
    await expect(heading).toHaveText(/From business needs\s*to working software\./);
    return;
  }
  await expect(heading.locator(".split-line").first()).toBeAttached();
  await expect(heading).toHaveAttribute("aria-label", /From business needs\s*to working software\./);
  await expect(page.getByRole("heading", { level: 2, name: /From business needs/ })).toBeVisible();
});

test("every revealed card ends fully visible after scrolling through the page", async ({ page }) => {
  await open(page);
  const items = page.locator("[data-reveal-item]");
  for (const item of await items.all()) {
    if (await item.isHidden()) continue; // filtered-out project
    await item.scrollIntoViewIfNeeded();
  }
  await expect
    .poll(() =>
      items.evaluateAll((els) =>
        els.filter((el) => !(el as HTMLElement).hidden).every((el) => getComputedStyle(el).opacity === "1" && getComputedStyle(el).visibility === "visible"),
      ),
    )
    .toBe(true);
});

test("typed role: animated, stopped by the Reduce motion switch, roles always available to assistive tech", async ({ page }, info) => {
  await open(page);
  const typed = page.locator("[data-typed]");
  const roles = page.locator("#home [data-role]");
  await expect(roles).toHaveCount(3);
  // The role list is in the accessibility tree in every mode.
  await expect(page.getByRole("listitem").filter({ hasText: "ERP & Business Systems Developer" })).toHaveCount(1);

  if (isReduced(info.project.name)) {
    await expect(typed).toBeHidden();
    await expect(roles.first()).toBeVisible();
    return;
  }
  await expect(typed).toBeVisible();
  // The visual list collapses to a screen-reader-only box.
  expect((await page.locator("[data-roles]").boundingBox())?.height ?? 0).toBeLessThanOrEqual(1);

  const text = typed.locator("span[aria-hidden]").first();
  const first = await text.textContent();
  await expect.poll(() => text.textContent(), { timeout: 6000 }).not.toBe(first); // it types

  // No pause button in the hero (owner decision): the header switch stops it (WCAG 2.2.2).
  await expect(page.getByTestId("typed-toggle")).toHaveCount(0);
  const motionSwitch = page.getByTestId("motion-toggle");
  if (!(await motionSwitch.isVisible())) await page.getByRole("button", { name: /menu/i }).click();
  await motionSwitch.click();
  await expect(typed).toBeHidden();
  await expect(roles.first()).toBeVisible();
});

test("reading progress follows the scroll and is absent under reduced motion", async ({ page }, info) => {
  await open(page);
  const bar = page.locator("[data-progress]");
  if (isReduced(info.project.name)) {
    await expect(bar).toBeHidden();
    return;
  }
  await expect(bar).toBeAttached();
  const scaleX = () =>
    bar.evaluate((el) => {
      const t = getComputedStyle(el).transform;
      return t === "none" ? 1 : new DOMMatrix(t).a;
    });
  expect(await scaleX()).toBeLessThan(0.05);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(scaleX).toBeGreaterThan(0.95);
});

test("the hero entrance does not delay LCP compared with the static page", async ({ browser }, info) => {
  test.skip(info.project.name !== "desktop-1440", "one measurement is enough");

  async function measure(b: Browser, reducedMotion: "reduce" | "no-preference") {
    const context = await b.newContext({ reducedMotion, viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto("/en");
    const lcp = await page.evaluate(
      () =>
        new Promise<{ t: number; el: string }>((resolve) => {
          new PerformanceObserver((list) => {
            const e = list.getEntries().at(-1) as PerformanceEntry & { element?: Element };
            resolve({ t: e.startTime, el: e.element?.tagName ?? "" });
          }).observe({ type: "largest-contentful-paint", buffered: true });
        }),
    );
    await context.close();
    return lcp;
  }

  // Warm the server so both runs are equal.
  await measure(browser, "reduce");
  const staticRun = await measure(browser, "reduce");
  const motionRun = await measure(browser, "no-preference");
  test.info().annotations.push({ type: "LCP", description: `static ${Math.round(staticRun.t)}ms, motion ${Math.round(motionRun.t)}ms` });
  expect(motionRun.el).toBe(staticRun.el);
  expect(motionRun.t).toBeLessThanOrEqual(staticRun.t + 150);
});

for (const path of ["/en", "/en/work/prsso-erp"]) {
  test(`initial JavaScript within budget: ${path}`, async ({ page, request }, info) => {
    test.skip(info.project.name !== "desktop-1440", "one measurement is enough");
    // Initial = the chunks the server HTML names (needed to render and hydrate).
    // GSAP and Lenis are fetched after hydration (phase 8.1) and counted in `total`.
    const html = await (await request.get(path)).text();
    const initialFiles = [...html.matchAll(/\/_next\/static\/chunks\/[\w.-]+\.js/g)].map((m) => m[0]);
    await page.goto(path, { waitUntil: "networkidle" });
    const { initial, total, initialCount } = await page.evaluate((files) => {
      const set = new Set(files);
      const js = performance.getEntriesByType("resource").filter((e) => e.name.endsWith(".js")) as PerformanceResourceTiming[];
      const size = (l: PerformanceResourceTiming[]) => l.reduce((s, e) => s + e.encodedBodySize, 0);
      const first = js.filter((e) => set.has(new URL(e.name).pathname));
      return { initial: size(first), total: size(js), initialCount: first.length };
    }, initialFiles);
    test.info().annotations.push({ type: "JS (gzip)", description: `initial ${Math.round(initial / 1024)} KB, total ${Math.round(total / 1024)} KB` });
    expect(initialCount).toBeGreaterThan(0);
    expect(initial).toBeLessThanOrEqual(170 * 1024); // plan budget (phase 8.1)
    expect(total).toBeLessThanOrEqual(230 * 1024); // regression ceiling incl. motion
  });
}

test("GSAP is not part of the initial chunks", async ({ request }, info) => {
  test.skip(info.project.name !== "desktop-1440", "one check is enough");
  const html = await (await request.get("/en")).text();
  const files = [...new Set([...html.matchAll(/\/_next\/static\/chunks\/[\w.-]+\.js/g)].map((m) => m[0]))];
  for (const f of files) expect((await (await request.get(f)).text()).includes("GreenSock"), f).toBe(false);
});

test("scrolling before GSAP and Lenis arrive is never reset to the top", async ({ page }, info) => {
  test.skip(isReduced(info.project.name), "Lenis is not mounted under reduced motion");
  await page.goto("/en", { waitUntil: "commit" });
  await page.waitForLoadState("domcontentloaded");
  await page.evaluate(() => window.scrollTo({ top: 2400, behavior: "instant" }));
  await page.waitForFunction(() => document.documentElement.classList.contains("lenis"), null, { timeout: 8000 });
  await page.waitForTimeout(800);
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(2000);
});
