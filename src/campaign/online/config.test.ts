// The configuration of a table made before its game is known (docs/architecture.md, Online session, The configuration).
import { describe, expect, it } from "vitest";

import { ENGINE_VERSION } from "../../rules/engine/version.ts";
import { onlineConfig, onlineLoadout } from "./config.ts";

const deck = { heroes: ["01001"], deck: ["01020"], side: [], ringBearer: null };

describe("the configuration of an online table", () => {
  it("holds an empty context and the scenario the room names, and this build's engine", () => {
    const made = onlineConfig({ worldFor: () => null, nonce: "n" });
    expect(made.config.expected).toEqual({ scenarioId: "", seatCount: 2 });
    expect(made.config.stamp).toEqual({ engine: ENGINE_VERSION, world: 0 });
    made.know("a-shadow-of-the-past", "Normal");
    expect(made.config.expected.scenarioId).toBe("a-shadow-of-the-past");
  });

  it("carries the host's open spec and nothing for a guest", () => {
    const spec = { scenarioId: "a-shadow-of-the-past", difficulty: "Normal", engineVersion: ENGINE_VERSION, isPublic: false, options: { openHands: false, spectators: false } };
    expect(onlineConfig({ worldFor: () => null, nonce: "n", openSpec: spec }).config.openSpec).toEqual(spec);
    expect(onlineConfig({ worldFor: () => null, nonce: "n" }).config.openSpec).toBeUndefined();
  });

  it("cannot deal a deck that is not one, or a scenario this device lacks", () => {
    const made = onlineConfig({ worldFor: () => null, nonce: "n" });
    expect(() => made.config.open({ decks: [{ no: 1 }, deck], seed: 1 })).toThrow("not one this app can deal");
    expect(() => made.config.open({ decks: [deck, deck], seed: 1 })).toThrow("not on this device");
  });

  it("makes the loadout of two decks with the first seat's Ring-bearer", () => {
    const loadout = onlineLoadout("a-shadow-of-the-past", "Easy", [{ ...deck, ringBearer: "09001" }, deck]);
    expect(loadout.ringBearer).toBe("09001");
    expect(loadout.seats.map((seat) => seat.heroes)).toEqual([["01001"], ["01001"]]);
  });
});
