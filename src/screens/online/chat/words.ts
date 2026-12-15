// The words of table chat (docs/design-system.md, Online play; docs/online-chat-duties.md): the panel, the Chat pill, the rules sheet, the Report sheet and the ban sentence. Every string a player reads is here.
import type { BanNotice, ReportReason } from "../../../campaign/online/protocol";

import { CONTACT_ADDRESS } from "../../account/contact";

export const CHAT_TITLE = "Table chat";
export const CHAT_PILL = "Chat";
export const chatPillHint = (unread: number): string => (unread > 0 ? `Chat, ${unread} new ${unread === 1 ? "message" : "messages"}` : "Chat");
export const CHAT_CLOSE = "Close chat";
export const CHAT_PLACEHOLDER = "Message";
export const CHAT_SEND = "Send";
export const CHAT_NOTE = "Text only. Hold a message to report it.";
export const CHAT_YOU = "You";
export const CHAT_EMPTY = "No messages yet. Say hello to the other player.";
export const CHAT_DOWN = "The table is not connected. Your message did not go.";
export const CHAT_OFF = "Chat is off on this device. You can turn it on in Settings, under Online play.";
export const messageHint = (name: string): string => `Message from ${name}. Long press to report it.`;
export const REPORT_ACTION = "Report this message";

export const RULES_TITLE = "Before your first message";
export const RULES_LINES = [
  "Chat is for the game. Be decent to the other player.",
  "No insults, threats or hate. No private data of other people. No adverts.",
  "The server stores a table's messages while the table exists. A player can report a message, and a moderator can then read it. A moderator can ban an account.",
] as const;
export const RULES_ACCEPT = "I accept";
export const RULES_LATER = "Not now";

export const reportTitle = (name: string): string => `Report ${name}`;
export const REPORT_BODY = "Pick the messages that the moderators must read.";
export const REPORT_NO_MESSAGES = "No messages from this player are kept for this table. The report sends the name.";
export const REPORT_REASON = "Reason";
export const REPORT_REASONS: Readonly<Record<ReportReason, string>> = {
  abuse: "Insults",
  hate: "Hate",
  threat: "Threats",
  privacy: "Private data",
  spam: "Adverts",
  minor: "A child",
  other: "Other",
};
export const REPORT_NOTE = "Your report sends the picked messages, the two names and this table's code to the moderators. One person reads reports, so an answer can take days. Block works at once.";
export const REPORT_SEND = "Send report";
export const REPORT_SENDING = "Sending";
export const REPORT_CANCEL = "Cancel";
export const REPORT_CLOSE = "Close";
export const reportPicked = (picked: number, most: number): string => `${picked} of ${most} picked`;
export const REPORT_DONE = `Report sent. The moderators will read it. To write to them, use ${CONTACT_ADDRESS}.`;
export const REPORT_FAILED = "The report did not go. Check the connection, then try again.";
export const REPORT_LIMIT = "You sent many reports. Try again later.";

export const nameSheetReport = (name: string): string => `Report ${name}`;
export const nameSheetReportNote = "A report goes to the moderators with this name and the table's messages that you pick.";

export const SETTINGS_CHAT = "Table chat";
export const SETTINGS_CHAT_DETAIL = "Off hides the Chat pill and every message on this device. You can still report a player from their name.";
export const MUTE = "Mute";
export const UNMUTE = "Unmute";
export const MUTE_TABLE = "Mute chat at this table";
export const UNMUTE_TABLE = "Unmute chat at this table";

const REASON_WORDS: Readonly<Record<ReportReason, string>> = {
  abuse: "insults",
  hate: "hateful speech",
  threat: "threats",
  privacy: "private data of another person",
  spam: "adverts",
  minor: "a child at risk",
  other: "a breach of the chat rules",
};

const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** The time a line carries, as the device shows it ("14:02"). */
export const timeLabel = (at: number): string => new Date(at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

/**
 * The sentence a banned player reads (docs/online-chat-duties.md, a statement of reasons): what is closed, until when, the reason, the moderator's words and where to write. The same words stand where the ticket is refused and in the chat panel.
 * The date is UTC, so the sentence reads the same on every device.
 */
export function banSentence(ban: BanNotice, contact: string = CONTACT_ADDRESS): string {
  const what = ban.scope === "play" ? "You cannot play online" : "You cannot use chat";
  const until = ban.until === null ? "" : ` until ${DATE.format(new Date(ban.until))} (UTC)`;
  const why = `A moderator closed it for ${REASON_WORDS[ban.reason]}.`;
  const said = ban.text.trim() === "" ? "" : ` ${ban.text.trim()}`;
  return `${what}${until}. ${why}${said} A person made this decision. To ask for a review, write to ${contact}.`;
}

const BANNED = "banned:";
/** A ban as the store's `blocked` text: the marker and the sentence. `bannedSentence` reads it back; any other text is a reason of the account server. */
export const banBlock = (ban: BanNotice): string => `${BANNED}${banSentence(ban)}`;
export const bannedSentence = (blocked: string): string | null => (blocked.startsWith(BANNED) ? blocked.slice(BANNED.length) : null);
