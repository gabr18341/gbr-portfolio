/**
 * GSAP and its plugins, registered once. Loaded as its own chunk by ./gsap.ts after
 * the page has hydrated (phase 8.1), so it is not part of the initial JavaScript.
 * Further plugins: Flip is loaded later still, by ./flip.ts.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ease, duration } from "./tokens";

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);
gsap.defaults({ ease: ease.out, duration: duration.reveal });

export { gsap, ScrollTrigger, SplitText };
