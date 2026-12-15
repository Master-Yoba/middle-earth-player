// The table's one quiet line (docs/architecture.md, The table and the result): each status names the connection, the other player and the newer-stamp case in its own words.
import { describe, expect, it } from "vitest";

import { awayLine, lobbyLine, resignAsked, statusLine, statusMismatch, updateTableLine, waitingUpdateLine } from "./words";

describe("statusLine", () => {
  it("says nothing while the table is live and the other player is here", () => {
    expect(statusLine({ kind: "live" }, { name: "Gimli", connected: true }, true)).toBeNull();
    expect(statusLine({ kind: "live" }, null, true)).toBeNull();
  });

  it("names the other player when they are away", () => {
    expect(statusLine({ kind: "live" }, { name: "Gimli", connected: false }, true)).toBe(awayLine("Gimli"));
    expect(awayLine("Gimli")).toContain("Gimli");
  });

  it("asks a web page to reload and tells an installed app a newer version is needed", () => {
    expect(statusLine({ kind: "update" }, null, true)).toBe(updateTableLine(true));
    expect(updateTableLine(true)).toMatch(/Reload/);
    expect(statusLine({ kind: "update" }, null, false)).toBe(updateTableLine(false));
    expect(updateTableLine(false)).not.toMatch(/Reload/);
  });

  it("names the player a newer build waits for", () => {
    expect(statusLine({ kind: "waiting", waitingFor: "Gimli" }, null, true)).toBe(waitingUpdateLine("Gimli"));
    expect(waitingUpdateLine(null)).toMatch(/other player/);
  });

  it("has a line for every state a player must hear about, and none for a lobby or a finished table", () => {
    for (const status of [{ kind: "connecting" }, { kind: "disconnected" }, { kind: "syncing" }, { kind: "repairing" }, { kind: "mismatch" }, { kind: "stopped", reason: "world" }, { kind: "stopped", reason: "diverged" }] as const) {
      expect(statusLine(status as never, null, true)?.length).toBeGreaterThan(0);
    }
    expect(statusLine({ kind: "lobby" }, null, true)).toBeNull();
    expect(statusLine({ kind: "over" }, null, true)).toBeNull();
  });

  it("words the resign proposal with the asker's name", () => {
    expect(resignAsked("Aragorn")).toBe("Aragorn asks to resign. If you agree, the game ends as a loss.");
  });
});

const seat = (name: string, over: { hasDeck?: boolean; ready?: boolean } = {}) => ({ name, hasDeck: true, ready: false, ...over });

describe("lobbyLine", () => {
  it("tells the host what holds the table back, and the guest what to do and who deals", () => {
    const base = { problem: "No Aragorn twice.", seats: [seat("Anna"), seat("Bo")] as const };
    // The free seat tile says it, so the bar adds nothing.
    expect(lobbyLine({ ...base, mine: 0, wait: "seat", seats: [seat("Anna"), null] })).toBeNull();
    expect(lobbyLine({ ...base, mine: 0, wait: "ready" })).toBe("Both players need to be ready.");
    expect(lobbyLine({ ...base, mine: 0, wait: "cards" })).toBe("No Aragorn twice.");
    expect(lobbyLine({ ...base, mine: 1, wait: "decks", seats: [seat("Anna"), seat("Bo", { hasDeck: false })] })).toBe("Pick a deck, then tap I'm ready.");
    expect(lobbyLine({ ...base, mine: 1, wait: "ready", seats: [seat("Anna"), seat("Bo", { ready: true })] })).toBe("Waiting for Anna to be ready.");
    expect(lobbyLine({ ...base, mine: 1, wait: null, seats: [seat("Anna", { ready: true }), seat("Bo", { ready: true })] })).toBe("Waiting for Anna to deal.");
    expect(lobbyLine({ ...base, mine: null, wait: "ready" })).toBeNull();
  });
});

describe("the mismatch line", () => {
  it("says what Continue does, with the other player's name", () => {
    expect(statusLine({ kind: "mismatch" }, { name: "Gimli", connected: true }, true)).toBe(statusMismatch("Gimli"));
    expect(statusMismatch("Gimli")).toBe("Your app plays this game differently. Continue shows Gimli's game in place of yours.");
  });
});
