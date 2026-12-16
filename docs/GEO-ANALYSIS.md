# GEO / SEO analysis: Gaber Ahmed portfolio

Audited on 2026-12-15 against the local production build (`next start`, `/en` and `/en/work/prsso-erp`). The site is not deployed yet, so nothing here was measured in live search or in an AI assistant.

Google's own position applies throughout: optimizing for AI search "is still SEO". AI Overviews and AI Mode are served from the normal Googlebot index. ChatGPT, Claude and Perplexity cite pages their search crawlers can fetch and read.

## 1. GEO readiness score: 67 / 100

This is a checklist heuristic for setting priorities. It is not a predicted citation rate.

| Area | Score | Why |
|---|---|---|
| Citability | 15 / 25 | The meta description is a clear third-person summary. The hero intro is written in the first person. The case page is short (about 330 visible words). |
| Structure | 15 / 20 | One H1 that contains the name, five clear H2s on the home page, and lists for skills and projects. Some headings are abstract ("Built around a purpose."). |
| Multi-modal | 12 / 15 | Real screenshots with `next/image`, an SVG diagram, and OG images. No video. |
| Authority and entity | 7 / 20 | No dates on pages. `sameAs` lists only GitHub and LinkedIn. No off-site mentions yet. No photo of the person. |
| Technical access | 18 / 20 | All content is server-rendered and readable without JavaScript. robots.txt allows every crawler. A sitemap exists. Canonical URLs still point to localhost until `SITE_URL` is set. |

## 2. Platform readiness (qualitative, not measured)

- **Google Search, AI Overviews, AI Mode:** ready once deployed and indexed. Rankings for the name and niche terms still have to be earned, and nothing can be measured before launch.
- **ChatGPT Search / Claude search / Perplexity:** their search crawlers are allowed. These systems lean on entity signals (LinkedIn, GitHub, mentions), which are thin today.
- **Bing / Copilot:** submit the sitemap in Bing Webmaster Tools after launch.

## 3. Search and entity grounding check (WebSearch proxy)

Run on 2026-12-16 with the owner's go-ahead, one day after the Arabic version went live. A point-in-time snapshot from one web search tool (US results), not a measure of what ChatGPT, Gemini or Perplexity answer.

| # | Query | Site appeared? | Domain cited? | What came back | Factual errors about the owner |
|---|---|---|---|---|---|
| 1 | `Gaber Ahmed software engineer` | No | No | Other people named Ahmed Gaber (LinkedIn, theorg.com, dev.to) | None (owner not identified) |
| 2 | `Gaber Ahmed ERP developer` | No | No | Other ERP developers with similar names (Upwork, Fiverr, LinkedIn) | None |
| 3 | `ERP developer Saudi Arabia Next.js Supabase` | No | No | Saudi job ads and freelance listings | None |
| 4 | `freelance business systems developer Gulf` | No | No | Marketplace hiring pages | None |
| 5 | `who built PRSSO ERP` | No | No | Generic ERP vendor pages; no PRSSO mention | None |
| 6 | `Mizan ERP Sudan supermarket ERP` | No | No | An unrelated Odoo-based "Mizan" vendor (mizan-ct.odoo.com) | None, but a name clash |
| 7 | `"gaber-ahmed.vercel.app"` | No | No | mostafa-gaber.vercel.app and other similar names | None |

**Reading.** The site is not in this index yet: it is new, on a `vercel.app` subdomain, with no links pointing to it. Nothing wrong is said about the owner because nothing is said at all. Two entity risks show up: "Ahmed Gaber" (reversed order) belongs to several better-known engineers, and "Mizan ERP" is also an Odoo vendor's product name.

**Next steps (owner's actions, outside the code):**
1. Add the site to Google Search Console and Bing Webmaster Tools and submit `/sitemap.xml` (Bing feeds Copilot and ChatGPT search).
2. Link the site from the GitHub profile (website field and profile README) and from LinkedIn, using the exact name "Gaber Ahmed" and the same headline.
3. Write "Gaber Ahmed" in that order everywhere, and pair "Mizan ERP" with "Sudan" or the client's name to separate it from the Odoo vendor.
4. A custom domain is optional; it helps memorability more than ranking.

Recheck on 2027-01-15 (30 days), with the same 7 queries.

## 4. AI crawler access (robots.txt: `User-Agent: * / Allow: /`)

Each crawler is reported separately. The site has no specific rules, so all of them are allowed by the wildcard.

| Crawler | What it controls | Status |
|---|---|---|
| Googlebot | Google Search, AI Overviews, AI Mode | Allowed |
| Google-Extended | Gemini / Vertex training and grounding (not Search) | Allowed |
| OAI-SearchBot | ChatGPT Search citations | Allowed |
| GPTBot | OpenAI training only | Allowed |
| Claude-SearchBot | Claude search citations | Allowed |
| ClaudeBot | Anthropic training only | Allowed |
| PerplexityBot | Perplexity search | Allowed |
| Applebot / Applebot-Extended | Siri, Spotlight, Safari / Apple AI training | Allowed |
| CCBot | Common Crawl training | Allowed |

For a personal portfolio, allowing everything is the right default: being known is the goal. Training access is a licensing preference, not a search factor.

Preview deployments built with `NOINDEX=1` block all crawlers. Never set it on production.

## 5. llms.txt

**Added** at `/llms.txt`, generated at build time from the same content files as the pages, so it can never claim more than the site does. Google ignores it and it does not affect rankings. It is a cheap map for other AI tools and carries no weight in the score above.

## 6. Off-site entity consistency

| Profile | Check after launch |
|---|---|
| GitHub `gabr18341` | Set the profile's website field to the new domain. Add a profile README with the same one-line summary as the site. |
| LinkedIn | Add the domain under contact info. The headline should match the site's role, "Full-Stack Software Engineer". |
| Instagram `gaber_younes_5` | The handle uses "Gaber Younes" while the site uses "Gaber Ahmed". The owner should decide which name the public identity uses. It is not in `sameAs`. |
| Facebook | Personal; not in `sameAs`. |
| Old GitHub Pages site | Point it at the new domain (see the launch checklist in `decisions.md`). |

## 7. Passage-level citability

- **Strong:** the meta description, the hero intro paragraph, and each project's description plus contribution are short, self-contained and factual.
- **Weak:** the case page's opening paragraph starts with a general statement ("Sales, purchasing, stock, and manufacturing are connected decisions"). The direct answer ("PRSSO ERP brings these workflows into one operational portal…") comes second.
- **Missing:** a visible third-person sentence such as "Gaber Ahmed is a Full-Stack Software Engineer…". It now exists in the structured data and `llms.txt` (`personSummary` in `src/lib/seo.ts`) but not on the page. Showing it on the page, for example as a footer line, needs the owner's wording approval.

## 8. Server-side rendering

All text is in the server HTML (about 1,760 visible words on `/en`), and the no-JavaScript tests cover it. Motion only adds behaviour and never hides content from crawlers that do not run scripts.

## 9. Top 5 highest-impact changes

1. **Deploy with `SITE_URL` set to the real domain** (blocker). Canonical URLs, sitemap, Open Graph URLs, JSON-LD ids and `llms.txt` all derive from it. Then verify the site in Google Search Console and Bing Webmaster Tools and submit `/sitemap.xml`.
2. **Link back from GitHub and LinkedIn** to the domain, with the same name and role. This is the cheapest entity signal and needs no code.
3. **Add a second case page (Mizan ERP)** from the owner-confirmed facts in `content-evidence.md`. Then lengthen the PRSSO ERP page with its existing modules and contribution text. Pages that answer "what did he build and how" are what assistants quote.
4. **Arabic version (Phase 9)** with `hreflang="ar"`. Saudi and Gulf clients often search in Arabic, and Arabic results are less crowded.
5. **Put the third-person summary on the page** and add a real headshot as `Person.image`. Both strengthen the entity.

## 10. Structured data

**Implemented:**
- **Home page:** `@graph` with `WebSite` (id `/#website`) and `ProfilePage` → `Person` (id `/en#person`). The Person carries a description, email, GitHub and LinkedIn `sameAs`, and `knowsAbout` built from the 15 skills.
- **Case page:** `CreativeWork` (author is the same `Person` id, `about` is a `SoftwareApplication` of category BusinessApplication) plus a `BreadcrumbList`.

**Later:**
- `Person.image` once a photo exists.
- `dateModified` on case pages once publish dates are real, not build dates.
- `alternateName` with the Arabic spelling of the name, as the owner writes it.

## 11. Content reformatting suggestions

- On the case page, lead with the direct answer: "PRSSO ERP is an operational platform connecting sales, purchasing, inventory, manufacturing and approvals for PRSSO." Then give the context.
- Make abstract H2s say what the section contains. For example, "Built around a purpose." could become "Selected work: ERP and business websites". This needs the owner's approval because it changes the voice.
- Optionally, give each selected project a "Built with" line that repeats the tech names in prose, not only as tags.
