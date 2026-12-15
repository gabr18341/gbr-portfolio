/**
 * Phase 8.5 — share cards and links from the old static site.
 */
import { test, expect } from "@playwright/test";

test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "desktop-1440", "server responses: one project is enough");
});

for (const path of ["/en", "/en/work/prsso-erp"]) {
  test(`${path} has a 1200×630 share image with alt text`, async ({ page, request }) => {
    await page.goto(path);
    const og = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(og).toMatch(new RegExp(`${path.replace(/\//g, "\\/")}\\/opengraph-image`));
    await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute("content", "1200");
    await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute("content", "630");
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute("content", /\S/);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
    const res = await request.get(new URL(og!).pathname + new URL(og!).search);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toBe("image/png");
    const png = await res.body();
    expect(png.readUInt32BE(16)).toBe(1200); // IHDR width
    expect(png.readUInt32BE(20)).toBe(630); // IHDR height
  });
}

test("old site URLs redirect instead of ending in 404", async ({ request }) => {
  for (const url of ["/index.html", "/index", "/en/index.html", "/"]) {
    const res = await request.get(url, { maxRedirects: 0 });
    expect([307, 308], url).toContain(res.status());
    expect(res.headers()["location"], url).toMatch(/\/en$/);
  }
});

test("an old anchor link keeps its section after the redirect", async ({ page }) => {
  await page.goto("/#contact");
  await expect(page).toHaveURL(/\/en#contact$/);
  await expect
    .poll(() => page.locator("#contact").evaluate((el) => Math.round(el.getBoundingClientRect().top)), { timeout: 6000 })
    .toBeLessThan(200);
});
