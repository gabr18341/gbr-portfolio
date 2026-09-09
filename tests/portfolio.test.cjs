// Run with a local server: PORTFOLIO_URL=http://127.0.0.1:4318 node --test tests/portfolio.test.cjs
// Requires Playwright and an installed Chrome browser; no production data is accessed.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const { readFileSync, existsSync, mkdirSync } = require("node:fs");
const { join } = require("node:path");
const base = process.env.PORTFOLIO_URL || "http://127.0.0.1:4318";
const screenshots = process.env.PORTFOLIO_SCREENSHOTS;
let browser;
before(async () => {
  browser = await chromium.launch({ channel: "chrome", headless: true });
  if (screenshots) mkdirSync(screenshots, { recursive: true });
});
after(async () => {
  await browser?.close();
});
async function pageFor(options = {}) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    ...options,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  await page.goto(base);
  await page.evaluate(() => document.fonts.ready);
  return { page, context };
}
test("sections, five selected projects, case study and all 21 original projects are preserved", async () => {
  const { page, context } = await pageFor();
  assert.deepEqual(
    await page.locator("main>section").evaluateAll((xs) => xs.map((x) => x.id)),
    ["home", "prsso-case-study", "portfolio", "skills", "contact"],
  );
  assert.deepEqual(
    await page.locator("#selected-projects h3").allTextContents(),
    [
      "PRSSO ERP",
      "PRSSO.com",
      "Saudi Flavor House",
      "TRP.sa",
      "Nufuz Al-Khaleej",
    ],
  );
  assert.equal(await page.locator(".port-box").count(), 21);
  assert.equal(await page.locator("details[open]").count(), 0);
  assert.equal(
    await page.locator("#home h1").textContent(),
    "Hi! I'm Gaber Ahmed",
  );
  assert.equal(await page.locator("#home .word").count(), 3);
  assert.equal(await page.locator("#home .work-approach").count(), 1);
  assert.equal(await page.locator("#home .approach-steps li").count(), 3);
  assert.equal(await page.locator("#home .erp-showcase").count(), 0);
  assert.equal(await page.locator("#home .btn").count(), 1);
  assert.match(
    await page.locator("#home .btn").getAttribute("href"),
    /api.whatsapp.com/,
  );
  assert.equal(await page.locator("#experience").count(), 0);
  assert.equal(await page.locator("#skills .skill-label").count(), 15);
  assert.equal(
    await page.locator("#prsso-case-study img").getAttribute("src"),
    "images/prsso-erp-dashboard.png",
  );
  assert.doesNotMatch(
    await page.locator("main").textContent(),
    /AI-generated concept|Operational Portal · Login required/,
  );
  assert.equal(
    await page
      .locator("#selected-projects .project-link")
      .first()
      .getAttribute("href"),
    "#prsso-case-study",
  );
  if (screenshots) {
    await page.screenshot({ path: join(screenshots, "desktop-hero.png") });
    await page
      .locator("#prsso-case-study")
      .screenshot({ path: join(screenshots, "case-study.png") });
  }
  await context.close();
});
test("the six private projects retain website links with noninteractive source labels", async () => {
  const { page, context } = await pageFor();
  for (const name of [
    "DRA.sa",
    "TRP.sa",
    "DRA Events",
    "Qoon Express",
    "Dragon App",
    "Nufuz Al-Khaleej",
  ]) {
    const card = page.locator(".port-box").filter({
      has: page.getByRole("heading", {
        name,
        exact: true,
        includeHidden: true,
      }),
    });
    assert.equal(
      await card.locator(".source-note").textContent(),
      "Private source code",
    );
    assert.equal(
      await card.locator(".source-note").evaluate((el) => el.tagName),
      "SPAN",
    );
    assert.equal(
      await card.locator(".source-note").getAttribute("tabindex"),
      null,
    );
    assert.equal(await card.locator('a[href*="github.com"]').count(), 0);
    assert.equal(await card.locator('a[href^="https://"]').count(), 1);
  }
  assert.equal(await page.locator('a[href*="gabr18431"]').count(), 0);
  assert.equal(
    await page.locator('a[href="https://github.com/gabr18341"]').count(),
    1,
  );
  await context.close();
});
test("selected-work filters, accessible states and counts agree; archives remain independent", async () => {
  const { page, context } = await pageFor();
  for (const [filter, n] of [
    ["business-systems", 1],
    ["company-websites", 3],
    ["web-applications", 1],
    ["all", 5],
  ]) {
    await page.locator(`[data-filter="${filter}"]`).click();
    assert.equal(
      await page.locator("#selected-projects .port-box:not([hidden])").count(),
      n,
    );
    assert.equal(
      await page.locator(".project-count").textContent(),
      `Showing ${n} of 5 selected projects`,
    );
    assert.equal(
      await page.locator('[data-filter][aria-pressed="true"]').count(),
      1,
    );
  }
  await page.locator("details summary").first().click();
  assert.equal(await page.locator("details[open] .port-box").count(), 4);
  await page.locator("details summary").nth(1).click();
  assert.equal(await page.locator("details[open] .port-box").count(), 16);
  await context.close();
});
for (const [width, touch] of [
  [320, true],
  [375, true],
  [768, true],
  [1024, true],
  [1440, true],
]) {
  test(`all card details are visible without hover, unclipped and touchable at ${width}px`, async () => {
    const { page, context } = await pageFor({
      viewport: { width, height: 950 },
      hasTouch: touch,
      isMobile: width < 769,
    });
    await page
      .locator("details")
      .evaluateAll((xs) => xs.forEach((x) => (x.open = true)));
    const cards = await page.locator(".port-box").evaluateAll((xs) =>
      xs.map((card) => {
        const content = card.querySelector(".port-content"),
          s = getComputedStyle(content),
          box = content.getBoundingClientRect();
        return {
          opacity: s.opacity,
          pointer: s.pointerEvents,
          transform: s.transform,
          overflow: content.scrollHeight > content.clientHeight + 1,
          children: [...content.querySelectorAll("h3,p,a")].every((el) => {
            const r = el.getBoundingClientRect();
            return r.top >= box.top - 1 && r.bottom <= box.bottom + 1;
          }),
          clamp: [...content.querySelectorAll("p,h3")].some((el) => {
            const c = getComputedStyle(el);
            return (
              c.overflow === "hidden" ||
              (c.webkitLineClamp !== "none" && c.webkitLineClamp !== "unset")
            );
          }),
          taps: [...content.querySelectorAll("a")].every(
            (a) => a.getBoundingClientRect().height >= 44,
          ),
        };
      }),
    );
    assert.equal(cards.length, 21);
    for (const c of cards) {
      assert.equal(c.opacity, "1");
      assert.equal(c.pointer, "auto");
      assert.equal(c.transform, "none");
      assert.equal(c.overflow, false);
      assert.equal(c.children, true);
      assert.equal(c.clamp, false);
      assert.equal(c.taps, true);
    }
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
    // The first touch activates the case-study link instead of only revealing the overlay.
    await page.locator("#selected-projects .project-link").first().tap();
    assert.equal(new URL(page.url()).hash, "#prsso-case-study");
    if (screenshots && width === 375) {
      await page
        .locator("#selected-projects .port-box")
        .nth(2)
        .screenshot({ path: join(screenshots, "mobile-card.png") });
    }
    await context.close();
  });
}
test("desktop hover and keyboard focus both reveal the project and reachable actions", async () => {
  const { page, context } = await pageFor();
  const card = page.locator("#selected-projects .port-box").nth(1),
    content = card.locator(".port-content");
  await card.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  assert.equal(
    await content.evaluate((el) => getComputedStyle(el).opacity),
    "0",
  );
  await card.hover();
  await page.waitForTimeout(250);
  assert.equal(
    await content.evaluate((el) => getComputedStyle(el).opacity),
    "1",
  );
  await page.mouse.move(0, 0);
  await card.focus();
  await page.waitForTimeout(250);
  assert.equal(
    await content.evaluate((el) => getComputedStyle(el).opacity),
    "1",
  );
  assert.notEqual(
    await card.evaluate((el) => getComputedStyle(el).outlineStyle),
    "none",
  );
  await page.keyboard.press("Tab");
  assert.equal(
    await page.locator(":focus").getAttribute("class"),
    "project-link",
  );
  assert.equal(
    await content.evaluate((el) => getComputedStyle(el).pointerEvents),
    "auto",
  );
  if (screenshots)
    await card.screenshot({
      path: join(screenshots, "desktop-focused-card.png"),
    });
  await context.close();
});
test("mobile navigation supports keyboard, Escape and internal links", async () => {
  const { page, context } = await pageFor({
    viewport: { width: 375, height: 812 },
  });
  const button = page.locator("#menu-icon");
  await button.focus();
  await page.keyboard.press("Enter");
  assert.equal(await button.getAttribute("aria-expanded"), "true");
  await page.keyboard.press("Escape");
  assert.equal(await button.getAttribute("aria-expanded"), "false");
  assert.equal(await page.locator(":focus").getAttribute("id"), "menu-icon");
  await button.click();
  await page.locator('nav a[href="#contact"]').click();
  assert.equal(new URL(page.url()).hash, "#contact");
  assert.equal(await button.getAttribute("aria-expanded"), "false");
  await context.close();
});
test("no-JavaScript content, assets, local anchors, reduced motion and form remain usable", async () => {
  const { page, context } = await pageFor({
    javaScriptEnabled: false,
    viewport: { width: 375, height: 812 },
    reducedMotion: "reduce",
  });
  assert.equal(await page.locator("#selected-projects .port-box").count(), 5);
  await page.locator("details summary").nth(1).click();
  assert.equal(await page.locator("details[open] .port-box").count(), 12);
  assert.equal(
    await page.locator("#contact-form").getAttribute("action"),
    "mailto:gabr18341@gmail.com",
  );
  const broken = await page
    .locator('a[href^="#"]')
    .evaluateAll((xs) =>
      xs
        .filter((a) => !document.getElementById(a.hash.slice(1)))
        .map((a) => a.hash),
    );
  assert.deepEqual(broken, []);
  const assets = await page
    .locator("img")
    .evaluateAll((xs) => xs.map((x) => x.getAttribute("src")));
  for (const asset of assets)
    assert.equal(existsSync(join(__dirname, "..", asset)), true);
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );
  await context.close();
});
test("console is clean and no misleading stack spellings or percentage ratings remain", async () => {
  const context = await browser.newContext(),
    page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base);
  await page.locator('[data-filter="company-websites"]').click();
  assert.deepEqual(errors, []);
  const html = readFileSync(join(__dirname, "..", "index.html"), "utf8");
  assert.doesNotMatch(
    html,
    /SUBAPASE|Next js|Javascript|Git &amp; Github|data-percent/,
  );
  await context.close();
});
