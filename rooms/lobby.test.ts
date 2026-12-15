// The waiting room's seats: the face a seat shows, Ready cleared by a changed deck, and the guest's Leave, the host's Remove and Close table (docs/architecture.md, Room server, Seats).
import { describe, expect, it } from "vitest";

import { DECK_A, DECK_B, Harness, SPEC } from "./test-kit.ts";

const FACE = { heroes: ["01001", "01002"], threat: 29, shared: [] };

function lobby() {
  const h = new Harness();
  const alice = h.client("alice");
  const bob = h.client("bob");
  h.connect(alice, { open: SPEC });
  h.connect(bob);
  return { h, alice, bob };
}

describe("the face of a seat", () => {
  it("is sent to both seats with the deck, and a changed face clears both Ready marks", () => {
    const { h, alice, bob } = lobby();
    h.say(alice, { type: "deck", deck: DECK_A, face: FACE });
    h.say(bob, { type: "deck", deck: DECK_B });
    h.say(alice, { type: "ready", ready: true });
    h.say(bob, { type: "ready", ready: true });
    expect(h.last(bob, "room")?.room.seats.map((seat) => seat.ready)).toEqual([true, true]);
    expect(h.last(bob, "room")?.room.seats[0]?.face).toEqual(FACE);
    expect(h.last(bob, "room")?.room.seats[1]?.face).toBeNull();
    h.say(alice, { type: "deck", deck: DECK_A, face: { ...FACE, threat: 30 } });
    expect(h.last(bob, "room")?.room.seats.map((seat) => seat.ready)).toEqual([false, false]);
    expect(h.last(bob, "room")?.room.seats[0]?.face?.threat).toBe(30);
  });

  it("is refused when it is not a face", () => {
    const { h, alice } = lobby();
    h.sayText(alice, JSON.stringify({ type: "deck", deck: DECK_A, face: { heroes: [], threat: 1, shared: [] } }));
    expect(h.refusals(alice)).toEqual(["bad_message"]);
  });
});

describe("Leave, Remove and Close table", () => {
  it("lets the guest leave: the seat is free, the host's Ready is cleared and the guest's socket closes with `left`", () => {
    const { h, alice, bob } = lobby();
    h.say(alice, { type: "deck", deck: DECK_A });
    h.say(bob, { type: "deck", deck: DECK_B });
    h.say(alice, { type: "ready", ready: true });
    h.say(bob, { type: "leave" });
    expect(bob.closed).toBe("left");
    expect(h.last(alice, "room")?.room.seats).toHaveLength(1);
    expect(h.last(alice, "room")?.room.seats[0]?.ready).toBe(false);
    expect(h.rows.at(-1)?.state).toBe("open");
    expect(h.room.decks[1]).toBeNull();
    // The seat is free for the next account to join.
    const cleo = h.client("cleo");
    h.connect(cleo);
    expect(h.last(cleo, "joined")?.you).toMatchObject({ role: "seat", seat: 1 });
  });

  it("lets the host remove the guest: the guest's socket closes with `removed`", () => {
    const { h, alice, bob } = lobby();
    h.say(alice, { type: "remove" });
    expect(bob.closed).toBe("removed");
    expect(alice.closed).toBeNull();
    expect(h.last(alice, "room")?.room.seats).toHaveLength(1);
  });

  it("refuses Remove from the guest, Leave from the host and Remove with no guest", () => {
    const { h, alice, bob } = lobby();
    h.say(bob, { type: "remove" });
    expect(h.refusals(bob)).toEqual(["not_host"]);
    h.say(alice, { type: "leave" });
    expect(h.refusals(alice)).toEqual(["not_allowed"]);
    h.say(bob, { type: "leave" });
    h.say(alice, { type: "remove" });
    expect(h.refusals(alice)).toEqual(["not_allowed", "no_change"]);
  });

  it("closes the waiting room for the host only: every socket closes and the room and its row are deleted", () => {
    const { h, alice, bob } = lobby();
    h.say(bob, { type: "closeTable" });
    expect(h.refusals(bob)).toEqual(["not_host"]);
    h.say(alice, { type: "closeTable" });
    expect(alice.closed).toBe("closed");
    expect(bob.closed).toBe("closed");
    expect(h.deletedRows).toHaveLength(1);
    expect(h.room.head).toBeNull();
  });

  it("refuses all three once the game is dealt", () => {
    const h = new Harness();
    const alice = h.client("alice");
    const bob = h.client("bob");
    h.connect(alice, { open: SPEC });
    h.connect(bob);
    h.say(alice, { type: "deck", deck: DECK_A });
    h.say(bob, { type: "deck", deck: DECK_B });
    h.say(alice, { type: "ready", ready: true });
    h.say(bob, { type: "ready", ready: true });
    h.say(alice, { type: "deal" });
    h.say(bob, { type: "leave" });
    h.say(alice, { type: "remove" });
    h.say(alice, { type: "closeTable" });
    expect(h.refusals(bob)).toEqual(["started"]);
    expect(h.refusals(alice)).toEqual(["started", "started"]);
  });
});
