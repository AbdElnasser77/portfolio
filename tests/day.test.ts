import { describe, expect, it } from "vitest";
import { CLOSES, FULL_DAY, OPENS, canPunch, clock, dayReducer, isIn, length, newDay, sampleDay, stretches, summary, type Day } from "@/components/mocks/day-state";

const at = (day: Day, to: number) => dayReducer(day, { type: "move", to });
const punch = (day: Day) => dayReducer(day, { type: "punch" });
/** Punches at each of these times, then moves the clock to the last one. */
const through = (times: number[], now = times.at(-1)!) => at(times.reduce((day, t) => punch(at(day, t)), newDay), now);
const NINE = 9 * 60;

describe("a day", () => {
  it("starts before anybody is in", () => {
    expect(summary(newDay)).toEqual({ status: "before", worked: 0 });
  });

  it("ends eight hours after the first punch", () => {
    expect(summary(through([NINE], NINE + 60))).toEqual({ status: "in", worked: 60, ends: NINE + FULL_DAY });
  });

  it("moves the end by the length of a break, also while the break goes on", () => {
    expect(summary(through([NINE, NINE + 120], NINE + 150))).toEqual({ status: "break", worked: 120, ends: NINE + FULL_DAY + 30 });
    expect(summary(through([NINE, NINE + 120, NINE + 165], NINE + 200))).toMatchObject({ status: "in", ends: NINE + FULL_DAY + 45 });
  });

  it("reminds people who stay after a full day, and counts it once they leave", () => {
    expect(summary(through([NINE], NINE + FULL_DAY + 20))).toMatchObject({ status: "over", worked: FULL_DAY + 20 });
    expect(summary(through([NINE, NINE + FULL_DAY], CLOSES))).toEqual({ status: "done", worked: FULL_DAY });
  });

  it("can't go back past a punch, or out of the day", () => {
    expect(at(through([NINE]), OPENS).now).toBe(NINE);
    expect(at(newDay, 0).now).toBe(OPENS);
    expect(at(newDay, 9999).now).toBe(CLOSES);
  });

  it("takes one finger pressed twice as one punch", () => {
    const day = through([NINE]);
    expect(canPunch(day)).toBe(false);
    expect(punch(day)).toBe(day);
    expect(isIn(day)).toBe(true);
  });

  it("begins with an example that has a break in it", () => {
    expect(stretches(sampleDay).map((s) => s.work)).toEqual([true, false, true]);
    expect(summary(sampleDay).status).toBe("in");
    expect(dayReducer(sampleDay, { type: "restart" })).toEqual(newDay);
  });
});

describe("times in words", () => {
  it("shows clock times", () => {
    expect([0, 525, 720, 1200].map(clock)).toEqual(["12:00 AM", "8:45 AM", "12:00 PM", "8:00 PM"]);
  });

  it("shows lengths", () => {
    expect([0, 45, 60, 95].map(length)).toEqual(["0m", "45m", "1h", "1h 35m"]);
  });
});
