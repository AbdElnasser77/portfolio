/** The small amount of real behaviour behind the recreated inbox. */

export type Delivery = "sending" | "sent" | "delivered" | "read";

export interface Message {
  id: number;
  from: "customer" | "agent" | "note";
  text: string;
  delivery?: Delivery;
}

export interface Chat {
  id: string;
  name: string;
  /** When the last message came. Shown while nobody is waiting. */
  time: string;
  /** Who is handling the chat. Null while nobody is. */
  owner: string | null;
  /** How many minutes the customer has waited for an answer. Null when it isn't the team's turn. */
  waitedMin: number | null;
  resolved: boolean;
  /** The visitor chose to reply here even though someone else is handling the chat. */
  joined?: boolean;
  messages: Message[];
  /** What the customer answers after the visitor writes to them. */
  reply: string;
}

export type View = "waiting" | "all" | "resolved";

export interface InboxState {
  chats: Chat[];
  openId: string;
  /** The chat where a message is held back, because someone else is handling it. */
  heldId: string | null;
  nextId: number;
}

export type InboxAction =
  | { type: "open"; id: string }
  | { type: "send"; text: string }
  | { type: "sendAnyway"; text: string }
  | { type: "cancelHeld" }
  | { type: "deliver"; chatId: string; messageId: number; delivery: Delivery }
  | { type: "customerReplies"; chatId: string }
  | { type: "toggleResolved" };

export const ME = "You";

const ORDER: Delivery[] = ["sending", "sent", "delivered", "read"];

export function inView(chat: Chat, view: View): boolean {
  if (view === "resolved") return chat.resolved;
  return !chat.resolved && (view === "all" || chat.waitedMin !== null);
}

export const isSomeoneElses = (chat: Chat) => chat.owner !== null && chat.owner !== ME;

/** Replying in someone else's chat needs a yes, but only once. */
export const needsConfirm = (chat: Chat) => isSomeoneElses(chat) && !chat.joined;

export function waitLevel(minutes: number): "fine" | "long" | "too long" {
  if (minutes >= 30) return "too long";
  return minutes >= 15 ? "long" : "fine";
}

function edit(state: InboxState, id: string, change: (chat: Chat) => Chat): InboxState {
  return { ...state, chats: state.chats.map((c) => (c.id === id ? change(c) : c)) };
}

function addFromMe(state: InboxState, chatId: string, text: string): InboxState {
  const message: Message = { id: state.nextId, from: "agent", text, delivery: "sending" };
  return {
    ...edit(state, chatId, (c) => ({
      ...c,
      // Replying claims a free chat. It never takes one away from a colleague.
      owner: c.owner ?? ME,
      waitedMin: null,
      resolved: false,
      time: "now",
      messages: [...c.messages, message],
    })),
    heldId: null,
    nextId: state.nextId + 1,
  };
}

export function inboxReducer(state: InboxState, action: InboxAction): InboxState {
  switch (action.type) {
    case "open":
      return { ...state, openId: action.id, heldId: null };

    case "send": {
      const chat = state.chats.find((c) => c.id === state.openId);
      const text = action.text.trim();
      if (!chat || !text) return state;
      // The real system claims the chat before sending, so two people can't both reply.
      if (needsConfirm(chat)) return { ...state, heldId: chat.id };
      return addFromMe(state, chat.id, text);
    }

    case "sendAnyway": {
      const text = action.text.trim();
      if (!state.heldId || !text) return state;
      return addFromMe(edit(state, state.heldId, (c) => ({ ...c, joined: true })), state.heldId, text);
    }

    case "cancelHeld":
      return { ...state, heldId: null };

    case "deliver":
      return edit(state, action.chatId, (c) => ({
        ...c,
        messages: c.messages.map((m) =>
          // Receipts can arrive out of order. A status only ever moves forward.
          m.id === action.messageId && m.delivery && ORDER.indexOf(action.delivery) > ORDER.indexOf(m.delivery)
            ? { ...m, delivery: action.delivery }
            : m,
        ),
      }));

    case "customerReplies": {
      const chat = state.chats.find((c) => c.id === action.chatId);
      // Each customer has one answer. Repeating it after every message would look broken.
      if (!chat || chat.messages.some((m) => m.from === "customer" && m.text === chat.reply)) return state;
      return {
        ...edit(state, chat.id, (c) => ({
          ...c,
          waitedMin: 0,
          resolved: false,
          messages: [...c.messages, { id: state.nextId, from: "customer", text: c.reply }],
        })),
        nextId: state.nextId + 1,
      };
    }

    case "toggleResolved":
      return edit(state, state.openId, (c) => ({ ...c, resolved: !c.resolved, waitedMin: null }));
  }
}

const customer = (id: number, text: string): Message => ({ id, from: "customer", text });
const agent = (id: number, text: string): Message => ({ id, from: "agent", text, delivery: "read" });

/** Every name and message here is invented. */
export const initialInbox: InboxState = {
  openId: "lina",
  heldId: null,
  nextId: 100,
  chats: [
    {
      id: "lina",
      name: "Lina Moreau",
      time: "34 min",
      owner: null,
      waitedMin: 34,
      resolved: false,
      reply: "Perfect, thank you!",
      messages: [
        customer(1, "Hi, can I move my appointment to Thursday?"),
        customer(2, "Any time after 4 works for me"),
      ],
    },
    {
      id: "dario",
      name: "Dario Reyes",
      time: "18 min",
      owner: "Marco",
      waitedMin: 18,
      resolved: false,
      reply: "Got it, thanks. See you then.",
      messages: [
        customer(3, "Do you have parking at the branch?"),
        agent(4, "Yes, there is visitor parking behind the building."),
        customer(5, "Great. Is it free?"),
      ],
    },
    {
      id: "mei",
      name: "Mei Tan",
      time: "1 h",
      owner: ME,
      waitedMin: null,
      resolved: false,
      reply: "That helps a lot, thanks.",
      messages: [
        customer(6, "Which documents should I bring on my first visit?"),
        agent(7, "Just your ID. We’ll take care of the rest at the desk."),
      ],
    },
    {
      id: "jonas",
      name: "Jonas Weber",
      time: "Yesterday",
      owner: "Elif",
      waitedMin: null,
      resolved: true,
      reply: "Oh, one more thing. Are you open on Sunday?",
      messages: [
        customer(8, "Confirmed for Monday at 10."),
        agent(9, "See you on Monday, Jonas."),
        { id: 10, from: "note", text: "Elif marked this chat as resolved" },
      ],
    },
  ],
};
