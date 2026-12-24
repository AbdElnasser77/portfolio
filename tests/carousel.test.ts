import { describe, expect, it } from "vitest";
import { away, pile, placeOf, pose } from "@/lib/carousel";

describe("away", () => {
  it("is 0 at the front and counts to both sides", () => {
    expect([0, 1, 2, 3, 4].map((place) => away(place, 2, 5))).toEqual([-2, -1, 0, 1, 2]);
  });

  it("goes the short way round the ring", () => {
    expect(away(4, 0, 5)).toBe(-1);
    expect(away(0, 4, 5)).toBe(1);
  });

  it("still works after many turns, in both directions", () => {
    expect(away(1, 51, 5)).toBe(0);
    expect(away(1, -49, 5)).toBe(0);
  });

  it("follows a swipe between two cards", () => {
    expect(away(1, 0.25, 5)).toBeCloseTo(0.75);
  });
});

describe("placeOf", () => {
  it("brings any number back into the ring", () => {
    expect([-1, 0, 4, 5, 12].map((n) => placeOf(n, 5))).toEqual([4, 0, 4, 0, 2]);
  });
});

describe("pose", () => {
  it("leaves the front card straight, whole and on top", () => {
    const front = pose(0, 5);
    expect(front).toMatchObject({ x: 0, y: 0, turn: 0, scale: 1, opacity: 1 });
    for (const offset of [-2, -1, 1, 2]) expect(pose(offset, 5).layer).toBeLessThan(front.layer);
  });

  it("mirrors the two sides", () => {
    expect(pose(-1, 5).x).toBe(-pose(1, 5).x);
    expect(pose(-1, 5).turn).toBe(-pose(1, 5).turn);
  });

  it("shows every resting card, and hides one that is changing sides", () => {
    for (const offset of [-2, -1, 0, 1, 2]) expect(pose(offset, 5).opacity).toBe(1);
    expect(pose(2.5, 5).opacity).toBe(0);
    expect(pose(-2.5, 5).opacity).toBe(0);
  });

  it("keeps both of two cards visible", () => {
    expect(pose(-1, 2).opacity).toBe(1);
  });
});

describe("pile", () => {
  it("turns the other way in the second half", () => {
    expect(pile(1, 1).turn).toBe(-pile(1, 2).turn);
  });
});
