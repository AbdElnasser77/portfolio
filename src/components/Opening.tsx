/** In case the last animation never reports its end. Much longer than the opening, which starts late on a slow phone. */
const AT_MOST_MS = 6000;

/*
  Runs while the page is still being read, before anything is drawn, so the page never shows first and then hides.
  It only starts the animations. Without JavaScript, or when any of these conditions fail, the page is simply there.
  It plays when somebody arrives or reloads, and not for a link to a section, the back button, a way back from
  another page of this site, or a visitor who asked for less motion. Any key, press or scroll ends it, and so does the
  browser when it returns to where the visitor was before a reload. The footer is the last part to appear.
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
    root.classList.remove("opening");
    ends.forEach((type) => removeEventListener(type, end));
    if (event?.type !== "pointerdown") return;
    // The press was meant to skip the opening, not to follow a link that couldn't be seen yet.
    const ignore = (click) => {
      click.preventDefault();
      click.stopPropagation();
    };
    addEventListener("click", ignore, { capture: true, once: true });
    setTimeout(() => removeEventListener("click", ignore, true), 1000);
  };
  ends.forEach((type) => addEventListener(type, end, { passive: true }));
  addEventListener("animationend", ({ target }) => target.id === "contact" && end());
  setTimeout(end, ${AT_MOST_MS});
})()`;

export function Opening() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
