"use client";

import { useEffect } from "react";
import { SplitText, gsap, onto } from "@/lib/motion";
import { begin, emit } from "@/lib/smoke/signals";

declare global {
  interface Window {
    /** Set by the script in Opening.tsx, only when the opening plays. */
    opening?: { since: number; end: () => void; started: () => void };
  }
}

/** In seconds. How long "Hello." stands alone, and how long the whole sentence stays once it's there. */
const ALONE = 1.5;
const STAY = 2;

/** Plays the opening: "Hello." becomes "Hello, I am …", which goes up in smoke, and the page comes out of it. */
export function OpeningMotion() {
  useEffect(() => {
    const { opening } = window;
    const root = document.documentElement;
    if (!opening || !root.classList.contains("opening")) return;

    let stop = () => {};
    let over = false;
    const finish = () => {
      over = true;
      stop();
      begin();
    };
    document.addEventListener("openingend", finish, { once: true });
    // The words are measured, so they need their real font.
    document.fonts.ready.then(() => {
      if (over) return;
      opening.started();
      const scene = gsap.context(() => play(opening));
      stop = () => scene.revert();
    });
    return () => {
      over = true;
      stop();
      document.removeEventListener("openingend", finish);
    };
  }, []);
  return null;
}

function play(opening: NonNullable<Window["opening"]>) {
  const stage = document.querySelector<HTMLElement>(".opening-stage")!;
  const part = (name: string) => stage.querySelector<HTMLElement>(`[data-opening="${name}"]`)!;
  const big = stage.querySelector<HTMLElement>(".opening-big")!;
  const [first, second] = [part("first"), part("second")];
  const [name, stop] = second.children;
  const headerName = document.querySelector<HTMLElement>("[data-name]")!;
  const headline = document.querySelector<HTMLElement>("[data-headline]")!;
  const late = gsap.utils.toArray<HTMLElement>(".opening-late:not(.veil), .opening-late.veil > *");

  // Everything is measured before anything moves.
  const toLine = onto(big, part("hello"), first.firstElementChild!);
  const toHeader = onto(second, name, headerName);
  const lineBox = first.getBoundingClientRect();
  const nameBox = second.getBoundingClientRect();

  const letters = (element: Element) => SplitText.create(element, { type: "words,chars", aria: "none" }).chars;
  const line = letters(first);
  const hello = line.slice(0, "Hello,".length);
  const iAm = line.slice("Hello,".length);
  const nameLetters = letters(second);
  const headlineSplit = SplitText.create(headline, { type: "words,chars" });

  gsap.set([first, second], { opacity: 1, overflowY: "clip", overflowX: "visible" });
  gsap.set(hello, { opacity: 0 });
  gsap.set(headline, { opacity: 1 });

  const waited = (performance.now() - opening.since) / 1000;
  const timeline = gsap.timeline({ delay: Math.max(0, ALONE - waited), onComplete: opening.end });

  // "Hello." finds its place in the sentence, and its full stop grows a tail.
  timeline
    .addLabel("meet")
    .to(big, { ...toLine, duration: 1.5, ease: "power4.inOut" }, "meet")
    .to(part("stop"), { opacity: 0, duration: 0.3 }, "meet+=0.9")
    .to(part("comma"), { opacity: 1, duration: 0.3 }, "meet+=0.8")
    .from(iAm, { yPercent: 120, duration: 1.2, ease: "expo.out", stagger: 0.05 }, "meet+=1.05")
    .from(nameLetters, { yPercent: 120, duration: 1.3, ease: "expo.out", stagger: 0.035 }, "meet+=1.2")
    .set(hello, { opacity: 1 }, "meet+=1.5")
    .set(big, { opacity: 0 }, "meet+=1.5")
    .addLabel("leave", `meet+=${2.1 + STAY}`);

  // Each letter of "Hello, I am" goes up in its own puff, from left to right. More of them rise where the name was.
  const puff = (box: DOMRect, across: number) => () =>
    emit({
      place: () => ({ x: box.left + box.width * across, y: box.top + box.height * gsap.utils.random(0.45, 0.75) }),
      seconds: 0.22,
      density: 7.5,
      rise: 0.62,
      radius: Math.min(0.03, 0.0006 * box.height),
    });
  timeline
    .set([first, second], { overflow: "visible" }, "leave")
    .add(() => {
      document.documentElement.classList.add("curtain-up");
      begin();
    }, "leave")
    .to(
      line,
      { opacity: 0, y: () => -lineBox.height * gsap.utils.random(0.35, 0.8), rotation: () => gsap.utils.random(-14, 14), filter: "blur(14px)", duration: 0.85, ease: "power2.in", stagger: 0.05 },
      "leave",
    )
    // The name flies up into the header, where the real one takes over.
    .to(second, { ...toHeader, duration: 1.55, ease: "power3.inOut" }, "leave+=0.65")
    .to(stop, { opacity: 0, duration: 0.4 }, "leave+=1")
    .set(headerName, { opacity: 1 }, "leave+=2.2")
    .set(second, { opacity: 0 }, "leave+=2.25")
    // The headline comes out of the smoke, and the rest of the page after it.
    .fromTo(
      headlineSplit.chars,
      { opacity: 0, y: nameBox.height * 0.45, filter: "blur(16px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.25, ease: "power3.out", stagger: 0.024 },
      "leave+=1.15",
    )
    .fromTo(late, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.04 }, "leave+=1.75");

  line.forEach((_, i) => timeline.add(puff(lineBox, (i + 0.5) / line.length), `leave+=${0.15 + i * 0.05}`));
  // The name shrinks toward its beginning, so its end is left behind first.
  [0.97, 0.8, 0.89, 0.72, 0.56, 0.64, 0.4, 0.48, 0.24, 0.31, 0.08, 0.16].forEach((across, i) => timeline.add(puff(nameBox, across), `leave+=${0.9 + i * 0.06}`));
}
