/**
 * Phase 5 — the signature motion: the Traveling Record.
 * Hero diagram opening, StatusMorph, the single Approach pin, flow segments,
 * and the phone header strip. Each has its reduced-motion and no-JS counterpart.
 */
import { test, expect, type Page } from "@playwright/test";
import { waitForMotion } from "./helpers";

const isReduced = (name: string) => name === "reduced-motion";
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 1440) < 768;

async function open(page: Page) {
  await page.goto("/en");
  await page.evaluate(() => document.fonts.ready);
  await waitForMotion(page);
}

/** Scroll in steps so scrubbed timelines and stations see every position. */
async function scrollThrough(page: Page, to: number) {
  const from = await page.evaluate(() => scrollY);
  const steps = 12;
  for (let i = 1; i <= steps; i++) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), from + ((to - from) * i) / steps);
    await page.waitForTimeout(60);
  }
}

async function scrollToSection(page: Page, id: string, offset = 0) {
  const target = id === "gate" ? "[data-gate]" : `#${id}`;
  const y = await page.locator(target).evaluate((el, o) => el.getBoundingClientRect().top + scrollY + o, offset);
  await scrollThrough(page, y);
}

test("hero console: shown from tablet up, absent on phones, readable, opening ends within 1.6s of LCP", async ({ page }, info) => {
  await open(page);
  const full = page.locator("[data-console]");
  if (isPhone(page)) {
    // Owner decision: no hero visual on phones.
    await expect(full).toBeHidden();
    return;
  }
  await expect(full).toBeVisible();
  await expect(full.locator("[data-stage]")).toHaveCount(5);
  await expect(full.locator("[data-record]")).toContainText("REC-001");
  await expect(page.getByRole("img", { name: /A request arriving in a business system/ })).toHaveCount(1);

  const motion = page.locator("[data-console-motion]");
  if (isReduced(info.project.name)) {
    await page.waitForTimeout(1800);
    await expect(motion).not.toHaveAttribute("data-opened");
    return;
  }
  await expect(motion).toHaveAttribute("data-opened", "", { timeout: 4000 });
  const { opened, lcp } = await page.evaluate(async () => {
    const lcpEntry = await new Promise<number>((resolve) =>
      new PerformanceObserver((l) => resolve(l.getEntries().at(-1)!.startTime)).observe({
        type: "largest-contentful-paint",
        buffered: true,
      }),
    );
    const mark = performance.getEntriesByName("hero-opened")[0];
    return { opened: mark?.startTime ?? -1, lcp: lcpEntry };
  });
  expect(opened).toBeGreaterThan(0);
  test.info().annotations.push({ type: "opening", description: `LCP ${Math.round(lcp)}ms, opened ${Math.round(opened)}ms` });
  // Budget 1.6s after LCP, with 0.25s allowance for a loaded test machine. A shared
  // 2-core CI runner adds more; Lighthouse CI guards real-world timing there.
  expect(opened - lcp).toBeLessThanOrEqual(process.env.CI ? 2600 : 1850);
});

test("status morph keeps a fixed width and one readable copy of the status", async ({ page }) => {
  test.skip(!isPhone(page), "the phone strip shows the live status");
  await open(page);
  const strip = page.locator("[data-header-record]");
  await expect(strip).toBeVisible();
  await expect(strip).toHaveAttribute("aria-hidden", "true");
  const track = strip.locator(".status-morph-track");
  const width = () => track.evaluate((el) => Math.round(el.getBoundingClientRect().width));
  const first = await width();
  await expect(strip.locator(".sr-only")).toHaveText("Request");

  const seen = new Set<string>();
  for (const status of ["In review", "Reviewed", "Delivered", "Ready to discuss"] as const) {
    // Put the element the station watches just past its trigger line (60% down), measured
    // from the live layout: a fixed offset from the section top missed it on a slow
    // WebKit runner, where text wraps differently.
    const y = await page
      .locator(`[data-station="${status}"]`)
      .first()
      .evaluate((el) => el.parentElement!.getBoundingClientRect().top + scrollY - innerHeight * 0.5);
    await scrollThrough(page, y);
    await expect(strip.locator(".sr-only")).toHaveText(status);
    await page.waitForTimeout(700); // morph settles
    expect(await width()).toBe(first);
    seen.add(status);
  }
  expect(seen.size).toBe(4);
});

test("approach: one pin on desktop with no jump on release; none on phones or reduced motion", async ({ page }, info) => {
  await open(page);
  const spacers = page.locator(".pin-spacer");
  const steps = page.locator("[data-step]");

  if (isReduced(info.project.name)) {
    await expect(spacers).toHaveCount(0);
    for (const s of await steps.all()) await expect(s).toHaveAttribute("data-on", "");
    return;
  }
  if (isPhone(page)) {
    await expect(spacers).toHaveCount(0);
    await scrollToSection(page, "approach", 0);
    await expect(steps.nth(2)).not.toHaveAttribute("data-on");
    await steps.nth(2).scrollIntoViewIfNeeded();
    await scrollToSection(page, "prsso-case-study", 0);
    for (const s of await steps.all()) await expect(s).toHaveAttribute("data-on", "");
    return;
  }

  // Desktop: exactly one pinned scene, the Approach section.
  await expect(spacers).toHaveCount(1);
  await expect(spacers.locator("> #approach")).toHaveCount(1);

  const spacer = spacers.first();
  const { start, end } = await spacer.evaluate((el) => {
    const top = el.getBoundingClientRect().top + scrollY;
    const section = el.firstElementChild as HTMLElement;
    const pinFrom = section.offsetHeight > innerHeight ? top + section.offsetHeight - innerHeight : top;
    return { start: pinFrom, end: pinFrom + innerHeight * 2 };
  });

  await scrollThrough(page, start + 20);
  await expect(steps.nth(0)).not.toHaveAttribute("data-on");

  await scrollThrough(page, end - 10);
  for (const s of await steps.all()) await expect(s).toHaveAttribute("data-on", "", { timeout: 4000 });
  await expect(page.locator("[data-scene-token] .sr-only")).toHaveText("Validated");

  // Release: the section moves exactly with the scroll, no jump.
  const topAt = async (y: number) => {
    await page.evaluate((v) => window.scrollTo({ top: v, behavior: "instant" }), y);
    await page.waitForTimeout(80);
    // ScrollTrigger applies the pin state on the next frame; WebKit can deliver it late.
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    return page.locator("#approach").evaluate((el) => el.getBoundingClientRect().top);
  };
  const before = await topAt(end - 2);
  const after = await topAt(end + 40);
  expect(Math.abs(before - after - 42)).toBeLessThanOrEqual(2);
});

test("opening the page at a hash below the pin lands on that section", async ({ page }) => {
  await page.goto("/en#skills");
  await page.evaluate(() => document.fonts.ready);
  await expect
    .poll(() => page.locator("#skills").evaluate((el) => Math.round(el.getBoundingClientRect().top)), { timeout: 5000 })
    .toBeGreaterThanOrEqual(40);
  await expect
    .poll(() => page.locator("#skills").evaluate((el) => Math.round(el.getBoundingClientRect().top)), { timeout: 5000 })
    .toBeLessThan(160);
});

test("flow segments finish drawn with the next status, also after a resize", async ({ page, browserName }, info) => {
  test.slow(browserName === "webkit", "eight smooth scrolls through the page take longer in WebKit");
  await open(page);
  const segments = page.locator("[data-flow-segment]");
  await expect(segments).toHaveCount(4);

  const check = async () => {
    for (const seg of await segments.all()) {
      const [, to] = (await seg.getAttribute("data-flow-segment"))!.split("->");
      const id = await seg.evaluate((el) => el.closest("section")!.id);
      await scrollToSection(page, id, 0);
      await expect
        .poll(() =>
          seg.locator("[data-flow-line]").evaluate((el) => {
            const t = getComputedStyle(el).transform;
            return t === "none" ? 1 : new DOMMatrix(t).a;
          }),
        )
        .toBeGreaterThan(0.99);
      await expect(seg.locator("[data-record-token] .sr-only")).toHaveText(to);
      if (!isPhone(page)) {
        // Parked at the end of its leg, inside the segment.
        const fits = await seg.evaluate((el) => {
          const s = el.getBoundingClientRect();
          const t = el.querySelector("[data-record-token]")!.getBoundingClientRect();
          return t.left >= s.left - 1 && t.right <= s.right + 1;
        });
        expect(fits).toBe(true);
      }
    }
  };

  await check();
  if (isReduced(info.project.name) || isPhone(page)) return;
  const size = page.viewportSize()!;
  await page.setViewportSize({ width: Math.round(size.width * 0.85), height: size.height });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(400);
  await check();
});

test("phone strip: present only on phones with JS, and focus never hides behind the header", async ({ page }) => {
  await open(page);
  const strip = page.locator("[data-header-record]");
  if (!isPhone(page)) {
    await expect(strip).toBeHidden();
    return;
  }
  await expect(strip).toBeVisible();
  // Move focus upward onto a link that sits above the viewport.
  await scrollToSection(page, "skills", 0);
  await page.locator('#approach a[href="#portfolio"]').focus();
  const headerBottom = await page.locator("header").evaluate((el) => el.getBoundingClientRect().bottom);
  const focusTop = await page.evaluate(() => document.activeElement!.getBoundingClientRect().top);
  expect(focusTop).toBeGreaterThanOrEqual(headerBottom);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the record's story is complete and static", async ({ page }) => {
    await page.goto("/en");
    await expect(page.locator("[data-header-record]")).toBeHidden();
    for (const s of await page.locator("[data-step]").all()) await expect(s).toHaveAttribute("data-on", "");
    await expect(page.locator(".scene-only")).toBeHidden();
    for (const seg of await page.locator("[data-flow-segment]").all()) {
      const [, to] = (await seg.getAttribute("data-flow-segment"))!.split("->");
      await expect(seg.locator("[data-record-token] .sr-only")).toHaveText(to);
    }
    await expect(page.locator("[data-console] [data-stage]").first()).toBeAttached();
  });
});
