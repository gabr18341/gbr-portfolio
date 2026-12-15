/**
 * Lighthouse CI budgets (phase 8.2). Mobile emulation with Lighthouse's default
 * throttling, three runs per page, median asserted. Reports stay on disk
 * (.lighthouseci/); nothing is uploaded.
 * Run: npm run build && npm run lhci
 */
module.exports = {
  ci: {
    collect: {
      startServerCommand: "npm run start -- -p 4319 -H 127.0.0.1",
      startServerReadyPattern: "Ready",
      url: ["http://127.0.0.1:4319/en", "http://127.0.0.1:4319/en/work/prsso-erp"],
      numberOfRuns: 3,
      settings: {
        // Lighthouse's default form factor is mobile (Moto G Power, slow 4G).
        chromeFlags: "--headless=new --no-sandbox",
      },
    },
    assert: {
      assertions: {
        "largest-contentful-paint": ["error", { maxNumericValue: 2500, aggregationMethod: "median-run" }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.1, aggregationMethod: "median-run" }],
        // Lab stand-in for INP: main-thread blocking during load.
        "total-blocking-time": ["error", { maxNumericValue: 200, aggregationMethod: "median-run" }],
        "categories:accessibility": ["error", { minScore: 0.95 }],
        "categories:best-practices": ["warn", { minScore: 0.95 }],
        "categories:seo": ["error", { minScore: 0.95 }],
      },
    },
    upload: {
      target: "filesystem",
      outputDir: ".lighthouseci",
    },
  },
};
