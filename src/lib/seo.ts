import { profile } from "@/content/en/profile";
import { skills } from "@/content/en/skills";
import { caseStudy } from "@/content/en/case-study";

/**
 * Canonical site origin, read at build time:
 * 1. SITE_URL, when set (a custom domain);
 * 2. on Vercel, the project's production domain, which Vercel exposes to every
 *    build (previews included), so canonical links always name production;
 * 3. the local test server.
 */
const vercelProduction = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = (
  process.env.SITE_URL ||
  (vercelProduction ? `https://${vercelProduction}` : "http://localhost:4318")
).replace(/\/$/, "");

/** Keep previews out of search: NOINDEX=1, or any Vercel preview deployment. */
export const noIndex = process.env.NOINDEX === "1" || process.env.VERCEL_ENV === "preview";

/** Stable entity ids, so every page points at the same Person and WebSite. */
export const ids = {
  person: `${siteUrl}/en#person`,
  website: `${siteUrl}/#website`,
};

/** One third-person sentence, built only from claims already on the page. */
export const personSummary = `${profile.name} is a ${profile.roles[0]} and ${profile.roles[1]} who builds production-ready web applications, ERP workflows and business platforms with React, Next.js, TypeScript, Supabase and PostgreSQL.`;

function person() {
  return {
    "@type": "Person",
    "@id": ids.person,
    name: profile.name,
    jobTitle: profile.roles[0],
    description: personSummary,
    email: `mailto:${profile.email}`,
    url: `${siteUrl}/en`,
    sameAs: [profile.github, profile.linkedin],
    knowsAbout: ["Business systems", "ERP", ...skills.groups.flatMap((g) => g.items)],
  };
}

function website() {
  return {
    "@type": "WebSite",
    "@id": ids.website,
    url: `${siteUrl}/en`,
    name: profile.name,
    inLanguage: "en",
    publisher: { "@id": ids.person },
  };
}

/** WebSite + ProfilePage(Person) for the home page. */
export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      website(),
      {
        "@type": "ProfilePage",
        url: `${siteUrl}/en`,
        isPartOf: { "@id": ids.website },
        mainEntity: person(),
      },
    ],
  };
}

/** Case study as a CreativeWork by the same Person, with breadcrumbs. */
export function caseStudyJsonLd(path: string, description: string) {
  const url = `${siteUrl}${path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${url}#case-study`,
        url,
        name: `${caseStudy.title} case study`,
        description,
        inLanguage: "en",
        author: { "@id": ids.person },
        isPartOf: { "@id": ids.website },
        about: {
          "@type": "SoftwareApplication",
          name: caseStudy.title,
          applicationCategory: "BusinessApplication",
        },
        keywords: caseStudy.lead.tags.join(", "),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: profile.name, item: `${siteUrl}/en` },
          { "@type": "ListItem", position: 2, name: `${caseStudy.title} case study`, item: url },
        ],
      },
    ],
  };
}
