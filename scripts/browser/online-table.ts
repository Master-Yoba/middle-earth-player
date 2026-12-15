// `pnpm browser run scripts/browser/online-table.ts --base http://127.0.0.1:8099 --net --out <dir>`: plays an online table between two browsers against the local servers
// (docs/development.md, Playing a table live): a host opens a table from the briefing, a guest joins by the link, both pick decks and Ready, the host deals, both play rounds,
// one page reloads into the table, the Scenarios tab lists the table, one player goes away, the host asks to resign and the guest agrees, and both result screens open.
import { seedLocalPlayers } from "../rooms/local-players.ts";

import type { App } from "./app.ts";
import type { BrowserContext, Page } from "playwright";

const ACCOUNT = /^http:\/\/localhost:8787\//;
const SHORT = { timeout: 800 };
const ROUNDS = Number(process.env.ONLINE_TABLE_ROUNDS ?? 3);

type Player = { token: string; expiresAt: number; name: string };

// The account server answers CORS for an https web origin only: a page route sets the headers the local web origin needs, and drops the Origin header the server checks.
async function allowAccountCalls(context: BrowserContext, origin: string): Promise<void> {
  await context.route(ACCOUNT, async (route) => {
    const headers = { "access-control-allow-origin": origin, "access-control-allow-headers": "authorization, content-type", "access-control-allow-methods": "GET, PUT, POST, DELETE, OPTIONS", "access-control-expose-headers": "x-revision, x-changed-at, x-client, x-app-version" };
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    const { origin: _origin, ...sent } = route.request().headers();
    const response = await route.fetch({ headers: sent });
    return route.fulfill({ response, headers: { ...response.headers(), ...headers } });
  });
}

// The signed-in device's record, as the app keeps it (src/screens/account).
const recordOf = (p: Player) => ({ token: p.token, expiresAt: p.expiresAt, label: p.name, provider: "discord", providers: ["discord"], revision: null, marker: null, uploadedAt: null, featsAt: null, auto: false, postsConfirmed: false });

async function signIn(context: BrowserContext, origin: string, player: Player): Promise<void> {
  await allowAccountCalls(context, origin);
  await context.addInitScript((record) => { if (!localStorage.getItem("middle-earth-player.account")) localStorage.setItem("middle-earth-player.account", JSON.stringify(record)); }, recordOf(player));
}

const dockOf = async (page: Page): Promise<string> => (await page.locator('[data-testid="dock"]').innerText(SHORT).catch(() => "")).replace(/\s+/g, " ").trim();
const barOf = async (page: Page): Promise<string> => (await page.locator('[data-testid="table-top-bar"]').innerText(SHORT).catch(() => "")).replace(/\s+/g, " ").trim();
const has = async (page: Page, id: string): Promise<boolean> => (await page.locator(`[data-testid="${id}"]`).count()) > 0;

/** The quest stage's screen, shown when a table opens and when the quest advances: Space is its Continue. */
async function passGate(page: Page): Promise<void> {
  await page.keyboard.press("Space");
  await page.waitForTimeout(600);
}

/** A window that asks for a pick: the first option that the sheet does not say would be destroyed, then the sheet's primary button (the first press asks, the second sends). */
async function choose(page: Page): Promise<boolean> {
  if (!(await has(page, "sheet-primary"))) return false;
  const options = page.locator('[data-testid^="sheet-option-"]');
  const option = (await options.filter({ hasNotText: /destroyed/i }).count()) ? options.filter({ hasNotText: /destroyed/i }).first() : options.last();
  if (await option.count()) {
    await option.click({ timeout: 2000 }).catch(() => undefined);
    await page.waitForTimeout(300);
  }
  const button = page.locator('[data-testid="sheet-primary"]');
  if ((await button.getAttribute("aria-disabled", SHORT).catch(() => null)) === "true") return false;
  await button.click({ timeout: 2000 }).catch(() => undefined);
  await page.waitForTimeout(250);
  if (await button.count()) await button.click({ timeout: 2000 }).catch(() => undefined);
  await page.waitForTimeout(700);
  return true;
}

/** One step for a page: the quest screen's Continue, the dock's primary action by its key (the dock shows Space on it), a sheet that asks for a pick, or the dock's answer that declines or opens the list of choices. Returns whether it did something. */
async function step(page: Page, mine: boolean): Promise<boolean> {
  if (await has(page, "quest-advance")) {
    await passGate(page);
    return true;
  }
  if (await has(page, "key-hint-Space")) {
    await page.keyboard.press("Space");
    await page.waitForTimeout(700);
    return true;
  }
  if (await choose(page)) return true;
  // The dock's first other answer by its key (1): it declines (Do not engage, Leave undefended); the first press arms it and the second sends it. A window whose first answer cannot go yet (Defend with no card chosen) takes the second.
  if (!mine) return false;
  // A pick among cards: the list shows the choices as rows, and the next step picks the first.
  const declines = /Leave undefended|Do not engage/.test(await dockOf(page));
  if (!declines && (await has(page, "sheet-list"))) {
    await page.locator('[data-testid="sheet-list"]').click({ timeout: 2000 }).catch(() => undefined);
    await page.waitForTimeout(700);
    return true;
  }
  for (const key of ["1", "1", "2", "2"]) {
    await page.keyboard.press(key);
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(500);
  return true;
}

/** Before the game is played: the host asks to resign (the app's own question, then the dock waits with Withdraw), the guest sees the request in the dock and keeps playing, and the guest's connection drops for the danger line. */
async function askAndKeepPlaying(hostPage: Page, guestPage: Page, app: App, say: (line: string) => void): Promise<void> {
  for (const page of [hostPage, guestPage]) {
    await page.waitForSelector('[data-testid="quest-advance"]', { timeout: 30000 }).catch(() => undefined);
    if (await has(page, "quest-advance")) await passGate(page);
  }
  await hostPage.waitForFunction(() => !/Catching up/.test(document.querySelector('[data-testid="dock"]')?.textContent ?? ""), undefined, { timeout: 30000 }).catch(() => undefined);
  await app.tap(hostPage, "table-menu");
  await app.shot(hostPage, "10-host-menu-online");
  await app.tap(hostPage, "resign-open");
  await app.shot(hostPage, "10a-host-resign-question");
  await app.tap(hostPage, "online-resign-sheet-confirm");
  await hostPage.waitForTimeout(1500);
  await app.shot(hostPage, "10b-host-resign-waiting");
  await guestPage.waitForSelector('[data-testid="online-resign-keep"]', { timeout: 20000 });
  await app.shot(guestPage, "11-guest-resign-request");
  await app.tap(guestPage, "online-resign-keep");
  await hostPage.waitForTimeout(1000);
  say(`resign kept: host dock ${await dockOf(hostPage)}`);
  const context = guestPage.context();
  await context.setOffline(true);
  await guestPage.waitForTimeout(6000);
  say(`guest status offline: ${(await guestPage.locator('[data-testid="online-status"]').innerText(SHORT).catch(() => "none")).trim()}`);
  await app.shot(guestPage, "16-guest-connection-dropped");
  // The host's table says the guest is away, and the peek banner shares the band: the small phone is the tight case.
  await hostPage.setViewportSize({ width: 667, height: 375 });
  await hostPage.locator('[data-testid="threat-1"]').click({ timeout: 3000 }).catch(() => undefined);
  await hostPage.waitForTimeout(1200);
  await app.shot(hostPage, "17-host-peek-and-status");
  await hostPage.keyboard.press("Escape");
  await hostPage.setViewportSize({ width: 844, height: 390 });
  await context.setOffline(false);
  await guestPage.waitForTimeout(8000);
}

export default async function (app: App, log?: { notice: (line: string) => void }): Promise<void> {
  const say = (line: string): void => (log ? log.notice(line) : console.log(line));
  const [host, guest] = seedLocalPlayers(["Aragorn", "Gimli"]) as [Player, Player];
  await signIn(app.context, app.base, host);
  const hostPage = await app.open("/standalone/briefing/a-shadow-of-the-past", { wait: "seats-online" });
  hostPage.on("dialog", (dialog) => void dialog.accept());
  await app.tap(hostPage, "seats-online");
  await app.shot(hostPage, "00-briefing-online");
  await app.tap(hostPage, "deck-pick-0-stealth-and-steadfastness");
  await app.tap(hostPage, "ringbearer-141001");
  await app.tap(hostPage, "difficulty-easy");
  await app.tap(hostPage, "online-open");
  await hostPage.waitForSelector('[data-testid="online-invite-link"]', { timeout: 30000 }).catch(async (error: unknown) => {
    say(`the table did not open: ${(await hostPage.locator("body").innerText(SHORT).catch(() => "")).replace(/\s+/g, " ").slice(0, 300)} ${JSON.stringify(app.problems(hostPage))}`);
    throw error;
  });
  const link = (await hostPage.locator('[data-testid="online-invite-link"]').innerText()).trim();
  say(`invite ${link}`);
  await app.shot(hostPage, "01-host-lobby");

  const second = await app.browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: "light" });
  await signIn(second, app.base, guest);
  const guestPage = await second.newPage();
  guestPage.on("dialog", (dialog) => void dialog.accept());
  await guestPage.goto(new URL(new URL(link).pathname, app.base).toString());
  await guestPage.waitForSelector('[data-testid="online-ready"]', { timeout: 30000 }).catch(async () => say(`guest lobby ids: ${(await app.testIds(guestPage)).join(" ")}`));
  await app.tap(guestPage, "deck-pick-0-wisdom-and-wizardry").catch(() => undefined);
  await app.tap(guestPage, "online-ready");
  await app.tap(hostPage, "online-ready");
  await app.shot(guestPage, "02-guest-lobby");
  await app.tap(hostPage, "online-deal");

  await hostPage.setViewportSize({ width: 844, height: 390 });
  await guestPage.setViewportSize({ width: 844, height: 390 });
  const pages = [["host", hostPage], ["guest", guestPage]] as const;
  await askAndKeepPlaying(hostPage, guestPage, app, say);
  const seen: Record<string, string> = {};
  let round = 0;
  let shotOwn = false;
  let shotOther = false;
  let idle = 0;
  let still = 0;
  for (let i = 0; i < 400 && round <= ROUNDS && idle < 8 && still < 25; i += 1) {
    let acted = false;
    let changed = false;
    for (const [who, page] of pages) {
      const dock = await dockOf(page);
      const bar = await barOf(page);
      if (who === "host" && /Refresh Resource Planning/.test(bar) && !/Refresh Resource Planning/.test(seen.hostBar ?? "")) round += 1;
      if (who === "host") seen.hostBar = bar;
      const key = `${bar} | ${dock}`;
      if (seen[who] !== key) { changed = true; seen[who] = key; say(`${i} ${who}: ${key.slice(0, 200)}`); }
      if ((await has(page, "key-hint-Space")) && !(await has(page, "quest-advance")) && !shotOwn) { shotOwn = true; await app.shot(page, "03-table-my-turn"); }
      if (!(await has(page, "key-hint-Space")) && !(await has(page, "quest-advance")) && /Waiting for/i.test(dock) && !shotOther) { shotOther = true; await app.shot(page, "04-table-other-decides"); }
      if (await step(page, /^(Player \d|You) ·/.test(dock))) acted = true;
    }
    if (!acted && i % 10 === 0) say(`idle ids host: ${(await app.testIds(hostPage)).join(" ")}`);
    if (i % 10 === 0) say(`iteration ${i}: round ${round}, acted ${acted}, notice host "${await hostPage.locator('[data-testid="online-notice"]').innerText(SHORT).catch(() => "")}"`);
    idle = acted ? 0 : idle + 1;
    still = changed ? 0 : still + 1;
    if (!acted) await hostPage.waitForTimeout(700);
  }
  if (idle >= 8 || still >= 25) {
    say(`idle: host ${await app.shot(hostPage, "idle-host")}, guest ${await app.shot(guestPage, "idle-guest")}`);
    say(`idle ids guest: ${(await app.testIds(guestPage)).join(" ")}`);
  }
  say(`reached round ${round}`);
  const tableUrl = (page: Page): string => page.url();
  // The game can end before the rounds are played (the players here pick without care): its outcome sheet then leads both pages to the result.
  const resultAt = /\/online\/result\//;
  const over = resultAt.test(hostPage.url()) || (await has(hostPage, "sheet-outcome"));
  await app.shot(hostPage, "05-host-table");
  say(`the game is ${over ? "over" : "on"}: host ${tableUrl(hostPage)}, guest ${tableUrl(guestPage)}`);

  // The other player's play area opens from their dial, and never their hand.
  if (!over) {
    await hostPage.locator('[data-testid="threat-1"]').click({ timeout: 3000 }).catch(() => undefined);
    await hostPage.waitForTimeout(800);
    await app.shot(hostPage, "06-host-other-play-area");
    await hostPage.keyboard.press("Escape");
  }

  // A reload of the guest's page returns into the table (or the outcome).
  await guestPage.reload();
  await guestPage.waitForSelector(over ? '[data-testid="online-result"]' : '[data-testid="dock"]', { timeout: 40000 });
  await guestPage.waitForTimeout(1500);
  say(`guest after reload: ${await barOf(guestPage)} | ${await dockOf(guestPage)} | ${guestPage.url()}`);
  await app.shot(guestPage, "07-guest-after-reload");

  // The status line: the guest goes away and the host's table says so.
  const guestUrl = guestPage.url();
  await guestPage.close();
  await hostPage.waitForTimeout(4000);
  say(`host status: ${(await hostPage.locator('[data-testid="online-status"]').innerText(SHORT).catch(() => "none")).trim()}`);
  await app.shot(hostPage, "08-host-status-away");
  const back = await second.newPage();
  back.on("dialog", (dialog) => void dialog.accept());
  await back.setViewportSize({ width: 844, height: 390 });
  await back.goto(guestUrl);
  await back.waitForSelector(over ? '[data-testid="online-result"]' : '[data-testid="dock"]', { timeout: 40000 }).catch(async (error: unknown) => {
    say(`the guest did not return: ${(await back.locator("body").innerText(SHORT).catch(() => "")).replace(/\s+/g, " ").slice(0, 300)} ${JSON.stringify(app.problems(back))}`);
    await app.shot(back, "debug-guest-return");
    throw error;
  });

  // The Scenarios tab lists the table with whose turn it is.
  await hostPage.goto(new URL("/scenarios", app.base).toString());
  await hostPage.waitForSelector('[data-testid="online-tables"]', { timeout: 40000 });
  await hostPage.waitForTimeout(2500);
  say(`online tables: ${(await hostPage.locator('[data-testid="online-tables"]').innerText(SHORT).catch(() => "")).replace(/\s+/g, " ")}`);
  await hostPage.setViewportSize({ width: 390, height: 844 });
  await app.shot(hostPage, "09-host-scenarios-list");
  await hostPage.setViewportSize({ width: 844, height: 390 });
  await hostPage.goto(new URL(new URL(link).pathname.replace("/online/", over ? "/online/result/" : "/online/table/"), app.base).toString());
  await hostPage.waitForSelector(over ? '[data-testid="online-result"]' : '[data-testid="dock"]', { timeout: 40000 });
  await hostPage.waitForTimeout(1500);

  // Resign needs the other player's OK: the host asks, the guest sees the proposal and agrees.
  if (!over) {
    // A table that opens shows the quest stage's screen first; Space passes it.
    for (const [who, page] of [["host", hostPage], ["guest", back]] as const) say(`${who} at the table: gate ${await has(page, "quest-advance")}; ${await barOf(page)} | ${await dockOf(page)}`);
    for (const page of [hostPage, back]) if (await has(page, "quest-advance")) await passGate(page);
    await hostPage.waitForTimeout(800);
    // The reopened table catches up with the room before a move can go.
    await hostPage.waitForFunction(() => !/Catching up/.test(document.querySelector('[data-testid="dock"]')?.textContent ?? ""), undefined, { timeout: 30000 });
    await app.tap(hostPage, "table-menu");
    await app.tap(hostPage, "resign-open");
    await app.shot(hostPage, "10a-host-resign-question");
    await app.tap(hostPage, "online-resign-sheet-confirm");
    await hostPage.waitForTimeout(1500);
    await app.shot(hostPage, "10-host-resign-asked");
    await back.waitForSelector('[data-testid="online-resign-agree"]', { timeout: 20000 });
    await app.shot(back, "11-guest-resign-proposal");
    // Agree is a second tap, as every dock answer that ends something is.
    await app.tap(back, "online-resign-agree");
    await app.tap(back, "online-resign-agree");
    await back.waitForTimeout(1500);
  }

  // The outcome sheet of each table leads to the result.
  for (const [who, page] of [["host", hostPage], ["guest", back]] as const) {
    if (!over) {
      await page.waitForSelector('[data-testid="sheet-outcome"]', { timeout: 30000 }).catch(async (error: unknown) => {
        say(`${who} has no outcome: ${await barOf(page)} | ${await dockOf(page)} | ${(await app.testIds(page)).join(" ")}`);
        await app.shot(page, `debug-${who}-no-outcome`);
        throw error;
      });
      await app.shot(page, `12-${who}-outcome`);
      await page.keyboard.press("Space");
    }
    await page.waitForSelector('[data-testid="online-result"]', { timeout: 30000 });
    await page.waitForTimeout(1500);
    say(`${who} result: ${(await page.locator('[data-testid="online-result"]').innerText(SHORT).catch(() => "")).replace(/\s+/g, " ")}`);
    await app.shot(page, `13-${who}-result`);
  }

  // Play again opens a new waiting room for the host and offers the guest a Join.
  await app.tap(hostPage, "online-result-again");
  await hostPage.waitForSelector('[data-testid="online-invite-link"]', { timeout: 30000 });
  await back.waitForSelector('[data-testid="online-again-join"]', { timeout: 30000 });
  await app.shot(back, "14-guest-again-offered");
  await app.tap(back, "online-again-join");
  await back.waitForSelector('[data-testid="online-ready"]', { timeout: 30000 });
  await app.shot(back, "15-guest-new-room");
  say("play again: the new waiting room holds both players");
  await second.close();
}
