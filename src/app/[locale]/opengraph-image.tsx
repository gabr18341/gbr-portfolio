import { profile } from "@/content/en/profile";
import { ogCard, ogContentType, ogSize } from "@/lib/og";
import { routing } from "@/i18n/routing";

export const alt = "Gaber Ahmed: Software Engineer, business systems and web applications";
export const size = ogSize;
export const contentType = ogContentType;

// Rendered once per locale at build time.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default function Image() {
  return ogCard({
    eyebrow: "Software Engineer",
    title: profile.name,
    subtitle: profile.tagline,
    token: "Ready to discuss",
  });
}
