import { useContent } from "@/content/use-content";
import { ArrowLink, SectionHeading } from "@/components/ui/primitives";
import { FlowSegment } from "@/components/motion/flow-segment";
import { ApproachSteps } from "./approach-steps";

/** "How I work" — the single pinned scene (desktop); see ApproachSteps. */
export function Approach() {
  const { approach } = useContent();
  return (
    <section
      id="approach"
      aria-labelledby="approach-title"
      className="relative overflow-x-clip border-t border-ink-800 bg-ink-900 px-5 py-24 md:px-8 md:py-36"
    >
      <FlowSegment from="Request" to="Request" />
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          id="approach-title"
          index="01"
          eyebrow={approach.eyebrow}
          title={approach.title}
        />

        <ApproachSteps steps={approach.steps} />

        <div className="mt-10 flex flex-wrap gap-x-8">
          {approach.links.map((l) => (
            <ArrowLink key={l.href} href={l.href}>
              {l.label}
            </ArrowLink>
          ))}
        </div>
      </div>
    </section>
  );
}
