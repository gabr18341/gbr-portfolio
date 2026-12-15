import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.PORT ?? 4318);
const baseURL = process.env.PORTFOLIO_URL ?? `http://127.0.0.1:${port}`;
/** Chromium projects use the installed Chrome, like the legacy suite. */
const chrome = { channel: "chrome" } as const;

/**
 * Ported from legacy/tests/portfolio.test.cjs (node:test + playwright) to @playwright/test.
 * Uses the installed Chrome channel, like the legacy suite.
 * Run against a production build: `npm run build && npm run test:e2e`.
 */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // 1 retry: the system Chrome occasionally fails to launch (dyld error while a Chrome update is pending).
  retries: 1,
  // Shared CI runners are several times slower than a laptop: give assertions room.
  expect: { timeout: process.env.CI ? 10_000 : 5_000 },
  timeout: process.env.CI ? 60_000 : 30_000,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop-1440", use: { ...chrome, viewport: { width: 1440, height: 1000 } } },
    { name: "laptop-1024", use: { ...chrome, viewport: { width: 1024, height: 768 } } },
    { name: "tablet-768", use: { ...chrome, viewport: { width: 768, height: 1024 }, hasTouch: true } },
    { name: "mobile-375", use: { ...devices["iPhone 13"], ...chrome, defaultBrowserType: "chromium" } },
    { name: "small-320", use: { ...chrome, viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true } },
    {
      name: "reduced-motion",
      use: { ...chrome, viewport: { width: 1440, height: 1000 }, contextOptions: { reducedMotion: "reduce" } },
    },
    // Safari's engine (Playwright WebKit). Not real iOS Safari: no dynamic address bar.
    { name: "mobile-webkit", use: { ...devices["iPhone 13"] } },
    { name: "desktop-webkit", use: { ...devices["Desktop Safari"], viewport: { width: 1440, height: 1000 } } },
  ],
  webServer: process.env.PORTFOLIO_URL
    ? undefined
    : {
        command: `npm run start -- -p ${port} -H 127.0.0.1`,
        url: `${baseURL}/en`,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
});
