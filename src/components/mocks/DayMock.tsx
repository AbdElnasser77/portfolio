"use client";

import { useReducer } from "react";
import { MockFrame } from "./MockFrame";
import { CLOSES, FULL_DAY, OPENS, canPunch, clock, dayReducer, isIn, length, sampleDay, stretches, summary, type Day } from "./day-state";

const STATUS = { before: "Not in yet", in: "At work", break: "On a break", over: "Day complete", done: "Checked out" };
const LIGHT = { before: "#8a93a0", in: "#2cc466", break: "#e9a23b", over: "#f4bd55", done: "#8a93a0" };
const HOURS = [8, 11, 14, 17, 20];

const position = (minutes: number) => `${((Math.min(CLOSES, minutes) - OPENS) / (CLOSES - OPENS)) * 100}%`;

function describe(day: Day): string {
  const { status, worked, ends } = summary(day);
  switch (status) {
    case "before":
      return "Move the clock, then press the reader.";
    case "in":
      return `${length(FULL_DAY - worked)} to go.`;
    case "break":
      return `Breaks are worked back, so the day now ends at ${clock(ends!)}.`;
    case "over":
      return worked > FULL_DAY ? `${length(worked - FULL_DAY)} extra. Don’t forget to check out.` : "Don’t forget to check out.";
    case "done":
      return worked > FULL_DAY ? `${length(worked - FULL_DAY)} extra today.` : "Exactly on time.";
  }
}

export function DayMock({ bare }: { bare?: boolean }) {
  const [day, dispatch] = useReducer(dayReducer, sampleDay);
  const { status, worked, ends } = summary(day);
  const ready = canPunch(day);

  return (
    <MockFrame bare={bare} title="A day in the HR system" hint="Try it: move the clock and press the reader to check in and out. The real rules cover more, such as leave and permissions.">
      <div className="bg-[#0d1218] p-5 text-white @min-[36rem]:p-7">
        <div>
          <p role="status" className="flex items-center gap-3 text-xl font-semibold">
            <span aria-hidden="true" className="size-3 rounded-full forced-color-adjust-none" style={{ background: LIGHT[status] }} />
            {STATUS[status]}
          </p>
          {/* Room for two lines, so nothing below it jumps. */}
          <p className="mt-1 min-h-[3em] text-[#b6bdc8] @min-[36rem]:min-h-[1.5em]">{describe(day)}</p>
        </div>

        <dl className="mt-4 grid grid-cols-3 gap-3 @min-[36rem]:mt-6">
          <Figure term="Checked in">{day.punches.length ? clock(day.punches[0]) : "–"}</Figure>
          <Figure term="Worked">{length(worked)}</Figure>
          <Figure term={status === "done" ? "Checked out" : "Day ends"}>
            {status === "done" ? clock(day.punches.at(-1)!) : ends === undefined ? "–" : clock(ends)}
          </Figure>
        </dl>

        {/* The same facts are in the words above. */}
        <div aria-hidden="true" className="mt-6">
          <div className="relative h-9 overflow-hidden rounded-md bg-[#222b36] forced-colors:border">
            {stretches(day).map(({ from, to, work }) => (
              <span
                key={from}
                className="absolute inset-y-0 border-r-2 border-[#0d1218] forced-color-adjust-none"
                style={{
                  left: position(from),
                  width: `calc(${position(to)} - ${position(from)})`,
                  background: work ? "#2cc466" : "repeating-linear-gradient(135deg, #e9a23b 0 5px, #7a5316 5px 10px)",
                  // Nobody is on a break after a complete day.
                  opacity: status === "done" && to === day.now && !work ? 0 : 1,
                }}
              />
            ))}
            {ends !== undefined && status !== "over" && ends <= CLOSES && (
              <span className="absolute inset-y-0 w-0.5 bg-white" style={{ left: position(ends) }} />
            )}
          </div>
          <div className="relative mt-1.5 h-5 text-[0.8125rem] text-[#b6bdc8]">
            {HOURS.map((hour) => (
              <span
                key={hour}
                className="absolute whitespace-nowrap -translate-x-1/2 first:translate-x-0 last:-translate-x-full"
                style={{ left: position(hour * 60) }}
              >
                {hour % 12 || 12} {hour < 12 ? "AM" : "PM"}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-8 gap-y-4 p-5 text-[#111827] @min-[36rem]:px-7">
        <button
          type="button"
          // Not "disabled": that would throw keyboard users out of the button they just pressed.
          aria-disabled={!ready}
          onClick={() => dispatch({ type: "punch" })}
          className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-transparent bg-[#1f4fbf] py-2 pl-3 pr-5 font-semibold text-white hover:bg-[#173d96] aria-disabled:cursor-default aria-disabled:bg-[#59606c]"
        >
          <Fingerprint />
          <span className="min-w-[5.5em] text-left">{isIn(day) ? "Check out" : "Check in"}</span>
        </button>
        <label className="grow basis-56">
          <span className="flex justify-between gap-4">
            <span className="font-semibold">Clock</span>
            <span className="tabular-nums">{clock(day.now)}</span>
          </span>
          <input
            type="range"
            min={OPENS}
            max={CLOSES}
            step={5}
            value={day.now}
            aria-valuetext={clock(day.now)}
            onChange={(e) => dispatch({ type: "move", to: Number(e.target.value) })}
            className="mt-2 block h-6 w-full cursor-pointer accent-[#1f4fbf]"
          />
        </label>
        <button
          type="button"
          onClick={() => dispatch({ type: "restart" })}
          className="cursor-pointer py-2 font-semibold underline underline-offset-4"
        >
          New day
        </button>
      </div>
    </MockFrame>
  );
}

function Figure({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col justify-between">
      <dt className="text-sm text-[#b6bdc8]">{term}</dt>
      <dd className="text-[clamp(1.125rem,5cqw,2.125rem)] font-semibold tracking-tight whitespace-nowrap tabular-nums">{children}</dd>
    </div>
  );
}

function Fingerprint() {
  return (
    <svg viewBox="0 0 24 24" className="size-9 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <path d="M5.500 6.200A9 9 0 0 1 18.500 6.200M3.500 12.500a8.500 8.500 0 0 1 17 0c0 1.400-.1 2.700-.4 4M6.500 17.800c.4-1.600.6-3.400.6-5.300a4.900 4.900 0 0 1 9.800 0c0 2.900-.4 5.500-1.100 7.800M9.300 20.800c.9-2.500 1.300-5.300 1.300-8.300a1.400 1.400 0 0 1 2.800 0c0 3.200-.4 6.200-1.300 8.900" />
    </svg>
  );
}
