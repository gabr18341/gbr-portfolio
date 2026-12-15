import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return routing.locales.flatMap((locale) => [
    { url: `${siteUrl}/${locale}`, changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}/${locale}/work/prsso-erp`, changeFrequency: "monthly", priority: 0.8 },
  ]);
}
