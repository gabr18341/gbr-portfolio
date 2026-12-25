# PRSSO ERP image provenance

- Active asset: `images/prsso-erp-dashboard.png` (1586 × 992).
- Supplied by the user on 2026-09-09 as `ChatGPT Image 9 سبتمبر 2026، 12_31_54 م.png`; copied without image edits.
- Used in the case study and PRSSO ERP project card. The hero now shows a workflow summary.
- The supplied image includes its own “بيانات تجريبية” and “CONCEPT PREVIEW” labels. Its sample figures are illustrative, not evidence of operational results. On 2026-12-15 the owner asked to remove the site's own “Concept preview” text in both languages; the captions now read “Illustrative sample data” / “بيانات توضيحية”. The labels drawn inside the image itself are unchanged.
- Per the user's request, the previous external AI-generated caption and Operational Portal link were removed.
- The earlier generated `prsso-erp-concept.png` is retained locally but is no longer referenced by the page.

# Project screenshots added 2026-12-14

- `src/assets/images/mizan-erp-dashboard.png`: from the owner's Mizan ERP project folder (`marketing-media/desktop-home.png`, 2880 × 1800), resized to 1920 px wide with no other edits. Shows the owner dashboard with sample data (“سوبرماركت النيل”); the figures are illustrative, not operational results.
- `src/assets/images/saudi-flavor-house.webp` and `src/assets/images/prsso-com.webp`: hero screenshots of the live sites, supplied by the owner in chat (2000 × 969), copied unedited. Cards crop them to 16:10 anchored to the top right so the Arabic headline and logo stay in view.
- `nufuz.png` was removed from the app assets with the project; the legacy copy remains under `legacy/images/`.

# Phase 3 visual assets (2026-12-14)

- **Icons** (`src/components/icons/icons.tsx`): 16 custom icons drawn for this site on a 24×24 grid (1.5px stroke, round caps, no fills, no small circles or dots). No third-party icon set is copied. Each line is a separate path for DrawSVG.
- **TRP.sa**: `src/assets/images/trp.jpg` replaces `trp.png`. Captured from the live site https://trp.sa/ with Playwright (installed Chrome, 1440×900 viewport at 2×, 3s after network idle), scaled to 2400×1500 and saved as JPEG (quality 86). No edits. The old capture showed the same page plus a chat widget.
- **Project frames**: selected projects sit in a CSS browser frame whose bar shows the live domain; the PRSSO ERP card's bar reads “PRSSO ERP” (the “Concept preview” wording was removed at the owner's request on 2026-12-15). The frame has no traffic-light dots, by owner request.
- **Hero backdrop**: none since 2026-12-16; the two palette glows (teal and ember) were removed at the owner's request. The static grain remains an inline SVG noise layer (well under 30 KB).
- Screenshots supplied by the owner (Mizan ERP, PRSSO.com, Saudi Flavor House) and the PRSSO ERP concept image were not recaptured. Archive images are not shown on the page yet, so they were not recaptured either.

## Journey scenes (`public/journey/1/`, 2026-12-25)

Modelled for this site in Blender and rendered with its Cycles engine; no third-party models or photographs. The screens inside the scenes are the project screenshots listed above. The lettering on signs uses Alexandria and Lalezar (both SIL Open Font License), converted to geometry. The people, shop and buildings are illustrations, not real clients.
