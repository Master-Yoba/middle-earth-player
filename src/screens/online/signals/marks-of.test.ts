// The other player's marks on this table (docs/design-system-table.md, Live signals): a ring and a label for each card a seat looks at, picked, reads or points at (one ring, the strongest label), the ghost of a drag with the card's type, a tag for a
// card in a closed hand, nothing for this player's own seat, and nothing for a card this table does not draw.
import { describe, expect, it } from "vitest";

import { EMPTY_VIEW, type ViewSignal } from "../../../campaign/online/protocol";
import type { Marks } from "../../../campaign/online";
import type { CardSlot } from "../../../play/layout/layout";

import { marksOf, type MarkContext } from "./marks-of";

const slot = (id: string, patch: Partial<CardSlot> = {}): CardSlot => ({ id, code: "x", zone: "staging", kind: "card", exhausted: false, faceDown: false, landscape: false, resources: 0, damage: 0, progress: 0, tilt: 0, x: 10, y: 20, w: 50, h: 70, ...patch }) as CardSlot;
const slots = [slot("i1"), slot("i2", { x: 100, zone: "play", exhausted: true }), slot("i3", { zone: "hand", x: 200 })];
const ctx = (patch: Partial<MarkContext> = {}): MarkContext => ({ me: 0, names: ["Aragorn", "Gimli"], slots, spots: [], words: [], openHands: false, typeOf: (id) => (id === "i1" ? "ally" : null), frame: { width: 800, height: 400 }, ...patch });
const view = (patch: Partial<ViewSignal>): ViewSignal => ({ ...EMPTY_VIEW, ...patch });
const board = (views: Marks["views"], points: Marks["points"] = {}, armed: Marks["armed"] = {}): Marks => ({ views, points, armed });

describe("the rings", () => {
  it("rings the card the other seat looks at, with its name", () => {
    expect(marksOf(board({ 1: view({ l: "c:i1" }) }), ctx())).toEqual([{ kind: "ring", key: "1:ring:i1", seat: 1, rect: { x: 10, y: 20, w: 50, h: 70 }, label: "Gimli", at: { cx: 35, top: 94 }, point: null, card: "i1", why: "look" }]);
  });

  it("puts the chip of a Point at a threat dial under the dial, at the canvas's top edge", () => {
    const dials = [{ spot: "threat:0" as const, rect: { x: 8, y: -48, w: 90, h: 44 } }, { spot: "threat:1" as const, rect: { x: 110, y: -48, w: 90, h: 44 } }];
    const [mark] = marksOf(board({}, { 1: { at: "threat:0", count: 1 } }), ctx({ spots: dials }));
    expect(mark).toMatchObject({ kind: "spot", label: "Gimli points at your threat dial", rect: dials[0]?.rect, at: { cx: 110, top: 0 } });
    const [theirs] = marksOf(board({}, { 1: { at: "threat:1", count: 1 } }), ctx({ spots: dials }));
    expect(theirs).toMatchObject({ label: "Gimli points at Gimli's threat dial" });
    const [seen] = marksOf(board({}, { 1: { at: "threat:1", count: 1 } }), ctx({ me: null, spots: dials }));
    expect(seen).toMatchObject({ label: "Gimli points at Gimli's threat dial" });
  });

  it("keeps the chip of a Point at a dial inside the canvas when the bar has more room under it (a peek)", () => {
    const [mark] = marksOf(board({}, { 1: { at: "threat:0", count: 1 } }), ctx({ spots: [{ spot: "threat:0" as const, rect: { x: 8, y: -140, w: 90, h: 44 } }] }));
    expect((mark as { at: { top: number } }).at.top).toBeGreaterThanOrEqual(0);
  });

  it("keeps a Point's chip off the word of an empty zone and off the card it names", () => {
    const high = [slot("j1", { x: 100, y: 10 })];
    const [mark] = marksOf(board({}, { 1: { at: "c:j1", count: 1 } }), ctx({ slots: high, words: [{ x: 90, y: 84, w: 120, h: 22 }] }));
    expect(mark).toMatchObject({ kind: "ring", at: { top: 34 } });
    expect((mark as { at: { cx: number } }).at.cx).toBeGreaterThan(150);
  });

  it("rings a card turned sideways where it is drawn", () => {
    const [mark] = marksOf(board({ 1: view({ p: "c:i2" }) }), ctx());
    expect(mark).toMatchObject({ kind: "ring", rect: { x: 90, y: 30, w: 70, h: 50 } });
  });

  it("gives one card one ring, with the strongest label: a Point, then open, then a pick, then a look", () => {
    const one = marksOf(board({ 1: view({ l: "c:i1", p: "c:i1", o: "c:i1" }) }), ctx());
    expect(one).toHaveLength(1);
    expect(one[0]).toMatchObject({ label: "Gimli reads this card" });
    const pointed = marksOf(board({ 1: view({ o: "c:i1" }) }, { 1: { at: "c:i1", count: 3 } }), ctx());
    expect(pointed).toHaveLength(1);
    expect(pointed[0]).toMatchObject({ label: "Gimli points here", at: { cx: 69.5, top: 94 }, point: 3, key: "1:ring:i1:3" });
  });

  it("rings two cards for two marks on two cards", () => {
    expect(marksOf(board({ 1: view({ l: "c:i1", p: "c:i2" }) }), ctx())).toHaveLength(2);
  });

  it("shows no mark of this player's own seat, and both seats' to a spectator", () => {
    const views = { 0: view({ l: "c:i1" }), 1: view({ l: "c:i2" }) };
    expect(marksOf(board(views), ctx({ me: 0 })).map((mark) => mark.seat)).toEqual([1]);
    expect(marksOf(board(views), ctx({ me: null })).map((mark) => mark.seat)).toEqual([0, 1]);
  });

  it("shows nothing for a card this table does not draw, and never rings a hand card of a closed hand", () => {
    expect(marksOf(board({ 1: view({ l: "c:i77" }) }), ctx())).toEqual([]);
    expect(marksOf(board({ 1: view({ l: "c:i3" }) }), ctx())).toEqual([]);
  });
});

describe("a card in a hand", () => {
  it("is a tag with no card named while Open hands is off", () => {
    expect(marksOf(board({ 1: view({ p: "h" }) }), ctx())).toEqual([{ kind: "tag", key: "1:tag", seat: 1, label: "Gimli · a card in hand" }]);
  });

  it("is a tag also when the room named the card but Open hands is off here", () => {
    expect(marksOf(board({ 1: view({ l: "h:i3" }) }), ctx()).map((mark) => mark.kind)).toEqual(["tag"]);
  });

  it("is a ring on the card the table draws while Open hands is on, and a tag when it does not draw it", () => {
    const open = ctx({ openHands: true, slots: [slot("i3", { zone: "hand" })].map((one) => ({ ...one, zone: "play" }) as CardSlot) });
    expect(marksOf(board({ 1: view({ l: "h:i3" }) }), open).map((mark) => mark.kind)).toEqual(["ring"]);
    expect(marksOf(board({ 1: view({ l: "h:i9" }) }), open).map((mark) => mark.kind)).toEqual(["tag"]);
  });
});

describe("a drag", () => {
  it("is a ghost at the point, the size of the card, with the card's type", () => {
    const [mark] = marksOf(board({ 1: view({ d: { at: "c:i1", x: 0.5, y: 0.25 } }) }), ctx());
    expect(mark).toEqual({ kind: "ghost", key: "1:ghost", seat: 1, x: 400, y: 100, w: 50, h: 70, label: "Gimli moves an ally" });
  });

  it("says only a card for a card of a closed hand", () => {
    const [mark] = marksOf(board({ 1: view({ d: { at: "h", x: 0.1, y: 0.1 } }) }), ctx());
    expect(mark).toMatchObject({ kind: "ghost", label: "Gimli moves a card", w: 50, h: 70 });
  });
});

describe("a Point at a place", () => {
  const spots = [{ spot: "staging" as const, rect: { x: 10, y: 60, w: 300, h: 80 } }, { spot: "deck:1" as const, rect: { x: 700, y: 300, w: 50, h: 70 } }];

  it("rings the place and names it with the reader's words", () => {
    const [mark] = marksOf(board({}, { 1: { at: "staging", count: 2 } }), ctx({ spots }));
    expect(mark).toEqual({ kind: "spot", key: "1:spot:staging:2", seat: 1, rect: spots[0]?.rect, label: "Gimli points at the staging area", point: 2, at: { cx: 160, top: 34 } });
  });

  it("says whose a seat's own place is: the reader's is yours, the other's carries the name", () => {
    const [mine] = marksOf(board({}, { 1: { at: "deck:0", count: 1 } }), ctx({ spots: [{ spot: "deck:0", rect: { x: 0, y: 0, w: 5, h: 5 } }] }));
    expect(mine).toMatchObject({ label: "Gimli points at your deck" });
    const [theirs] = marksOf(board({}, { 1: { at: "deck:1", count: 1 } }), ctx({ spots }));
    expect(theirs).toMatchObject({ label: "Gimli points at Gimli's deck" });
    const [watcher] = marksOf(board({}, { 1: { at: "deck:0", count: 1 } }), ctx({ me: null, spots: [{ spot: "deck:0", rect: { x: 0, y: 0, w: 5, h: 5 } }] }));
    expect(watcher).toMatchObject({ label: "Gimli points at Aragorn's deck" });
  });

  it("shows nothing for a place this table does not draw", () => {
    expect(marksOf(board({}, { 1: { at: "quest", count: 1 } }), ctx({ spots }))).toEqual([]);
  });

  it("puts the chip below the place when a word of the canvas is above it", () => {
    const [mark] = marksOf(board({}, { 1: { at: "staging", count: 1 } }), ctx({ spots, words: [{ x: 10, y: 30, w: 300, h: 22 }] }));
    expect(mark).toMatchObject({ kind: "spot", at: { top: 144 } });
  });
});

describe("the armed button", () => {
  it("is a sign that says what the other seat is about to do", () => {
    expect(marksOf(board({}, {}, { 1: "pass" }), ctx())).toEqual([{ kind: "armed", key: "1:armed", seat: 1, label: "Gimli is about to pass" }]);
    expect(marksOf(board({}, {}, { 1: "act" }), ctx())).toEqual([{ kind: "armed", key: "1:armed", seat: 1, label: "Gimli is about to act" }]);
  });

  it("is not shown for this player's own seat", () => {
    expect(marksOf(board({}, {}, { 0: "pass" }), ctx())).toEqual([]);
  });
});
