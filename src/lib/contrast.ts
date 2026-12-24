/** Red, green and blue from 0 to 1, as written in CSS. */
export type Rgb = [number, number, number];

export const isHex = (value: string) => /^#[0-9a-f]{6}$/i.test(value);

export function parseHex(hex: string): Rgb {
  if (!isHex(hex)) throw new Error(`"${hex}" is not a colour like #1b36e8`);
  return [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255) as Rgb;
}

/** How bright a colour looks, from 0 to 1, as WCAG defines it. */
export function luminance(color: string | Rgb): number {
  const rgb = typeof color === "string" ? parseHex(color) : color;
  const [r, g, b] = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast between two luminances, from 1 to 21. Text needs 4.5. */
export function contrast(a: number, b: number): number {
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** Black or white, whichever is easier to read on this colour. One of them always passes 4.5. */
export function textOn(background: string): "#000000" | "#ffffff" {
  const behind = luminance(background);
  return contrast(behind, 0) >= contrast(behind, 1) ? "#000000" : "#ffffff";
}
