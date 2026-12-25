/**
 * Phase 9 — the Arabic version: right-to-left layout and motion, Tajawal, translated
 * text with no English left behind, hreflang both ways, language choice on "/", and
 * the same no-JS and accessibility guarantees as the English pages.
 */
import AxeBuilder from "@axe-core/playwright";
import { test, expect, type Page } from "@playwright/test";
import { waitForMotion } from "./helpers";

const PAGES = ["/ar", "/ar/work/prsso-erp"];
const width = (page: Page) => page.viewportSize()?.width ?? 1440;

async function open(page: Page, path = "/ar") {
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
  await waitForMotion(page);
}

/*
 * Latin words allowed on Arabic pages: names of technologies, products, companies and
 * domains, plus the record id and the site's wordmark. Anything else is untranslated.
 */
const LATIN_OK = new Set(
  [
    "React", "Next.js", "TypeScript", "JavaScript", "Supabase", "PostgreSQL", "Vue", "Nuxt",
    "HTML", "CSS", "Tailwind", "Git", "GitHub", "Vercel", "REST", "API", "ERP", "PWA",
    "GSAP", "Odoo", "ERPNext", "Material", "UI", "Flexbox", "Grid", "Full-Stack",
    "PRSSO", "PRSSO.com", "Mizan", "TRP.sa", "DRA.sa", "DRA", "Events", "Qoon", "Express",
    "Dragon", "App", "Filmpire", "Bazar", "Saudi", "Flavor", "House", "LinkedIn", "WhatsApp",
    "Instagram", "Facebook", "English", "REC-001", "gaber.ahmed",
  ].map((w) => w.toLowerCase()),
);

test("Arabic pages are right-to-left, in Tajawal, with Latin digits kept", async ({ page }) => {
  for (const path of PAGES) {
    await open(page, path);
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    const h1 = page.getByRole("heading", { level: 1 });
    const font = await h1.evaluate((el) => getComputedStyle(el).fontFamily);
    expect(font.toLowerCase()).toContain("tajawal");
    expect(await page.evaluate(() => document.fonts.check('700 32px "Tajawal"', "مرحباً"))).toBe(true);
    // Arabic is never letter-spaced (it would pull joined letters apart).
    const spaced = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("h1, h2, h3, p, a, li, span")]
        .filter((el) => /[؀-ۿ]/.test(el.textContent ?? "") && el.offsetParent)
        .filter((el) => !["normal", "0px"].includes(getComputedStyle(el).letterSpacing)).length,
    );
    expect(spaced).toBe(0);
  }
});

test("no untranslated English is left in the visible Arabic text", async ({ page }) => {
  for (const path of PAGES) {
    await open(page, path);
    const words = await page.evaluate(() => {
      const out: string[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode as Text;
        const el = node.parentElement;
        // Decorative copies (typed roles, record chips) are aria-hidden; their text is stated elsewhere.
        if (!el || el.closest("script, style, [aria-hidden='true']")) continue;
        if (el.closest("[lang]")?.getAttribute("lang") !== "ar") continue; // e.g. the "English" link
        out.push(...(node.textContent?.match(/[A-Za-z][A-Za-z0-9.+-]*[A-Za-z0-9]/g) ?? []));
      }
      // Accessible names and alt text count too.
      document.querySelectorAll("[aria-label], img[alt]").forEach((el) => {
        if (el.closest("[lang]")?.getAttribute("lang") !== "ar") return;
        const v = el.getAttribute("aria-label") ?? el.getAttribute("alt") ?? "";
        out.push(...(v.match(/[A-Za-z][A-Za-z0-9.+-]*[A-Za-z0-9]/g) ?? []));
      });
      return out;
    });
    const stray = [...new Set(words)].filter(
      // Domains (frame labels) and the email address are names, not words.
      (w) => !LATIN_OK.has(w.toLowerCase()) && !/\.(com|sa|net|app)$|^gabr18341$|^gmail/i.test(w),
    );
    expect(stray, `untranslated on ${path}`).toEqual([]);
  }
});

test("hreflang is reciprocal, x-default is English, canonicals point at each language", async ({ page }) => {
  for (const sub of ["", "/work/prsso-erp"]) {
    for (const locale of ["en", "ar"]) {
      await page.goto(`/${locale}${sub}`);
      const links = await page.locator('link[rel="alternate"][hreflang]').evaluateAll((ls) =>
        Object.fromEntries(ls.map((l) => [l.getAttribute("hreflang"), new URL(l.getAttribute("href")!).pathname])),
      );
      expect(links).toEqual({ en: `/en${sub}`, ar: `/ar${sub}`, "x-default": `/en${sub}` });
      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(new URL(canonical!).pathname).toBe(`/${locale}${sub}`);
      await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
        "content",
        locale === "ar" ? "ar_SA" : "en_US",
      );
    }
  }
  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/ar/work/prsso-erp");
  expect(sitemap).toContain('hreflang="ar"');
});

test("'/' follows the browser's language; the switch keeps the page and remembers the choice", async ({ browser }, info) => {
  test.skip(info.project.name !== "desktop-1440", "server routing: one project is enough");
  for (const [lang, expected] of [["ar-SA,ar;q=0.9,en;q=0.5", "/ar"], ["en-US,en;q=0.9", "/en"], ["fr-FR", "/en"]]) {
    const ctx = await browser.newContext({ extraHTTPHeaders: { "Accept-Language": lang } });
    const res = await ctx.request.get("/", { maxRedirects: 0 });
    expect(new URL(res.headers().location, "http://x").pathname).toBe(expected);
    await ctx.close();
  }
  const ctx = await browser.newContext({ extraHTTPHeaders: { "Accept-Language": "en-US" } });
  const page = await ctx.newPage();
  await page.goto("/en/work/prsso-erp");
  const toArabic = page.locator("[data-lang-switch]");
  await expect(toArabic).toHaveAttribute("hreflang", "ar");
  await toArabic.click();
  await expect(page).toHaveURL(/\/ar\/work\/prsso-erp$/);
  await page.locator("[data-lang-switch]").click();
  await expect(page).toHaveURL(/\/en\/work\/prsso-erp$/);
  await ctx.close();
});

test("the record reads in Arabic, and the review gate runs right to left", async ({ page }, info) => {
  await open(page);
  await expect(page.locator("[data-contact-record]")).toContainText("جاهز للنقاش");
  await expect(page.locator("#delivery [data-stamp]")).toHaveText("تم التسليم");
  await open(page, "/ar/work/prsso-erp");
  await expect(page.locator("[data-gate]")).toContainText("تمت المراجعة");
  // Arabic statuses are drawn whole, never split into letters.
  const split = await page.locator(".status-morph-live").evaluateAll((els) =>
    els.filter((el) => /[؀-ۿ]/.test(el.textContent ?? "") && el.children.length !== 1).length,
  );
  expect(split).toBe(0);

  const motion = width(page) >= 768 && info.project.name !== "reduced-motion";
  if (!motion) return;
  const gate = page.locator("[data-review-gate]");
  const vh = await page.evaluate(() => innerHeight);
  const cardTop = await page.locator("[data-gate]").evaluate((el) => el.getBoundingClientRect().top + scrollY);
  for (let i = 1; i <= 14; i++) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), ((cardTop - vh * 0.6) * i) / 14);
    await page.waitForTimeout(60);
  }
  await expect(gate.locator(".sr-only")).toHaveText("قيد المراجعة");
  // In RTL the record comes from the inline start (right) and waits to the right of the gate.
  const pos = await gate.evaluate((el) => ({
    token: el.querySelector("[data-record-token]")!.getBoundingClientRect().left,
    bar: el.querySelector("[data-gate-bar]")!.getBoundingClientRect().right,
  }));
  expect(pos.token).toBeGreaterThanOrEqual(pos.bar);
});

test("Arabic headings split only into lines, never letters", async ({ page }, info) => {
  test.skip(info.project.name === "reduced-motion", "reduced motion keeps headings whole");
  await open(page);
  const heading = page.locator("#portfolio-title");
  await heading.scrollIntoViewIfNeeded();
  await expect(heading).toHaveAccessibleName(/مبنيّة حول غاية/);
  expect(await heading.locator(".split-char, [class*='char']").count()).toBe(0);
});

test("Arabic pages: no critical or serious axe violations", async ({ page }, info) => {
  test.skip(!["desktop-1440", "mobile-375"].includes(info.project.name), "one desktop and one phone run");
  for (const path of PAGES) {
    await open(page, path);
    await page.waitForTimeout(800);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
    expect(serious.map((v) => `${v.id}: ${v.nodes.length}`), path).toEqual([]);
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("Arabic pages read completely, with the record's final status in words", async ({ page }) => {
    await page.goto("/ar");
    await expect(page.locator("#selected-projects [data-project]:visible")).toHaveCount(5);
    await expect(page.locator('[data-project="prsso-erp"] a').first()).toHaveAttribute("href", "/ar/work/prsso-erp");
    await page.goto("/ar/work/prsso-erp");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("PRSSO ERP");
    await expect(page.locator("[data-review-gate] .sr-only")).toHaveText("تمت المراجعة");
  });
});

test("the email draft is written in Arabic", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop-1440", "form logic: one project is enough");
  await open(page);
  await page.locator("#contact-form").evaluate((form) => form.setAttribute("data-dry-run", ""));
  await page.locator("#contact-name").fill("زائر تجريبي");
  await page.locator("#contact-email").fill("visitor@example.com");
  await page.locator("#contact-topic").selectOption({ index: 1 });
  await page.locator("#contact-message").fill("رسالة تجريبية");
  await page.locator("#contact-form button[type=submit]").click();
  const draft = await page.locator("#contact-form").getAttribute("data-draft");
  expect(decodeURIComponent(draft!)).toContain("مشروع: استفسار عبر الموقع من زائر تجريبي");
});
