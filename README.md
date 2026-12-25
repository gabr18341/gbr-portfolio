# Gaber Ahmed — Portfolio (Next.js rebuild)

This is a rebuild of the portfolio with Next.js 16 (App Router), three.js, GSAP 3.15 + ScrollTrigger, Lenis, and next-intl. The home page is a 3D journey (`src/components/journey/`, `src/lib/journey/`; see phase 10 in [`docs/decisions.md`](docs/decisions.md)). The previous static site is kept in [`legacy/`](legacy) as the content reference until content parity (phase 2).

## Develop

```sh
npm install
npm run dev            # http://localhost:3000 → redirects to /en
```

## Verify

```sh
npm run typecheck      # route types + tsc
npm run lint           # eslint
npm run lint:logical   # forbids physical-direction utilities (RTL readiness)
npm run build
npm run test:e2e       # Playwright (installed Chrome), 320–1440px, touch, reduced motion, no-JS, axe
```

## Deploy settings

| Variable | Purpose |
|---|---|
| `SITE_URL` | Production origin (e.g. `https://example.com`) used for canonical URLs, Open Graph, JSON-LD, `sitemap.xml`, `robots.txt` and `llms.txt`. On Vercel it falls back to the project's production domain (`VERCEL_PROJECT_PRODUCTION_URL`); set it once a custom domain is attached. |
| `NOINDEX=1` | Adds `noindex` and makes `robots.txt` disallow everything. Vercel preview deployments (`VERCEL_ENV=preview`) get this automatically. |

## Structure

- `src/app/[locale]/`: routes for `en` and `ar` (right-to-left). `/` redirects by the browser's language; the header's language link switches the same page.
- `src/i18n/`: next-intl routing, request config (locale from `next/root-params`) and navigation.
- `src/proxy.ts`: locale redirect (Next 16's renamed middleware).
- `src/lib/motion/`: GSAP registration, motion tokens, `useMotion` (scoped, responsive, reduced-motion aware) and direction helpers.
- `src/providers/smooth-scroll.tsx`: a single root Lenis instance driven by the GSAP ticker. It is not mounted when motion is reduced.
- `src/components/`: journey, layout, motion primitives and sections.
- `src/lib/journey/`: the 3D road (three.js, in a worker) and its baked scenes in `public/journey/`.
- `src/content/en/`, `src/content/ar/`: evidence-backed content (see `docs/content-evidence.md`). `src/content/types.ts` makes the Arabic files match the English shape, keeping ids, statuses, links and slugs fixed; components read the current language through `useContent()`.
- `src/lib/motion/status-labels.ts`: the record's statuses and their Arabic words.
- `messages/`: UI strings.
- `tests/e2e/`: Playwright suite.

Content lives in `src/content/en/` (verbatim from the legacy site, bounded by `docs/content-evidence.md`); sections in `src/components/sections/`; project images in `src/assets/images/` (static imports, AVIF/WebP via `next/image`).

## Motion rules

- Animate only `transform`, `opacity` and short `clip-path`. Eases are `power3/4.out` and `expo.out`; never bounce or elastic.
- Content is server-rendered and visible without JS. `[data-reveal]` is hidden only when JS runs and motion is allowed, with a 3s CSS safety net.
- The on-site "Reduce motion" toggle and the system setting both remove Lenis and all scroll-driven motion.
- At most one pinned scene per page (home: the journey).
- Every horizontal motion value is multiplied by `dirSign()` so it mirrors in RTL.

See [`docs/decisions.md`](docs/decisions.md), [content evidence](docs/content-evidence.md) and [image provenance](docs/image-provenance.md).
