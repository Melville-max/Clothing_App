import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
gsap.defaults({ ease: "power3.out", duration: 0.9 });
// Mobile browser chrome showing/hiding must not re-measure pinned sections.
ScrollTrigger.config({ ignoreMobileResize: true });

/** Media conditions shared by every gsap.matchMedia() call. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const DESKTOP = "(min-width: 1024px)";
export const HOVER = "(hover: hover) and (pointer: fine)";

export const prefersReducedMotion = () => !window.matchMedia(MOTION_OK).matches;

export { gsap, ScrollTrigger, SplitText, useGSAP };
