import type { Splat } from "./engine";

/** Where the hero is in the window, in pixels. */
export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** A place the hero's smoke comes from. */
interface Vent {
  /** A share of the hero's width. */
  x: number;
  /** Window heights below the hero's lower edge. */
  y: number;
  /** How far it wanders to each side. */
  swing: number;
  /** Puffs per second. Uneven puffs are what makes smoke billow instead of flowing like water. */
  pace: number;
  /** Like an emitter: smoke per second, window heights per second, window heights. */
  density: number;
  rise: number;
  radius: number;
}

/** Beside the introduction and under the end of the headline, where a wide window has room to spare. */
const WIDE = {
  haze: { from: 0.6, to: 1.02, y: 0.02, density: 0.55, radius: 0.07 },
  vents: [
    { x: 0.82, y: -0.01, swing: 0.06, pace: 0.62, density: 5.2, rise: 0.75, radius: 0.045 },
    { x: 0.94, y: -0.04, swing: 0.05, pace: 0.47, density: 4.2, rise: 0.6, radius: 0.036 },
    { x: 0.68, y: 0.01, swing: 0.06, pace: 0.39, density: 3.4, rise: 0.62, radius: 0.032 },
  ] as Vent[],
};

/** A narrow window has no such room, so the smoke rises from below the words. */
const NARROW = {
  haze: { from: 0.25, to: 1, y: 0.02, density: 0.4, radius: 0.045 },
  vents: [
    { x: 0.76, y: -0.01, swing: 0.14, pace: 0.55, density: 4, rise: 0.55, radius: 0.03 },
    { x: 0.42, y: 0.01, swing: 0.16, pace: 0.38, density: 2.6, rise: 0.48, radius: 0.024 },
  ] as Vent[],
};

/** Seconds until it rises at full strength, so it never starts with a burst. */
const SWELLING = 1.6;

/** The hero's own smoke, some seconds after it began. It wanders and puffs, so it never draws the same shape twice. */
export function plume(seconds: number, hero: Box, windowHeight: number): Splat[] {
  const strength = Math.min(1, seconds / SWELLING);
  const { haze, vents } = hero.width < 720 ? NARROW : WIDE;
  // From the hero's lower edge, or the window's while that edge is still further down.
  const floor = Math.min(hero.top + hero.height, windowHeight);
  const at = (x: number, y: number): [number, number] => [(hero.left + hero.width * x) / windowHeight, 1 - (floor + y * windowHeight) / windowHeight];

  return [
    { from: at(haze.from, haze.y), to: at(haze.to, haze.y), density: haze.density * strength, radius: haze.radius },
    ...vents.map((vent, i): Splat => {
      // Waves that don't fit into each other, so neither the path nor the puffs repeat.
      const turn = seconds * vent.pace * 2 * Math.PI + i * 2.1;
      const puff = Math.max(0, 0.5 * Math.sin(turn) + 0.35 * Math.sin(turn * 1.73 + 1) + 0.25);
      const point = at(vent.x + vent.swing * (0.6 * Math.sin(turn * 0.31) + 0.4 * Math.sin(turn * 0.83 + 2)), vent.y);
      const lean = vent.rise * (0.5 * Math.sin(turn * 0.57 + i) + 0.35 * Math.sin(turn * 1.31));
      return {
        from: point,
        to: point,
        density: vent.density * puff * strength,
        radius: vent.radius,
        wind: { speed: [lean, vent.rise * (0.4 + puff)], strength: 0.35 * puff, radius: vent.radius * 1.5 },
      };
    }),
  ];
}
