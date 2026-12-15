import { Hero } from "@/components/sections/hero";
import { Approach } from "@/components/sections/approach";
import { CaseStudy } from "@/components/sections/case-study";
import { Work } from "@/components/sections/work";
import { Skills } from "@/components/sections/skills";
import { Contact } from "@/components/sections/contact";
import { useLocale } from "next-intl";
import { personJsonLd } from "@/lib/seo";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

/**
 * Home: Request → Understood → Connected → Validated → Reviewed → Delivered → Ready to discuss.
 * Phase 2 = full content, no motion beyond basic heading reveals.
 */
export default function HomePage() {
  const locale = useLocale();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personJsonLd(locale)).replace(/</g, "\\u003c"),
        }}
      />
      <SiteHeader home skipTo="home" />
      <main id="main">
        <Hero />
        <Approach />
        <CaseStudy />
        <Work />
        <Skills />
        <Contact />
      </main>
      <SiteFooter top="home" />
    </>
  );
}
