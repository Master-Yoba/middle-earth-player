// The post of an open table (table-post.ts): the embed's words, the link button, every mention off, nothing when no channel is set, and a refusal of an id or a link the bot does not know.
import { afterEach, describe, expect, it, vi } from "vitest";

import type { Env } from "./env.ts";
import { postTable, tableMessage } from "./table-post.ts";

const env: Env = { DISCORD_PUBLIC_KEY: "k", DISCORD_APPLICATION_ID: "1", DISCORD_BOT_TOKEN: "bot-token", GITHUB_TOKEN: "g", GITHUB_WEBHOOK_SECRET: "w", GITHUB_REPO: "o/r", GUILD_ID: "guild", TABLES_CHANNEL_ID: "tables" };
const input = { scenarioId: "a-journey-to-rhosgobel", difficulty: "Normal", hostName: "Bree-Anna", spectators: true, link: "https://ringsplayer.app/online/abc" };
afterEach(() => vi.unstubAllGlobals());

describe("tableMessage", () => {
  it("words the post as the design shows it", () => {
    expect(tableMessage("Journey Along the Anduin", { ...input, scenarioId: "x" })).toEqual({ title: "Open table: Journey Along the Anduin", description: "Bree-Anna waits for a second player. Normal difficulty. Spectators can watch.", footer: "The post is removed when the table fills or closes." });
    expect(tableMessage("S", { ...input, difficulty: null, spectators: false }).description).toBe("Bree-Anna waits for a second player.");
  });
});

describe("postTable", () => {
  it("posts an embed and a link button with no mention, and answers where it is", async () => {
    const fetched: { url: string; body: string }[] = [];
    vi.stubGlobal("fetch", async (url: string, init: { body: string }) => {
      fetched.push({ url, body: init.body });
      return new Response(JSON.stringify({ id: "m1" }), { status: 200 });
    });
    expect(await postTable(env, input)).toEqual({ ok: true, channelId: "tables", messageId: "m1" });
    expect(fetched[0]?.url).toContain("/channels/tables/messages");
    const payload = JSON.parse(fetched[0]?.body ?? "{}");
    expect(payload.allowed_mentions).toEqual({ parse: [] });
    expect(payload.embeds[0].title).toMatch(/^Open table: /);
    expect(payload.components[0].components[0]).toEqual({ type: 2, style: 5, label: "Join the table", url: input.link });
  });
  it("posts nothing with no channel, an unknown scenario or a link that is no address", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    expect(await postTable({ ...env, TABLES_CHANNEL_ID: undefined }, input)).toMatchObject({ ok: false, reason: "not-configured" });
    expect(await postTable(env, { ...input, scenarioId: "nope" })).toMatchObject({ ok: false, reason: "unknown-id" });
    expect(await postTable(env, { ...input, link: "javascript:alert(1)" })).toMatchObject({ ok: false, reason: "unknown-id" });
    expect(fetch).not.toHaveBeenCalled();
  });
  it("says unavailable when Discord refuses", async () => {
    vi.stubGlobal("fetch", async () => new Response("no", { status: 500 }));
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(await postTable(env, input)).toMatchObject({ ok: false, reason: "unavailable" });
  });
});
