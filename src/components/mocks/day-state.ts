/** One working day in the HR system, with its own simple rules. Times are minutes since midnight. */
export interface Day {
  now: number;
  /** In, out, in, out, … */
  punches: number[];
}

export const OPENS = 8 * 60;
export const CLOSES = 20 * 60;
export const FULL_DAY = 8 * 60;

/** Starts in the middle of a day, so there is something to see at once. */
export const sampleDay: Day = { now: 14 * 60 + 20, punches: [8 * 60 + 45, 12 * 60 + 30, 13 * 60 + 15] };
export const newDay: Day = { now: OPENS, punches: [] };

export type DayAction = { type: "move"; to: number } | { type: "punch" } | { type: "restart" };

export function dayReducer(day: Day, action: DayAction): Day {
  switch (action.type) {
    case "move":
      // What has happened can't be undone, so the clock stops at the last punch.
      return { ...day, now: Math.min(CLOSES, Math.max(day.punches.at(-1) ?? OPENS, action.to)) };
    case "punch":
      return canPunch(day) ? { ...day, punches: [...day.punches, day.now] } : day;
    case "restart":
      return newDay;
  }
}

export const isIn = (day: Day) => day.punches.length % 2 === 1;

/** Two punches in the same minute are one finger pressed twice. */
export const canPunch = (day: Day) => day.punches.at(-1) !== day.now;

/** The stretches of work and the breaks between them. The last one is still going on. */
export function stretches({ now, punches }: Day): { from: number; to: number; work: boolean }[] {
  return punches
    .map((from, i) => ({ from, to: punches[i + 1] ?? now, work: i % 2 === 0 }))
    .filter((s) => s.to > s.from);
}

const total = (day: Day, work: boolean) => stretches(day).reduce((sum, s) => sum + (s.work === work ? s.to - s.from : 0), 0);

export interface Summary {
  status: "before" | "in" | "break" | "over" | "done";
  worked: number;
  /** When the day is complete. Breaks are worked back, so they move it. */
  ends?: number;
}

export function summary(day: Day): Summary {
  const worked = total(day, true);
  if (day.punches.length === 0) return { status: "before", worked };
  const complete = worked >= FULL_DAY;
  if (!isIn(day)) {
    // The time after a complete day isn't a break.
    if (complete) return { status: "done", worked };
    return { status: "break", worked, ends: day.now + FULL_DAY - worked };
  }
  return { status: complete ? "over" : "in", worked, ends: day.now + FULL_DAY - worked };
}

/** 525 becomes "8:45 AM". */
export function clock(minutes: number): string {
  const hours = Math.floor(minutes / 60) % 24;
  return `${hours % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${hours < 12 ? "AM" : "PM"}`;
}

/** 95 becomes "1h 35m". */
export function length(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest}m`;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}
