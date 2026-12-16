import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { APP_ORIGIN } from "../desktop/identity.ts";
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

describe("the desktop app's origin", () => {
  it("is in the allowed list of each target of rooms/wrangler.toml, so the desktop window may open a socket", () => {
    const toml = readFileSync(path.join(import.meta.dirname, "wrangler.toml"), "utf8");
    const lists = [...toml.matchAll(/^ALLOWED_ORIGINS = "([^"]*)"/gm)].map((match) => match[1] ?? "");
    expect(lists).toHaveLength(2);
    for (const list of lists) {
      expect(originAllowed(APP_ORIGIN, list), list).toBe(true);
      expect(originAllowed(`${APP_ORIGIN}.evil.example`, list)).toBe(false);
    }
  });
});
