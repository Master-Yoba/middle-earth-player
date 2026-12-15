// `ONLINE_REST=<part> pnpm browser run scripts/browser/online-rest.ts --base http://127.0.0.1:8099 --net --out <dir>`: the online screens the other live scripts do not reach (docs/development.md, Playing a table live).
// Parts: "join" (a third player opens the link of a full table and reads the cannot-join screen, on a phone and on a desktop window), "given" (the seat given, in the Light theme), "marks" (a mark chip in the Light theme, then a
// Point (at a place), a look and an armed button at once on a phone in landscape), "name" (Settings, Online play, when the display name did not load), "hands" (the Open hands line, then a card read large over it) and "dial" (a Point at
// a threat dial: the place menu under the dial and the chip on the other player's table, on a phone in landscape and on a desktop window). Nothing here asks the app for a number: every move is a key or a tap the dock offers.
import { createHash } from "node:crypto";

import type { Page } from "playwright";

import type { App } from "./app.ts";
import { dockOf, has, passGate, signIn, startTable, step, SHORT, type Player, type Table } from "./online-live.ts";
import { seedLocalPlayers } from "../rooms/local-players.ts";

const WAIT = { timeout: 30000 };
const ACCOUNTS = "http://localhost:8787";
// The moderation key of the local account server (`.dev.vars`, `MODERATION_KEY`); `CHAT_MODERATION_KEY` names another.
const KEY = process.env["CHAT_MODERATION_KEY"] ?? "chat-key";
const publicIdOf = (name: string): string => createHash("sha256").update(`public:${name}`).digest("base64url").slice(0, 22);

async function moderate(body: Record<string, unknown>): Promise<unknown> {
  const response = await fetch(`${ACCOUNTS}/bot/moderate`, { method: "POST", headers: { authorization: `Bearer ${KEY}`, "content-type": "application/json" }, body: JSON.stringify(body) });
  return response.json().catch(() => ({ status: response.status }));
}
const count = (page: Page, id: string): Promise<number> => page.locator(`[data-testid="${id}"]`).count();
const textOf = async (page: Page, id: string): Promise<string> => (await page.locator(`[data-testid="${id}"]`).first().innerText(SHORT).catch(() => "")).replace(/\s+/g, " ").trim();

async function settle(table: Table): Promise<void> {
  for (const page of [table.hostPage, table.guestPage]) {
    await page.waitForSelector('[data-testid="quest-advance"]', WAIT).catch(() => undefined);
    if (await has(page, "quest-advance")) await passGate(page);
    await page.waitForFunction(() => !/Catching up/.test(document.querySelector('[data-testid="dock"]')?.textContent ?? ""), undefined, { timeout: 30000 }).catch(() => undefined);
  }
}

const rightClick = async (page: Page, x: number, y: number): Promise<void> => {
  await page.mouse.move(x, y);
  await page.mouse.down({ button: "right" });
  await page.mouse.up({ button: "right" });
};

/** The canvas points where `from`'s mouse makes `to` show a ring, found by moving over the table. */
async function hovers(from: Page, to: Page, stop: number): Promise<{ x: number; y: number }[]> {
  const found: { x: number; y: number }[] = [];
  for (const y of [100, 80, 250, 300, 200, 340, 150]) {
    for (const x of [60, 120, 180, 240, 300, 360, 420, 480, 540]) {
      await from.mouse.move(x, y);
      await from.waitForTimeout(320);
      // A ring that stays from the last card is no new card: the mouse leaves the table first, so each hit is a look of its own.
      await from.mouse.move(700, 20);
      await from.waitForTimeout(150);
      await from.mouse.move(x, y);
      await from.waitForTimeout(320);
      if ((await count(to, "signal-ring")) > 0 && !found.some((one) => Math.abs(one.x - x) < 45 && Math.abs(one.y - y) < 45)) found.push({ x, y });
      if (found.length >= stop) return found;
    }
  }
  return found;
}

async function join(app: App, say: (line: string) => void): Promise<void> {
  const table = await startTable(app, say, ["Aragorn", "Gimli"], { shots: false, host: "light" });
  const [boromir] = seedLocalPlayers(["Boromir"], Date.now(), [true]) as [Player];
  // A ban needs a Discord sign-in to be keyed on, so the player has one. A play ban (the bot's Ban button, scope play) is what refuses a signed-in player a table for good; it is lifted at the end.
  say(`join: ban ${JSON.stringify(await moderate({ action: "ban", publicId: publicIdOf("Boromir"), scope: "play", reason: "abuse", days: 1, text: "Insults at a table." }))}`);
  const third = await app.browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: "light" });
  await signIn(third, app.base, boromir);
  const page = await third.newPage();
  await page.goto(new URL(new URL(table.link).pathname, app.base).toString());
  await page.locator('[data-testid="pictures-ask-play"]').click({ timeout: 10000 }).catch(() => undefined);
  await page.waitForTimeout(3000);
  say(`join: title "${await textOf(page, "online-table-title")}" | line "${await textOf(page, "online-table-line")}" | button ${await has(page, "online-table-home")}`);
  await app.shot(page, "cannot-join-phone");
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(800);
  await app.shot(page, "cannot-join-desktop");
  say(`join: lifted ${JSON.stringify(await moderate({ action: "lift", publicId: publicIdOf("Boromir") }))}`);
  await third.close();
  await table.second.close();
}

async function given(app: App, say: (line: string) => void): Promise<void> {
  const table = await startTable(app, say, ["Aragorn", "Gimli"], { shots: false, host: "dark", guest: "light" });
  const { hostPage, guestPage } = table;
  await settle(table);
  for (let i = 0; i < 6; i += 1) for (const page of [hostPage, guestPage]) await step(page, /^(Player \d|You) ·/.test(await dockOf(page)));
  await app.tap(hostPage, "table-menu");
  await app.tap(hostPage, "table-back");
  await hostPage.waitForSelector('[data-testid="online-leave-sheet"]', { timeout: 10000 });
  await app.tap(hostPage, "online-leave-give");
  await guestPage.waitForSelector('[data-testid="online-given-continue"]', WAIT);
  await guestPage.waitForTimeout(600);
  await app.shot(guestPage, "given-seat-light");
  say(`given: guest dock "${await dockOf(guestPage)}"`);
  await table.second.close();
}

async function marks(app: App, say: (line: string) => void): Promise<void> {
  const table = await startTable(app, say, ["Aragorn", "Gimli"], { shots: false, host: "dark", guest: "light" });
  const { hostPage, guestPage } = table;
  await settle(table);
  // The host is the actor of the question that is open or the guest is; `acts` is the page whose dock offers a two-tap button.
  const acts = (await has(hostPage, "table-pass")) || (await has(hostPage, "sheet-primary")) ? hostPage : guestPage;
  const sees = acts === hostPage ? guestPage : hostPage;
  const spots = await hovers(acts, sees, 1);
  say(`marks: hovers ${JSON.stringify(spots)}`);
  const [one] = spots;
  if (!one) return say("marks: no card to look at");
  await acts.mouse.move(one.x, one.y);
  await sees.waitForTimeout(500);
  await app.shot(sees, "mark-chip-light-phone");
  say(`marks: light chip "${await textOf(sees, "signal-chip")}"`);
  // Armed first (the button stays armed), then a Point at the staging area, then the look at the card.
  const button = (await has(acts, "table-pass")) ? "table-pass" : (await has(acts, "sheet-primary")) ? "sheet-primary" : null;
  if (button !== null) await app.tap(acts, button);
  for (const [x, y] of [[420, 100], [380, 95], [460, 105], [340, 100]] as const) {
    await rightClick(acts, x, y);
    await acts.waitForSelector('[data-testid="card-menu-point-place"]', { timeout: 1500 }).catch(() => undefined);
    if (await has(acts, "card-menu-point-place")) {
      await app.tap(acts, "card-menu-point-place");
      break;
    }
    await acts.keyboard.press("Escape");
  }
  await acts.mouse.move(one.x, one.y);
  await sees.waitForTimeout(700);
  say(`marks: point ${await count(sees, "signal-spot-chip")} look ${await count(sees, "signal-chip")} armed ${await count(sees, "signal-armed")}`);
  await app.shot(sees, "three-marks-light-phone-landscape");
  await table.second.close();
}

async function name(app: App, say: (line: string) => void): Promise<void> {
  const [player] = seedLocalPlayers(["Aragorn"]) as [Player];
  await signIn(app.context, app.base, player);
  await app.context.route(/localhost:8787\/profile$/, (route) => route.abort());
  const page = await app.open("/settings/online", { wait: "app-settings-page-online" });
  await page.waitForSelector('[data-testid="app-settings-online-name"]', WAIT);
  await page.waitForTimeout(1500);
  say(`name: "${await textOf(page, "app-settings-online-name")}" | Change shown ${await has(page, "app-settings-online-change")} | Try again ${await has(page, "app-settings-online-retry")}`);
  await app.shot(page, "settings-online-name-lost");
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(800);
  await app.shot(page, "settings-online-name-lost-desktop");
  await app.context.unroute(/localhost:8787\/profile$/);
  await app.tap(page, "app-settings-online-retry");
  await page.waitForTimeout(1500);
  say(`name after Try again: "${await textOf(page, "app-settings-online-name")}" | Change shown ${await has(page, "app-settings-online-change")}`);
  await app.shot(page, "settings-online-name-loaded");
}

async function hands(app: App, say: (line: string) => void): Promise<void> {
  const table = await startTable(app, say, ["Aragorn", "Gimli"], { shots: false, host: "dark", guest: "dark", openHands: true });
  const { hostPage } = table;
  await settle(table);
  for (let i = 0; i < 4; i += 1) for (const page of [hostPage, table.guestPage]) await step(page, /^(Player \d|You) ·/.test(await dockOf(page)));
  say(`hands: line "${await textOf(hostPage, "online-hands-mark")}"`);
  // A right click on a card of the hand reads it large (a hand card has no card menu).
  await rightClick(hostPage, 160, 370);
  await hostPage.waitForSelector('[data-testid="card-preview-name"]', WAIT).catch(() => say("hands: no card preview"));
  await hostPage.waitForTimeout(800);
  await app.shot(hostPage, "hands-line-under-preview");
  await table.second.close();
}

async function dial(app: App, say: (line: string) => void): Promise<void> {
  const table = await startTable(app, say, ["Aragorn", "Gimli"], { shots: false, host: "dark", guest: "light" });
  const { hostPage, guestPage } = table;
  await settle(table);
  for (const [size, tag] of [[{ width: 844, height: 390 }, "phone"], [{ width: 1280, height: 800 }, "desktop"]] as const) {
    await hostPage.setViewportSize(size);
    await guestPage.setViewportSize(size);
    await hostPage.waitForTimeout(1200);
    // The guest's dial is the second one in the host's bar; a right click on it opens the place menu, and Point at this place shows the chip on the guest's page.
    await hostPage.locator('[data-testid="threat-1"]').first().click({ button: "right", timeout: 4000 }).catch(() => say(`dial: no dial on the ${tag} page`));
    await hostPage.waitForSelector('[data-testid="card-menu-point-place"]', { timeout: 3000 }).catch(() => say(`dial: no place menu on the ${tag} page`));
    await app.shot(hostPage, `dial-menu-${tag}`);
    if (await has(hostPage, "card-menu-point-place")) await app.tap(hostPage, "card-menu-point-place");
    await guestPage.waitForSelector('[data-testid="signal-spot-chip"]', { timeout: 6000 }).catch(() => say(`dial: no chip on the guest's ${tag} page`));
    say(`dial ${tag}: guest chip "${await textOf(guestPage, "signal-spot-chip")}" ring ${await count(guestPage, "signal-spot-ring")}`);
    await app.shot(guestPage, `dial-point-seen-${tag}`);
    await guestPage.waitForFunction(() => !document.querySelector('[data-testid="signal-spot-chip"]'), undefined, { timeout: 12000 }).catch(() => undefined);
  }
  // The tap on a dial does what it did: the host's tap on its own dial opens the threat panel.
  await hostPage.setViewportSize({ width: 844, height: 390 });
  await hostPage.waitForTimeout(800);
  await app.tap(hostPage, "threat-0");
  await hostPage.waitForTimeout(800);
  say(`dial: after a tap the dock reads "${await dockOf(hostPage)}"`);
  await app.shot(hostPage, "dial-tap-panel");
  await table.second.close();
}

export default async function (app: App, log?: { notice: (line: string) => void }): Promise<void> {
  const say = (line: string): void => (log ? log.notice(line) : console.log(line));
  const part = process.env.ONLINE_REST ?? "join";
  const parts = { join, given, marks, name, hands, dial } as const;
  const run = parts[part as keyof typeof parts];
  if (!run) return say(`unknown part ${part}: ${Object.keys(parts).join(", ")}`);
  await run(app, say);
}
