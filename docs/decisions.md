# Decisions

Owner decisions for the Next.js rebuild. The full research and plan are in the research report (not part of this repository).

| # | Decision | Choice | Date |
|---|----------|--------|------|
| 1 | Language | English first. Arabic (RTL) after launch (phase 9), with `app/[locale]` and logical CSS from day one. | 2026-12-14 |
| 2 | Color mode | One mode: the journey starts at night and ends in the morning, and the pages after it stay in that daylight (phase 10). Before: dark only. | 2026-12-14 |
| 3 | WebGL | Since 2026-12-25 the home page is a 3D journey (phase 10). Before: none at launch. The hero visual is HTML/CSS: first an SVG system diagram, since 2026-12-16 a business-system console (see Hero console). | 2026-12-14 |
| 4 | Metrics | None. The story is told through record stages, and `content-evidence.md` forbids invented ERP numbers. | 2026-12-14 |
| 5 | Creative direction | "The Traveling Record": a status card travels across sections on DrawSVG connectors (Request → Understood → Connected → Validated → Reviewed → Delivered → Ready to discuss). | 2026-12-14 |

## Palette

Owner palette (2026-12-14): `#0A0F14` `#0F3D3E` `#2E6F73` `#7FB3B8` `#EADCC8` `#C6601F`. Contrast ratios are measured against `ink-950`.

| Token | Hex | Source | Use |
|-------|-----|--------|-----|
| `ink-950` | `#0A0F14` | palette | page background |
| `ink-900` | `#0C1C20` | derived | alternate sections |
| `ink-850` | `#0F2A2D` | derived | cards and surfaces |
| `ink-800` | `#0F3D3E` | palette | lines, borders, connectors |
| `ink-700` | `#2E6F73` | palette | strong borders and inactive nodes (3.3:1, graphics only, never text) |
| `fg` | `#EADCC8` | palette | primary text (14.3:1) |
| `fg-muted` | `#7FB3B8` | palette | secondary text (8.3:1) |
| `signal` | `#C6601F` | palette | accent: record, active edges, focus, fills (4.7:1) |
| `signal-text` | `#E08A4F` | derived | accent for small text on any surface (≥ 4.5:1 up to `ink-800`) |

Rules:
- `signal` is used only for what is active or moving in the story.
- Small orange text uses `signal-text`.
- Text on an orange fill is `ink-950` (4.7:1), never cream (3.1:1).

## Phase 4: core motion system (2026-12-14)

| Piece | Where | Behaviour |
|-------|-------|-----------|
| Split headings | `components/motion/split-heading.tsx` | Section h2s rise line by line from a mask (SplitText, `type: "lines"` only, `autoSplit`, `aria: "auto"`). Never characters, so Arabic stays shaped. Not used on the hero h1. |
| Hero entrance | `globals.css` `hero-in` | Pure CSS before hydration, transform + opacity from 0.1, staggered with `--i`. LCP measured equal with and without motion (e2e). |
| Card reveals | `components/motion/reveal-batch.tsx` | `ScrollTrigger.batch` at `top 82%`, stagger 0.08s. Items opt in with `data-reveal-item`. |
| Typed role | `components/motion/typed-role.tsx` | Visual line is `aria-hidden`; the full role list stays for screen readers and is what no-JS / reduced-motion visitors see. Since 2026-12-16 no Pause button in the hero (owner request); the header's "Reduce motion" switch, on every page, is the WCAG 2.2.2 stop mechanism. Stops off screen and in background tabs. |
| Reading progress | header `.scroll-progress` | CSS `animation-timeline: scroll(root block)` under `@supports`; hidden under reduced motion. |
| Micro-interactions | `.link-underline`, `components/motion/magnetic.tsx` | Underline grows from the inline start (0.45s). Magnetic pull on "Let’s Talk" and the form submit, fine pointer only, capped at 10px. |

Rules learned:
- Pre-hide with **opacity only**, never `visibility`/`autoAlpha`: hidden content would leave the accessibility tree (heading lists, find-in-page) until scrolled to.
- `gsap.matchMedia` runs a setup only when one condition matches, so `useMotion` carries an always-true `any: "all"` condition. Without it, phones without a fine pointer got no motion at all.
- `html.reduced-motion` is the single switch when JS runs (it already follows the system setting unless the on-site toggle overrides it). The `prefers-reduced-motion` media query is kept only for no-JS.
- JS budget: the initial load is ~203 KB gzip (~199 KB before phase 4). The 170 KB target is above what the framework baseline allows today; an e2e ceiling of 230 KB catches regressions, and the reduction belongs to the performance phase.

## Phase 5: the Traveling Record (2026-12-14)

The record (`REC-001`) follows the story: Request → Understood → Connected → Validated → Reviewed → Delivered → Ready to discuss. Stages only, no metrics.

| Piece | Where | Behaviour |
|-------|-------|-----------|
| Hero console | `sections/record-console.tsx`, `motion/console-motion.tsx` | Replaced the node diagram on 2026-12-16 at the owner's request ("weak and seen on most sites"). A small business-system window with illustrative records (no sample-data chip since 2026-12-16, owner request): module rail, an approvals inbox where REC-001 arrives on top, and REC-001's five-stage route. A floating card, "Requested by: You", lifts out past the window's outer corner and is the record that leaves on scroll. `md` and up only; one `role="img"` with the window `aria-hidden`. Opening ends ~1.15s after first paint (budget 1.6s after LCP, e2e); a mouse tilts the window under 4°. |
| StatusMorph | `motion/status-morph.tsx` | Shared letters slide, others leave up / arrive from below. Fixed width (monospaced cells for the widest status). Arabic crossfades instead (never split). One sr-only copy, not a live region. |
| Approach scene | `sections/approach-steps.tsx` | The page's only pin (≥ 768px, full motion), 200% of the viewport, scrub 1. Cards arrive scattered (transforms only), a line grows along their top edge and the record stops at each card. Phones: no pin, cards switch on at the reading line. Reduced / no JS: all cards on. |
| Flow segments | `motion/flow-segment.tsx` | One leg per section along its top border, alternating direction, status changes halfway. Approach, case study, selected work, contact. Phones: line only. |
| Stations + phone strip | `motion/record-station.tsx`, `layout/header-record.tsx` | Each section declares its status; on phones a strip under the header shows it (decorative, aria-hidden). |

Rules learned:
- Straight lines grow with `scaleX`, not DrawSVG on a stretched SVG (`preserveAspectRatio="none"` distorts dash lengths and the dash repeats).
- States that follow a scrubbed timeline are read in the **timeline's** `onUpdate`: the trigger's callback stops when scrolling stops, while the animation is still catching up.
- The pin adds scroll space above later sections. Two consequences, both fixed: (1) a page opened at a hash, or an anchor clicked before hydration, is re-aligned once after ScrollTrigger's next refresh (the refresh restores the old scroll position, so aligning earlier is undone); (2) Lenis re-measures (`lenis.resize()`) on every ScrollTrigger refresh, or an early anchor click is capped at the old page height.
- The header offset lives in `html { scroll-padding-top }`: native focus scrolling and Lenis anchors both read it.
- The scene's start state never dims text (it would fail contrast before the scene is reached); "not yet reached" is the card's off state.
- Flip was not needed: the scattered → settled layout is a transform tween, which scrubs cleanly in both directions.
- JS: ~209 KB gzip initial (+6 KB for DrawSVG and phase 5).

## Phase 6: case study, work, archive, skills, contact (2026-12-14)

| Task | Where | Behaviour |
|------|-------|-----------|
| 6.1 Image frame | `motion/expand-frame.tsx` | The case-study screenshot grows from 82% to full width while it enters (desktop, scrub). Scale, never clip: the image's own sample-data labels and the "Concept preview" caption stay readable the whole time (e2e). |
| 6.2 Card stack | `motion/card-stack.tsx`, `[data-stacked]` in globals.css | Challenge → Product → Contribution → Outcome stick under the header, each covered card quietens (scale 0.965, overlay) only while the next one slides over it. Sticky only from 768 × 720, and only when every card fits on screen, so a stuck card never hides its own last lines. No ancestor uses `overflow: hidden/auto` (e2e walks them). |
| 6.3 Review gate | `motion/review-gate.tsx` | New status **In review** before **Reviewed**. The record runs up to the gate, waits, turns Reviewed, then passes. The server HTML, reduced motion and phones show the end state: gate open, "Reviewed". |
| 6.4 Selected work | `sections/selected-work.tsx` | Screenshot uncovered top to bottom (clip on the image only, never on the frame label), slow parallax inside, ±3° tilt with a fine pointer. Desktop only; `next/image` with `sizes` throughout. |
| 6.5 Filters with Flip | `lib/motion/flip.ts` | Flip is **loaded after the page** (dynamic import), not in the initial bundle. Leaving items fade, the rest slide in flow, entering items fade in, then `ScrollTrigger.refresh()`. Instant under reduced motion or before Flip has arrived. `hidden` is set on the DOM by `flipToggle`, so React never hides a card mid-fade. A filter settles any not-yet-revealed card (`settleReveal`), so a late scroll reveal cannot interrupt the Flip. |
| 6.5 Archive chips | `sections/archive-records.tsx` | One chip per type present in the group, with counts and "Showing x of y" (live). Hidden without JS. |
| 6.6 Archive preview | same | A small screenshot follows a fine pointer (`quickTo`), above the cursor so the row being read stays clear, hidden over links and buttons. No pointer listeners on touch or under reduced motion; decorative (aria-hidden). |
| 6.7 Skills | `motion/skill-modules.tsx` | Icons draw once on entry (DrawSVG on the `data-draw` paths); a light runs along the card edge under a fine pointer. **LogoLoop not used**: the tech is already listed in each module, and a loop would need its own pause control for no new information. |
| 6.8 Contact | `sections/contact-form.tsx` | The form opens with the record: `REC-001 · Ready to discuss`, plain server HTML. |

Learned: the desktop app's browser pane throttles timers when not in front, so it can show a Flip as "stuck"; judge motion timing in Playwright (a foreground browser), not the pane.

JS: 212 KB gzip initial (+3 KB); Flip comes as its own chunk after load.

## Phase 7 — Case page and page transitions

- **Route `/en/work/prsso-erp`**, fully static (`○`). Every sentence comes from `caseStudy` (the same evidenced copy as the home section); a test asserts the page adds no new claims and no metrics. The concept-preview labels stay on the image.
- **Shared morph only on the way in** (`<ViewTransition share={{ "nav-forward": "morph", default: "none" }}>`). The card frame grows into the hero frame (0.6 s, in-out ease, a 2 px blur at mid-flight). Going back is an instant swap: the hash scroll to `#portfolio` happens after the snapshot, so a morph or crossfade would show the wrong place first. Browser back/forward never animates (React/Next behaviour).
- **No directional page slides.** Only the root crossfades (0.2 s out, 0.3 s in). Lower risk, and the header stays still: it has its own `view-transition-name` with no animation.
- **Fallbacks.** Without the View Transitions API the links navigate normally (tested by deleting `startViewTransition`). Without JS every link is a real href. Under reduced motion (system or the site toggle) every `::view-transition-*` animation is off.
- **Header and footer are rendered by each page, not the layout.** With Cache Components a page left behind stays in the DOM inside a hidden `<Activity>`, so ids such as `#home` and `#main` would exist twice. Each page passes its own skip-link target and "Back to top" target, and says whether it is the home page (in-page anchors and scroll spy there, `/en#section` links elsewhere). No URL hooks, so nothing needs a Suspense boundary.
- **Hash re-align is per mount** (a ref re-armed in a layout effect), so returning to `/en#…` re-aligns after the Approach pin again.
- **Next project = the following selected project** (PRSSO.com, external link). It grows 0.72 → 1 from the bottom edge with scroll, desktop with full motion only. No horizontal scroll; elsewhere it is a plain card.
- **Tests use role-based locators on navigations**, because hidden Activity pages still match CSS selectors.
- Initial JS: home 218 KB, case page 220 KB (ceiling 230; Phase 8 reduces it).

## Phase 8 — Hardening and launch prep

- **8.1 Initial JS 218 → 165 KB (home), 157 KB (case page)** gzip, measured as the chunks the server HTML names. GSAP + plugins (48 KB) and Lenis (7 KB) are separate chunks fetched once the page has hydrated (`loadMotionLib()`), arriving about 250 ms later on a fast connection. `@/lib/motion/gsap` keeps its exports as live bindings, so motion code is unchanged; `useMotion` waits for the library, and code outside a setup (filter chips, `settleReveal`) checks `motionLibReady()` and shows the final state. React + the Next router are ~135 KB of what remains and cannot be cut. Test: initial ≤ 170 KB, total ≤ 230 KB, no GSAP in the initial chunks.
- **8.2 Lighthouse CI** (`lighthouserc.cjs`, `npm run lhci`): mobile, 3 runs, median. Budgets LCP ≤ 2.5 s, CLS ≤ 0.1, TBT ≤ 200 ms (lab stand-in for INP), accessibility and SEO ≥ 95. Result: 100 in every category on both pages; home LCP 0.91 s, TBT ~65 ms; case page LCP 1.2 s, TBT ~20 ms. Reports stay on disk, nothing is uploaded. `.github/workflows/quality.yml` runs typecheck, lint, build, Playwright and Lighthouse on push and pull request (Node from `.nvmrc`).
- **TBT fix:** on first load the ~40 motion setups ran inside the hydration commit (one ~400 ms task under Lighthouse's simulated mobile CPU). Until the page has loaded they are now queued and run in 12 ms slices in mount order, with one `ScrollTrigger.refresh` at the end. After that (client navigation, motion toggle) a setup runs at once in its layout effect, as before, so the card → hero morph is unaffected.
- **Bug found by the suite:** with Lenis mounting late, its "new route → scroll to top" effect also ran on first mount and could throw an early scroller back to the top. It now runs only on a change of route (regression test added and shown to fail on the old code).
- **8.3 Accessibility:** new `a11y.spec.ts` walks every Tab stop on both pages (desktop and phones): visible, has a focus ring, fully in view, never under the fixed header, including inside the pinned Approach scene. Every control on both pages is ≥ 24×24 px (inline text links excepted, per 2.5.8). Fixed: the hero email and phone links were 20 px tall above 640 px (now 24 px). A text area is checked for its first line only, since browsers scroll a focused one just until its caret shows. axe: no serious or critical violations on any viewport.
- **8.4 Safari / iOS: verified in Playwright WebKit (Safari's engine), not on a real iPhone.** Two projects run the whole suite: `mobile-webkit` (iPhone 13) and `desktop-webkit` (Desktop Safari, 1440 wide). Chrome's `channel` now sits on the Chromium projects only. CI installs `chrome webkit`. What WebKit found:
  - Real bug: Safari drew the topic `<select>` as its own 23 px control and ignored the padding (fails 2.5.8 and looks unlike the other fields). It now uses `appearance-none` with a drawn chevron.
  - Real bug: WebKit does not scroll a focused control that is already partly in view, so the name and email fields stayed cut off at the bottom on a phone. Fixed with `scroll-padding-bottom: 1.5rem` on `html`.
  - Test change, not a site change: on macOS, Safari's Tab visits form controls only; Option+Tab reaches links. The keyboard tests press `Alt+Tab` in WebKit.
  - Test timing: the pin-release check waits two frames before measuring, and the flow-drawing test gets triple time in WebKit.
  - Address bar: Playwright cannot emulate iOS Safari's collapsing bar. By code: every full-height rule uses `svh` (no `vh`/`dvh`), so page height does not change when the bar moves. ScrollTrigger ignores height-only resizes under 25% on touch devices (GSAP default). Lenis leaves touch scrolling native (`syncTouch: false`). The only pin is desktop-only.
  - Still owed: one pass on a real iPhone (or the iOS Simulator after installing Xcode) after deploy.
- Lint: `npm run lint` now ignores `legacy/` (the old static site, 296 problems) and generated reports, so the CI lint step can pass.
- **8.5 Share cards and old links:** `opengraph-image.tsx` for both pages (1200×630, prerendered, site palette and record motif, Latin text only). `/index.html`, `/index` and `/en/index.html` redirect (308) to `/en`; `/` redirects to `/en`, and browsers keep the `#fragment`, so the old anchors (`#home`, `#portfolio`, `#prsso-case-study`, `#skills`, `#contact`) still land on their sections.

### Launch checklist (owner decisions)

1. Choose the host and domain. The repo has no hosting setting yet (no CNAME, Vercel or Netlify config).
2. Set `SITE_URL` to the final origin at build time: canonical links, the sitemap, JSON-LD and the absolute share-image URLs all come from it (default is `http://localhost:4318`).
3. If the old site lived at another address (for example GitHub Pages), point that address at the new one; the in-app redirects above only cover paths on the new host.
4. Check the share cards with each platform's preview tool after deploy.

## Phase 9 — Arabic (2026-12-15)

Owner decisions: Claude drafts the Arabic text and the owner reviews it before launch; the Arabic font is Tajawal; `/` follows the browser's language.

- **Routing.** `ar` joins `en` in `src/i18n/routing.ts`. next-intl's proxy sends `/` to `/ar` for Arabic browsers (Accept-Language, then the `NEXT_LOCALE` cookie) and to `/en` otherwise. Both languages are prerendered.
- **Content.** `src/content/ar/*` has the same shape as the English, checked by `Localized<T>` in `src/content/types.ts`: text may change, identifiers may not (statuses, icons, filter values, slugs, links). UI strings live in `messages/ar.json` with the same keys as `en.json`. Counts pass digits as text, so Arabic pages keep Latin digits like the rest of the site.
- **Client bundle.** next-intl runs on the server only. Client components get the locale and the `UI` strings through a small context (`src/i18n/client-text.tsx`, plain `{name}` slots), and their content arrives as props from server parents, so the browser never loads the other language or next-intl's client runtime. Without this the English home page went 16 KB over its 170 KB initial-JS budget.
- **Record statuses.** The English status words stay the identifiers; `statusLabel()` gives the words shown (طلب، تم الفهم، تم الربط، تم التحقق، قيد المراجعة، تمت المراجعة، تم التسليم، جاهز للنقاش). StatusMorph draws Arabic whole and crossfades it: splitting would break the joined letters.
- **Typography.** Tajawal (400/500/700, Arabic subset) loads only on Arabic pages and is not preloaded, so English pages never fetch it. On Arabic pages it leads both the sans and the mono stacks (Latin stays in Plex and JetBrains Mono), letter-spacing is 0 everywhere, body lines are 1.8 and headings 1.35.
- **RTL.** Layout was already logical-property only (`lint:logical`). New fixes: the hero diagram puts its icons at the inline start and its labels run leftwards; the two email arrows mirror like the other arrow links. Motion already multiplied every x by `dirSign()`; the review gate test now checks that in RTL the record waits on the right of the gate.
- **Search.** Every page lists `en`, `ar` and `x-default` (English) alternates; canonicals and `og:locale` (`en_US` / `ar_SA`) follow the page; the sitemap lists both languages with their alternates; JSON-LD keeps one Person (`/en#person`) with the other-language name as `alternateName`; `llms.txt` stays English and links to `/ar`.
- **Not done.** The Open Graph cards are still the English ones on Arabic pages: Satori's shaping of Arabic was not verified, so an Arabic card would need a static PNG. Real-device Safari on iPhone was not checked.
- **Tests.** `tests/e2e/arabic.spec.ts`: lang/dir, Tajawal in use, no letter-spacing on Arabic, no untranslated English in text or accessible names (allowlist of technology and brand names), reciprocal hreflang and canonicals, language choice on `/` and the switch, record and review gate in RTL, axe on both pages, no-JS reading and the Arabic email draft. The keyboard walk and target-size checks (`a11y.spec.ts`) now include both Arabic pages.

## Phase 10 — The journey (2026-12-25, branch `journey-3d`)

Owner request: a 3D site that tells a story and takes the visitor on a journey. One order, `REC-001`, leaves the client's shop at night on a delivery bike, stops at the work on the way and reaches the client's door in the morning.

| Stop | Chapter (`id`) | What the scene shows | Record |
|------|----------------|----------------------|--------|
| 1 | `home` | The shop; the order goes over the counter onto the bike | Request |
| 2 | `approach` | Loose notes settle on a board: requirements, business rules, permissions | Understood |
| 3 | `prsso-case-study` | A building cut open: five departments light up along one line, then the PRSSO ERP dashboard | Connected |
| 4 | `mizan` | A supermarket keeps selling offline; its invoices sync once the tower is back | Validated |
| 5 | `company-websites` | Three shop windows with the real sites | Reviewed |
| 6 | `delivery` | The box is opened and a working system comes out, beside a blank request form | Delivered |

- **Structure.** `components/journey/journey.tsx` is ordinary server HTML: six sections with their own headings, links and anchors (the old ids still work). Behind it sits one sticky stage. The hero, the pinned Approach scene and the home copy of the case study were replaced; the full case study stays at `/work/prsso-erp`, and the introduction, roles and contact details moved to `about`.
- **Renderer.** `lib/journey/` uses three.js alone (React Three Fiber would add a second React renderer for a scene that React never changes). It runs in a worker on an OffscreenCanvas, or on the page where that is missing. `route.ts` holds the road and every camera framing.
- **Light.** Modelled and lit in Blender (Cycles), then baked: one texture per stop, so there are no real-time lights or shadows. The moving parts have one texture per stop and cross-fade.
- **Weight.** Nothing of the scene is in the initial JavaScript. After the page has loaded: three.js in the worker, then about 1.4 MB for the first stop on a phone; the other stops follow in the background, nearest first (6.7 MB for the whole road). Files in `public/journey/<version>/` are cached for a year: put changed files in a new version folder and update `lib/journey/assets.ts`.
- **Pictures instead of the scene** (`data-mode="still"`): reduced motion, no JavaScript, data saver, no graphics chip, a scene that fails or takes over 30 s, or one that stays under about 8 frames a second at its lowest resolution. One framed picture per stop with a written description. `?scene=3d` forces the scene and `?scene=pictures` the pictures, for tests.
- **English.** The road was built right to left. The English canvas is mirrored as a whole, and its signs, notes and screens were made mirrored so they read correctly.
- **Daylight.** `.daylight` in `app/journey.css` gives the same colour tokens morning values, so no component changed. Contrast is noted there.
