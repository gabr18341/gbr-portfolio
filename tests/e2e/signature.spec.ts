/**
 * Phase 5 — the signature motion: the Traveling Record.
 * StatusMorph, the last flow segment and the phone header strip (the journey itself is in
 * journey.spec.ts). Each has its reduced-motion and no-JS counterpart.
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
  const y = await page.locator(`#${id}`).evaluate((el, o) => el.getBoundingClientRect().top + scrollY + o, offset);
  await scrollThrough(page, y);
}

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

  // The six chapters stamp the record in turn; the contact form is its last station.
  for (const status of ["Understood", "Connected", "Validated", "Reviewed", "Delivered", "Ready to discuss"]) {
    const y = await page
      .locator(status === "Ready to discuss" ? "#contact" : `[data-chapter="${status}"]`)
      .evaluate((el) => el.getBoundingClientRect().top + scrollY - innerHeight * 0.4);
    await scrollThrough(page, y);
    await expect(strip.locator(".sr-only")).toHaveText(status);
    await page.waitForTimeout(700); // morph settles
    expect(await width()).toBe(first);
  }
});

test("the status may change before GSAP arrives: the page still opens at its anchor", async ({ page }) => {
  // Hold back every script that carries GSAP, as a slow connection would.
  let held = 0;
  await page.route("**/_next/static/chunks/*.js", async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    if (body.includes("GreenSock")) {
      held++;
      await new Promise((done) => setTimeout(done, 2500));
    }
    await route.fulfill({ response, body });
  });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/en#contact");
  await page.waitForTimeout(1500);
  await expect(page.locator("#contact h2")).toBeVisible();
  await expect.poll(() => page.locator("#contact").evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBeLessThan(200);
  expect(errors).toEqual([]);
  test.info().annotations.push({ type: "held", description: `${held} GSAP scripts` });
});

test("opening the page at a hash below the journey lands on that section", async ({ page }) => {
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
  await expect(segments).toHaveCount(1);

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
  await page.locator('#about a[href="#portfolio"]').focus();
  const headerBottom = await page.locator("header").evaluate((el) => el.getBoundingClientRect().bottom);
  const focusTop = await page.evaluate(() => document.activeElement!.getBoundingClientRect().top);
  expect(focusTop).toBeGreaterThanOrEqual(headerBottom);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the record's story is complete and static", async ({ page }) => {
    await page.goto("/en");
    await expect(page.locator("[data-header-record]")).toBeHidden();
    for (const stamp of await page.locator("[data-stamp]").all()) await expect(stamp).toHaveCSS("opacity", "1");
    for (const picture of await page.locator(".chapter-still img").all()) await expect(picture).toBeVisible();
    for (const seg of await page.locator("[data-flow-segment]").all()) {
      const [, to] = (await seg.getAttribute("data-flow-segment"))!.split("->");
      await expect(seg.locator("[data-record-token] .sr-only")).toHaveText(to);
    }
  });
});
