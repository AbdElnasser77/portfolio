/**
 * A model of the campaign sender's crash safety.
 *
 * Each person is claimed in the database before their message goes out. After a crash that record
 * tells the next process who was certainly not messaged, and who might have been.
 */

export type Status = "waiting" | "claimed" | "sending" | "sent" | "unsure";

export interface SenderState {
  people: Status[];
  /** How many copies each person's phone received. It must never pass 1. */
  copies: number[];
  phase: "ready" | "sending" | "crashed" | "done";
  crashes: number;
}

export type SenderAction = { type: "start" } | { type: "tick" } | { type: "crash" } | { type: "restart" } | { type: "reset" };

export const PEOPLE = 60;
const AT_ONCE = 3;

export const initialSender: SenderState = {
  people: Array<Status>(PEOPLE).fill("waiting"),
  copies: Array<number>(PEOPLE).fill(0),
  phase: "ready",
  crashes: 0,
};

export function senderReducer(state: SenderState, action: SenderAction): SenderState {
  switch (action.type) {
    case "start":
      return state.phase === "ready" ? { ...state, phase: "sending" } : state;

    case "tick": {
      if (state.phase !== "sending") return state;
      let free = AT_ONCE;
      const copies = [...state.copies];
      const people = state.people.map((status, i): Status => {
        if (status === "claimed") {
          // The message leaves for WhatsApp here. The answer comes back on the next tick.
          copies[i] += 1;
          return "sending";
        }
        if (status === "sending") return "sent";
        if (status === "waiting" && free > 0) {
          free -= 1;
          return "claimed";
        }
        return status;
      });
      const finished = people.every((s) => s === "sent" || s === "unsure");
      return { ...state, people, copies, phase: finished ? "done" : "sending" };
    }

    case "crash":
      return state.phase === "sending" ? { ...state, phase: "crashed", crashes: state.crashes + 1 } : state;

    case "restart": {
      if (state.phase !== "crashed") return state;
      // Claimed but never sent: safe to try again. Already on its way: nobody knows, so never resend.
      const people = state.people.map((s): Status => (s === "claimed" ? "waiting" : s === "sending" ? "unsure" : s));
      const finished = people.every((s) => s === "sent" || s === "unsure");
      return { ...state, people, phase: finished ? "done" : "sending" };
    }

    case "reset":
      return initialSender;
  }
}

export const count = (state: SenderState, ...statuses: Status[]) => state.people.filter((s) => statuses.includes(s)).length;

export const messagedTwice = (state: SenderState) => state.copies.filter((n) => n > 1).length;
