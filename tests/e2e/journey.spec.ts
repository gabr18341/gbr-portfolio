/**
 * The journey as still pictures: what visitors get without a graphics chip, with reduced
 * motion or with data saver. `?scene=pictures` asks for it on any machine.
 * The live scene is tested in journey-scene.spec.ts.
 */
import { test, expect } from "@playwright/test";
import { waitForMotion } from "./helpers";

const CHAPTERS = ["home", "approach", "prsso-case-study", "mizan", "company-websites", "delivery"];

test("as pictures, every stop shows its picture and its words", async ({ page }) => {
  await page.goto("/en?scene=pictures");
  await waitForMotion(page);
  for (const id of CHAPTERS) {
    const chapter = page.locator(`#${id}`);
    await chapter.scrollIntoViewIfNeeded();
    const picture = chapter.locator(".chapter-still img");
    await expect(picture).toBeVisible();
    await expect(picture).toHaveAttribute("alt", /\w{4}/);
    await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(chapter.locator(":is(h1, h2)")).toBeVisible();
  }
  await expect(page.locator(".journey-canvas")).toHaveCount(0);
});

for (const [locale, side] of [["en", "left"], ["ar", "right"]] as const) {
  test(`${locale}: on a wide screen the words stand at the reading side`, async ({ page }, info) => {
    test.skip(info.project.name !== "desktop-1440", "wide layout");
    await page.goto(`/${locale}?scene=pictures`);
    await waitForMotion(page);
    const box = (await page.locator("#mizan .slip").boundingBox())!;
    const middle = box.x + box.width / 2;
    if (side === "left") expect(middle).toBeLessThan(720);
    else expect(middle).toBeGreaterThan(720);
  });
}
