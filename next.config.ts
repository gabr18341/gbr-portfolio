import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Phase 8.5: the old static site was a single index.html. Its section anchors
  // (#home, #portfolio, #prsso-case-study, #skills, #contact) all exist on /en, and
  // browsers keep the #fragment across a redirect.
  async redirects() {
    return [
      { source: "/index.html", destination: "/en", permanent: true },
      { source: "/index", destination: "/en", permanent: true },
      { source: "/en/index.html", destination: "/en", permanent: true },
    ];
  },
  // The journey's baked scenes: versioned folder (src/lib/journey/assets.ts), so they never change.
  async headers() {
    return [
      {
        source: "/journey/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
