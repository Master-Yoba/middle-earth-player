import { describe, expect, it } from "vitest";

import { menuRowsOf } from "./signal-facts";
import type { ReduceContext, ScenarioState } from "./store";

const ctx = { effects: [], cards: new Map([["h", { code: "h", name: "Aragorn", type: "hero" }], ["l", { code: "l", name: "Orc", type: "enemy" }]]) } as unknown as ReduceContext;
const game = {
  cards: {
    a: { id: "a", code: "h", zone: "heroes", controller: 0 },
    b: { id: "b", code: "h", zone: "heroes", controller: 1 },
    e: { id: "e", code: "l", zone: "staging", controller: null },
  },
} as unknown as ScenarioState;

describe("the card menu's rows", () => {
  it("offers View and Point on any card", () => {
    expect(menuRowsOf(game, ctx, 0, "e", true, null)).toEqual(["view", "point"]);
  });
  it("offers a prepared answer on an own character while the other player decides", () => {
    expect(menuRowsOf(game, ctx, 0, "a", true, null)).toEqual(["view", "point", "defend", "commit"]);
  });
  it("offers it on no card of the other player, when it is this player's turn, or to a spectator", () => {
    expect(menuRowsOf(game, ctx, 0, "b", true, null)).toEqual(["view", "point"]);
    expect(menuRowsOf(game, ctx, 0, "a", false, null)).toEqual(["view", "point"]);
    expect(menuRowsOf(game, ctx, null, "a", true, null)).toEqual(["view", "point"]);
  });
  it("offers Do not commit and Clear while a commit holds the card", () => {
    expect(menuRowsOf(game, ctx, 0, "a", true, { kind: "commit", cardIds: ["a"], round: 1 })).toEqual(["view", "point", "defend", "uncommit", "clear"]);
  });
});
