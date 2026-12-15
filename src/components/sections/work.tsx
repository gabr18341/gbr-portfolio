import { work } from "@/content/en/projects";
import { FlowSegment } from "@/components/motion/flow-segment";
import { RecordStation } from "@/components/motion/record-station";
import { SectionHeading } from "@/components/ui/primitives";
import { SelectedWork } from "./selected-work";
import { Archive } from "./archive";

export function Work() {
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
        <SelectedWork />
        <Archive />
      </div>
    </section>
  );
}
