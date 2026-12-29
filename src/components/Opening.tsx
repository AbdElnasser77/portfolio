import { profile } from "@/content/profile";
import { OpeningMotion } from "./OpeningMotion";

/** In case the code that plays the opening never arrives. Until then "Hello." just stays a little longer. */
const AT_MOST_MS = 6000;

/*
  Runs while the page is still being read, before anything is drawn, so the page never shows first and then hides.
  It only sets the scene: the CSS draws "Hello.", and OpeningMotion plays the rest once it has loaded. Without
  JavaScript, or when any of these conditions fail, the page is simply there.
  It plays when somebody arrives or reloads, and not for a link to a section, the back button, a way back from
  another page of this site, or a visitor who asked for less motion. Any key, press or scroll ends it, and so does the
  browser when it returns to where the visitor was before a reload.
*/
const script = `(() => {
  const root = document.documentElement;
  const visit = performance.getEntriesByType("navigation")[0]?.type;
  const fromHere = document.referrer.startsWith(location.origin + "/");
  if (location.pathname !== "/" || location.hash) return;
  if (visit !== "reload" && (visit !== "navigate" || fromHere)) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  root.classList.add("opening");
  const ends = ["pointerdown", "keydown", "wheel", "touchmove", "scroll"];
  const end = (event) => {
    if (!root.classList.contains("opening")) return;
    root.classList.remove("opening", "curtain-up");
    ends.forEach((type) => removeEventListener(type, end));
    clearTimeout(late);
    document.dispatchEvent(new Event("openingend"));
    if (event?.type !== "pointerdown") return;
    // The press was meant to skip the opening, not to follow a link that couldn't be seen yet.
    const ignore = (click) => {
      click.preventDefault();
      click.stopPropagation();
    };
    addEventListener("click", ignore, { capture: true, once: true });
    setTimeout(() => removeEventListener("click", ignore, true), 1000);
  };
  const late = setTimeout(end, ${AT_MOST_MS});
  ends.forEach((type) => addEventListener(type, end, { passive: true }));
  window.opening = { since: performance.now(), end: () => end(), started: () => clearTimeout(late) };
})()`;

/** The words of the opening. Only for the eyes: the page itself already says all this. */
export function Opening() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <div aria-hidden="true" className="opening-stage heading">
        <p className="opening-big">
          <span data-opening="hello">
            {[..."Hello"].map((letter, i) => (
              <span key={i} className="opening-letter" style={{ "--i": i } as React.CSSProperties}>
                {letter}
              </span>
            ))}
          </span>
          <span className="opening-letter" style={{ "--i": 5 } as React.CSSProperties}>
            <span data-opening="stop">.</span>
            <span data-opening="comma">,</span>
          </span>
        </p>
        <div className="opening-lines">
          <p data-opening="first">
            <span>Hello</span>, I am
          </p>
          <p data-opening="second">
            <span>{profile.name}</span>
            <span>.</span>
          </p>
        </div>
      </div>
      <OpeningMotion />
    </>
  );
}
