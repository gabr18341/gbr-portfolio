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
export function GET() {
  const lines = [
    `# ${profile.name}`,
    "",
    `> ${personSummary}`,
    "",
    "## Pages",
    `- [${profile.name}: portfolio](${siteUrl}/en): roles, approach, selected work, skills and contact`,
    `- [${caseStudy.title} case study](${siteUrl}/en/work/prsso-erp): ${caseStudy.lead.paragraphs[1]}`,
    "",
    "## Selected work",
    ...selectedProjects.map((p) => `- ${p.title}: ${p.description} Contribution: ${p.contribution}`),
    "",
    "## Skills",
    ...skills.groups.map((g) => `- ${g.title}: ${g.items.join(", ")}`),
    "",
    "## Contact",
    `- Email: ${profile.email}`,
    `- GitHub: ${profile.github}`,
    `- LinkedIn: ${profile.linkedin}`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
