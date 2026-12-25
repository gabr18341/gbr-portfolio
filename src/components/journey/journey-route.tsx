"use client";

/** The road on one line: six stops, the ones already passed filled in. */
import { useJourneyStop } from "@/lib/journey/progress";

export function JourneyRoute({ label, chapters }: { label: string; chapters: { id: string; name: string }[] }) {
  const stop = useJourneyStop();
  return (
    <nav aria-label={label} className="journey-route">
      <ol>
        {chapters.map((chapter, i) => (
          <li key={chapter.id} data-passed={i < stop ? "" : undefined}>
            <a href={`#${chapter.id}`} aria-current={i === stop ? "step" : undefined}>
              <span className="sr-only">{chapter.name}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
