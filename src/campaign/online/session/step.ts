// The online session as one function (docs/architecture.md, Online session): `onlineStep(session, input, now) -> { session, effects }`, in the engine's and the room's style. It reads no clock, draws no random
// number and does no I/O: the link (link.ts) passes the time, parses the room's messages and applies the effects. The room's log is the truth: the session keeps a table the log gives (`confirmed`), shows it
// or, for a move of the player's that showed nothing hidden, the table with that move (`shown`), and keeps a copy on the device (`save`) of what the room accepted.
import { MAX_REPORT_BYTES } from "../protocol/index.ts";
import { drain, settle } from "./drain.ts";
import { copyOf, type StoredCopy } from "./copy.ts";
import { onLobby } from "./lobby.ts";
import { hello, onContinue, onIntent, onOption, onReply, onResign, onUndo } from "./moves.ts";
import { onServerMessage } from "./messages.ts";
import { faultReport } from "./report.ts";
import { emptySession, heldOf, sessionFromCopy } from "./table.ts";
import { STALL_MS, type Draft, type Effect, type Input, type Result, type Session, type SessionConfig } from "./types.ts";

const draft = (session: Session, ...effects: Effect[]): Draft => ({ session, effects, moves: [] });

/** A session with no socket yet: or, from a copy the device kept, one that holds the game the copy holds and reads its entries in slices (`work`) before it connects. */
export function openSession(config: SessionConfig, copy?: StoredCopy): Result {
  if (!copy) return { session: emptySession(config), effects: [] };
  const session = sessionFromCopy(config, copy);
  const more = session.applied < heldOf(session);
  return { session, effects: [...(session.confirmed ? [{ type: "show" as const, state: session.confirmed, moves: [] }] : []), ...(more ? [{ type: "work" as const }] : [])] };
}

/** A socket that closed: nothing the session sent is known to have arrived, so a move that waited for the room goes back to the confirmed table, and the room tells the repair again on the next resume. */
function onClosed(s: Session): Draft {
  const tail = Object.fromEntries(Object.entries(s.tail).map(([n, entry]) => [n, { ...entry, sent: false }]));
  return draft({ ...s, up: false, joined: false, resumed: false, pending: null, repair: null, tail });
}

/** A step or a message that waits too long closes the socket: the link connects again and resumes. */
function onTick(s: Session, now: number): Draft {
  const waited = [s.pending?.sentAt ?? null, s.up && s.joined && !s.resumed && s.deal !== null ? s.resumeAt : null, s.repair?.since ?? null];
  const stalled = waited.some((since) => since !== null && now - since > STALL_MS);
  return s.up && stalled ? draft(s, { type: "close" }) : draft(s);
}

/** The fault report goes to the room as one message, when the table is up and the report fits the room's limit. A report too large is not sent. */
function onReport(s: Session): Draft {
  const report = faultReport(s);
  if (!report || !s.up || !s.joined || s.seat === null) return draft(s);
  const message = { type: "report" as const, report: { ...report, entries: [...report.entries], digests: [...report.digests], faults: [...report.faults] } };
  return JSON.stringify(message).length > MAX_REPORT_BYTES ? draft(s) : draft(s, { type: "send", message });
}

function route(s: Session, input: Input, now: number): Draft {
  switch (input.type) {
    case "opened":
      return draft({ ...s, up: true, joined: false, resumed: false }, { type: "send", message: hello(s) });
    case "closed":
      return onClosed(s);
    case "message":
      return onServerMessage(s, input.message, now);
    case "intent":
      return onIntent(s, input.intent, now);
    case "undo":
      return onUndo(s, now);
    case "resign":
      return onResign(s, now);
    case "reply":
      return onReply(s, input.ok, now);
    case "option":
      return onOption(s, input.option, input.value, now);
    case "continue":
      return onContinue(s);
    case "report":
      return onReport(s);
    case "deck":
    case "ready":
    case "deal":
    case "leave":
    case "remove":
    case "closeTable":
      return onLobby(s, input);
    case "work":
      return drain(draft(s), input.shouldYield);
    case "tick":
      return onTick(s, now);
  }
}

/** What follows whatever the input was: the digests, the answers and the reports that wait for an up-to-date table, then the table to show and the copy to keep. */
function conclude(before: Session, made: Draft, now: number): Result {
  const settled = settle(made, now);
  const effects = [...settled.effects];
  const pending = settled.session.pending;
  const shown = pending && !pending.dropped && pending.after ? pending.after : settled.session.confirmed;
  let session: Session = { ...settled.session, shown, held: settled.session.held !== null && settled.session.applied > settled.session.held ? null : settled.session.held };
  if (shown && (shown !== before.shown || settled.moves.length > 0)) effects.push({ type: "show", state: shown, moves: settled.moves });
  const moved = session.applied !== before.applied || session.base !== before.base || session.deal !== before.deal || session.setFrom !== before.setFrom;
  const copy = moved && !session.rebuilding ? copyOf(session) : null;
  if (copy) effects.push({ type: "save", copy });
  session = { ...session };
  return { session, effects };
}

export function onlineStep(session: Session, input: Input, now: number): Result {
  return conclude(session, route(session, input, now), now);
}
