import { describe, expect, it } from "vitest";
import { shuffled } from "@/lib/shuffle";

describe("shuffling", () => {
  it("moves every card and loses none", () => {
    for (let size = 2; size <= 6; size++) {
      const cards = Array.from({ length: size }, (_, i) => i);
      for (let round = 0; round < 200; round++) {
        const next = shuffled(cards);
        expect([...next].sort()).toEqual(cards);
        next.forEach((card, place) => expect(card).not.toBe(place));
      }
    }
  });

  it("doesn't change the cards it was given", () => {
    const cards = ["a", "b", "c"];
    shuffled(cards);
    expect(cards).toEqual(["a", "b", "c"]);
  });

  it("can deal more than one order", () => {
    const orders = new Set(Array.from({ length: 200 }, () => shuffled([1, 2, 3, 4]).join()));
    expect(orders.size).toBeGreaterThan(3);
  });

  it("copes with one card or none", () => {
    expect(shuffled(["a"])).toEqual(["a"]);
    expect(shuffled([])).toEqual([]);
  });
});
