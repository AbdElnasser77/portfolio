"use client";

import { useEffect, useRef, useState } from "react";
import { MockFrame } from "./MockFrame";
import { choose, currentStep, startRun, stepById, steps, type Step } from "./flow-state";

const W = 190;
const HEAD = 34;
const LINE = 19;
const ROW = 27;

const bodyHeight = (s: Step) => s.lines.length * LINE + 14;
const height = (s: Step) => HEAD + bodyHeight(s) + s.options.length * ROW + (s.options.length ? 4 : 0);

/** The key matches the entries in TestRun.taken. */
interface Wire { key: string; path: string }

const wires: Wire[] = steps.flatMap((s) => {
  const outputs = s.options.map((o, i) => ({ key: `${s.id}:${i}`, to: o.to, x: s.x + W, y: s.y + HEAD + bodyHeight(s) + i * ROW + ROW / 2 }));
  if (s.then) outputs.push({ key: `${s.id}:then`, to: s.then, x: s.x + W / 2, y: s.y + height(s) });
  return outputs.map(({ key, to, x, y }) => {
    const target = stepById(to);
    // Straight down to the next step below, around the right side within a column, otherwise into the left side.
    if (target.x === s.x && s.then) return { key, path: `M${x} ${y}V${target.y}` };
    if (target.x === s.x) {
      const ty = target.y + HEAD / 2;
      return { key, path: `M${x} ${y}C${x + 46} ${y} ${x + 46} ${ty} ${target.x + W} ${ty}` };
    }
    const ty = target.y + HEAD / 2;
    const mid = (x + target.x) / 2;
    return { key, path: `M${x} ${y}C${mid} ${y} ${mid} ${ty} ${target.x} ${ty}` };
  });
});

export function FlowMock() {
  const [run, setRun] = useState(startRun);
  const chat = useRef<HTMLDivElement>(null);
  const firstAction = useRef<HTMLButtonElement>(null);
  const answered = useRef(false);
  const step = currentStep(run);
  const finished = step.options.length === 0;

  useEffect(() => {
    if (chat.current) chat.current.scrollTop = chat.current.scrollHeight;
    // The buttons are replaced after each answer, so keyboard users are moved to the new ones.
    if (answered.current) firstAction.current?.focus({ preventScroll: true });
  }, [run]);

  function advance(next: typeof run) {
    answered.current = true;
    setRun(next);
  }

  return (
    <MockFrame
      title="Chat flow builder"
      hint="Answer in the test chat and follow the conversation through the steps."
    >
      <div className="text-[#111827] xl:grid xl:grid-cols-[1fr_20rem]">
        <div aria-hidden="true" className="hidden items-center justify-center border-b border-[#e5e7eb] bg-[#f9f9f8] bg-[radial-gradient(#d9dce1_1px,transparent_1.5px)] bg-size-[20px_20px] p-5 md:flex xl:border-r xl:border-b-0">
          <svg viewBox="-6 -6 752 470" className="w-full max-w-[47rem]" fontFamily="inherit">
            {wires.map((w) => {
              const used = run.taken.includes(w.key);
              return <path key={w.key} d={w.path} fill="none" stroke={used ? "#0b484e" : "#a3aab4"} strokeWidth={used ? 3.5 : 2} />;
            })}
            {steps.map((s) => (
              <StepCard key={s.id} step={s} current={s.id === step.id} />
            ))}
          </svg>
        </div>

        <div className="flex h-[29rem] flex-col md:h-[23rem] xl:h-[29rem]">
          <p className="bg-[#0b484e] px-4 py-3 font-semibold text-white">Test run, nothing is sent</p>
          <div ref={chat} role="log" aria-label="Test chat" tabIndex={0} className="grow space-y-2 overflow-y-auto bg-[#efeae2] p-3 -outline-offset-4">
            {run.entries.map((e, i) =>
              e.from === "note" ? (
                <p key={i} className="mx-auto w-fit rounded-lg bg-[#ffeecd] px-3 py-1 text-center text-sm text-[#5c3a00]">
                  {e.text}
                </p>
              ) : (
                <p key={i} className={`w-fit max-w-[85%] rounded-2xl px-3.5 py-2 ${e.from === "visitor" ? "ml-auto bg-[#d9fdd3]" : "bg-white"}`}>
                  <span className="sr-only">{e.from === "visitor" ? "You: " : "Flow: "}</span>
                  {e.text}
                </p>
              ),
            )}
          </div>
          <div className="space-y-2 border-t border-[#e5e7eb] p-3">
            <p className="text-sm text-[#4b5563] xl:sr-only">Steps so far: {run.path.map((id) => stepById(id).kind).join(" → ")}</p>
            {step.options.map((o, i) => (
              <button
                key={`${step.id}-${o.label}`}
                ref={i === 0 ? firstAction : undefined}
                type="button"
                onClick={() => advance(choose(run, i))}
                className="block w-full cursor-pointer rounded-xl border border-[#8a93a0] px-4 py-2.5 font-semibold text-[#0b484e] hover:bg-[#f3f9fa]"
              >
                {o.label}
              </button>
            ))}
            {finished && (
              <button
                ref={firstAction}
                type="button"
                onClick={() => advance(startRun())}
                className="block w-full cursor-pointer rounded-xl border border-transparent bg-[#0f5f66] px-4 py-2.5 font-semibold text-white hover:bg-[#0b484e]"
              >
                Test again
              </button>
            )}
          </div>
        </div>
      </div>
    </MockFrame>
  );
}

function StepCard({ step: s, current }: { step: Step; current: boolean }) {
  const h = height(s);
  const optionsTop = HEAD + bodyHeight(s);
  return (
    <g transform={`translate(${s.x} ${s.y})`}>
      {current && <rect x="-4" y="-4" width={W + 8} height={h + 8} rx="15" fill="none" stroke="#c27400" strokeWidth="4" />}
      <rect width={W} height={h} rx="12" fill="#fff" stroke="#d1d5db" />
      <path d={`M0 ${HEAD}V12A12 12 0 0 1 12 0H${W - 12}A12 12 0 0 1 ${W} 12V${HEAD}Z`} fill={s.color} />
      <text x="13" y="22" fontSize="14" fontWeight="650" fill="#fff">
        {s.kind}
      </text>
      {s.lines.map((line, i) => (
        <text key={line} x="13" y={HEAD + 20 + i * LINE} fontSize="14" fill="#111827">
          {line}
        </text>
      ))}
      {s.options.map((o, i) => (
        <g key={o.label} transform={`translate(0 ${optionsTop + i * ROW})`}>
          <text x={W - 14} y="18" textAnchor="end" fontSize="13" fontWeight="600" fill="#374151">
            {o.label}
          </text>
          <circle cx={W} cy={ROW / 2} r="5" fill="#fff" stroke="#6b7280" strokeWidth="1.5" />
        </g>
      ))}
    </g>
  );
}
