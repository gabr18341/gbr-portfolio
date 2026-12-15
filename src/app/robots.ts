import type { MetadataRoute } from "next";
import { noIndex, siteUrl } from "@/lib/seo";

/** Preview deployments (NOINDEX=1 or a Vercel preview) stay out of search results. */
export default function robots(): MetadataRoute.Robots {
  if (noIndex) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
