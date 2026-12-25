import { Journey } from "@/components/journey/journey";
import { About } from "@/components/sections/about";
import { Work } from "@/components/sections/work";
import { Skills } from "@/components/sections/skills";
import { Contact } from "@/components/sections/contact";
import { useLocale } from "next-intl";
import { personJsonLd } from "@/lib/seo";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

/**
 * Home. The journey carries the record from Request to Delivered; it ends in the morning,
 * and the rest of the page (about, all work, skills, contact) stays in that daylight.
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
        <Journey />
        <div className="daylight">
          <About />
          <Work />
          <Skills />
          <Contact />
        </div>
      </main>
      <SiteFooter top="home" />
    </>
  );
}
