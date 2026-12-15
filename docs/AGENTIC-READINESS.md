# Agentic browsing readiness: gaber-ahmed.vercel.app

Checked on 2026-12-15 against https://gaber-ahmed.vercel.app/en, the production deployment built from commit `d20fa5c`.

## Summary

- **Lighthouse Agentic Browsing:** not tested. The shared PageSpeed Insights quota was used up (HTTP 429) for both mobile and desktop. Rerun with a Google API key, or with the local Lighthouse runner, which downloads `lighthouse@13.5.0`.
- **Agent-UX heuristic (local, 0–100):** 100. The accessibility tree has 39 interactive nodes, none unnamed. There are no click handlers on `div`s, 14 real buttons and 44 real links. This heuristic is separate from Lighthouse.
- **P0 failures:** none in the agent checks. One serious **SEO** fault was found and fixed in code: the production build had no `SITE_URL`, so canonical, Open Graph, the sitemap line in `robots.txt`, the JSON-LD ids and `llms.txt` all pointed to `http://localhost:4318`.

What limits agents and search engines most today: until the fix is deployed, the live site names localhost as its own address.

## Findings by priority

| Priority | Check | Result | Evidence |
|---|---|---|---|
| P0 | Content without JavaScript | pass | 1,746 words in the server HTML; no app-shell marker |
| P0 | robots.txt reachable, groups per AI purpose | pass / info | 200; one `*` group allows everything; no per-purpose groups (a choice, not a fault) |
| P0 | WAF toward AI user agents | pass | GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot and Perplexity-User all got 200 with the same 265,926 bytes and no challenge. Unverified user-agent strings only. |
| P0 | Accessible names and roles | pass | Agent-UX heuristic: 0 unnamed interactive nodes |
| P0 | CLS ≤ 0.1 | not tested on production | The local Lighthouse CI run measured CLS 0 on both pages |
| P1 | Unknown URLs return 404 | pass | The probe URL returned 404, not a catch-all 200 |
| P1 | llms.txt | pass (Lighthouse rules) | 200, `text/plain`. Format notes: 2 links not written as `[name](url)`, 9 list items without links, 3 sections without links. **Fixed**: every list item under an H2 is now a link; skills and contact sit above the first H2 |
| P1 | Content-Signal in robots.txt | info: absent | The owner's training policy is needed before adding one (`ai-train=yes` or `no`) |
| P1 | Markdown delivery | info: absent | `/en.md` returns 404 and `Accept: text/markdown` gets HTML. Optional; no named agent is known to request it |
| P1 | Stable confirmation states, no hover-only menus | manual, not scripted | The mobile menu opens on click and closes on Escape (e2e tests). The contact form shows a visible "draft prepared" state |
| P2/P3 | WebMCP, API catalog, OAuth, A2A, UCP, ai-catalog | N/A | One form (contact, a mailto draft, nothing sent). No tools registered. Not needed for a portfolio |

## Fix made (not yet deployed)

- `src/lib/seo.ts`: `siteUrl` uses `SITE_URL` first. On Vercel it falls back to `https://${VERCEL_PROJECT_PRODUCTION_URL}`, then to localhost. A new `noIndex` flag is true for `NOINDEX=1` or `VERCEL_ENV=preview`, so preview deployments stay out of search automatically. `robots.ts` and the layout use it.
- Checked locally with `VERCEL_PROJECT_PRODUCTION_URL=gaber-ahmed.vercel.app`:
  - canonical is `https://gaber-ahmed.vercel.app/en`;
  - `og:image` is absolute on that domain;
  - robots.txt lists `Sitemap: https://gaber-ahmed.vercel.app/sitemap.xml`.
- When a custom domain is attached, set `SITE_URL` in Vercel to it.

## Access policy

- **Training** (GPTBot, ClaudeBot, CCBot, Google-Extended, Applebot-Extended): allowed through `*`.
- **Search** (Googlebot, OAI-SearchBot, Claude-SearchBot, PerplexityBot): allowed.
- **User-triggered** (ChatGPT-User, Claude-User, Perplexity-User, Google-Agent): allowed. The site has no private paths, so nothing depends on robots.txt to protect it.

## Standards status (as of 2026-12-15)

- WebMCP: draft, browser support split.
- Content-Signal: proposal.
- llms.txt: community proposal; Google says it is not used for Search.
- ai-catalog / ARD, MCP Server Card, Web Bot Auth: drafts.

## How to confirm after deploy

1. Rerun `agentic_check.py https://gaber-ahmed.vercel.app/en --json`: robots `sitemap` should name the vercel.app domain and the llms format notes should be gone.
2. Run `curl -s https://gaber-ahmed.vercel.app/en | grep canonical`: it should show the vercel.app URL.
3. Rerun the Lighthouse Agentic Browsing fraction once a PSI key is configured.
