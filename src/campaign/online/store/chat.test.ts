// The table chat store (docs/architecture.md, Online session, Chat in the app): lines, unread count and preview, the rules and ban gates of a send, mute and the device switch. Virtual time, no socket.
import { describe, expect, it } from "vitest";

import type { ClientMessage, ServerMessage } from "../protocol/index.ts";

import { CHAT_PREVIEW_MS, createChat } from "./chat.ts";

function made(seat: 0 | 1 | null = 0, up = true) {
  const sent: ClientMessage[] = [];
  const timers: { ms: number; run: () => void; live: boolean }[] = [];
  const chat = createChat({
    seat: () => seat,
    send: (message) => (up ? (sent.push(message), true) : false),
    setTimer: (ms, run) => {
      const timer = { ms, run, live: true };
      timers.push(timer);
      return () => void (timer.live = false);
    },
  });
  return { chat, sent, fire: () => timers.filter((timer) => timer.live).forEach((timer) => ((timer.live = false), timer.run())) };
}

const line = (id: number, seat: 0 | 1, text = `line ${id}`): ServerMessage => ({ type: "chat", message: { id, seat, at: 1_000 + id, text } });

describe("receiving", () => {
  it("counts the other seat's lines while the panel is closed and shows the newest as a preview that expires", () => {
    const { chat, fire } = made();
    chat.receive(line(1, 1));
    chat.receive(line(2, 1));
    expect(chat.getSnapshot().unread).toBe(2);
    expect(chat.getSnapshot().preview?.id).toBe(2);
    fire();
    expect(chat.getSnapshot().preview).toBeNull();
    expect(chat.getSnapshot().unread).toBe(2);
    expect(CHAT_PREVIEW_MS).toBeGreaterThan(0);
  });

  it("counts no line of its own seat, and none while the panel is open or the table is muted", () => {
    const { chat } = made();
    chat.receive(line(1, 0));
    expect(chat.getSnapshot().unread).toBe(0);
    chat.open();
    chat.receive(line(2, 1));
    expect(chat.getSnapshot().unread).toBe(0);
    chat.close();
    chat.setMuted(true);
    chat.receive(line(3, 1));
    expect(chat.getSnapshot()).toMatchObject({ unread: 0, preview: null });
    expect(chat.getSnapshot().lines).toHaveLength(3);
  });

  it("opening the panel clears the dot and the preview, and drops an old or repeated id", () => {
    const { chat } = made();
    chat.receive(line(5, 1));
    chat.open();
    expect(chat.getSnapshot()).toMatchObject({ unread: 0, preview: null, open: true });
    chat.receive(line(5, 1));
    chat.receive(line(4, 1));
    expect(chat.getSnapshot().lines).toHaveLength(1);
  });

  it("a chat log replaces the lines with no dot, and keeps at most 100 lines", () => {
    const { chat } = made();
    chat.receive({ type: "chatLog", messages: [{ id: 1, seat: 1, at: 1, text: "a" }, { id: 2, seat: 0, at: 2, text: "b" }] });
    expect(chat.getSnapshot()).toMatchObject({ unread: 0 });
    for (let id = 3; id < 140; id += 1) chat.receive(line(id, 0));
    expect(chat.getSnapshot().lines).toHaveLength(100);
    expect(chat.getSnapshot().lines.at(-1)?.id).toBe(139);
  });

  it("reads the rules and the ban from the join, from a chat state and from a refusal", () => {
    const { chat } = made();
    chat.receive({ type: "chatState", chat: { accepted: true, ban: { scope: "chat", reason: "abuse", text: "x", until: null } } });
    expect(chat.getSnapshot()).toMatchObject({ accepted: true, ban: { reason: "abuse" } });
    chat.receive({ type: "refused", reason: "chat_rules" });
    expect(chat.getSnapshot().accepted).toBe(false);
    chat.receive({ type: "chatReported" });
    expect(chat.getSnapshot().reported).toBe(1);
  });

  it("reads nothing while chat is off on the device", () => {
    const { chat } = made();
    chat.setOff(true);
    chat.receive(line(1, 1));
    expect(chat.getSnapshot()).toMatchObject({ off: true, unread: 0 });
    expect(chat.getSnapshot().lines).toHaveLength(0);
    expect(chat.send("hi")).toBe("off");
  });
});

describe("sending", () => {
  it("refuses until the rules are accepted, then sends cleaned text", () => {
    const { chat, sent } = made();
    expect(chat.send("hello")).toBe("rules");
    chat.accept();
    expect(sent).toEqual([{ type: "chatAccept" }]);
    expect(chat.send("  hello \n  there  ")).toBe("sent");
    expect(sent.at(-1)).toEqual({ type: "chat", text: "hello there" });
    expect(chat.send("   ")).toBe("empty");
  });

  it("says banned and down, and sends nothing then", () => {
    const { chat, sent } = made();
    chat.receive({ type: "chatState", chat: { accepted: true, ban: { scope: "chat", reason: "spam", text: "", until: 5 } } });
    expect(chat.send("hi")).toBe("banned");
    expect(sent).toHaveLength(0);
    const down = made(0, false);
    down.chat.receive({ type: "chatState", chat: { accepted: true, ban: null } });
    expect(down.chat.send("hi")).toBe("down");
    down.chat.accept();
    expect(down.chat.report({ about: "abcdefghij", ids: [], reason: "abuse" })).toBe(false);
  });
});
