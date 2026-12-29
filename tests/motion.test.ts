import { describe, expect, it } from "vitest";
import { onto } from "@/lib/motion";

const box = (left: number, top: number, width: number, height: number) => ({ getBoundingClientRect: () => ({ left, top, width, height }) }) as Element;

describe("onto", () => {
  it("lands the words exactly on their target, wherever they are inside what moves", () => {
    const moving = box(100, 300, 900, 130);
    const words = box(110, 320, 800, 100);
    const { x, y, scale, transformOrigin } = onto(moving, words, box(40, 24, 160, 20));
    expect(transformOrigin).toBe("0 0");
    // Where a transform from the upper left corner takes the words.
    expect(100 + x + scale * 10).toBeCloseTo(40);
    expect(300 + y + scale * 20).toBeCloseTo(24);
    expect(scale * 800).toBeCloseTo(160);
  });

  it("moves nothing that's already there", () => {
    expect(onto(box(5, 6, 70, 8), box(5, 6, 70, 8), box(5, 6, 70, 8))).toMatchObject({ x: 0, y: 0, scale: 1 });
  });
});
