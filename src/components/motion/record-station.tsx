"use client";

/**
 * Declares which record status a section stands for (phase 5.6/5.7).
 * While its section spans the reading line (60% down the viewport) the status
 * becomes current. Runs in reduced motion too: it only changes text.
 * Place it directly inside the section (or element) it describes.
 */
import { useRef } from "react";
import { ScrollTrigger } from "@/lib/motion/gsap";
import { useMotion } from "@/lib/motion/use-motion";
import { setRecordStatus, type RecordStatus } from "@/lib/motion/record";

export function RecordStation({
  status,
  notInPinnedScene = false,
}: {
  status: RecordStatus;
  /** Skip where the pinned Approach scene drives the status itself (desktop, full motion). */
  notInPinnedScene?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useMotion(ref, ({ reduce, isDesktop }) => {
    const scope = ref.current?.parentElement;
    if (!scope || (notInPinnedScene && isDesktop && !reduce)) return;
    ScrollTrigger.create({
      trigger: scope,
      start: "top 60%",
      end: "bottom 60%",
      onToggle: (self) => self.isActive && setRecordStatus(status),
    });
  });

  return <span ref={ref} hidden data-station={status} />;
}
