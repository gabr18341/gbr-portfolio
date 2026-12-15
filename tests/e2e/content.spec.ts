/**
 * Content parity with the legacy site (ported from legacy/tests/portfolio.test.cjs).
 */
import { test, expect, type Page } from "@playwright/test";
import { waitForMotion } from "./helpers";

const SELECTED = ["Mizan ERP", "PRSSO ERP", "PRSSO.com", "Saudi Flavor House", "TRP.sa"];
const PRIVATE = ["Mizan ERP", "DRA.sa", "TRP.sa", "DRA Events", "Qoon Express", "Dragon App"];

async function open(page: Page) {
  await page.goto("/en");
  await page.evaluate(() => document.fonts.ready);
  await waitForMotion(page);
}

const isMobile = (name: string) => /mobile|small/.test(name);

test("all 21 projects, the case study, roles and 15 skills are preserved", async ({ page }) => {
  await open(page);
  await expect(page.locator("#home h1")).toHaveText("Hi! I'm Gaber Ahmed");
  await expect(page.locator("#home [data-role]")).toHaveCount(3);
  await expect(page.locator("#approach [data-step]")).toHaveCount(3);
  await expect(page.locator("#selected-projects h3")).toHaveText(SELECTED);
  await expect(page.locator("[data-project]")).toHaveCount(21);
  await expect(page.locator("details[open]")).toHaveCount(0);
  await expect(page.locator("#skills [data-skill]")).toHaveCount(15);
  await expect(page.locator("#prsso-case-study img")).toHaveAttribute("alt", /PRSSO ERP dashboard concept/);
  expect(await page.locator("main").textContent()).not.toMatch(/AI-generated concept|Operational Portal · Login required/);
  await expect(page.locator('[data-project="prsso-erp"] a')).toHaveAttribute("href", "/en/work/prsso-erp");
  await expect(page.locator('[data-project="mizan-erp"] a')).toHaveAttribute("href", "https://mizan-erp-sd.com/");
  await expect(page.getByText("Nufuz Al-Khaleej")).toHaveCount(0);
  await expect(page.locator("#home a.hero-cta")).toHaveAttribute("href", /api\.whatsapp\.com/);
});

test("the six private projects keep one website link and a noninteractive source label", async ({ page }) => {
  await open(page);
  await page.locator("details summary").evaluateAll((els) => els.forEach((el) => (el as HTMLElement).click()));
  for (const name of PRIVATE) {
    const card = page.locator("[data-project]").filter({ has: page.getByRole("heading", { name, exact: true }) });
    const note = card.locator("[data-source-note]");
    await expect(note).toHaveText("Private source code");
    expect(await note.evaluate((el) => el.tagName)).toBe("SPAN");
    await expect(note).not.toHaveAttribute("tabindex", /.*/);
    await expect(card.locator('a[href*="github.com"]')).toHaveCount(0);
    await expect(card.locator('a[href^="https://"]')).toHaveCount(1);
  }
  await expect(page.locator('a[href*="gabr18431"]')).toHaveCount(0);
  await expect(page.locator('a[href="https://github.com/gabr18341"]')).toHaveCount(1);
});

test("selected-work filters, pressed states and counts agree; archives stay independent", async ({ page }) => {
  await open(page);
  const expected: Record<string, number> = {
    all: 5,
    "business-systems": 2,
    "company-websites": 2,
    "web-applications": 1,
  };
  for (const [filter, n] of Object.entries(expected)) {
    await page.locator(`[data-filter="${filter}"]`).click();
    await expect(page.locator("#selected-projects [data-project]:not([hidden])")).toHaveCount(n);
    await expect(page.locator("[data-project-count]")).toHaveText(`Showing ${n} of 5 selected projects`);
    await expect(page.locator('[data-filter][aria-pressed="true"]')).toHaveCount(1);
  }
  await page.locator("details summary").first().click();
  await expect(page.locator("details[open] [data-project]")).toHaveCount(4);
  await page.locator("details summary").nth(1).click();
  await expect(page.locator("details[open] [data-project]")).toHaveCount(16);
});

test("every project's details are visible without hover, unclipped, with ≥ 44px actions", async ({ page }) => {
  await open(page);
  await page.locator("details summary").evaluateAll((els) => els.forEach((el) => (el as HTMLElement).click()));
  // Cards reveal as they scroll into view; visit each one first.
  for (const card of await page.locator("[data-project]").all()) await card.scrollIntoViewIfNeeded();
  await expect
    .poll(() => page.locator("#portfolio [data-reveal-item]").evaluateAll((els) => els.every((el) => getComputedStyle(el).opacity === "1")))
    .toBe(true);
  const cards = await page.locator("[data-project]").evaluateAll((els) =>
    els.map((el) => {
      const s = getComputedStyle(el);
      const text = Array.from(el.querySelectorAll("p, h3")).map((n) => {
        const ns = getComputedStyle(n);
        const hides = [ns.overflowX, ns.overflowY].some((o) => o !== "visible");
        return {
          clamp: ns.webkitLineClamp !== "none" && ns.webkitLineClamp !== "",
          clipped: hides && (n.scrollHeight > n.clientHeight + 2 || n.scrollWidth > n.clientWidth + 2),
        };
      });
      const links = Array.from(el.querySelectorAll("a")).map((a) => a.getBoundingClientRect().height);
      return {
        opacity: s.opacity,
        clamp: text.some((t) => t.clamp),
        clipped: text.some((t) => t.clipped),
        linkOk: links.length > 0 && links.every((h) => h >= 44),
      };
    }),
  );
  expect(cards).toHaveLength(21);
  for (const c of cards) {
    expect(c).toEqual({ opacity: "1", clamp: false, clipped: false, linkOk: true });
  }
});

test("mobile navigation supports keyboard, Escape and internal links", async ({ page }, info) => {
  test.skip(!isMobile(info.project.name), "mobile menu only");
  await open(page);
  const button = page.getByTestId("menu-button");
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(button).toBeFocused();
  await button.click();
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Contact" }).click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(button).toHaveAttribute("aria-expanded", "false");
});

test("contact form validates and prepares an email draft without sending", async ({ page }) => {
  await open(page);
  // Dry run: record the draft but don't open the system mail app (tests use the installed Chrome).
  await page.locator("#contact-form").evaluate((form) => form.setAttribute("data-dry-run", ""));
  const submit = page.locator("#contact-form button[type=submit]");
  await submit.click();
  await expect(page.locator("#contact-name:invalid")).toHaveCount(1);
  await expect(page.locator("#contact-form")).not.toHaveAttribute("data-draft", /.*/);

  await page.locator("#contact-name").fill("Test Visitor");
  await page.locator("#contact-email").fill("visitor@example.com");
  await page.locator("#contact-topic").selectOption("A project");
  await page.locator("#contact-message").fill("Hello there");
  await submit.click();
  const draft = (await page.locator("#contact-form").getAttribute("data-draft")) ?? "";
  expect(draft.startsWith("mailto:gabr18341@gmail.com?subject=")).toBe(true);
  const decoded = decodeURIComponent(draft);
  expect(decoded).toContain("A project: portfolio enquiry from Test Visitor");
  expect(decoded).toContain("Hello there\n\nName: Test Visitor\nEmail: visitor@example.com");
  await expect(page).toHaveURL(/\/en/);
});

test("without JavaScript: all content, five projects, closed archives and a usable form", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/en");
  await expect(page.locator("#selected-projects [data-project]:visible")).toHaveCount(5);
  await expect(page.getByRole("group", { name: "Filter selected projects" })).toBeHidden();
  await expect(page.locator("#contact-form")).toBeVisible();
  await expect(page.locator("#contact-form")).toHaveAttribute("action", /^mailto:/);
  await page.locator("details summary").first().click();
  await expect(page.locator("details[open] [data-project]")).toHaveCount(4);
  await context.close();
});

test("local images and in-page anchors resolve", async ({ page, request }) => {
  await open(page);
  const imgs = await page.locator("img").evaluateAll((els) => els.map((e) => (e as HTMLImageElement).currentSrc || (e as HTMLImageElement).src));
  for (const src of new Set(imgs)) {
    const res = await request.get(src);
    expect(res.ok(), src).toBe(true);
  }
  const anchors = await page.locator('a[href^="#"]').evaluateAll((els) => els.map((e) => e.getAttribute("href")!));
  for (const hash of new Set(anchors)) {
    await expect(page.locator(hash), hash).toHaveCount(1);
  }
  const previews = await page.locator('[data-project] a[href*="/_next/static/media/"]').evaluateAll((els) => els.map((e) => (e as HTMLAnchorElement).href));
  expect(previews.length).toBe(8);
  for (const href of previews) {
    expect((await request.get(href)).ok(), href).toBe(true);
  }
});

test("SEO: metadata, canonical, JSON-LD, robots and sitemap", async ({ page, request }) => {
  await open(page);
  await expect(page).toHaveTitle(/Gaber Ahmed \| Software Engineer/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /PRSSO ERP case study/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/en$/);
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
  const graph: Array<Record<string, unknown>> = ld["@graph"];
  const profilePage = graph.find((n) => n["@type"] === "ProfilePage") as { mainEntity: Record<string, unknown> };
  expect(profilePage.mainEntity.name).toBe("Gaber Ahmed");
  expect(profilePage.mainEntity["@id"]).toMatch(/\/en#person$/);
  expect(profilePage.mainEntity.sameAs).toContain("https://github.com/gabr18341");
  expect(graph.some((n) => n["@type"] === "WebSite")).toBe(true);
  const llms = await request.get("/llms.txt");
  expect(llms.ok()).toBe(true);
  expect(await llms.text()).toMatch(/^# Gaber Ahmed\n/);
  expect((await request.get("/robots.txt")).ok()).toBe(true);
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).toContain("/en</loc>");
});

test("no decorative dots; custom icons and project frames are in place", async ({ page }) => {
  await open(page);
  await expect(page.locator("circle")).toHaveCount(0);
  const dots = await page.locator("body *").evaluateAll((els) =>
    els
      .filter((el) => {
        const r = el.getBoundingClientRect();
        if (r.width < 3 || r.width > 16 || Math.abs(r.width - r.height) > 1) return false;
        const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius);
        return radius >= r.width / 2 - 0.5;
      })
      .map((el) => el.outerHTML.slice(0, 80)),
  );
  expect(dots).toEqual([]);
  await expect(page.locator("#approach [data-step] svg[data-icon]")).toHaveCount(3);
  await expect(page.locator("#prsso-case-study li svg[data-icon]")).toHaveCount(5);
  await expect(page.locator("#skills [data-skill-group] svg[data-icon]")).toHaveCount(3);
  await expect(page.locator("#home [data-node] [data-draw]").first()).toBeAttached();
  await expect(page.locator("#selected-projects [data-frame]")).toHaveCount(5);
  await expect(page.locator('[data-project="mizan-erp"] [data-frame] figcaption')).toHaveText("mizan-erp-sd.com");
  await expect(page.locator('[data-project="prsso-erp"] [data-frame] figcaption')).toHaveText(/Concept preview/);
});
