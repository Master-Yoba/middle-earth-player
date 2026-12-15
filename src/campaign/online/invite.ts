// The invite link of a table (docs/architecture.md, Online session; docs/plans/online-multiplayer.md, 9): an address of the web app that holds the room's code, `<origin>/online/<code>`. The web route of that address is the waiting
// room, so a guest with no app plays in the browser. The Join with a link control takes a pasted link or the bare code. Pure.
import { RoomCodeSchema } from "./protocol/index.ts";

/** The address a guest opens: the web app's origin (no trailing slash) and the room's code. */
export const inviteLink = (origin: string, code: string): string => `${origin.replace(/\/+$/, "")}/online/${code}`;

/** The room code in a pasted text: an invite link of any origin (or the app's own scheme), or the bare code. Anything else is null. A code is checked for its shape only; the room says whether it exists. */
export function codeOfInvite(text: string): string | null {
  const trimmed = text.trim();
  if (trimmed.length === 0 || trimmed.length > 300) return null;
  const bare = RoomCodeSchema.safeParse(trimmed);
  if (bare.success) return bare.data;
  const found = /^(?:[a-z][a-z0-9+.-]*:\/\/[^/?#\s]*)?\/?online\/([A-Za-z0-9_-]+)\/?(?:[?#]\S*)?$/i.exec(trimmed);
  const parsed = RoomCodeSchema.safeParse(found?.[1]);
  return parsed.success ? parsed.data : null;
}
