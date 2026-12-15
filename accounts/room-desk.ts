// `RoomDesk`: the RPC entrypoint the room server calls through a service binding, as the account server calls the bot's `FeatPoster` (discord/rpc.ts) and the games go to the stats Worker's `Ingest`. No route
// reaches it and no second shared secret is needed: a service binding is the access. The room server asks about a ticket and writes its rooms; the account id never leaves this server, for the entrypoint keeps the
// mapping of a public id to its account itself. The work is in the stores, so a test calls it with no Workers runtime (accounts/room-desk.test.ts).
import { WorkerEntrypoint } from "cloudflare:workers";

import type { Env } from "./env.ts";
import { countRequest, readCount } from "./rates.ts";
import { accountOfPublicId, readProfile } from "./store-profiles.ts";
import { deleteRoom, readRoomWrite, writeRoom, type WriteOutcome } from "./store-rooms.ts";
import { spendTicket, type TicketPurpose } from "./store-tickets.ts";

export type Redeemed = { ok: true; publicId: string; displayName: string; purpose: TicketPurpose; room: string | null } | { ok: false; reason: "invalid" };

/** The ticket's facts, and the ticket is spent. `invalid` is a ticket that is unknown, used, expired or of an account that is gone: the room server cannot tell which. */
export async function redeem(env: Env, ticket: unknown, now: number): Promise<Redeemed> {
  const facts = await spendTicket(env.DB, ticket, now);
  if (!facts) return { ok: false, reason: "invalid" };
  const profile = await readProfile(env.DB, facts.accountId, now).catch(() => null);
  if (!profile || profile.displayName === null) return { ok: false, reason: "invalid" };
  return { ok: true, publicId: profile.publicId, displayName: profile.displayName, purpose: facts.purpose, room: facts.room };
}

/** Counts a wrong room code for the account that holds `publicId`. `limited` is true once it has reported ten in ten minutes (this one included): its join tickets are refused until the window ends. */
export async function recordWrong(env: Env, publicId: unknown, now: number): Promise<{ ok: boolean; limited: boolean }> {
  const accountId = typeof publicId === "string" ? await accountOfPublicId(env.DB, publicId) : null;
  if (!accountId) return { ok: false, limited: false };
  await countRequest(env.DB, accountId, "wrongCode", now);
  return { ok: true, limited: !(await readCount(env.DB, accountId, "wrongCode", now)).ok };
}

export class RoomDesk extends WorkerEntrypoint<Env> {
  /**
   * Redeems a socket ticket: the player's public id and display name, the purpose (`open` or `join`) and for `join` the one room code it was made for. A second redeem of the same ticket, and a ticket that
   * expired (60 seconds), answer `{ ok: false, reason: "invalid" }`.
   */
  redeemTicket(ticket: string): Promise<Redeemed> {
    return redeem(this.env, ticket, Date.now());
  }

  /**
   * Writes the whole row of a room: its code, state (`open`, `full`, `playing` or `closed`), seats (public ids, the host's first; one or two), whether it is public, scenario id, difficulty (or null) and whether
   * the host is connected. It creates the row or replaces it and its seats. Refused with `bad_row`, `unknown_player` (a public id no account holds), `too_many_rooms` (the host hosts five tables that are not closed;
   * only a first write is counted) or `host_changed` (the first seat of a room is not another player's later).
   */
  async writeRoom(row: unknown): Promise<WriteOutcome> {
    const checked = readRoomWrite(row);
    return checked ? writeRoom(this.env.DB, checked, Date.now()) : { ok: false, reason: "bad_row" };
  }

  /** Deletes a room's row and its seats (the room is closed for good, or its 30 days ran out). `deleted` is false when there was none. */
  async deleteRoom(code: string): Promise<{ deleted: boolean }> {
    return { deleted: typeof code === "string" && (await deleteRoom(this.env.DB, code)) };
  }

  /** Counts a wrong room code for the player (the room server found no room for the code they sent). */
  recordWrongCode(publicId: string): Promise<{ ok: boolean; limited: boolean }> {
    return recordWrong(this.env, publicId, Date.now());
  }
}
