// The Discord post of an open public table (accounts/table-post.ts): posted once when the table waits for a player and the host chose to announce it, deleted when it fills, starts or closes, off without a bot.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { RoomDesk } from "./room-desk.ts";
import { purgeRoomsWithPosts } from "./table-post.ts";
import { FakeBot, makeKit, send, signIn, stubProviders, type Kit } from "./test-kit.ts";

let kit: Kit;
let desk: RoomDesk;
let pending: Promise<unknown>[];
let bot: FakeBot;
beforeEach(() => {
  bot = new FakeBot();
  kit = makeKit({ BOT: bot });
  pending = [];
  desk = new RoomDesk({ waitUntil: (work: Promise<unknown>) => void pending.push(work) } as never, kit.env);
  stubProviders({ "g-1": { provider: "google", id: "google-sub-1", label: "a@x.example" }, "g-2": { provider: "google", id: "google-sub-2", label: "b@x.example" } });
});
afterEach(() => vi.unstubAllGlobals());

const CODE = `T${"0".repeat(20)}1`;
async function player(provider: string, name: string): Promise<string> {
  const { token } = await signIn(kit.env, "google", provider);
  const publicId = String((await send(kit.env, "GET", "/profile", { token })).at("publicId"));
  await send(kit.env, "PUT", "/profile/name", { token, json: { name } });
  return publicId;
}
const write = async (row: Record<string, unknown>) => {
  const outcome = await desk.writeRoom({ code: CODE, state: "open", isPublic: true, announce: true, scenarioId: "a-journey-along-the-anduin", difficulty: "Normal", hostConnected: true, heroes: [], threat: null, options: { openHands: false, spectators: true }, engine: 27, ...row });
  await Promise.all(pending);
  return outcome;
};

describe("the post of an open table", () => {
  it("posts once with the scenario, difficulty, host name, Spectators and the invite link, and keeps where it is", async () => {
    const host = await player("g-1", "Bree-Anna");
    await write({ seats: [host] });
    expect(bot.tables).toEqual([{ scenarioId: "a-journey-along-the-anduin", difficulty: "Normal", hostName: "Bree-Anna", spectators: true, link: `https://web.example/online/${CODE}` }]);
    expect(kit.db.rows("SELECT post_state, post_channel_id, post_message_id FROM rooms")).toEqual([{ post_state: 1, post_channel_id: "tables", post_message_id: "table-1" }]);
    await write({ seats: [host], heroes: ["01001"] });
    expect(bot.tables).toHaveLength(1);
  });

  it("deletes the post when the table fills, and makes no second post when the seat frees again", async () => {
    const host = await player("g-1", "Bree-Anna");
    const guest = await player("g-2", "Gimli");
    await write({ seats: [host] });
    await write({ seats: [host, guest], state: "full" });
    expect(bot.removed).toEqual([{ channelId: "tables", messageId: "table-1" }]);
    await write({ seats: [host] });
    expect(bot.tables).toHaveLength(1);
    expect(kit.db.rows("SELECT post_state FROM rooms")).toEqual([{ post_state: 2 }]);
  });

  it("deletes the post when the table starts or closes, and when its row is deleted", async () => {
    const host = await player("g-1", "Bree-Anna");
    await write({ seats: [host] });
    await write({ seats: [host], state: "closed" });
    expect(bot.removed).toHaveLength(1);
    const again = `U${"0".repeat(20)}1`;
    await write({ code: again, seats: [host] });
    expect(bot.tables).toHaveLength(2);
    await desk.deleteRoom(again);
    expect(bot.removed).toHaveLength(2);
  });

  it("posts nothing for a private table, a table the host did not announce, a host who is away or no bot", async () => {
    const host = await player("g-1", "Bree-Anna");
    await write({ seats: [host], isPublic: false });
    await write({ code: `V${"0".repeat(20)}1`, seats: [host], announce: false });
    await write({ code: `W${"0".repeat(20)}1`, seats: [host], hostConnected: false });
    expect(bot.tables).toEqual([]);
    const plain = makeKit();
    const quiet = new RoomDesk({ waitUntil: () => undefined } as never, plain.env);
    expect(await quiet.writeRoom({ code: CODE, state: "open", isPublic: true, announce: true, seats: [host], scenarioId: "a-journey-along-the-anduin", difficulty: null, hostConnected: true, heroes: [], threat: null, options: { openHands: false, spectators: false }, engine: 1 })).toEqual({ ok: false, reason: "unknown_player" });
  });

  it("tries again after a failed call, and stops for good when the bot has no channel", async () => {
    const host = await player("g-1", "Bree-Anna");
    bot.tableAnswer = { ok: false, reason: "unavailable", message: "down" };
    await write({ seats: [host] });
    expect(kit.db.rows("SELECT post_state FROM rooms")).toEqual([{ post_state: 0 }]);
    bot.tableAnswer = null;
    await write({ seats: [host] });
    expect(kit.db.rows("SELECT post_state FROM rooms")).toEqual([{ post_state: 1 }]);
    bot.tableAnswer = { ok: false, reason: "not-configured", message: "no channel" };
    const other = `X${"0".repeat(20)}1`;
    await write({ code: other, seats: [host] });
    await write({ code: other, seats: [host] });
    expect(kit.db.rows(`SELECT post_state FROM rooms WHERE code = '${other}'`)).toEqual([{ post_state: 2 }]);
    expect(bot.tables).toHaveLength(3);
  });

  it("deletes a post at once when the table filled while the post was being made", async () => {
    const host = await player("g-1", "Bree-Anna");
    const guest = await player("g-2", "Gimli");
    bot.duringTable = async () => {
      bot.duringTable = null;
      // Only the row is written here (the post of the second write runs after the first call ends).
      await desk.writeRoom({ code: CODE, state: "full", isPublic: true, announce: true, scenarioId: "a-journey-along-the-anduin", difficulty: "Normal", hostConnected: true, heroes: [], threat: null, options: { openHands: false, spectators: true }, engine: 27, seats: [host, guest] });
    };
    await write({ seats: [host] });
    expect(bot.removed).toEqual([{ channelId: "tables", messageId: "table-1" }]);
    expect(kit.db.rows("SELECT post_state, post_message_id FROM rooms")).toEqual([{ post_state: 2, post_message_id: null }]);
  });

  it("deletes the post of a table that the daily purge or the deletion of its host's account removes", async () => {
    const host = await player("g-1", "Bree-Anna");
    await write({ seats: [host] });
    kit.db.sqlite.exec("UPDATE rooms SET updated_at = 1");
    await purgeRoomsWithPosts(kit.env, Date.now());
    expect(bot.removed).toHaveLength(1);
    expect(kit.db.rows("SELECT code FROM rooms")).toEqual([]);
    const other = `U${"0".repeat(20)}1`;
    await write({ code: other, seats: [host] });
    const { token } = await signIn(kit.env, "google", "g-1");
    expect((await send(kit.env, "DELETE", "/account", { token })).status).toBe(204);
    expect(bot.removed).toHaveLength(2);
  });

  it("leaves the row written when the bot is down", async () => {
    const host = await player("g-1", "Bree-Anna");
    bot.down = true;
    expect(await write({ seats: [host] })).toEqual({ ok: true });
    expect(kit.db.rows("SELECT state FROM rooms")).toEqual([{ state: "open" }]);
  });
});
