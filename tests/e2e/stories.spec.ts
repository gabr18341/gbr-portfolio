/**
 * Phase 6 — case study, selected work, archive, skills and contact.
 * Each motion has its reduced-motion, touch and no-JS counterpart.
 */
import { test, expect, type Page } from "@playwright/test";
import { waitForMotion } from "./helpers";

const isReduced = (name: string) => name === "reduced-motion";
const width = (page: Page) => page.viewportSize()?.width ?? 1440;

async function open(page: Page) {
  await page.goto("/en");
  await page.evaluate(() => document.fonts.ready);
  await waitForMotion(page);
}

/** Scroll in steps so scrubbed timelines and once-triggers see every position. */
async function scrollThrough(page: Page, to: number) {
  const from = await page.evaluate(() => scrollY);
  const steps = 14;
  for (let i = 1; i <= steps; i++) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), from + ((to - from) * i) / steps);
    await page.waitForTimeout(60);
  }
}

const topOf = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((el) => el.getBoundingClientRect().top + scrollY);

test("case-study frame grows while its Concept preview caption stays readable", async ({ page }, info) => {
  await open(page);
  const figure = page.locator("[data-case-image]");
  const caption = figure.locator("figcaption");
  await expect(caption).toHaveText(/Concept preview/i);
  const start = (await topOf(page, "[data-expand-frame]")) - (await page.evaluate(() => innerHeight));
  for (let i = 0; i <= 6; i++) {
    await scrollThrough(page, start + i * 120);
    await expect(caption).toBeVisible();
    const box = await caption.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const fig = el.closest("figure")!.getBoundingClientRect();
      return { inFrame: r.bottom <= fig.bottom + 1 && r.top >= fig.top - 1, opacity: +getComputedStyle(el).opacity };
    });
    expect(box.inFrame).toBe(true);
    expect(box.opacity).toBe(1);
  }
  await scrollThrough(page, (await topOf(page, "[data-stack-card]")) - 100);
  const scale = await figure.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
  expect(scale).toBeCloseTo(1, 2);
  if (isReduced(info.project.name) || width(page) < 768) expect(scale).toBe(1);
});

test("case-study cards stack with sticky on large screens only; no ancestor hides overflow", async ({ page }, info) => {
  await open(page);
  await scrollThrough(page, (await topOf(page, "[data-card-stack]")) - 200);
  const stack = await page.locator("[data-stack-card]").first().evaluate((el) => {
    const bad: string[] = [];
    for (let a = el.parentElement; a; a = a.parentElement) {
      const s = getComputedStyle(a);
      for (const o of [s.overflowX, s.overflowY]) if (/hidden|auto|scroll/.test(o)) bad.push(`${a.tagName}.${a.className}:${o}`);
    }
    return { position: getComputedStyle(el).position, bad };
  });
  expect(stack.bad).toEqual([]);
  const big = width(page) >= 768 && (page.viewportSize()?.height ?? 0) >= 720 && !isReduced(info.project.name);
  expect(stack.position === "sticky").toBe(big);
  // Every card's text is readable once reached, whatever the layout.
  for (const card of await page.locator("[data-stack-card]").all()) {
    await card.scrollIntoViewIfNeeded();
    await expect(card.locator("h3")).toBeVisible();
  }
});

test("review gate: the record waits In review, then passes as Reviewed", async ({ page }, info) => {
  await open(page);
  const gate = page.locator("[data-review-gate]");
  const card = page.locator("[data-gate]");
  const motion = width(page) >= 768 && !isReduced(info.project.name);
  if (!motion) {
    await card.scrollIntoViewIfNeeded();
    await expect(gate).toHaveAttribute("data-open", "");
    await expect(gate.locator(".sr-only")).toHaveText("Reviewed");
    return;
  }
  const vh = await page.evaluate(() => innerHeight);
  const cardTop = await topOf(page, "[data-gate]");
  await scrollThrough(page, cardTop - vh * 0.6);
  await page.waitForTimeout(1200); // scrub settles
  await expect(gate.locator(".sr-only")).toHaveText("In review");
  await expect(gate).not.toHaveAttribute("data-open", "");
  const pos = await gate.evaluate((el) => ({
    token: el.querySelector("[data-record-token]")!.getBoundingClientRect().right,
    bar: el.querySelector("[data-gate-bar]")!.getBoundingClientRect().left,
  }));
  expect(pos.token).toBeLessThanOrEqual(pos.bar);
  await scrollThrough(page, cardTop - vh * 0.2);
  await page.waitForTimeout(1200);
  await expect(gate.locator(".sr-only")).toHaveText("Reviewed");
  await expect(gate).toHaveAttribute("data-open", "");
});

test("selected-work screenshots use next/image with sizes, and the Concept preview label is never clipped", async ({ page }) => {
  await open(page);
  const imgs = page.locator("#selected-projects img");
  expect(await imgs.count()).toBeGreaterThanOrEqual(5);
  for (const img of await imgs.all()) {
    await expect(img).toHaveAttribute("sizes", /.+/);
    await expect(img).toHaveAttribute("srcset", /\/_next\/image/);
  }
  const label = page.locator('[data-project="prsso-erp"] [data-frame] figcaption');
  await label.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300); // mid-reveal
  await expect(label).toHaveText(/Concept preview/);
  await expect(label).toBeVisible();
  expect(await label.evaluate((el) => getComputedStyle(el).clipPath)).toBe("none");
});

test("selected-work filter: Flip settles on the right cards, fully visible; instant under reduced motion", async ({ page }, info) => {
  await open(page);
  await page.waitForTimeout(1800); // Flip loads after the page
  await page.locator('[data-filter="company-websites"]').scrollIntoViewIfNeeded();
  await page.locator('[data-filter="company-websites"]').click();
  const cards = page.locator("#selected-projects [data-project]");
  if (isReduced(info.project.name)) {
    expect(await cards.evaluateAll((els) => els.filter((e) => !(e as HTMLElement).hidden).length)).toBe(2);
  }
  await expect(page.locator("[data-project-count]")).toHaveText("Showing 2 of 5 selected projects");
  await expect
    .poll(() =>
      cards.evaluateAll((els) =>
        els
          .filter((e) => !(e as HTMLElement).hidden)
          .map((e) => {
            const m = new DOMMatrix(getComputedStyle(e).transform);
            return `${e.getAttribute("data-category")}:${getComputedStyle(e).opacity}:${m.isIdentity}`;
          }),
      ),
    )
    .toEqual(["company-websites:1:true", "company-websites:1:true"]);
  await page.locator('[data-filter="all"]').click();
  await expect
    .poll(() => cards.evaluateAll((els) => els.filter((e) => !(e as HTMLElement).hidden && getComputedStyle(e).opacity === "1").length))
    .toBe(5);
});

test("archive chips filter the record grid and keep counts in step", async ({ page }, info) => {
  await open(page);
  const group = page.locator("details#earlier-work");
  await group.locator("summary").click();
  const rows = group.locator("[data-project]");
  const total = await rows.count();
  const chip = group.locator('[data-archive-filter="interface-experiments"]');
  const expected = Number(await chip.locator("span").textContent());
  await page.waitForTimeout(1500);
  await chip.click();
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  if (isReduced(info.project.name)) {
    expect(await rows.evaluateAll((els) => els.filter((e) => !(e as HTMLElement).hidden).length)).toBe(expected);
  }
  await expect(group.locator("[data-archive-count]")).toHaveText(`Showing ${expected} of ${total}`);
  // Final state: only that type left, every row fully visible.
  await expect
    .poll(() =>
      rows.evaluateAll((els) => {
        const shown = els.filter((e) => !(e as HTMLElement).hidden);
        return `${shown.length}:${shown.every((e) => (e as HTMLElement).dataset.category === "interface-experiments" && getComputedStyle(e).opacity === "1")}`;
      }),
    )
    .toBe(`${expected}:true`);
  await group.locator('[data-archive-filter="all"]').click();
  await expect.poll(() => rows.evaluateAll((els) => els.filter((e) => !(e as HTMLElement).hidden).length)).toBe(total);
});

test("archive preview follows a fine pointer and never appears on touch or under reduced motion", async ({ page }, info) => {
  await open(page);
  const group = page.locator("details#client-projects");
  await group.locator("summary").click();
  const row = group.locator("[data-project]").first();
  await row.scrollIntoViewIfNeeded();
  const box = (await row.locator("h3").boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + box.height / 2);
  await page.mouse.move(box.x + 60, box.y + box.height / 2, { steps: 4 });
  const preview = group.locator("[data-archive-preview]");
  const fine = await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches);
  if (fine && !isReduced(info.project.name)) {
    await expect.poll(() => preview.evaluate((el) => +getComputedStyle(el).opacity)).toBeGreaterThan(0.9);
    const slug = await row.getAttribute("data-project");
    const shown = await preview.locator("img:not([hidden])").count();
    expect(shown).toBe(1);
    expect(slug).toBeTruthy();
    // Moving onto the row's link hides it: the preview never sits on a control.
    const link = (await row.locator("a").first().boundingBox())!;
    await page.mouse.move(link.x + link.width / 2, link.y + link.height / 2, { steps: 3 });
    await expect.poll(() => preview.evaluate((el) => +getComputedStyle(el).opacity)).toBeLessThan(0.1);
  } else {
    await page.waitForTimeout(500);
    expect(await preview.evaluate((el) => getComputedStyle(el).display === "none" || +getComputedStyle(el).opacity === 0)).toBe(true);
  }
});

test("skill icons end fully drawn; the edge light is only wired for a fine pointer", async ({ page }, info) => {
  await open(page);
  for (const card of await page.locator("[data-skill-group]").all()) {
    await scrollThrough(page, (await card.evaluate((el) => el.getBoundingClientRect().top + scrollY)) - 200);
  }
  await page.waitForTimeout(1800);
  const offsets = await page.locator("[data-skill-group] svg [data-draw]").evaluateAll((paths) =>
    paths.map((p) => {
      const s = getComputedStyle(p);
      const dash = s.strokeDasharray === "none" ? null : parseFloat(s.strokeDasharray.split(/[ ,]+/)[0]);
      const len = (p as SVGPathElement).getTotalLength();
      return dash === null || dash >= len - 0.5;
    }),
  );
  expect(offsets.length).toBeGreaterThan(5);
  expect(offsets.every(Boolean)).toBe(true);
  const fine = await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches);
  const wired = await page.locator("[data-spotlight-on]").count();
  expect(wired).toBe(fine && !isReduced(info.project.name) ? 1 : 0);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the case study, gate, filters and contact record read in their final state", async ({ page }) => {
    await page.goto("/en");
    await expect(page.locator("[data-case-image] figcaption")).toHaveText(/Concept preview/);
    await expect(page.locator("[data-stack-card]")).toHaveCount(4);
    expect(await page.locator("[data-stack-card]").first().evaluate((el) => getComputedStyle(el).position)).not.toBe("sticky");
    await expect(page.locator("[data-review-gate]")).toHaveAttribute("data-open", "");
    await expect(page.locator("[data-review-gate] .sr-only")).toHaveText("Reviewed");
    await expect(page.locator("#selected-projects [data-project]:visible")).toHaveCount(5);
    await expect(page.locator("[data-archive-filter]").first()).toBeHidden();
    await expect(page.locator("[data-contact-record]")).toContainText("Ready to discuss");
  });
});
