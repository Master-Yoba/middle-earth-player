// Every sentence of the online screens that the account module does not own (docs/architecture.md, Online session, The screens): the briefing's Online choice, the sign-in and display-name sheets, the waiting room, the
// Join with a link control and the name sheet. Plain functions of their inputs, so a test reads each one. Refusals of the account server are `refusalText` (account/words.ts).
import type { NameFault, Reason, Refusal } from "../account/api";
import { refusalText } from "../account/words";
import type { EndReason } from "../../campaign/online";

// --- The briefing ---
export const ONLINE_WORD = "Online";
export const TABLE_TITLE = "Table";
export const PRIVATE_LINE = "A private table. Only a player who has the link can join.";
export const OPEN_HANDS_LABEL = "Open hands";
export const OPEN_HANDS_HELP = "Each player sees the other's hand.";
export const SPECTATORS_LABEL = "Spectators";
export const SPECTATORS_HELP = "Signed-in players with the link can watch.";
export const OPEN_TABLE = "Open table";
export const OPEN_NOTE = "You get a link to send to the other player, who picks a deck in the waiting room.";
export const OPENING_LINE = "Opening the table.";
export const CANCEL_OPEN = "Cancel";
export const TABLE_NOT_OPENED = "The table did not open. Try again.";

// --- The sign-in sheet ---
export const SIGN_IN_TITLE = "Sign in to play online";
export const SIGN_IN_BODY = "An online table needs an account, so the table knows who sits where. The choices you made stay as they are.";
export const SIGN_IN_PRIVACY = "The server keeps the id that Google or Discord gives it and your display name. It keeps no email and no picture.";
export const SIGN_IN_INVITE_BODY = "An online table needs an account, so the table knows who sits where. You come back to this table.";
export const SIGN_IN_CLOSE = "Not now";
export const SIGN_IN_BUTTON = "Sign in";

// --- The display name ---
export const NAME_TITLE = "Pick a display name";
export const NAME_BODY = "The other player sees this name at the table. You can change it later, but not often.";
export const NAME_LABEL = "Display name";
export const NAME_PLACEHOLDER = "Name";
export const NAME_SAVE = "Save name";
export const NAME_RULES = "3 to 20 letters or digits. One space, hyphen or apostrophe may sit inside.";
export const NAME_SAVING = "Saving the name.";

/** What a refused display name says: the rule it broke, or the account server's own refusal. */
export function nameWords(refusal: Refusal): string {
  if (refusal.reason === "bad_request" && refusal.fault) return faultWords(refusal.fault);
  if (refusal.reason === "name_too_soon" && refusal.nextChangeAt !== undefined) return `You changed your name a short time ago. You can change it again on ${new Date(refusal.nextChangeAt).toLocaleDateString()}.`;
  return refusalText(refusal.reason, refusal.retryAfter);
}

function faultWords(fault: NameFault): string {
  switch (fault) {
    case "too_short":
      return "That name is too short. Use at least 3 characters.";
    case "too_long":
      return "That name is too long. Use at most 20 characters.";
    case "characters":
      return "That name holds a character a name cannot have. Use letters, digits, a space, a hyphen or an apostrophe.";
    case "spaces":
      return "That name has more than one space. Use one at most.";
  }
}

// --- The waiting room ---
export const ROOM_EYEBROW = "Waiting room";
export const CONNECTING_LINE = "Connecting to the table.";
export const DROPPED_LINE = "The connection dropped. The app is trying again.";
export const UPDATE_LINE = "This table needs another version of the app. Update the app, then open the link again.";
export const FREE_SEAT = "Waiting for the other player.";
export const YOU_MARK = "You";
export const HOST_MARK = "Host";
export const AWAY_MARK = "Away";
export const READY_MARK = "Ready";
export const NOT_READY_MARK = "Not ready";
export const NO_DECK_MARK = "No deck yet";
export const DECK_TITLE = "Your deck";
export const READY_BUTTON = "Ready";
export const UNREADY_BUTTON = "Not ready";
export const READY_NOTE = "A new deck clears both Ready marks.";
export const DEAL_BUTTON = "Deal";
export const LEAVE_BUTTON = "Leave table";
export const CLOSE_BUTTON = "Close table";
export const CLOSE_TITLE = "Close this table?";
export const CLOSE_BODY = "The room is deleted and the other player is sent out. You cannot undo it.";
export const CLOSE_KEEP = "Keep it open";
export const CLOSE_CONFIRM = "Close table";
export const removeLabel = (name: string): string => `Remove ${name}`;
export const INVITE_TITLE = "Invite link";
export const INVITE_NOTE = "Send this link to the other player. It opens this waiting room.";
export const COPY_LINK = "Copy link";
export const SHARE_LINK = "Share link";
export const LINK_COPIED = "Link copied.";
export const LINK_NOT_COPIED = "The app could not copy the link. Select the link and copy it.";
export const TABLE_STARTING = "Loading the table.";
export const NOT_SENT = "The table did not take that. Try again.";
export const DECK_SENT = "Your deck is at the table.";

/** Why a place at a table ended, as the waiting room says it. */
export function endedWords(reason: EndReason): string {
  switch (reason) {
    case "removed":
      return "The host removed you from this table.";
    case "left":
      return "You left this table.";
    case "closed":
      return "The host closed this table.";
    case "expired":
      return "This table is closed.";
    case "full":
      return "This table is full.";
    case "no_room":
      return "That table does not exist, or it is closed.";
  }
}

/** Why a ticket was refused for good (the store's `blocked`, a reason of the account server), as the waiting room says it. `no_name` and `unauthorized` open a sheet instead. */
export const blockedWords = (reason: string): string => refusalText(reason as Reason);

/** The line under a seat: its deck's state in words. */
export function seatState(seat: { hasDeck: boolean; ready: boolean; connected: boolean }): string {
  if (!seat.connected) return AWAY_MARK;
  if (!seat.hasDeck) return NO_DECK_MARK;
  return seat.ready ? READY_MARK : NOT_READY_MARK;
}

export const threatLine = (threat: number | null): string => (threat === null ? "" : `Threat ${threat}`);

// --- Join with a link ---
export const ONLINE_TABLES_TITLE = "Online tables";
export const JOIN_TITLE = "Join with a link";
export const JOIN_PLACEHOLDER = "Invite link or code";
export const JOIN_LABEL = "Invite link or code";
export const JOIN_BUTTON = "Join";
export const JOIN_BAD = "That is not an invite link. Paste the whole link, or the code at its end.";

// --- A player's name ---
export const PLAYER_SHEET_LINE = "A player at this table.";
export const PLAYER_SHEET_CLOSE = "Close";
export const playerNameHint = (name: string): string => `Open the sheet of ${name}`;

