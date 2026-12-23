import { describe, expect, it } from "vitest";
import { choose, currentStep, startRun, stepById, steps, type TestRun } from "@/components/mocks/flow-state";

/** Every way through the flow, from start to finish. */
function everyRun(run: TestRun = startRun(), depth = 0): TestRun[] {
  if (depth > 20) throw new Error("the flow never ends");
  const { options } = currentStep(run);
  return options.length === 0 ? [run] : options.flatMap((_, i) => everyRun(choose(run, i), depth + 1));
}

describe("the recreated flow", () => {
  it("ends on every path, with the team or a goodbye", () => {
    const runs = everyRun();
    expect(runs).toHaveLength(4);
    for (const run of runs) expect(["handoff", "end"]).toContain(currentStep(run).id);
  });

  it("uses every step", () => {
    const visited = new Set(everyRun().flatMap((r) => r.path));
    expect([...visited].sort()).toEqual(steps.map((s) => s.id).sort());
  });

  it("records the answer and passes through silent steps", () => {
    const run = choose(startRun(), 1);
    expect(run.path).toEqual(["start", "tag", "end"]);
    expect(run.entries.map((e) => e.from)).toEqual(["flow", "visitor", "note", "flow"]);
  });

  it("remembers which answer was picked when two lead to the same step", () => {
    const run = choose(choose(choose(startRun(), 0), 0), 1);
    expect(run.taken).toEqual(["start:0", "service:0", "day:1"]);
    expect(choose(startRun(), 1).taken).toEqual(["start:1", "tag:then"]);
  });

  it("ignores an answer that isn't offered", () => {
    const run = startRun();
    expect(choose(run, 9)).toEqual(run);
  });

  it("complains about a step that doesn't exist", () => {
    expect(() => stepById("nope")).toThrow(/nope/);
  });
});
