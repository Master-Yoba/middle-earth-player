// What the other player's marks are on this player's table (docs/design-system-table.md, Live signals): from the board's last view and Point of each seat and the canvas's card slots, the rings, the ghost of a dragged
// card and the tags for a card in a closed hand. Pure. A mark on a card this table does not draw (another seat's area, a card that left, a folded row) is not shown. One card has one ring for each seat, with the label
// of the strongest mark on it: a Point, then a card open large, then a pick, then a look.
import { readPlace, SpotSchema, type Place, type Seat, type ViewSignal } from "../../../campaign/online/protocol";
import type { Marks } from "../../../campaign/online";
import { slotBounds } from "../../../play/layout/hits";
import type { CardSlot, Rect } from "../../../play/layout/layout";
import type { SpotRect } from "../../../play/layout/spots";
import { chipPlace, type ChipAt } from "./chip-place";
import { aboutToWords, handMark, markName, movesMark, placeName, pointMark, pointsAtPlace, readsMark, type PlaceWord } from "../../../play/words/online/signals";

export type Mark =
  /** A ring on a card, and its label above the card (below it for a Point; `at`: where the chip stands, clear of the words of empty zones and of the other cards). `point`: the Point's count, which starts the flash again. */
  | { kind: "ring"; key: string; seat: Seat; rect: Rect; label: string; at: ChipAt; point: number | null; card: string; why: "look" | "pick" | "open" | "point" }
  /** The place a dragged card is at, as a card-sized ghost centred on the point. */
  | { kind: "ghost"; key: string; seat: Seat; x: number; y: number; w: number; h: number; label: string }
  /** A card in a hand that is closed: no card to ring, so a tag says so. */
  | { kind: "tag"; key: string; seat: Seat; label: string }
  /** A Point at a place that is not a card: a ring on the place's rect and a chip above it (or where `chipPlace` finds room) that says where (`label`). `point` is the Point's count. */
  | { kind: "spot"; key: string; seat: Seat; rect: Rect; label: string; point: number; at: ChipAt }
  /** The other player has armed a dock button: a small sign that says what it is about to do. */
  | { kind: "armed"; key: string; seat: Seat; label: string };

export type MarkContext = {
  /** This player's seat; null for a spectator, who sees both seats' marks. */
  me: number | null;
  names: readonly string[];
  slots: readonly CardSlot[];
  /** The places of the table a Point can name besides a card, with their rects. */
  spots: readonly SpotRect[];
  /** The rects of the words the canvas draws in an empty zone; a chip keeps clear of them. */
  words: readonly Rect[];
  openHands: boolean;
  /** The printed type of a card by its instance, for the label of a drag. */
  typeOf: (cardId: string) => string | null;
  /** The UI scale, which a chip's size follows. Default 1. */
  scale?: number;
  /** The canvas's size, which a drag's point is a share of. */
  frame: { width: number; height: number };
};

const STRENGTH = { look: 0, pick: 1, open: 2, point: 3 } as const;
type Why = keyof typeof STRENGTH;

const nameOf = (names: readonly string[], seat: Seat): string => names[seat] ?? `Player ${seat + 1}`;
const DEFAULT_CARD = { w: 51, h: 71 };

function slotOf(slots: readonly CardSlot[], id: string): CardSlot | undefined {
  return slots.find((slot) => slot.id === id && slot.kind !== "pile" && slot.zone !== "hand");
}

function boundsOf(slot: CardSlot): Rect {
  const { x, y, w, h } = slotBounds(slot);
  return { x, y, w, h };
}

function labelFor(why: Why, name: string): string {
  return why === "open" ? readsMark(name) : why === "point" ? pointMark(name) : markName(name);
}

/** The words for a spot as the reader says it ("your deck", "Gimli's deck", "the staging area"). */
export function spotWords(spot: string, names: readonly string[], me: number | null): string {
  const [word, seat] = spot.split(":");
  const owner = seat === undefined ? null : Number(seat);
  return placeName(word as PlaceWord, owner === null ? null : { name: nameOf(names, owner as Seat), mine: owner === me });
}

/** The rings and tags of one seat's view and Point. */
function viewMarks(seat: Seat, view: ViewSignal | undefined, point: { at: Place; count: number } | undefined, c: MarkContext): Mark[] {
  const name = nameOf(c.names, seat);
  const marks: Mark[] = [];
  // The strongest reason for each card; a place in a closed hand stands for itself.
  const onCard = new Map<string, { why: Why; count: number | null }>();
  const tags = new Set<Why>();
  const add = (place: Place | null | undefined, why: Why, count: number | null = null): void => {
    if (place === null || place === undefined) return;
    const read = readPlace(place);
    const slot = read.id === null ? undefined : read.where === "table" || c.openHands ? slotOf(c.slots, read.id) : undefined;
    if (!slot) {
      if (read.where === "hand") tags.add(why);
      return;
    }
    const held = onCard.get(slot.id);
    if (!held || STRENGTH[why] > STRENGTH[held.why]) onCard.set(slot.id, { why, count });
  };
  add(view?.l, "look");
  add(view?.p, "pick");
  add(view?.o, "open");
  const spot = point === undefined ? null : SpotSchema.safeParse(point.at);
  if (spot?.success !== true) add(point?.at, "point", point?.count ?? null);
  for (const [id, { why, count }] of onCard) {
    const slot = slotOf(c.slots, id);
    if (slot) marks.push({ kind: "ring", key: `${seat}:ring:${id}${count === null ? "" : `:${count}`}`, seat, rect: boundsOf(slot), label: labelFor(why, name), at: chipPlace(boundsOf(slot), why === "point" ? "below" : "above", labelFor(why, name), c.frame, [...c.words, ...c.slots.filter((one) => one.id !== slot.id && one.kind !== "pile").map(boundsOf)], c.scale), point: count, card: id, why });
  }
  if (spot?.success === true && point) {
    const place = c.spots.find((one) => one.spot === spot.data);
    const label = pointsAtPlace(name, spotWords(spot.data, c.names, c.me));
    if (place) {
      // A threat dial stands above the canvas (a negative y): its chip goes below it, at the canvas's top edge, and never above that.
      const at = chipPlace(place.rect, "above", label, c.frame, c.words, c.scale);
      marks.push({ kind: "spot", key: `${seat}:spot:${spot.data}:${point.count}`, seat, rect: place.rect, label, point: point.count, at: { cx: at.cx, top: Math.max(0, at.top) } });
    }
  }
  if (tags.size > 0) marks.push({ kind: "tag", key: `${seat}:tag`, seat, label: handMark(name) });
  if (view?.d) {
    const read = readPlace(view.d.at);
    const known = read.id !== null && (read.where === "table" || c.openHands);
    const slot = read.id !== null ? slotOf(c.slots, read.id) : undefined;
    const size = slot ? { w: slot.w, h: slot.h } : (c.slots[0] ? { w: c.slots[0].w, h: c.slots[0].h } : DEFAULT_CARD);
    marks.push({ kind: "ghost", key: `${seat}:ghost`, seat, x: view.d.x * c.frame.width, y: view.d.y * c.frame.height, ...size, label: movesMark(name, known && read.id !== null ? c.typeOf(read.id) : null) });
  }
  return marks;
}

export function marksOf(board: Marks, c: MarkContext): Mark[] {
  return ([0, 1] as const).flatMap((seat) => {
    if (seat === c.me) return [];
    const what = board.armed[seat];
    return [...viewMarks(seat, board.views[seat], board.points[seat], c), ...(what === undefined ? [] : [{ kind: "armed" as const, key: `${seat}:armed`, seat, label: aboutToWords(nameOf(c.names, seat), what) }])];
  });
}
