// The fault report of a difference, a void number or a stopped table (docs/architecture.md, Online session, Fault report): the scenario, both decks, the seed, the log, this client's digests and the stamps,
// and no name, no account and no chat. The room has no message to send it yet; this is the payload. The room's code is left out as well: it opens the table. Pure.
import type { Deal, DigestItem, Entry, Stamp } from "../protocol/index.ts";

import { stampOf } from "./table.ts";
import type { Fault, Session } from "./types.ts";

export interface FaultReport {
  version: 1;
  scenarioId: string | null;
  difficulty: string | null;
  seed: number;
  decks: Deal["decks"];
  /** The log after the game's start, with the room's checks and void marks, and the number the start is after (0 for the deal). */
  startN: number;
  entries: readonly Entry[];
  /** This client's digests of the numbers the room has not settled, the number in dispute among them. The other seat's are the room's. */
  digests: readonly DigestItem[];
  faults: readonly Fault[];
  /** What this build replays on, and what the room replays on. */
  stamp: Stamp;
  roomStamp: Stamp | null;
}

/** The report of the session's faults, or null when it has none to report or no game dealt. */
export function faultReport(s: Session): FaultReport | null {
  if (s.faults.length === 0 || !s.deal) return null;
  const digests = Object.values(s.tail).map((entry) => entry.item);
  return {
    version: 1,
    scenarioId: s.room?.scenarioId ?? null,
    difficulty: s.room?.difficulty ?? null,
    seed: s.deal.seed,
    decks: s.deal.decks,
    startN: s.startN,
    entries: s.entries,
    digests,
    faults: s.faults,
    stamp: stampOf(s.config),
    roomStamp: s.room?.stamp ?? null,
  };
}
