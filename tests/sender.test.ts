import { describe, expect, it } from "vitest";
import { PEOPLE, count, initialSender, messagedTwice, senderReducer, type SenderAction, type SenderState } from "@/components/mocks/sender-state";

const run = (state: SenderState, ...types: SenderAction["type"][]) => types.reduce((s, type) => senderReducer(s, { type }), state);

/** Runs to the end, crashing whenever the tick number is in `crashAt`. */
function finish(crashAt: number[]) {
  let state = run(initialSender, "start");
  for (let tick = 1; state.phase !== "done"; tick++) {
    if (tick > 1000) throw new Error("never finished");
    state = run(state, "tick");
    if (crashAt.includes(tick)) state = run(state, "crash", "restart");
  }
  return state;
}

describe("the crash-safe sender", () => {
  it("messages everyone once when nothing goes wrong", () => {
    const state = finish([]);
    expect(count(state, "sent")).toBe(PEOPLE);
    expect(state.copies.every((n) => n === 1)).toBe(true);
  });

  it("never messages anyone twice, wherever it crashes", () => {
    for (let at = 1; at <= 22; at++) {
      const state = finish([at, at + 1, at + 4]);
      expect(messagedTwice(state), `crash at tick ${at}`).toBe(0);
      expect(count(state, "sent") + count(state, "unsure")).toBe(PEOPLE);
    }
  });

  it("puts people who were only claimed back in the queue, and marks the rest as not confirmed", () => {
    const before = run(initialSender, "start", "tick", "tick");
    expect([count(before, "claimed"), count(before, "sending")]).toEqual([3, 3]);
    const after = run(before, "crash", "restart");
    expect([count(after, "claimed"), count(after, "sending"), count(after, "unsure")]).toEqual([0, 0, 3]);
    expect(count(after, "waiting")).toBe(PEOPLE - 3);
  });

  it("does nothing while it is down", () => {
    const down = run(initialSender, "start", "tick", "crash");
    expect(run(down, "tick", "start")).toEqual(down);
  });

  it("starts over cleanly", () => {
    expect(run(finish([5]), "reset")).toEqual(initialSender);
  });
});
