import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { projects } from "@/content/projects";
import { contrast, luminance, parseHex, textOn, type Rgb } from "@/lib/contrast";
import { MAX_ALPHA } from "@/lib/smoke/math";

/** Git can store these files with either kind of line ending. */
const read = (file: string) => readFileSync(path.join(import.meta.dirname, "../src/app", file), "utf8").replaceAll("\r\n", "\n");
const css = read("globals.css");

/** One block of globals.css. */
function block(start: string): string {
  const from = css.indexOf(start);
  expect(from, `${start} is in globals.css`).toBeGreaterThan(-1);
  return css.slice(from, css.indexOf("}", from));
}

const page = Object.fromEntries([...block("@theme {").matchAll(/--color-([\w-]+): (#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));

describe("contrast", () => {
  it("matches WCAG's own examples", () => {
    expect(contrast(luminance("#000000"), luminance("#ffffff"))).toBeCloseTo(21, 5);
    expect(contrast(luminance("#777777"), luminance("#ffffff"))).toBeCloseTo(4.48, 2);
  });

  it("refuses anything but #rrggbb", () => {
    for (const bad of ["#fff", "red", "#12345g", ""]) expect(() => parseHex(bad)).toThrow();
  });
});

describe("the white page", () => {
  it.each(["ink", "soft"])("shows %s text clearly on the page and on panels", (name) => {
    for (const background of [page.paper, page.panel]) {
      expect(contrast(luminance(page[name]), luminance(background))).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("tells the browser the same page colour", () => {
    expect(read("layout.tsx")).toContain(`themeColor: "${page.paper}"`);
  });
});

describe("the veils", () => {
  /** The darkest that smoke can make the page behind words, with the veil's white over it. */
  function darkest(start: string): number {
    const veil = Number(/--veil: ([\d.]+)/.exec(block(start))?.[1]);
    const smoke = 1 - MAX_ALPHA;
    const grey = veil + (1 - veil) * smoke;
    return luminance([grey, grey, grey] as Rgb);
  }

  it("keep all text readable over the thickest smoke", () => {
    for (const name of ["ink", "soft"]) expect(contrast(luminance(page[name]), darkest(".veil {")), name).toBeGreaterThanOrEqual(4.5);
  });

  it("keep the headline readable, though more smoke shows through there", () => {
    expect(contrast(luminance(page.ink), darkest(".veil-ink {"))).toBeGreaterThanOrEqual(4.5);
  });

  it("lie between the words and the smoke", () => {
    const layer = (start: string) => Number(/z-index: (-?\d+)/.exec(css.slice(css.indexOf(start)))?.[1]);
    expect(layer(".smoke {")).toBeLessThan(layer(".veil {"));
    expect(layer(".veil {")).toBeLessThan(0);
    expect(layer(".veil-ink {")).toBe(layer(".veil {"));
  });
});

describe("the solid cards", () => {
  it("each have a colour of their own", () => {
    expect(new Set(projects.map((p) => p.color)).size).toBe(projects.length);
  });

  it("show their name clearly", () => {
    for (const p of projects) expect(contrast(luminance(textOn(p.color)), luminance(p.color)), p.name).toBeGreaterThanOrEqual(4.5);
  });

  it("stand out from the white page", () => {
    for (const p of projects) expect(contrast(luminance(p.color), luminance(page.paper)), p.name).toBeGreaterThan(1.9);
  });
});
