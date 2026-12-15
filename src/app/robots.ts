import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

/** Preview deployments set NOINDEX=1 so they stay out of search results. */
export default function robots(): MetadataRoute.Robots {
  if (process.env.NOINDEX === "1") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
