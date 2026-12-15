// The Resign request in the dock: the other player's is a decision (Keep playing first, Agree second and armed), the player's own waits with Withdraw, and no other proposal is one.
import { describe, expect, it } from "vitest";

import { requestOf } from "./table-request";

describe("requestOf", () => {
  it("offers Keep playing as the primary and Agree as a second tap, and sends the answers", () => {
    const sent: boolean[] = [];
    const request = requestOf({ seat: 0, what: { kind: "resign" } }, 1, "Anna", (ok) => sent.push(ok));
    expect(request?.title).toBe("Anna asks to resign. If you agree, the game ends as a loss.");
    expect(request?.primary?.label).toBe("Keep playing");
    expect(request?.secondary.map((button) => [button.label, button.arm])).toEqual([["Agree", true]]);
    request?.answer(request.primary!);
    request?.answer(request.secondary[0]!);
    expect(sent).toEqual([false, true]);
  });

  it("shows the player's own request with Withdraw, which takes it back", () => {
    const sent: boolean[] = [];
    const request = requestOf({ seat: 1, what: { kind: "resign" } }, 1, "Anna", (ok) => sent.push(ok));
    expect(request?.title).toBe("Waiting for Anna to answer your request to resign.");
    expect(request?.primary).toBeNull();
    expect(request?.secondary.map((button) => button.label)).toEqual(["Withdraw"]);
    request?.answer(request.secondary[0]!);
    expect(sent).toEqual([false]);
  });

  it("is none for another proposal, no proposal or a spectator", () => {
    expect(requestOf({ seat: 0, what: { kind: "option" } }, 1, "Anna", () => undefined)).toBeNull();
    expect(requestOf(null, 1, "Anna", () => undefined)).toBeNull();
    expect(requestOf({ seat: 0, what: { kind: "resign" } }, null, "Anna", () => undefined)).toBeNull();
  });
});
