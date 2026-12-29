import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

/** Everything that moves by itself first asks this. */
export const MAY_MOVE = "(prefers-reduced-motion: no-preference)";
export const mayMove = () => matchMedia(MAY_MOVE).matches;

/**
 * How to move and shrink one element so that the words in it land exactly on the same words elsewhere.
 * Measure before anything has moved.
 */
export function onto(moving: Element, words: Element, target: Element) {
  const [m, from, to] = [moving, words, target].map((e) => e.getBoundingClientRect());
  const scale = to.width / from.width;
  return {
    scale,
    x: to.left - m.left - scale * (from.left - m.left),
    y: to.top - m.top - scale * (from.top - m.top),
    transformOrigin: "0 0",
  };
}

export { gsap, ScrollTrigger, SplitText };
