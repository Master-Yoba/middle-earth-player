// The ban sentence and the chat words (docs/online-chat-duties.md, a statement of reasons): what is closed, until when, why, the moderator's words and the contact address.
import { describe, expect, it } from "vitest";

import { CONTACT_ADDRESS } from "../../account/contact";
import { blockedWords } from "../words";
import { banBlock, banSentence, bannedSentence, REPORT_REASONS, RULES_LINES, timeLabel } from "./words";

describe("banSentence", () => {
  it("names the scope, the end, the reason, the moderator's words and the contact", () => {
    const text = banSentence({ scope: "chat", reason: "abuse", text: "Insults at a second table.", until: Date.UTC(2027, 0, 5) });
    expect(text).toBe(`You cannot use chat until 5 January 2027 (UTC). A moderator closed it for insults. Insults at a second table. A person made this decision. To ask for a review, write to ${CONTACT_ADDRESS}.`);
  });

  it("says no end for a ban with none, and online play for a play ban", () => {
    const text = banSentence({ scope: "play", reason: "hate", text: "", until: null }, "help@example.test");
    expect(text).toBe("You cannot play online. A moderator closed it for hateful speech. A person made this decision. To ask for a review, write to help@example.test.");
  });
});

describe("the chat words", () => {
  it("has a word for each report reason and three lines of rules", () => {
    expect(Object.keys(REPORT_REASONS).sort()).toEqual(["abuse", "hate", "minor", "other", "privacy", "spam", "threat"]);
    expect(RULES_LINES).toHaveLength(3);
  });

  it("writes a time as hours and minutes", () => {
    expect(timeLabel(Date.UTC(2027, 0, 5, 14, 2))).toMatch(/^\d\d:\d\d$/);
  });
});

describe("a ban at the ticket", () => {
  it("carries its sentence to the waiting room, and a plain reason keeps the account server's words", () => {
    const ban = { scope: "play", reason: "spam", text: "", until: null } as const;
    expect(bannedSentence(banBlock(ban))).toBe(banSentence(ban));
    expect(blockedWords(banBlock(ban))).toBe(banSentence(ban));
    expect(bannedSentence("no_name")).toBeNull();
    expect(blockedWords("banned")).toMatch(/You cannot play online/);
  });
});
