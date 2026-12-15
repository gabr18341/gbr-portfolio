import { profile } from "@/content/en/profile";
import { caseStudy } from "@/content/en/case-study";
import { selectedProjects } from "@/content/en/projects";
import { skills } from "@/content/en/skills";
import { personSummary, siteUrl } from "@/lib/seo";

/**
 * /llms.txt: a plain-text map of the site for AI tools that read it.
 * Google Search ignores this file; it is generated from the same content as the
 * pages, so it can never say more than the site does.
 */
/** Absolute address for a project card's link; projects without one are left out. */
function projectUrl(link: (typeof selectedProjects)[number]["link"]) {
  if (link.kind === "website") return link.href;
  if (link.kind === "case-study") return `${siteUrl}${link.href}`;
  return null;
}

export function GET() {
  // llmstxt.org layout: title, summary, free text, then H2 sections that list links.
  const work = selectedProjects.flatMap((p) => {
    const url = projectUrl(p.link);
    return url ? [`- [${p.title}](${url}): ${p.description} Contribution: ${p.contribution}`] : [];
  });
  const lines = [
    `# ${profile.name}`,
    "",
    `> ${personSummary("en")}`,
    "",
    `Skills: ${skills.groups.flatMap((g) => g.items).join("; ")}.`,
    "",
    `Contact: ${profile.email}`,
    "",
    "## Pages",
    `- [${profile.name}: portfolio](${siteUrl}/en): roles, approach, selected work, skills and contact`,
    `- [${caseStudy.title} case study](${siteUrl}/en/work/prsso-erp): ${caseStudy.lead.paragraphs[1]}`,
    `- [${profile.name}: Arabic version](${siteUrl}/ar): the same portfolio and case study in Arabic`,
    "",
    "## Selected work",
    ...work,
    "",
    "## Profiles",
    `- [GitHub](${profile.github}): source and contributions`,
    `- [LinkedIn](${profile.linkedin}): professional profile`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
