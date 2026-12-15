// A game that leaves its room (docs/architecture.md, Online session, Seats in play): the online store's game written as a standalone one on this device (`handOverGame`), the table's copy deleted and the store closed. Run
// from an event, never from a render. Null when the device does not hold the game whole (`canHandOver`).
import type { BaseSQLiteDatabase } from "drizzle-orm/sqlite-core";

import { handOverGame, type OnlineStore } from "../../campaign/online";
import { writeStandaloneDealt } from "../data/standalone-store";
import { finishTable } from "./table";
import { dealtOf } from "./table-store";

type UserDb = BaseSQLiteDatabase<"sync", unknown>;

/** Writes the game and leaves the room's table; returns the id of the standalone game, or null when nothing was written. */
export function handOver(user: UserDb, store: OnlineStore): string | null {
  const dealt = dealtOf(store);
  const { active, room } = store.session;
  if (!dealt || !active || !room || !store.getSnapshot().canHandOver) return null;
  const game = handOverGame({ code: room.code, campaignId: dealt.world.campaign.id, loadout: dealt.loadout, active });
  writeStandaloneDealt(user, game);
  finishTable(user, room.code);
  return game.id;
}
