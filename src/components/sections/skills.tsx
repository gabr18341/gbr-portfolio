import { useContent } from "@/content/use-content";
import { RecordStation } from "@/components/motion/record-station";
import { SectionHeading } from "@/components/ui/primitives";
import { Icon } from "@/components/icons/icons";
import { RevealBatch } from "@/components/motion/reveal-batch";
import { SkillModules } from "@/components/motion/skill-modules";

/** Three skill "modules": icons draw in, edge light on hover (<SkillModules>, phase 6.7). */
export function Skills() {
  const { skills } = useContent();
  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="relative border-t border-ink-800 px-5 py-24 md:px-8 md:py-36"
    >
      <RecordStation status="Delivered" />
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          id="skills-title"
          index="04"
          eyebrow={skills.eyebrow}
          title={skills.title}
        />

        <SkillModules>
          <RevealBatch className="mt-16 grid gap-5 md:grid-cols-3">
            {skills.groups.map((group, gi) => (
              <article
                key={group.id}
                data-skill-group={group.id}
                data-reveal-item=""
                data-spotlight=""
                className="relative rounded-card border border-ink-800 bg-ink-850/60 p-6 md:p-8"
              >
                <div className="flex items-start justify-between">
                  <Icon name={group.icon} className="size-9 text-fg" />
                  <span className="font-mono text-xs text-fg-muted">
                    M{gi + 1}
                  </span>
                </div>
                <h3 className="mt-6 text-2xl font-semibold tracking-tight">
                  {group.title}
                </h3>
                <ul className="mt-6 divide-y divide-ink-800">
                  {group.items.map((item) => (
                    <li key={item} data-skill="" className="py-3 text-fg">
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </RevealBatch>
        </SkillModules>
      </div>
    </section>
  );
}
