import { describe, expect, it } from "vitest";
import { ME, inView, inboxReducer, initialInbox, waitLevel, type InboxAction, type InboxState } from "@/components/mocks/inbox-state";

const play = (...actions: InboxAction[]): InboxState => actions.reduce(inboxReducer, initialInbox);
const chat = (state: InboxState, id: string) => state.chats.find((c) => c.id === id)!;
const last = (state: InboxState, id: string) => chat(state, id).messages.at(-1)!;

describe("the recreated inbox", () => {
  it("claims a chat nobody owns when the visitor replies", () => {
    const state = play({ type: "open", id: "lina" }, { type: "send", text: " Thursday at 5? " });
    expect(chat(state, "lina")).toMatchObject({ owner: ME, waitedMin: null });
    expect(last(state, "lina")).toMatchObject({ from: "agent", text: "Thursday at 5?", delivery: "sending" });
  });

  it("asks before replying in someone else's chat, and sends nothing until then", () => {
    const state = play({ type: "open", id: "dario" }, { type: "send", text: "It's free" });
    expect(state.heldId).toBe("dario");
    expect(chat(state, "dario")).toEqual(chat(initialInbox, "dario"));

    const sent = inboxReducer(state, { type: "sendAnyway", text: "It's free" });
    expect(sent.heldId).toBeNull();
    expect(last(sent, "dario").text).toBe("It's free");

    const cancelled = inboxReducer(state, { type: "cancelHeld" });
    expect(cancelled.heldId).toBeNull();
    expect(chat(cancelled, "dario")).toEqual(chat(initialInbox, "dario"));
  });

  it("leaves the chat with its owner after replying anyway, and asks only once", () => {
    const sent = play({ type: "open", id: "dario" }, { type: "send", text: "a" }, { type: "sendAnyway", text: "a" });
    expect(chat(sent, "dario").owner).toBe("Marco");
    const again = inboxReducer(sent, { type: "send", text: "b" });
    expect(again.heldId).toBeNull();
    expect(last(again, "dario").text).toBe("b");
  });

  it("sends what is in the box, even if it was edited after the question appeared", () => {
    const held = play({ type: "open", id: "dario" }, { type: "send", text: "Yes" });
    expect(last(inboxReducer(held, { type: "sendAnyway", text: "Yes, it is free" }), "dario").text).toBe("Yes, it is free");
    expect(inboxReducer(held, { type: "sendAnyway", text: "  " })).toEqual(held);
  });

  it("ignores an empty message", () => {
    expect(play({ type: "send", text: "   " })).toEqual(initialInbox);
  });

  it("turns waiting times amber after 15 minutes and red after 30", () => {
    expect([0, 14, 15, 29, 30].map(waitLevel)).toEqual(["fine", "fine", "long", "long", "too long"]);
  });

  it("never moves a delivery status backwards", () => {
    const sent = play({ type: "open", id: "lina" }, { type: "send", text: "Hi" });
    const messageId = last(sent, "lina").id;
    const read = inboxReducer(sent, { type: "deliver", chatId: "lina", messageId, delivery: "read" });
    const late = inboxReducer(read, { type: "deliver", chatId: "lina", messageId, delivery: "delivered" });
    expect(last(late, "lina").delivery).toBe("read");
  });

  it("brings a resolved chat back when the customer writes again", () => {
    const once = play({ type: "customerReplies", chatId: "jonas" });
    expect(inView(chat(once, "jonas"), "waiting")).toBe(true);
    expect(inView(chat(once, "jonas"), "resolved")).toBe(false);
  });

  it("doesn't give the same answer twice, even after another message", () => {
    const state = play(
      { type: "send", text: "a" },
      { type: "customerReplies", chatId: "lina" },
      { type: "send", text: "b" },
      { type: "customerReplies", chatId: "lina" },
    );
    expect(last(state, "lina").text).toBe("b");
  });

  it("gives every message its own id", () => {
    const state = play(
      { type: "open", id: "lina" },
      { type: "send", text: "a" },
      { type: "customerReplies", chatId: "lina" },
      { type: "send", text: "b" },
    );
    const ids = state.chats.flatMap((c) => c.messages.map((m) => m.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});
