/** The thickest smoke can get. */
export const MAX_DENSITY = 1.5;

/** How much of the page the thickest smoke hides. The page's veils count on it: see tests/theme.test.ts. */
export const MAX_ALPHA = 0.92;

const FADE_RATE = 0.63;
/** Subtracted while fading, so thin smoke ends instead of lingering forever. */
export const FADE_FLOOR = 0.0794;

/** How fast, and for how long, the air clears when the smoke is switched off. */
export const CLEARING = { speed: 9, seconds: 0.6 };

/** How much is kept after a time step. A higher speed clears the air faster. */
export const keepFor = (dt: number, speed = 1) => Math.exp(-FADE_RATE * speed * dt);

/** What's left of a density after fading. The shader does the same sum. */
export const fade = (density: number, keep: number) => Math.max(0, (density + FADE_FLOOR) * keep - FADE_FLOOR);

/** Seconds the trail takes to grow from the pointer's tip to its full width. */
export const GROWING = 0.34;
/** Faster screens skip frames, since smoke looks the same at 60 a second. Just under 10, so a 100 Hz screen draws them all. */
export const SHORTEST_FRAME_MS = 9;
/** The pointer leaves one piece per frame. With room for fewer than this, pieces would go before they are fully grown. */
export const MOST_PIECES = Math.ceil((GROWING * 1000) / SHORTEST_FRAME_MS);
/** The trail's radius at the tip and when fully grown, in window heights. */
const TIP = 0.0042;
const CLOUD = 0.036;
/** How quickly the trail may widen along its length, so it stays pointed when the pointer moves slowly. */
const WIDENING = 0.45;

/**
 * A piece of the pointer's trail, some seconds after the pointer drew it and some window heights away from it now.
 * The share is how much of its smoke appears per second at that age. It adds up to 1 while the piece grows.
 */
export function growth(age: number, away: number): { radius: number; share: number } {
  const grown = Math.min(1, Math.max(0, age / GROWING));
  const radius = Math.min(TIP + (CLOUD - TIP) * grown ** 1.2, TIP + away * WIDENING);
  return { radius, share: grown < 1 ? (2 * grown) / GROWING : 0 };
}

/** Seconds to simulate for the milliseconds that passed. A long pause must not make the smoke explode. */
export const clampStep = (ms: number) => Math.min(1 / 30, Math.max(1 / 120, ms / 1000 || 0));

export interface Size {
  width: number;
  height: number;
}

/** A grid with the window's shape, whose short side is always the same. */
export function gridSize(aspect: number, shortSide: number): Size {
  return aspect >= 1
    ? { width: Math.round(shortSide * aspect), height: shortSide }
    : { width: shortSide, height: Math.round(shortSide / aspect) };
}

/** Pixels to draw. Smoke is soft, so fewer than the screen has are enough. */
export function bufferSize(width: number, height: number, scale: number, longest = 1280): Size {
  const fit = Math.min(scale, longest / Math.max(width, height, 1));
  return { width: Math.max(1, Math.round(width * fit)), height: Math.max(1, Math.round(height * fit)) };
}

export function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = sorted.length >> 1;
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

export type Tier = "high" | "low" | "off";

/** Steps down when frames take too long, and never back up. Phones saving battery draw every 33 ms, which is fine. */
export function nextTier(tier: Tier, frameMs: number): Tier {
  if (tier === "high") return frameMs > 24 ? "low" : "high";
  return frameMs > 42 ? "off" : tier;
}
