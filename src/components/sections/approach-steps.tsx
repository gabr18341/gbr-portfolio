"use client";

/**
 * Approach steps and the page's single pinned scene (phases 5.4 and 5.5).
 *
 * Desktop (≥ 768px, full motion): the section pins for 200% of the viewport. The cards
 * arrive scattered and settle, a line draws along their top edge, and the record
 * travels over each card in turn: Understood → Connected → Validated.
 * Phones: no pin. Cards reveal in batches and switch on as they reach the reading line.
 * Reduced motion / no JS: every card shows its final, switched-on state.
 */
import { useLayoutEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/motion/gsap";
import { useMotion } from "@/lib/motion/use-motion";
import { dirSign } from "@/lib/motion/dir";
import { ease, scrub } from "@/lib/motion/tokens";
import { useClientLocale as useLocale } from "@/i18n/client-text";
import { setRecordStatus, statusLabel, type RecordStatus } from "@/lib/motion/record";
import { Icon, type IconName } from "@/components/icons/icons";
import { RecordToken } from "@/components/motion/record-token";
import { batchReveal } from "@/components/motion/reveal-batch";

type Step = { number: string; title: string; body: string; status: RecordStatus; icon: IconName };

/** Timeline positions (seconds of a 10s scrubbed timeline). */
const ARRIVE = [3.5, 6, 8.5];

/**
 * The pin adds 200% of a viewport of scroll space above every later section. A page
 * opened at a hash (or an anchor clicked before hydration) has already jumped, so the
 * first time the pin appears after this section mounts (a page load, or a return
 * from another page to "/en#skills"), put that target back where the visitor asked
 * to be.
 */
function realignHashTarget(section: HTMLElement, once: { current: boolean }) {
  if (once.current) return;
  once.current = true;
  const id = decodeURIComponent(location.hash.slice(1));
  const target = id ? document.getElementById(id) : null;
  if (!target || !(section.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
  if (section.contains(target)) return;
  // ScrollTrigger refreshes right after a matchMedia setup and restores the scroll
  // position it saw before; align only once that refresh is done.
  let done = false;
  const align = () => {
    if (done) return;
    done = true;
    ScrollTrigger.removeEventListener("refresh", align);
    target.scrollIntoView({ block: "start", behavior: "instant" });
  };
  ScrollTrigger.addEventListener("refresh", align);
  window.setTimeout(align, 600); // if no refresh comes
}

export function ApproachSteps({ steps }: { steps: readonly Step[] }) {
  const locale = useLocale();
  const root = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<RecordStatus>("Request");
  const realigned = useRef(false);
  // Re-arm on every mount and every return to this page: with Cache Components a page
  // left behind is kept hidden (<Activity>) with its refs, and its effects re-run when
  // it is shown again. Runs before useMotion's layout effect.
  useLayoutEffect(() => {
    realigned.current = false;
  }, []);

  useMotion(root, ({ reduce, isDesktop }) => {
    const el = root.current;
    const section = el?.closest("section");
    const list = el?.querySelector("ol");
    const line = el?.querySelector<HTMLElement>("[data-scene-line]");
    const token = el?.querySelector<HTMLElement>("[data-scene-token]");
    if (!el || !section || !list || !line || !token) return;
    const cards = gsap.utils.toArray<HTMLElement>("[data-step]", el);
    cards.forEach((c) => c.setAttribute("data-revealed", ""));
    const setOn = (n: number) => cards.forEach((c, i) => c.toggleAttribute("data-on", i < n));

    if (reduce) {
      setOn(cards.length);
      return;
    }

    if (!isDesktop) {
      batchReveal(cards);
      cards.forEach((card, i) =>
        ScrollTrigger.create({
          trigger: card,
          start: "top 60%",
          onEnter: () => {
            setOn(i + 1);
            setRecordStatus(steps[i].status);
          },
          onLeaveBack: () => {
            setOn(i);
            setRecordStatus(i === 0 ? "Request" : steps[i - 1].status);
          },
        }),
      );
      setOn(0);
      return () => setOn(cards.length);
    }

    // Desktop: the pinned scene.
    setOn(0);
    const sign = dirSign(el);
    // Each card's centre as a fraction of the list width, measured from the inline start.
    const centres = () => {
      const box = list.getBoundingClientRect();
      return cards.map((c) => {
        const r = c.getBoundingClientRect();
        const mid = r.left + r.width / 2;
        return sign === 1 ? (mid - box.left) / box.width : (box.right - mid) / box.width;
      });
    };
    const tokenX = (i: number) => () => sign * (centres()[i] * list.clientWidth - token.offsetWidth / 2);
    const drawTo = (i: number) => () => centres()[i];
    gsap.set(line, { transformOrigin: sign === 1 ? "0% 50%" : "100% 50%" });

    // Driven by the timeline itself, not the trigger: with scrub the animation keeps
    // catching up after scrolling stops, and states must follow what is on screen.
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      onUpdate: () => {
        const reached = ARRIVE.filter((a) => tl.time() >= a).length;
        setOn(reached);
        const next: RecordStatus = reached === 0 ? "Request" : steps[reached - 1].status;
        setStatus(next);
        setRecordStatus(next);
      },
      scrollTrigger: {
        trigger: section,
        // Pin from the top when the section fits; otherwise once its bottom is in view.
        start: () => (section.offsetHeight > window.innerHeight ? "bottom bottom" : "top top"),
        end: "+=200%",
        pin: true,
        scrub: scrub.default,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        refreshPriority: 1,
      },
    });

    tl.fromTo(
      cards,
      {
        x: (i) => sign * [-56, 0, 56][i],
        y: (i) => [44, -28, 56][i],
        rotation: (i) => sign * [-3, 2, -2][i],
      },
      // Transforms only: dimming the text would fail contrast before the scene starts.
      // "Not yet reached" is carried by the card's off state (muted badge and icon).
      { x: 0, y: 0, rotation: 0, duration: 2, ease: ease.out, stagger: 0.15 },
      0,
    )
      .fromTo(line, { scaleX: 0 }, { scaleX: drawTo(0), duration: 1.5 }, 2)
      .fromTo(token, { x: 0, opacity: 0 }, { x: tokenX(0), opacity: 1, duration: 1.5 }, 2)
      .to(line, { scaleX: drawTo(1), duration: 2.5 }, ARRIVE[0])
      .to(token, { x: tokenX(1), duration: 2.5 }, ARRIVE[0])
      .to(line, { scaleX: drawTo(2), duration: 2.5 }, ARRIVE[1])
      .to(token, { x: tokenX(2), duration: 2.5 }, ARRIVE[1])
      .to({}, { duration: 1.5 }, ARRIVE[2]);

    ScrollTrigger.sort();
    realignHashTarget(section, realigned);
    return () => setOn(cards.length);
  });

  return (
    <div ref={root} className="relative mt-16">
      {/* Scene track: line and record along the top edge of the cards (desktop scene only). */}
      <div aria-hidden="true" className="scene-only pointer-events-none absolute inset-x-0 top-0 z-10 hidden md:block">
        <span data-scene-line="" className="absolute inset-x-0 -top-px block h-[1.5px] bg-signal" />
        <span data-scene-token="" className="absolute start-0 top-0 block opacity-0">
          <span className="block -translate-y-1/2">
            <RecordToken status={status} decorative />
          </span>
        </span>
      </div>

      <ol className="grid gap-5 md:grid-cols-3">
        {steps.map((step) => (
          <li
            key={step.number}
            data-step={step.number}
            data-reveal-item=""
            data-on=""
            className="group flex flex-col rounded-card border border-ink-800 bg-ink-850/60 p-6 transition-colors duration-[var(--duration-hover)] data-on:border-ink-700 md:p-8"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-sm text-signal-text">{step.number}</span>
              <span
                data-status=""
                className="inline-flex items-center rounded-[4px] border border-ink-800 px-2.5 py-1 font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-fg-muted transition-colors duration-[var(--duration-hover)] group-data-on:border-signal/60 group-data-on:bg-signal-soft group-data-on:text-signal-text"
              >
                {statusLabel(step.status, locale)}
              </span>
            </div>
            <Icon name={step.icon} className="mt-10 size-9 text-fg-muted transition-colors duration-[var(--duration-hover)] group-data-on:text-fg" />
            <h3 className="mt-5 text-2xl font-semibold tracking-tight">{step.title}</h3>
            <p className="mt-3 text-fg-muted">{step.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
