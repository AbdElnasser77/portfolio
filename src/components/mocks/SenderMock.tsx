"use client";

import { useEffect, useReducer, useRef } from "react";
import { emit, gust } from "@/lib/smoke/signals";
import { MockFrame } from "./MockFrame";
import { count, initialSender, messagedTwice, senderReducer, type SenderState, type Status } from "./sender-state";

const TICK_MS = 420;

export function SenderMock() {
  const [state, dispatch] = useReducer(senderReducer, initialSender);

  useEffect(() => {
    if (state.phase !== "sending") return;
    const timer = setInterval(() => dispatch({ type: "tick" }), TICK_MS);
    return () => clearInterval(timer);
  }, [state.phase]);

  const tray = useRef<HTMLDivElement>(null);
  const crashed = state.phase === "crashed";
  useEffect(() => {
    if (!crashed) return;
    // Black smoke pours up from behind the screen for half a minute, or until the server is back. Then the wind takes it.
    // It rises near the right end, where on wide screens there are no words above it.
    const above = (across: number) => () => {
      const box = tray.current?.getBoundingClientRect();
      if (!box || box.top < 0 || box.top > window.innerHeight) return null;
      return { x: box.left + box.width * across, y: box.top + 8 };
    };
    const stops = [
      emit({ place: above(0.92), seconds: 0.5, density: 16, rise: 0.7, radius: 0.09 }),
      // Uneven on purpose, so the three sources grow into one plume.
      ...[[0.84, 3, 0.36], [0.92, 4.2, 0.44], [0.99, 2.6, 0.4]].map(([across, density, rise]) =>
        emit({ place: above(across), seconds: 30, density, rise, radius: 0.05 }),
      ),
    ];
    return () => {
      stops.forEach((stop) => stop());
      gust();
    };
  }, [crashed]);

  return (
    <MockFrame
      trayRef={tray}
      down={crashed}
      title="Campaign sender"
      hint="A simplified model of the sender. Start it, then crash the server as often as you like."
    >
      <div className="p-4 text-[#111827] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          {/* Room for the longest message, so the people below don't jump. */}
          <div role="status" className="grid min-h-[7.5em] max-w-[58ch] grow basis-64 items-center font-semibold sm:min-h-[4.5em]">
            <p>{describe(state)}</p>
          </div>
          <Controls phase={state.phase} dispatch={dispatch} />
        </div>

        <ul aria-hidden="true" className="mt-5 grid grid-cols-10 gap-1.5 sm:grid-cols-[repeat(15,minmax(0,1fr))] sm:gap-2 lg:grid-cols-[repeat(20,minmax(0,1fr))]">
          {state.people.map((status, i) => (
            <li key={i}>
              <Person status={status} />
            </li>
          ))}
        </ul>

        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
          <Figure term="Waiting" value={count(state, "waiting", "claimed", "sending")} sample="waiting" />
          <Figure term="Sent" value={count(state, "sent")} sample="sent" />
          <Figure term="Not confirmed" value={count(state, "unsure")} sample="unsure" />
          <Figure term="Messaged twice" value={messagedTwice(state)} />
        </dl>
      </div>
    </MockFrame>
  );
}

function describe(state: SenderState) {
  switch (state.phase) {
    case "ready":
      return `${state.people.length} people are waiting for a message.`;
    case "sending":
      return state.crashes === 0 ? "Sending…" : "Back up, and carrying on from where it stopped.";
    case "crashed":
      return (
        <>
          The server is down.{" "}
          <Group size={count(state, "claimed")} status="claimed">
            were claimed but not sent, so they’ll be tried again.
          </Group>{" "}
          <Group size={count(state, "sending")} status="sending">
            may already have gone out, so they won’t be.
          </Group>
        </>
      );
    case "done":
      if (state.crashes === 0) return "Finished. Everyone got one message. Start over and try crashing it.";
      return (
        <>
          Finished after {state.crashes} {state.crashes === 1 ? "crash" : "crashes"}. Nobody got the message twice.{" "}
          <Group size={count(state, "unsure")} status="unsure">
            may or may not have it, so staff decide whether to resend.
          </Group>
        </>
      );
  }
}

/** "3 were claimed…", with the symbol those people have in the grid. Nothing when there are none. */
function Group({ size, status, children }: { size: number; status: Status; children: React.ReactNode }) {
  if (size === 0) return null;
  return (
    <>
      <span className="whitespace-nowrap">
        <span className="mr-1 inline-block w-[1.05em] align-[-0.18em]">
          <Person status={status} />
        </span>
        {size}
      </span>{" "}
      {children}
    </>
  );
}

function Controls({ phase, dispatch }: { phase: SenderState["phase"]; dispatch: (a: { type: "start" | "crash" | "restart" | "reset" }) => void }) {
  // One button that changes, so keyboard focus stays put.
  const [label, type] = (
    {
      ready: ["Start sending", "start"],
      sending: ["Crash the server", "crash"],
      crashed: ["Restart the server", "restart"],
      done: ["Start over", "reset"],
    } as const
  )[phase];
  return (
    <button
      type="button"
      onClick={() => dispatch({ type })}
      className={`min-h-11 cursor-pointer rounded-xl border border-transparent px-5 sm:min-w-44 font-semibold text-white ${
        phase === "sending" ? "bg-[#b42318] hover:bg-[#912018]" : "bg-[#0f5f66] hover:bg-[#0b484e]"
      }`}
    >
      {label}
    </button>
  );
}

function Figure({ term, value, sample }: { term: string; value: number; sample?: Status }) {
  return (
    <div>
      <dt className="flex items-center gap-2 text-[#4b5563]">
        {sample && (
          <span className="block w-4 shrink-0">
            <Person status={sample} />
          </span>
        )}
        {term}
      </dt>
      <dd className="text-3xl font-semibold">{value}</dd>
    </div>
  );
}

/** Each state has its own shape, so it doesn't rely on colour. */
function Person({ status }: { status: Status }) {
  return (
    <svg viewBox="0 0 20 20" className="block w-full" aria-hidden="true">
      {status === "sent" ? (
        <>
          <circle cx="10" cy="10" r="9" fill="#0f5f66" />
          <path d="M6 10.4l2.8 2.8L14 7.5" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : status === "unsure" ? (
        <>
          <rect x="1" y="1" width="18" height="18" rx="4" fill="#fde9c4" stroke="#a14a08" strokeWidth="1.5" />
          <path d="M7.7 7.8a2.3 2.3 0 1 1 3.3 2.1c-.7.3-1 .8-1 1.5M10 14v.1" fill="none" stroke="#7c3a06" strokeWidth="1.7" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="10" cy="10" r="8.2" fill="#fff" stroke="#8a93a0" strokeWidth="1.5" />
          {status === "claimed" && <circle cx="10" cy="10" r="3" fill="#8a93a0" />}
          {status === "sending" && <path d="M10 1.8a8.2 8.2 0 0 1 0 16.4z" fill="#0f5f66" />}
        </>
      )}
    </svg>
  );
}
