"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { MockFrame } from "./MockFrame";
import { ME, inView, inboxReducer, initialInbox, isSomeoneElses, needsConfirm, waitLevel, type Chat, type Delivery, type Message, type View } from "./inbox-state";

const VIEWS: { id: View; label: string }[] = [
  { id: "all", label: "All" },
  { id: "waiting", label: "Waiting" },
  { id: "resolved", label: "Resolved" },
];

const initials = (name: string) => name.split(" ").map((part) => part[0]).join("");

export function InboxMock({ bare }: { bare?: boolean }) {
  const [state, dispatch] = useReducer(inboxReducer, initialInbox);
  const [view, setView] = useState<View>("all");
  // Phones show the list or the chat, never both.
  const [chatOnPhone, setChatOnPhone] = useState(false);
  const [draft, setDraft] = useState("");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const frame = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const chatTitle = useRef<HTMLParagraphElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const open = state.chats.find((c) => c.id === state.openId)!;
  const visible = state.chats.filter((c) => inView(c, view));
  const lastMessage = open.messages.at(-1);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Scrolls only the message area, never the page.
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [open.id, lastMessage?.id, state.heldId]);

  function openChat(id: string) {
    dispatch({ type: "open", id });
    setDraft("");
    setChatOnPhone(true);
    requestAnimationFrame(() => {
      const listIsHidden = list.current && list.current.offsetParent === null;
      if (!listIsHidden) return;
      chatTitle.current?.focus({ preventScroll: true });
      // On a phone held sideways the chat's name could otherwise be above the screen.
      frame.current?.scrollIntoView({ block: "nearest" });
    });
  }

  function backToList() {
    setChatOnPhone(false);
    requestAnimationFrame(() => {
      // The chat may have left this list, for example after resolving it. The active filter is always there.
      const pane = list.current?.parentElement;
      const target = pane?.querySelector<HTMLElement>('[aria-current="true"]') ?? pane?.querySelector<HTMLElement>('[aria-pressed="true"]');
      target?.focus({ preventScroll: true });
    });
  }

  /** Receipts, then an answer, the way they arrive from WhatsApp. */
  function pretendDelivery(chatId: string, messageId: number) {
    const later = (ms: number, run: () => void) => timers.current.push(setTimeout(run, ms));
    const receipts: [number, Delivery][] = [[500, "sent"], [1100, "delivered"], [2200, "read"]];
    receipts.forEach(([ms, delivery]) => later(ms, () => dispatch({ type: "deliver", chatId, messageId, delivery })));
    later(3600, () => dispatch({ type: "customerReplies", chatId }));
  }

  function send(event: React.FormEvent) {
    event.preventDefault();
    if (!draft.trim()) return;
    dispatch({ type: "send", text: draft });
    if (needsConfirm(open)) return;
    pretendDelivery(open.id, state.nextId);
    setDraft("");
  }

  // The question disappears once it's answered, so focus moves first.
  function sendAnyway() {
    if (!draft.trim()) return input.current?.focus({ preventScroll: true });
    log.current?.focus({ preventScroll: true });
    dispatch({ type: "sendAnyway", text: draft });
    pretendDelivery(open.id, state.nextId);
    setDraft("");
  }

  function keepEditing() {
    input.current?.focus({ preventScroll: true });
    dispatch({ type: "cancelHeld" });
  }

  return (
    <MockFrame
      bare={bare}
      title="Shared WhatsApp inbox"
      hint="Try it: answer Lina, then try to answer Dario, who is already talking to Marco."
    >
      <div ref={frame} className="h-[clamp(19rem,calc(100svh-2.5rem),24rem)] text-[#111827] @min-[32rem]:h-[clamp(19rem,calc(100svh-2.5rem),33rem)] @min-[32rem]:grid @min-[32rem]:grid-cols-[clamp(15rem,40cqw,19rem)_1fr]">
        <div className={`h-full flex-col border-[#e5e7eb] @min-[32rem]:flex @min-[32rem]:border-r ${chatOnPhone ? "hidden" : "flex"}`}>
          <p className="px-4 pt-4 text-base font-bold">Inbox</p>
          <div className="flex flex-wrap border-b border-[#e5e7eb] px-2 pt-1 @min-[42rem]:gap-x-1" role="group" aria-label="Show chats">
            {VIEWS.map((v) => {
              const count = state.chats.filter((c) => inView(c, v.id)).length;
              return (
                <button
                  key={v.id}
                  type="button"
                  aria-pressed={view === v.id}
                  onClick={() => setView(v.id)}
                  className="-mb-px cursor-pointer border-b-2 border-transparent px-1.5 py-2.5 @min-[42rem]:px-2 text-[#4b5563] aria-pressed:border-[#0f5f66] aria-pressed:font-semibold aria-pressed:text-[#0b484e] forced-colors:border-[color:Canvas] forced-colors:aria-pressed:border-[color:Highlight]"
                >
                  {v.label} {count}
                </button>
              );
            })}
          </div>
          <ul ref={list} className="grow overflow-y-auto">
            {visible.map((c) => (
              <li key={c.id}>
                <ChatRow chat={c} current={c.id === open.id} onOpen={() => openChat(c.id)} />
              </li>
            ))}
            {visible.length === 0 && <li className="p-4 text-[#4b5563]">No chats here right now.</li>}
          </ul>
        </div>

        <div className={`h-full min-w-0 flex-col @min-[32rem]:flex ${chatOnPhone ? "flex" : "hidden"}`}>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-[#e5e7eb] px-3 py-2.5 sm:px-4">
            <button type="button" onClick={backToList} className="-ml-1 cursor-pointer p-2 font-semibold text-[#0b484e] @min-[32rem]:hidden">
              Back
            </button>
            <div className="min-w-0 grow basis-28">
              <p ref={chatTitle} tabIndex={-1} className="truncate font-semibold outline-none">
                {open.name}
              </p>
              <p role="status" className="text-sm text-[#4b5563]">
                {ownerText(open)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dispatch({ type: "toggleResolved" })}
              disabled={isSomeoneElses(open)}
              title={isSomeoneElses(open) ? "Only the chat’s owner or a supervisor can do this" : undefined}
              className="cursor-pointer rounded-lg border border-[#d1d5db] px-3 py-1.5 font-medium hover:bg-[#f3f9fa] disabled:cursor-not-allowed disabled:bg-transparent disabled:opacity-50"
            >
              {open.resolved ? "Reopen" : "Resolve"}
            </button>
          </div>

          <div
            ref={log}
            role="log"
            aria-relevant="additions"
            aria-label={`Messages with ${open.name}`}
            tabIndex={0}
            className="grow space-y-2 overflow-y-auto bg-[#efeae2] p-3 -outline-offset-4 sm:p-4"
          >
            {open.messages.map((m) => (
              <Bubble key={m.id} message={m} />
            ))}
          </div>

          {state.heldId && (
            <div role="alert" className="flex flex-wrap items-center gap-x-4 gap-y-2 bg-[#fffbeb] px-4 py-3 text-[#7c3a06]">
              <p className="grow basis-48">{open.owner} is handling this chat. Reply anyway?</p>
              <button type="button" onClick={sendAnyway} className="cursor-pointer rounded-lg border border-transparent bg-[#0f5f66] px-3 py-1.5 font-semibold text-white hover:bg-[#0b484e]">
                Reply anyway
              </button>
              <button
                type="button"
                onClick={keepEditing}
                className="cursor-pointer px-2 py-1.5 font-semibold underline underline-offset-4"
              >
                Cancel
              </button>
            </div>
          )}

          <form onSubmit={send} className="flex flex-wrap gap-2 border-t border-[#e5e7eb] p-3">
            <input
              ref={input}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              aria-label={`Message to ${open.name}`}
              placeholder="Type a message"
              autoComplete="off"
              maxLength={200}
              className="h-11 min-w-0 grow basis-32 rounded-xl border border-[#8a93a0] px-3.5 text-base placeholder:text-[#5b6472]"
            />
            <button type="submit" className="h-11 cursor-pointer rounded-xl border border-transparent bg-[#0f5f66] px-5 font-semibold text-white hover:bg-[#0b484e]">
              Send
            </button>
          </form>
        </div>
      </div>
    </MockFrame>
  );
}

function ownerText(chat: Chat) {
  if (chat.owner === ME) return "You’re handling this chat";
  return chat.owner ? `${chat.owner} is handling this chat` : "Nobody has picked this up yet";
}

const WAIT_COLOR = { fine: "text-[#4b5563]", long: "font-semibold text-[#a14a08]", "too long": "font-semibold text-[#b91c1c]" };

function ChatRow({ chat, current, onOpen }: { chat: Chat; current: boolean; onOpen: () => void }) {
  const last = chat.messages.at(-1);
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-current={current}
      className="flex w-full cursor-pointer gap-3 border-l-[3px] border-transparent px-3.5 py-3 text-left -outline-offset-4 hover:bg-[#f3f9fa] aria-[current=true]:border-[#0f5f66] aria-[current=true]:bg-[#ebf5f6] forced-colors:border-[color:Canvas] forced-colors:aria-[current=true]:border-[color:Highlight]"
    >
      <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-[#d8ecee] text-sm font-semibold text-[#0b484e]">
        {initials(chat.name)}
      </span>
      <span className="min-w-0 grow">
        <span className="block truncate font-semibold">{chat.name}</span>
        <span className="block truncate text-sm text-[#4b5563]">
          {last?.from === "agent" && "Team: "}
          {last?.text}
        </span>
        <span className="mt-1 flex flex-wrap gap-x-2 text-[0.8125rem]">
          <span className={chat.owner ? "text-[#4b5563]" : "font-semibold text-[#111827]"}>{chat.owner ?? "Unassigned"}</span>
          <span className={WAIT_COLOR[waitLevel(chat.waitedMin ?? 0)]}>{chat.waitedMin ? `waiting ${chat.waitedMin} min` : chat.time}</span>
        </span>
      </span>
    </button>
  );
}

function Bubble({ message: m }: { message: Message }) {
  if (m.from === "note") {
    return <p className="mx-auto w-fit rounded-lg bg-white/85 px-3 py-1 text-center text-[0.8125rem] text-[#374151]">{m.text}</p>;
  }
  const mine = m.from === "agent";
  return (
    <div className={`w-fit max-w-[82%] rounded-2xl border px-3.5 py-2 ${mine ? "ml-auto border-[#bfe6b6] bg-[#d9fdd3]" : "border-[#d6ded9] bg-white"}`}>
      <span className="sr-only">{mine ? "Team: " : "Customer: "}</span>
      <span className="wrap-anywhere">{m.text}</span>
      {m.delivery && <Ticks delivery={m.delivery} />}
    </div>
  );
}

const TICKS: Record<Delivery, { label: string; color: string; paths: string[] }> = {
  sending: { label: "Sending", color: "#6b7280", paths: ["M8 3.5V8l2.5 1.5M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2"] },
  sent: { label: "Sent", color: "#5b6472", paths: ["M4 8.5l3 3 6-7"] },
  delivered: { label: "Delivered", color: "#5b6472", paths: ["M1.5 8.5l3 3 6-7", "M7.5 11l.5.5 6-7"] },
  read: { label: "Read", color: "#1477b8", paths: ["M1.5 8.5l3 3 6-7", "M7.5 11l.5.5 6-7"] },
};

function Ticks({ delivery }: { delivery: Delivery }) {
  const { label, color, paths } = TICKS[delivery];
  return (
    <span className="ml-2 inline-block align-[-0.15em]">
      <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {paths.map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}
