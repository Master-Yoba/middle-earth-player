// The configuration of a table made before its game is known (docs/architecture.md, Online session, The configuration).
import { describe, expect, it } from "vitest";

import { ENGINE_VERSION } from "../../rules/engine/version.ts";
import { onlineConfig, onlineLoadout, openSpecOf } from "./config.ts";
import type { RoomView } from "./protocol/index.ts";

const deck = { heroes: ["01001"], deck: ["01020"], side: [], ringBearer: null };

describe("the configuration of an online table", () => {
  it("holds an empty context, no scenario and this build's engine until a deal", () => {
    const config = onlineConfig({ worldFor: () => null, nonce: "n" });
    expect(config.expected).toEqual({ scenarioId: "", seatCount: 2 });
    expect(config.stamp).toEqual({ engine: ENGINE_VERSION, world: 0 });
  });

  it("carries the host's open spec and nothing for a guest", () => {
    const spec = openSpecOf("a-shadow-of-the-past", "Normal", { openHands: false, spectators: false });
    expect(onlineConfig({ worldFor: () => null, nonce: "n", openSpec: spec }).openSpec).toEqual(spec);
    expect(onlineConfig({ worldFor: () => null, nonce: "n" }).openSpec).toBeUndefined();
  });

  it("learns the scenario from the room's picture with the deal, and cannot deal a deck that is not one or a scenario this device lacks", () => {
    const asked: string[] = [];
    const config = onlineConfig({ worldFor: (id) => (asked.push(id), null), nonce: "n" });
    expect(() => config.open({ decks: [{ no: 1 }, deck], seed: 1 }, null)).toThrow("not one this app can deal");
    expect(() => config.open({ decks: [deck, deck], seed: 1 }, { scenarioId: "the-hunt-for-gollum", difficulty: "Nightmare" } as RoomView)).toThrow("not on this device");
    expect(asked).toEqual(["the-hunt-for-gollum"]);
    expect(config.expected.scenarioId).toBe("the-hunt-for-gollum");
  });

  it("takes the scenario and difficulty of a table opened from a stored copy from the copy's name of the game, and the room's picture wins when there is one", () => {
    const asked: string[] = [];
    const config = onlineConfig({ worldFor: (id) => (asked.push(id), null), nonce: "n" });
    expect(() => config.open({ decks: [deck, deck], seed: 1 }, null, { scenarioId: "the-hunt-for-gollum", difficulty: "Nightmare" })).toThrow("not on this device");
    expect(config.expected.scenarioId).toBe("the-hunt-for-gollum");
    expect(() => config.open({ decks: [deck, deck], seed: 1 }, { scenarioId: "a-shadow-of-the-past", difficulty: "Easy" } as RoomView, { scenarioId: "the-hunt-for-gollum", difficulty: "Nightmare" })).toThrow("not on this device");
    expect(asked).toEqual(["the-hunt-for-gollum", "a-shadow-of-the-past"]);
  });

  it("makes the loadout of two decks with the first seat's Ring-bearer", () => {
    const loadout = onlineLoadout("a-shadow-of-the-past", "Easy", [{ ...deck, ringBearer: "09001" }, deck]);
    expect(loadout.ringBearer).toBe("09001");
    expect(loadout.seats.map((seat) => seat.heroes)).toEqual([["01001"], ["01001"]]);
  });
});
