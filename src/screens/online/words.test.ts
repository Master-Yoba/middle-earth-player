// The table's one quiet line (docs/architecture.md, The table and the result): each status names the connection, the other player and the newer-stamp case in its own words.
import { describe, expect, it } from "vitest";

import { awayLine, resignAsked, statusLine, updateTableLine, waitingUpdateLine } from "./words";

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
    expect(resignAsked("Aragorn")).toContain("Aragorn");
  });
});
