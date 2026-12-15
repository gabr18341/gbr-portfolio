import { caseStudy } from "@/content/en/case-study";
import { ogCard, ogContentType, ogSize } from "@/lib/og";
import { routing } from "@/i18n/routing";

export const alt = "PRSSO ERP case study by Gaber Ahmed";
export const size = ogSize;
export const contentType = ogContentType;

// Rendered once per locale at build time.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default function Image() {
  return ogCard({
    eyebrow: "Case study · Gaber Ahmed",
    title: caseStudy.title,
    subtitle: caseStudy.lead.title.join(" "),
    token: "Reviewed",
  });
}
