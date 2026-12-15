// The open online tables of this app run (docs/architecture.md, Online session, The store). A screen hidden by React Activity runs its effects again when it shows, so it asks for its table by the room's code:
// the first ask makes the store and later ones get the same one, and nothing reopens a session or rebuilds a store on show. `close` stops and forgets one.
import type { OnlineStore } from "./store.ts";

const open = new Map<string, OnlineStore>();

/** The store of `code`, made by `make` the first time only. */
export function holdStore(code: string, make: () => OnlineStore): OnlineStore {
  const held = open.get(code);
  if (held) return held;
  const made = make();
  open.set(code, made);
  return made;
}

/** The store of `code` when it is open, or null. */
export const storeOf = (code: string): OnlineStore | null => open.get(code) ?? null;

/** Stops the store of `code` and forgets it. */
export function closeStore(code: string): void {
  open.get(code)?.stop();
  open.delete(code);
}

/** Stops every open store: the app is closing the tables, or a test is done. */
export function closeAllStores(): void {
  for (const store of open.values()) store.stop();
  open.clear();
}

/** Each open store, for the app's foreground and background: they stop sending and connect again together. */
export const openStores = (): readonly OnlineStore[] => [...open.values()];
