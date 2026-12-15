// The places the canvas laid out, kept for what draws over it (docs/design-system-table.md, Live signals): the other player's Point at a place stands on its rect, and a long press on empty ground asks which place it is on.
// Written with the slots when an online table's layout changes (`slot-reads.ts`); local play writes none. `words` are the rects of the words the canvas draws in an empty zone ("No enemy engaged"), which a chip keeps clear of.
import type { Rect } from "../layout/layout.ts";
import type { SpotRect } from "../layout/spots.ts";
import type { TableStore } from "./store.ts";

export type Places = { spots: readonly SpotRect[]; words: readonly Rect[] };

const NONE: Places = { spots: [], words: [] };
const held = new WeakMap<TableStore, { places: Places; listeners: Set<() => void> }>();

const heldBy = (store: TableStore) => {
  const known = held.get(store);
  if (known) return known;
  const made = { places: NONE, listeners: new Set<() => void>() };
  held.set(store, made);
  return made;
};

const sameRect = (a: Rect, b: Rect): boolean => a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;
const sameList = <T>(a: readonly T[], b: readonly T[], same: (x: T, y: T) => boolean): boolean => a.length === b.length && a.every((one, at) => same(one, b[at] as T));

/** Keeps the places and tells the readers when they differ from the last ones (the canvas calls it on each render; a layout that did not move is no news). */
export function publishPlaces(store: TableStore, places: Places): void {
  const now = heldBy(store);
  if (sameList(now.places.spots, places.spots, (a, b) => a.spot === b.spot && sameRect(a.rect, b.rect)) && sameList(now.places.words, places.words, sameRect)) return;
  now.places = places;
  for (const listener of [...now.listeners]) listener();
}

export const placesOf = (store: TableStore): Places => heldBy(store).places;

export function subscribePlaces(store: TableStore, listener: () => void): () => void {
  const now = heldBy(store);
  now.listeners.add(listener);
  return () => void now.listeners.delete(listener);
}
