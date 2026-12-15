// The waiting room: a seat's deck, its Ready mark and the host's deal (docs/architecture.md, Room server, The pure room). A changed deck clears both Ready marks. The room never reads a deck.
import { MAX_DECK_BYTES, type ClientMessage } from "../src/campaign/online/protocol/index.ts";
import { refuse, result, type Ctx } from "./out.ts";
import type { Result } from "./types.ts";
import { allSockets, jsonBytes, roomMessage, send } from "./view.ts";

type DeckMessage = Extract<ClientMessage, { type: "deck" }>;
type ReadyMessage = Extract<ClientMessage, { type: "ready" }>;

export function onDeck({ room, head, socket, conn }: Ctx, message: DeckMessage): Result {
  if (conn.seat === null) return refuse(room, socket, "spectator");
  if (head.phase !== "lobby") return refuse(room, socket, "started");
  if (jsonBytes(message.deck) > MAX_DECK_BYTES) return refuse(room, socket, "too_big");
  const seat = conn.seat;
  if (JSON.stringify(room.decks[seat]) === JSON.stringify(message.deck)) return result(room);
  const decks = seat === 0 ? ([message.deck, room.decks[1]] as const) : ([room.decks[0], message.deck] as const);
  const next = { ...room, decks, head: { ...head, seats: head.seats.map((record) => ({ ...record, ready: false })) } };
  return result(next, [{ type: "store", ops: [{ op: "deck", seat, deck: message.deck }] }], send(allSockets(next), roomMessage(next, next.head)));
}

export function onReady({ room, head, socket, conn }: Ctx, message: ReadyMessage): Result {
  if (conn.seat === null) return refuse(room, socket, "spectator");
  if (head.phase !== "lobby") return refuse(room, socket, "started");
  const seat = conn.seat;
  if (message.ready && room.decks[seat] === null) return refuse(room, socket, "no_deck");
  if (head.seats[seat]?.ready === message.ready) return result(room);
  const next = { ...room, head: { ...head, seats: head.seats.map((record, at) => (at === seat ? { ...record, ready: message.ready } : record)) } };
  return result(next, send(allSockets(next), roomMessage(next, next.head)));
}

/** The host deals when both seats have a deck and are ready: every connection gets the decks and the seed. */
export function onDeal({ room, head, socket, conn, now }: Ctx): Result {
  if (conn.seat !== 0) return refuse(room, socket, conn.seat === null ? "spectator" : "not_host");
  if (head.phase !== "lobby") return refuse(room, socket, "started");
  const [first, second] = room.decks;
  if (head.seats.length < 2 || first === null || second === null) return refuse(room, socket, "no_deck");
  if (!head.seats.every((record) => record.ready)) return refuse(room, socket, "not_both_ready");
  const dealt = { ...head, phase: "playing" as const, lastMove: now, hostAwaySince: null };
  const next = { ...room, head: dealt };
  return result(next, send(allSockets(next), roomMessage(next, dealt)), send(allSockets(next), { type: "dealt", deal: { decks: [first, second], seed: head.seed } }));
}
