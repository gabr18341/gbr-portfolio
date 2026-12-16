/**
 * Phase 8.3 — WCAG 2.2 AA checks that axe cannot make on its own:
 * a full keyboard walk (2.4.3 order, 2.4.7 visible focus, 2.4.11 focus not hidden by
 * the fixed header, including inside the pinned Approach scene) and target size
 * (2.5.8) for every control on both pages.
 */
import { test, expect, type Page } from "@playwright/test";
import { waitForMotion } from "./helpers";

const PAGES = ["/en", "/en/work/prsso-erp", "/ar", "/ar/work/prsso-erp"];
// Safari on macOS moves focus only between form controls on Tab; Option+Tab reaches links too.
const tabKey = (browserName: string) => (browserName === "webkit" ? "Alt+Tab" : "Tab");

async function settle(page: Page, path: string) {
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
  // GSAP arrives after hydration and the setups run in slices: wait for the pin.
  await waitForMotion(page);
}

for (const path of PAGES) {
  test(`keyboard walk on ${path}: every stop is visible, in view and clear of the header`, async ({ page, browserName }, info) => {
    test.skip(info.project.name.startsWith("tablet"), "touch-first viewport; covered by desktop and phone runs");
    await settle(page, path);
    const problems: string[] = [];
    const seen = new Set<string>();
    for (let i = 0; i < 160; i++) {
      await page.keyboard.press(tabKey(browserName));
      await page.waitForTimeout(60);
      // Focus scrolling may still be running on a slow machine: wait until scrollY holds
      // for a few frames (at most 1s) before measuring.
      await page.evaluate(
        () =>
          new Promise<void>((done) => {
            let last = scrollY;
            let still = 0;
            const end = performance.now() + 1000;
            const tick = () => {
              still = scrollY === last ? still + 1 : 0;
              last = scrollY;
              if (still >= 3 || performance.now() > end) done();
              else requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          }),
      );
      const stop = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) return null;
        const r = el.getBoundingClientRect();
        const header = document.querySelector("header")!.getBoundingClientRect();
        const cs = getComputedStyle(el);
        const ring = (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== "none";
        const label = `${el.tagName.toLowerCase()} "${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 40)}"`;
        // Above the header (the skip link): nothing covers it.
        const overHeader = cs.position === "fixed" && Number(cs.zIndex) > Number(getComputedStyle(document.querySelector("header")!).zIndex);
        return {
          key: label + Math.round(r.top + scrollY),
          label,
          inHeader: !!el.closest("header") || overHeader,
          textArea: el.tagName === "TEXTAREA",
          top: r.top,
          bottom: r.bottom,
          headerBottom: header.bottom,
          vh: innerHeight,
          ring,
          visible: r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && Number(cs.opacity) > 0.1,
        };
      });
      if (!stop) break; // left the document
      if (seen.has(stop.key)) break; // wrapped around
      seen.add(stop.key);
      if (!stop.visible) problems.push(`${stop.label}: not visible`);
      if (!stop.ring) problems.push(`${stop.label}: no focus indicator`);
      if (!stop.inHeader && stop.top < stop.headerBottom - 1) problems.push(`${stop.label}: under the header (${Math.round(stop.top)} < ${Math.round(stop.headerBottom)})`);
      // Controls must be fully in view. A text area is the exception: browsers scroll a
      // focused one only until its caret line shows, so its first line must be in view
      // (2.4.11 asks that focus is not entirely hidden).
      if (stop.textArea ? stop.top > stop.vh - 32 : stop.bottom > stop.vh + 1) problems.push(`${stop.label}: below the viewport`);
    }
    expect(seen.size).toBeGreaterThan(5); // phones keep the nav links in the closed menu
    expect(problems).toEqual([]);
  });

  test(`targets on ${path} are at least 24×24px (inline text links excepted)`, async ({ page }) => {
    await settle(page, path);
    const small = await page.locator("a, button, input, select, textarea, summary, [role=button]").evaluateAll((els) =>
      els
        .filter((el) => {
          const h = el as HTMLElement;
          if (h.offsetParent === null && getComputedStyle(h).position !== "fixed") return false;
          if (h.classList.contains("sr-only") && !h.matches(":focus")) return false;
          // WCAG 2.5.8 "inline" exception: a link inside a sentence.
          return !h.closest("p, li > span") || h.tagName !== "A";
        })
        .map((el) => ({ el: `${el.tagName} ${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 30)}`, w: Math.round(el.getBoundingClientRect().width), h: Math.round(el.getBoundingClientRect().height) }))
        .filter((r) => r.w > 0 && (r.w < 24 || r.h < 24)),
    );
    expect(small).toEqual([]);
  });
}

test("focus moved into the pinned scene lands inside the viewport", async ({ page }, info) => {
  test.skip(!["desktop-1440", "laptop-1024", "desktop-webkit"].includes(info.project.name), "the pin runs on desktop widths");
  await settle(page, "/en");
  const links = page.locator("#approach a, #approach button");
  const count = await links.count();
  test.skip(count === 0, "no focusable content in the scene");
  for (let i = 0; i < count; i++) {
    await links.nth(i).focus();
    await page.waitForTimeout(150);
    const r = await links.nth(i).evaluate((el) => {
      const b = el.getBoundingClientRect();
      return { top: b.top, bottom: b.bottom, header: document.querySelector("header")!.getBoundingClientRect().bottom, vh: innerHeight };
    });
    expect(r.top).toBeGreaterThanOrEqual(r.header - 1);
    expect(r.bottom).toBeLessThanOrEqual(r.vh + 1);
  }
});
