"use client";

/**
 * Flip for filtering (phases 6.4 and 6.5), loaded after the page instead of in the
 * initial bundle. Until it has arrived, and under reduced motion, filtering is instant.
 */
import { gsap, loadMotionLib, motionLibReady } from "./gsap";
import { ease } from "./tokens";

type FlipPlugin = typeof import("gsap/Flip").Flip;

let plugin: FlipPlugin | null = null;
let loading: Promise<FlipPlugin> | null = null;
let run = 0;

export function preloadFlip(): Promise<FlipPlugin> {
  loading ??= loadMotionLib()
    .then(() => import("gsap/Flip"))
    .then(({ Flip }) => {
    gsap.registerPlugin(Flip);
    plugin = Flip;
    return Flip;
  });
  return loading;
}

/**
 * Show the items `keep` accepts and hide the rest (the `hidden` attribute, set here so
 * the change is immediate; React may set the same value afterwards).
 * Leaving items fade out first, the remaining ones slide to their new places and
 * entering ones fade in. `onDone` always runs once the layout is final: refresh
 * ScrollTrigger there, since filtering changes the page height.
 */
export function flipToggle(
  items: HTMLElement[],
  keep: (el: HTMLElement) => boolean,
  reduce: boolean,
  onDone: () => void,
) {
  const id = ++run;
  const apply = () => items.forEach((el) => (el.hidden = !keep(el)));
  if (!motionLibReady()) {
    // GSAP has not arrived yet: nothing is animating, so just show the result.
    apply();
    onDone();
    return;
  }
  gsap.killTweensOf(items, "opacity");

  const Flip = plugin;
  if (reduce || !Flip) {
    apply();
    gsap.set(items, { opacity: 1 });
    onDone();
    return;
  }

  const move = () => {
    if (id !== run) return; // a newer choice took over
    const state = Flip.getState(items);
    apply();
    Flip.from(state, {
      duration: 0.7,
      ease: "power3.inOut",
      // In flow (not absolute): the list keeps its height while the cards slide.
      onEnter: (els) =>
        gsap.fromTo(els, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.5, delay: 0.2, ease: ease.out }),
      onComplete: () => {
        if (id === run) onDone();
      },
    });
  };

  const leaving = items.filter((el) => !el.hidden && !keep(el));
  if (leaving.length === 0) move();
  else gsap.to(leaving, { opacity: 0, duration: 0.2, ease: "power1.out", onComplete: move });
}
