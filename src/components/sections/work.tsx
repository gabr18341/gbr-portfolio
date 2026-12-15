import { useContent } from "@/content/use-content";
import { FlowSegment } from "@/components/motion/flow-segment";
import { RecordStation } from "@/components/motion/record-station";
import { SectionHeading } from "@/components/ui/primitives";
import { SelectedWork } from "./selected-work";
import { Archive } from "./archive";

export function Work() {
  const { work, selectedProjects, categoryLabels, linkLabels } = useContent();
  return (
    <section
      id="portfolio"
      aria-labelledby="portfolio-title"
      className="relative border-t border-ink-800 bg-ink-900 px-5 py-24 md:px-8 md:py-36"
    >
      <FlowSegment from="Reviewed" to="Delivered" />
      <RecordStation status="Delivered" />
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          id="portfolio-title"
          index="03"
          eyebrow={work.eyebrow}
          title={work.title}
          note={work.note}
        />
        <SelectedWork
          selectedProjects={selectedProjects}
          filters={work.filters}
          categoryLabels={categoryLabels}
          linkLabels={linkLabels}
        />
        <Archive />
      </div>
    </section>
  );
}
