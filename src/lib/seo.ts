import { getContent } from "@/content";
import { routing } from "@/i18n/routing";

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

/** Stable entity ids, so every page in both languages points at the same Person and WebSite. */
export const ids = {
  person: `${siteUrl}/en#person`,
  website: `${siteUrl}/#website`,
};

/** hreflang map for a path under the locale, e.g. "" or "/work/prsso-erp". */
export function languageAlternates(path: string) {
  return {
    ...Object.fromEntries(routing.locales.map((l) => [l, `/${l}${path}`])),
    "x-default": `/${routing.defaultLocale}${path}`,
  };
}

/** Open Graph locale tag. */
export function ogLocale(locale: string) {
  return locale === "ar" ? "ar_SA" : "en_US";
}

/** One third-person sentence, built only from claims already on the page. */
export function personSummary(locale: string) {
  const { profile } = getContent(locale);
  return locale === "ar"
    ? `${profile.name} ${profile.roles[0]} و${profile.roles[1]}، يبني تطبيقات ويب جاهزة للتشغيل الفعلي وسير عمل أنظمة ERP ومنصات أعمال باستخدام React و Next.js و TypeScript و Supabase و PostgreSQL.`
    : `${profile.name} is a ${profile.roles[0]} and ${profile.roles[1]} who builds production-ready web applications, ERP workflows and business platforms with React, Next.js, TypeScript, Supabase and PostgreSQL.`;
}

function person(locale: string) {
  const { profile, skills } = getContent(locale);
  const other = getContent(locale === "ar" ? "en" : "ar").profile.name;
  return {
    "@type": "Person",
    "@id": ids.person,
    name: profile.name,
    alternateName: other,
    jobTitle: profile.roles[0],
    description: personSummary(locale),
    email: `mailto:${profile.email}`,
    url: `${siteUrl}/${locale}`,
    sameAs: [profile.github, profile.linkedin],
    knowsAbout: [...(locale === "ar" ? ["أنظمة الأعمال"] : ["Business systems"]), "ERP", ...skills.groups.flatMap((g) => g.items)],
  };
}

function website(locale: string) {
  return {
    "@type": "WebSite",
    "@id": ids.website,
    url: siteUrl,
    name: getContent(locale).profile.name,
    inLanguage: [...routing.locales],
    publisher: { "@id": ids.person },
  };
}

/** WebSite + ProfilePage(Person) for the home page. */
export function personJsonLd(locale: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      website(locale),
      {
        "@type": "ProfilePage",
        url: `${siteUrl}/${locale}`,
        inLanguage: locale,
        isPartOf: { "@id": ids.website },
        mainEntity: person(locale),
      },
    ],
  };
}

/** Case study as a CreativeWork by the same Person, with breadcrumbs. */
export function caseStudyJsonLd(locale: string, path: string, description: string) {
  const { profile, caseStudy } = getContent(locale);
  const url = `${siteUrl}${path}`;
  const name = locale === "ar" ? `دراسة حالة ${caseStudy.title}` : `${caseStudy.title} case study`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${url}#case-study`,
        url,
        name,
        description,
        inLanguage: locale,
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
          { "@type": "ListItem", position: 1, name: profile.name, item: `${siteUrl}/${locale}` },
          { "@type": "ListItem", position: 2, name, item: url },
        ],
      },
    ],
  };
}
