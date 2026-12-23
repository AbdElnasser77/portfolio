/** The recreated flow: a small conversation drawn as steps, and the test chat that walks through it. */

export interface Step {
  id: string;
  /** The kind of step, as named in the builder's palette. */
  kind: string;
  color: string;
  /** Short lines for the card on the canvas. */
  lines: string[];
  /** What the customer sees. Steps without a message do their job silently. */
  says?: string;
  options: { label: string; to: string }[];
  /** Where to go next without waiting for an answer. */
  then?: string;
  /** What the test chat reports for silent steps. */
  effect?: string;
  x: number;
  y: number;
}

export const START = "start";

export const steps: Step[] = [
  {
    id: START, kind: "Start", color: "#0f5f66", x: 0, y: 96,
    lines: ["Would you like to", "book a visit?"],
    says: "Hi! Would you like to book a visit?",
    options: [{ label: "Yes, please", to: "service" }, { label: "Not now", to: "tag" }],
  },
  {
    id: "service", kind: "List", color: "#6d5bb0", x: 250, y: 0,
    lines: ["What is it for?"],
    says: "Great. What is it for?",
    options: [{ label: "First visit", to: "day" }, { label: "Follow-up", to: "handoff" }],
  },
  {
    id: "day", kind: "Message", color: "#4f72a8", x: 500, y: 0,
    lines: ["Which part of the", "week suits you?"],
    says: "Which part of the week suits you?",
    options: [{ label: "Early in the week", to: "handoff" }, { label: "Weekend", to: "handoff" }],
  },
  {
    id: "handoff", kind: "Hand to agent", color: "#b83a4d", x: 500, y: 212,
    lines: ["The least busy", "person takes over"],
    options: [],
    effect: "Handed to the team, with the answers so far",
  },
  {
    id: "tag", kind: "Tag", color: "#1f7f9b", x: 250, y: 256,
    lines: ["Add “asked later”"],
    options: [], then: "end",
    effect: "Tagged “asked later”",
  },
  {
    id: "end", kind: "End", color: "#5b6472", x: 250, y: 370,
    lines: ["Say goodbye"],
    says: "No problem. Write to us any time.",
    options: [],
  },
];

export const stepById = (id: string): Step => {
  const step = steps.find((s) => s.id === id);
  if (!step) throw new Error(`There is no step called "${id}"`);
  return step;
};

export type Entry = { from: "flow" | "visitor" | "note"; text: string };

export interface TestRun {
  entries: Entry[];
  /** Steps visited, in order. The last one is where the conversation is now. */
  path: string[];
  /** The connections followed, as "step:answer number", or "step:then" where there was no question. */
  taken: string[];
}

/** Runs from a step until the flow needs an answer or finishes. */
function runFrom(id: string, run: TestRun): TestRun {
  const step = stepById(id);
  const entries = [...run.entries];
  if (step.says) entries.push({ from: "flow", text: step.says });
  if (step.effect) entries.push({ from: "note", text: step.effect });
  const next = { entries, path: [...run.path, id], taken: run.taken };
  return step.then ? runFrom(step.then, { ...next, taken: [...run.taken, `${id}:then`] }) : next;
}

export const startRun = (): TestRun => runFrom(START, { entries: [], path: [], taken: [] });

export const currentStep = (run: TestRun): Step => stepById(run.path[run.path.length - 1]);

export function choose(run: TestRun, option: number): TestRun {
  const step = currentStep(run);
  const picked = step.options[option];
  if (!picked) return run;
  return runFrom(picked.to, {
    path: run.path,
    entries: [...run.entries, { from: "visitor", text: picked.label }],
    taken: [...run.taken, `${step.id}:${option}`],
  });
}
