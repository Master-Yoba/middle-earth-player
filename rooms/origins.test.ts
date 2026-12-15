import { describe, expect, it } from "vitest";

import { originAllowed } from "./origins.ts";

const LIST = "https://app.example, app://middle-earth-player";

describe("the Origin of an upgrade request", () => {
  it("allows the app's origins and a request with none, and refuses any other", () => {
    expect(originAllowed("https://app.example", LIST)).toBe(true);
    expect(originAllowed("app://middle-earth-player", LIST)).toBe(true);
    expect(originAllowed(null, LIST)).toBe(true);
    expect(originAllowed("https://evil.example", LIST)).toBe(false);
    expect(originAllowed("https://app.example.evil.example", LIST)).toBe(false);
    expect(originAllowed("null", LIST)).toBe(false);
    expect(originAllowed("https://app.example", "")).toBe(false);
  });
});
