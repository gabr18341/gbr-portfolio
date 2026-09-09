# Gaber Ahmed — Portfolio

A static HTML/CSS/JavaScript portfolio focused on business systems and web applications. No build step or database is required.

## Local preview

```sh
python3 -m http.server 4318 --bind 127.0.0.1
```

Open `http://127.0.0.1:4318`. The ERP case study is public page content at `#prsso-case-study`; the external ERP portal is explicitly marked as requiring login.

## Content organization

- Introduction → PRSSO ERP case study → selected work → documented experience → skills → contact.
- Five selected projects: PRSSO ERP, PRSSO.com, Saudi Flavor House, TRP.sa, and Nufuz Al-Khaleej.
- Four additional client projects and twelve earlier projects are preserved in native `details` disclosures.
- Filters and the live counter apply only to `#selected-projects`. Archive groups have their own totals and remain independent.
- DRA.sa, TRP.sa, DRA Events, Qoon Express, Dragon App, and Nufuz Al-Khaleej have noninteractive `Private source code` labels, as confirmed by the owner.
- The professional GitHub account is `gabr18341`. Unverified legacy source links were removed, not redirected to guessed repositories. Original local previews preserve older work whose GitHub Pages demos could not be established on the correct account.
- The contact form opens an email draft; it does not claim to send email.

## Responsive behavior

Desktop project details reveal on hover or `focus-within`. The content determines the card's intrinsic height, avoiding a fixed-height clipping container. At widths up to 768px, or on devices matching `hover: none` or `pointer: coarse`, details are visible in normal flow with `opacity: 1`, `transform: none`, and `pointer-events: auto`. No line clamp is used. The minimum action height is 44px.

## Verification

The browser regression suite requires Node.js, Playwright, and Chrome. Install Playwright in your test environment, then run it while the preview server is running:

```sh
PORTFOLIO_URL=http://127.0.0.1:4318 node --test tests/portfolio.test.cjs
```

If Playwright is supplied by a shared development environment, set `NODE_PATH` to that environment's package directory. Optional `PORTFOLIO_SCREENSHOTS` saves visual verification artifacts outside the website.

Coverage includes five viewport widths (320–1440px), wide touch devices, unclipped text and buttons, first-tap navigation, keyboard focus, menu Escape behavior, filters/counts, archive preservation, private-source labels, no-JavaScript behavior, and console errors. This does not claim WCAG certification or verify every legacy external website's availability.

See [content evidence](docs/content-evidence.md) and [image provenance](docs/image-provenance.md).
