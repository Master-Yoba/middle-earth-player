// `RoomDesk`: the RPC entrypoint the room server calls through a service binding, as the account server calls the bot's `FeatPoster` (discord/rpc.ts) and the games go to the stats Worker's `Ingest`. No route
// reaches it and no second shared secret is needed: a service binding is the access. The room server asks about a ticket and writes its rooms; the account id never leaves this server, for the entrypoint keeps the
// mapping of a public id to its account itself. The work is in the stores, so a test calls it with no Workers runtime (accounts/room-desk.test.ts).
import { WorkerEntrypoint } from "cloudflare:workers";

import type { Env } from "./env.ts";
import { MAX_REPORT_BYTES } from "./limits.ts";
import { countRequest, readCount } from "./rates.ts";
import { accountOfPublicId, readProfile } from "./store-profiles.ts";
import { deleteRoom, readRoomWrite, writeRoom, type WriteOutcome } from "./store-rooms.ts";
import { reportText } from "./report-text.ts";
import { dropPost, syncPost } from "./table-post.ts";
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

export type ReportOutcome = { ok: true } | { ok: false; reason: "unknown_player" | "rate_limited" | "not_configured" | "too_big" | "unavailable" };

/**
 * Hands a fault report to the bot for the reports channel. The player is known by public id and counted (five a day); the post holds a summary of the facts and the JSON file, and no name, no account id and
 * no room code. A report of the wrong shape or over the size limit is refused; the bot not set up is `not_configured` and nothing is kept.
 */
export async function reportFault(env: Env, publicId: unknown, report: unknown, now: number): Promise<ReportOutcome> {
  const accountId = typeof publicId === "string" ? await accountOfPublicId(env.DB, publicId) : null;
  if (!accountId) return { ok: false, reason: "unknown_player" };
  if (!(await countRequest(env.DB, accountId, "report", now)).ok) return { ok: false, reason: "rate_limited" };
  const json = JSON.stringify(report);
  const summary = typeof json === "string" && json.length <= MAX_REPORT_BYTES ? reportText(report) : null;
  if (summary === null) return { ok: false, reason: "too_big" };
  if (!env.BOT) return { ok: false, reason: "not_configured" };
  const posted = await env.BOT.postReport({ summary, json }).catch(() => null);
  if (posted?.ok) return { ok: true };
  return { ok: false, reason: posted?.reason === "not-configured" ? "not_configured" : "unavailable" };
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
   * the host is connected, the host's heroes and starting threat, the table options, the engine version and whether the bot announces the table. It creates the row or replaces it and its seats. Refused with `bad_row`, `unknown_player` (a public id no account holds), `too_many_rooms` (the host hosts five tables that are not closed;
   * only a first write is counted) or `host_changed` (the first seat of a room is not another player's later).
   */
  async writeRoom(row: unknown): Promise<WriteOutcome> {
    const checked = readRoomWrite(row);
    if (!checked) return { ok: false, reason: "bad_row" };
    const outcome = await writeRoom(this.env.DB, checked, Date.now());
    // The post is made after the answer, so a slow Discord call never holds a table's opening.
    if (outcome.ok && checked.isPublic && checked.announce) this.ctx.waitUntil(syncPost(this.env, checked).catch(() => undefined));
    return outcome;
  }

  /** Deletes a room's row and its seats (the room is closed for good, or its 30 days ran out). `deleted` is false when there was none. */
  async deleteRoom(code: string): Promise<{ deleted: boolean }> {
    if (typeof code !== "string") return { deleted: false };
    await dropPost(this.env, code).catch(() => undefined);
    return { deleted: await deleteRoom(this.env.DB, code) };
  }

  /** Counts a wrong room code for the player (the room server found no room for the code they sent). */
  recordWrongCode(publicId: string): Promise<{ ok: boolean; limited: boolean }> {
    return recordWrong(this.env, publicId, Date.now());
  }

  /** Posts a seat's fault report to the reports channel (rooms/reports.ts hands it on once for each fault). */
  reportFault(publicId: string, report: unknown): Promise<ReportOutcome> {
    return reportFault(this.env, publicId, report, Date.now());
  }
}
