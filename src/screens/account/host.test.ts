// The live flag's gate (host.ts): a seam for the tests, the constant otherwise, and the constant is false in the committed tree until the server exists.
import { describe, expect, it } from "vitest";

import { ACCOUNT_SERVER_LIVE, accountLive } from "./host";

describe("accountLive", () => {
  it("takes the seam when one is given, whichever way, and the constant otherwise", () => {
    expect(accountLive(true)).toBe(true);
    expect(accountLive(false)).toBe(false);
    expect(accountLive()).toBe(ACCOUNT_SERVER_LIVE);
  });
});

describe("onlinePlayLive", () => {
  it("takes the seam when one is given, and is off in the committed tree", async () => {
    const { ONLINE_PLAY_LIVE, onlinePlayLive } = await import("./host");
    expect(onlinePlayLive(true)).toBe(true);
    expect(onlinePlayLive(false)).toBe(false);
    expect(ONLINE_PLAY_LIVE).toBe(false);
    expect(onlinePlayLive()).toBe(false);
  });
});
