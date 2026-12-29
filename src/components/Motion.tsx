"use client";

import { useEffect } from "react";
import { MAY_MOVE, ScrollTrigger, SplitText, gsap } from "@/lib/motion";

/**
 * What moves while people scroll. Any part of the page can ask for it with data-motion:
 *   title  the letters rise into their line, once
 *   rise   the block comes up from below, once
 *   panel  a large block tilts up into place, following the scroll
 *   bar    draws itself from left to right, following the scroll
 *   drift  leaves the window a little slower than the page
 * What's already in view when the page arrives stays as it is, so nothing disappears in front of anybody.
 */
export function Motion() {
  useEffect(() => {
    const media = gsap.matchMedia();
    let left = false;
    // The letters are measured, so they need their real font.
    document.fonts.ready.then(() => {
      if (!left) media.add(MAY_MOVE, setUp);
    });
    // On paper, everything has to be there.
    const settle = () => media.revert();
    window.addEventListener("beforeprint", settle);
    return () => {
      left = true;
      window.removeEventListener("beforeprint", settle);
      media.revert();
    };
  }, []);
  return null;
}

const all = (kind: string) => gsap.utils.toArray<HTMLElement>(`[data-motion="${kind}"]`);
const below = (element: Element) => element.getBoundingClientRect().top > window.innerHeight * 0.92;

function setUp() {
  for (const title of all("title").filter(below)) {
    const split = SplitText.create(title, { type: "words,chars", mask: "words" });
    // Room for the tails of letters like j and p, which hang out of their line.
    gsap.set(split.masks, { paddingBottom: "0.2em", marginBottom: "-0.2em" });
    gsap.from(split.chars, {
      yPercent: 125,
      rotation: 7,
      transformOrigin: "0% 100%",
      duration: 1.2,
      ease: "expo.out",
      stagger: 0.035,
      scrollTrigger: { trigger: title, start: "top 88%", once: true },
      onComplete: () => split.revert(),
    });
  }

  const blocks = all("rise").filter(below);
  gsap.set(blocks, { opacity: 0, y: 48 });
  ScrollTrigger.batch(blocks, {
    start: "top 88%",
    once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.12, clearProps: "opacity,transform" }),
  });

  for (const panel of all("panel")) {
    gsap.from(panel, {
      y: 110,
      scale: 0.92,
      rotationX: -9,
      transformPerspective: 1600,
      transformOrigin: "50% 0%",
      ease: "power2.out",
      // The parent stays still, so it is what gets measured.
      scrollTrigger: { trigger: panel.parentElement, start: "top 100%", end: "top 45%", scrub: 0.8 },
    });
  }

  for (const bar of all("bar")) {
    gsap.fromTo(
      bar,
      { clipPath: "inset(0% 100% 0% 0% round 99px)" },
      { clipPath: "inset(0% 0% 0% 0% round 99px)", ease: "power2.inOut", scrollTrigger: { trigger: bar, start: "top 92%", end: "top 55%", scrub: 0.8 } },
    );
  }

  for (const part of all("drift")) {
    gsap.to(part, {
      y: () => window.innerHeight * 0.16,
      ease: "none",
      scrollTrigger: { trigger: part.closest("section"), start: "top top", end: "bottom top", scrub: 0.6, invalidateOnRefresh: true },
    });
  }

  // Opening a tab or a skill changes how long the page is, which moves everything below it.
  let waiting: ReturnType<typeof setTimeout>;
  let height = document.body.offsetHeight;
  const sizes = new ResizeObserver(() => {
    if (document.body.offsetHeight === height) return;
    height = document.body.offsetHeight;
    clearTimeout(waiting);
    // "true" waits for any scrolling to finish. Measuring would stop the browser on its way to a link's target.
    waiting = setTimeout(() => ScrollTrigger.refresh(true), 150);
  });
  sizes.observe(document.body);
  return () => {
    clearTimeout(waiting);
    sizes.disconnect();
  };
}
