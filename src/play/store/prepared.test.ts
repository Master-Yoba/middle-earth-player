// Rules: rr.step-3-2, rr.step-6-4-1 (data/rules/entries.json). The prepared answer (docs/design-system-table.md, Live signals): sent as the engine's own intent only when its question comes and the engine accepts it, never early, and
// dropped with its reason when the round moves on, the game ends or the answer is no longer legal.
import { describe, expect, it } from "vitest";

import type { ScenarioState } from "../../rules/core/state.ts";
import { intentOf, preparedStep, toggledCommit, type Prepared } from "./prepared.ts";
import { twoHanded } from "./seat-fixture.ts";

const { state, ctx, seats } = twoHanded();
const commitState = (patch: Partial<ScenarioState> = {}): ScenarioState => ({ ...state, phase: "Quest", mode: "questCommit", window: { kind: "pass" }, activeSeat: 1, ...patch });
const defendState = (patch: Partial<ScenarioState> = {}): ScenarioState => {
  const wolf = seats[1].engaged[0] ?? "";
  return { ...state, phase: "Combat", mode: "enemyAttacks", window: { kind: "defense", enemyId: wolf, seat: 1 }, pendingAttack: { enemyId: wolf, seat: 1 }, activeSeat: 1, ...patch };
};
const gimli = seats[1].hero;
const defend: Prepared = { kind: "defend", cardId: gimli, round: state.round };
const commit: Prepared = { kind: "commit", cardIds: [gimli], round: state.round };

describe("a prepared answer", () => {
  it("is the intent the player would tap, not a new kind of move", () => {
    expect(intentOf(defend)).toEqual({ type: "DeclareDefender", defenderId: gimli });
    expect(intentOf(commit)).toEqual({ type: "Commit", cardIds: [gimli] });
  });

  it("waits while the other player decides, whatever the question is", () => {
    expect(preparedStep(defend, defendState({ activeSeat: 0 }), ctx, 1, false)).toEqual({ step: "wait" });
    expect(preparedStep(commit, commitState({ activeSeat: 0 }), ctx, 1, false)).toEqual({ step: "wait" });
  });

  it("waits at a question of another kind, even when the question is the player's", () => {
    expect(preparedStep(defend, commitState(), ctx, 1, true)).toEqual({ step: "wait" });
    expect(preparedStep(commit, defendState(), ctx, 1, true)).toEqual({ step: "wait" });
    expect(preparedStep(defend, { ...state, activeSeat: 1 }, ctx, 1, true)).toEqual({ step: "wait" });
  });

  it("sends a defender when the defense question is the player's and the engine takes it", () => {
    expect(preparedStep(defend, defendState(), ctx, 1, true)).toEqual({ step: "send", intent: { type: "DeclareDefender", defenderId: gimli } });
  });

  it("sends a commit when the commit question is the player's and the engine takes it", () => {
    expect(preparedStep(commit, commitState(), ctx, 1, true)).toEqual({ step: "send", intent: { type: "Commit", cardIds: [gimli] } });
  });

  it("is dropped, not sent, when the engine no longer takes it", () => {
    const gone = { ...defend, cardId: "i9999" };
    expect(preparedStep(gone, defendState(), ctx, 1, true)).toEqual({ step: "drop", why: "illegal" });
    const spent = commitState({ cards: { ...state.cards, [gimli]: { ...state.cards[gimli]!, committed: true } } });
    expect(preparedStep(commit, spent, ctx, 1, true)).toEqual({ step: "drop", why: "illegal" });
    expect(preparedStep({ ...commit, cardIds: [seats[0].hero] }, commitState(), ctx, 1, true)).toEqual({ step: "drop", why: "illegal" });
  });

  it("is dropped when the round moved on or the game ended, even before its question", () => {
    expect(preparedStep(defend, defendState({ round: state.round + 1 }), ctx, 1, true)).toEqual({ step: "drop", why: "round" });
    expect(preparedStep(defend, { ...state, round: state.round + 1 }, ctx, 1, false)).toEqual({ step: "drop", why: "round" });
    expect(preparedStep(defend, defendState({ lost: true }), ctx, 1, true)).toEqual({ step: "drop", why: "over" });
  });

  it("is never sent for the other seat's question", () => {
    expect(preparedStep(commit, commitState({ activeSeat: 0 }), ctx, 1, false)).toEqual({ step: "wait" });
  });
});

describe("a prepared commit", () => {
  it("adds a character and takes it out again, and the last one out leaves nothing", () => {
    const one = toggledCommit(null, "i1", 1);
    expect(one).toEqual({ kind: "commit", cardIds: ["i1"], round: 1 });
    const two = toggledCommit(one, "i2", 1);
    expect(two).toEqual({ kind: "commit", cardIds: ["i1", "i2"], round: 1 });
    expect(toggledCommit(two, "i1", 1)).toEqual({ kind: "commit", cardIds: ["i2"], round: 1 });
    expect(toggledCommit(one, "i1", 1)).toBeNull();
  });

  it("starts again from nothing when it was made in another round or was a defender", () => {
    expect(toggledCommit({ kind: "commit", cardIds: ["i1"], round: 1 }, "i2", 2)).toEqual({ kind: "commit", cardIds: ["i2"], round: 2 });
    expect(toggledCommit({ kind: "defend", cardId: "i1", round: 1 }, "i2", 1)).toEqual({ kind: "commit", cardIds: ["i2"], round: 1 });
  });
});
