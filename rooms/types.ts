// The room's state, inputs and effects (docs/architecture.md, Room server, The pure room). `step` (step.ts) takes a state and an input and returns a new state and a list of effects; the Durable Object
// (shell.ts) applies them. Nothing here is changed after it is built: a step makes new objects, as the engine's reducer does.
import type { Base, CloseReason, Deal, Entry, Face, FaultReportMessage, Json, OpenSpec, Options, ProposalWhat, Seat, ServerMessage, Stamp, StopReason } from "../src/campaign/online/protocol/index.ts";

/** One digest a seat reported for a number. */
export type Digest = { online: string; table: number } | { refused: true };
export type SeatDigests = Readonly<Partial<Record<Seat, Digest>>>;

/** A seat of the seat list, which is the truth about who sits where (a socket's attachment only repeats it). */
export interface SeatRecord {
  publicId: string;
  displayName: string;
  ready: boolean;
  /** What this seat shows of its deck before the deal (heroes, starting threat, cards only one player may hold), or null before it sent a deck. */
  face: Face | null;
  /** The game's `world` hash this seat sent with its first digest. */
  world: string | null;
  /** The newer stamp this seat replayed the log on with every check matching. */
  report: Stamp | null;
  /** When this seat's last connection ended in a game in play, or null while it is connected. Absent in a record stored before seats could be taken. */
  awaySince?: number | null;
}

export type RepairStage = "replay" | "state" | "check";
/** A difference being repaired: the number in dispute and how far the repair went. */
export interface Repair {
  n: number;
  stage: RepairStage;
  /** The digests of `n` after each seat replayed the log (stage `replay`). */
  digests: SeatDigests;
}

export interface Proposal {
  n: number;
  seat: Seat;
  what: ProposalWhat;
}

/** What survives a sleep apart from the log, the decks, the digests and the state copy: one small JSON value in storage. */
export interface Head {
  code: string;
  seed: number;
  scenarioId: string;
  difficulty: string | null;
  isPublic: boolean;
  /** Whether the bot posts the table in the project's Discord channel while it waits for a player (a head stored before the post has none: off). */
  announce?: boolean;
  options: Options;
  /** `opening` is in memory only: the room's row is not written yet. */
  phase: "opening" | "lobby" | "playing" | "over";
  /** The host first. */
  seats: readonly SeatRecord[];
  stamp: Stamp;
  proposal: Proposal | null;
  repair: Repair | null;
  /** Whether a state copy was taken in this game: the second one stops the table. */
  copyUsed: boolean;
  stopped: StopReason | null;
  /** The time of the last move, written at most once an hour (TOUCH_GRANULARITY_MS). */
  lastMove: number;
  /** When the host's last connection ended in the waiting room. */
  hostAwaySince: number | null;
  /** The faults a seat has reported (`seat:kind:n`), so each is sent once (rooms/reports.ts). Absent in a head stored before reports. */
  reported?: readonly string[];
  /** The code of the waiting room a seat opened for a new game with the same players (the `again` message). */
  next?: string;
  /** The seat that was given up to the other player (rooms/seats.ts). While it is set the room takes no entry, and the giver cannot connect again. */
  given?: Seat;
  /** The seats that went on alone from a stopped table, each from its own device (rooms/seats.ts). When both did, the room closes. */
  alone?: readonly Seat[];
  /** The public ids of spectators a seat removed: they cannot watch this room again (rooms/spectators.ts). At most `MAX_UNWATCHED`. */
  unwatched?: readonly string[];
}

/** A connection (a socket). It is also the socket's attachment: it survives a sleep, and holds no more than a seat and a public id once the ticket was answered. */
export type Connection =
  | { stage: "new"; ticket: string; code: string; seed: number | null; since: number }
  | { stage: "asked"; code: string; seed: number | null; open: OpenSpec | null; since: number }
  | { stage: "live"; publicId: string; seat: Seat | null; synced: boolean; /** A spectator's display name, for the list the seats read; a seat's is in the seat list. */ name?: string };
export type LiveConnection = Extract<Connection, { stage: "live" }>;

/** The messages of one kind that one socket sent in the current window. */
export interface Window {
  start: number;
  count: number;
}
export type Windows = Readonly<Record<string, Window>>;

export interface RoomState {
  /** Null until a room is opened (and again after it was deleted). */
  head: Head | null;
  /** The decks by seat as JSON, null until the seat sent one. Stored in a table of their own. */
  decks: readonly [Json | null, Json | null];
  /** Numbers are dense from 1: the entry with number n is `log[n - 1]`. */
  log: readonly Entry[];
  /** The game's current start when a repair took a state copy. */
  base: Base | null;
  /** Digests that wait for the other seat, by number. */
  pending: Readonly<Record<number, SeatDigests>>;
  connections: Readonly<Record<string, Connection>>;
  /** Rate windows by socket and kind. Not stored: a sleeping object received nothing, and a socket that keeps sending keeps it awake. */
  rates: Readonly<Record<string, Windows>>;
  /** The alarm the object has set, as the shell reports it after a sleep. */
  alarmAt: number | null;
}

/** The account server's answer to a ticket (accounts/room-desk.ts, `Redeemed`; scripts/rooms/contract.test.ts holds them equal). */
export type Redeemed = { ok: true; publicId: string; displayName: string; purpose: "open" | "join" | "watch"; room: string | null } | { ok: false; reason: "invalid" };
/** The account server's answer to a row write (accounts/store-rooms.ts, `WriteOutcome`). */
export type WriteOutcome = { ok: true } | { ok: false; reason: "bad_row" | "unknown_player" | "too_many_rooms" | "host_changed" };

/** The account server's answer to a fault report (accounts/room-desk.ts, `ReportOutcome`). The room does nothing with it. */
export type ReportOutcome = { ok: true } | { ok: false; reason: "unknown_player" | "rate_limited" | "not_configured" | "too_big" | "unavailable" };

export type RoomInput =
  /** A socket was accepted. The Worker checked the `Origin`. `seed` is set only on a request that opens a room. */
  | { type: "connect"; socket: string; ticket: string; code: string; seed: number | null }
  /** A text message of a socket, unread. */
  | { type: "message"; socket: string; text: string }
  /** The account server's answer to the ticket of `socket`. */
  | { type: "ticket"; socket: string; answer: Redeemed }
  /** The account server's answer to the write of a room's first row. */
  | { type: "rowAnswer"; code: string; outcome: WriteOutcome }
  | { type: "closed"; socket: string }
  | { type: "alarm" }
  /** The account server says an account signed out or is banned. */
  | { type: "account"; publicId: string; reason: "signed_out" | "banned" };

/** The room's row on the account server (accounts/store-rooms.ts, `RoomWrite`). */
export interface RoomRow {
  code: string;
  state: "open" | "full" | "playing" | "closed";
  seats: string[];
  isPublic: boolean;
  scenarioId: string;
  difficulty: string | null;
  hostConnected: boolean;
  /** The host's heroes (card codes) and starting threat as the host's deck face says: what a row of the public list shows. Empty and null before the host sent a deck. */
  heroes: string[];
  threat: number | null;
  options: Options;
  /** The engine version of the room's stamp: a player on an older app sees Update to join. */
  engine: number;
  announce: boolean;
}

/** What the room counts in Workers Analytics Engine: a number with no id. */
export type Metric = "opened" | "difference" | "void" | "refused" | "repair";

/** One change of storage. The shell applies the ops of one effect in one transaction. */
export type StoreOp =
  | { op: "head"; head: Head }
  | { op: "deck"; seat: Seat; deck: Json | null }
  | { op: "append"; entry: Entry }
  | { op: "check"; n: number; check: number }
  | { op: "void"; n: number }
  | { op: "digest"; n: number; seat: Seat; digest: Digest }
  | { op: "dropDigest"; n: number }
  | { op: "dropDigests"; through: number }
  | { op: "base"; base: Base }
  | { op: "wipe" };

export type Effect =
  /** Always first in the list: the shell stores before it sends. */
  | { type: "store"; ops: StoreOp[] }
  | { type: "send"; to: string[]; message: ServerMessage }
  | { type: "close"; socket: string; reason: CloseReason }
  | { type: "attach"; socket: string; attachment: Connection }
  | { type: "alarm"; at: number | null }
  | { type: "redeem"; socket: string; ticket: string }
  /** `reply` asks the shell to feed the answer back as a `rowAnswer` input. */
  | { type: "writeRow"; row: RoomRow; reply: boolean }
  | { type: "deleteRow"; code: string }
  | { type: "wrongCode"; publicId: string }
  /** A seat's fault report, for the account server to post (accounts/room-desk.ts, `reportFault`). */
  | { type: "report"; publicId: string; report: FaultReportMessage }
  | { type: "count"; metric: Metric };

export interface Result {
  room: RoomState;
  effects: Effect[];
}

export type { Base, Deal, Entry, Json, OpenSpec, Options, ProposalWhat, Seat, Stamp, StopReason };

export const EMPTY_ROOM: RoomState = { head: null, decks: [null, null], log: [], base: null, pending: {}, connections: {}, rates: {}, alarmAt: null };
