/**
 * The one shared element of a navigation (phase 7.2): a project's frame on the home
 * page and the hero frame of its case page carry the same view-transition name, so the
 * browser morphs one into the other.
 *
 * - Only links tagged "nav-forward" morph. Going back ("nav-back") the home page scrolls
 *   to its hash after the new state is captured, so a morph would fly to the wrong
 *   place: there the pair is switched off and the page simply crossfades.
 * - default="none": the frame never runs a transition of its own otherwise.
 * - Browsers without the View Transitions API (or under reduced motion, globals.css)
 *   navigate without animation.
 */
import { ViewTransition, type ReactNode } from "react";

export const NAV_FORWARD = "nav-forward";
export const NAV_BACK = "nav-back";

export function SharedFrame({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    <ViewTransition name={`project-${slug}`} share={{ [NAV_FORWARD]: "morph", default: "none" }} default="none">
      {children}
    </ViewTransition>
  );
}
