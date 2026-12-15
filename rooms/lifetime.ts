// How long a room lives (docs/architecture.md, Room server, The pure room): a waiting room closes 30 minutes after its host's last connection ended, and any room is deleted 30 days after its last move,
// with its row on the account server. One alarm serves both: it is set for the nearest deadline and, when it rings early, set again.
import { ROOM_LIFETIME_MS, WAITING_ROOM_MS, type CloseReason } from "../src/campaign/online/protocol/index.ts";
import { dropSocket } from "./join.ts";
import { result, unchanged } from "./out.ts";
import { EMPTY_ROOM, type Effect, type Result, type RoomState } from "./types.ts";
import { seatConnected } from "./view.ts";

/** The time of the nearest deadline, or null when the room has none. */
export function nextDeadline(room: RoomState): number | null {
  const head = room.head;
  if (!head || head.phase === "opening") return null;
  const expiry = head.lastMove + ROOM_LIFETIME_MS;
  return head.phase === "lobby" && head.hostAwaySince !== null ? Math.min(expiry, head.hostAwaySince + WAITING_ROOM_MS) : expiry;
}

/** Closes every socket, forgets everything the room stored and deletes its row. */
function destroy(room: RoomState, reason: CloseReason): Result {
  const code = room.head?.code;
  let state = room;
  const effects: Effect[] = [];
  for (const socket of Object.keys(room.connections)) {
    const closed = dropSocket(state, socket, reason);
    state = closed.room;
    effects.push(...closed.effects);
  }
  return result({ ...EMPTY_ROOM, connections: state.connections }, effects, [{ type: "store", ops: [{ op: "wipe" }] }], code ? [{ type: "deleteRow", code }] : []);
}

export function onAlarm(room: RoomState, now: number): Result {
  const head = room.head;
  const cleared = { ...room, alarmAt: null };
  if (!head || head.phase === "opening") return unchanged(cleared);
  if (head.phase === "lobby" && head.hostAwaySince !== null && !seatConnected(room, 0) && now >= head.hostAwaySince + WAITING_ROOM_MS) return destroy(cleared, "closed");
  if (now >= head.lastMove + ROOM_LIFETIME_MS) return destroy(cleared, "expired");
  return unchanged(cleared);
}
