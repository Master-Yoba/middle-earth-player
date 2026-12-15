// `pnpm browser run scripts/browser/online-signals.ts --base http://127.0.0.1:8099 --net --out <dir>`: live signals against the local servers (docs/development.md, Playing a table live). Two players deal a public table
// with Spectators on and a third player watches. The host's mouse sweeps the table until the guest's page shows a ring on the card (a hover mark, seen by the spectator too); a long press opens the card menu, and Point at this
// card shows the Point to the guest and to the spectator and takes it away after its time. The guest then prepares a commit while the host decides, and the app sends it when the host has answered. The run reports what each
// page shows and writes PNGs of the moments to `--out`.
import type { Page } from "playwright";

import type { App } from "./app.ts";
import { dockOf, has, passGate, signIn, startTable, step, SHORT, type Player, type Table } from "./online-live.ts";
import { seedLocalPlayers } from "../rooms/local-players.ts";

const WAIT = { timeout: 30000 };
const count = (page: Page, id: string): Promise<number> => page.locator(`[data-testid="${id}"]`).count();
const textOf = async (page: Page, id: string): Promise<string> => (await page.locator(`[data-testid="${id}"]`).first().innerText(SHORT).catch(() => "")).replace(/\s+/g, " ").trim();

async function settle(table: Table): Promise<void> {
  for (const page of [table.hostPage, table.guestPage]) {
    await page.waitForSelector('[data-testid="quest-advance"]', WAIT).catch(() => undefined);
    if (await has(page, "quest-advance")) await passGate(page);
    await page.waitForFunction(() => !/Catching up/.test(document.querySelector('[data-testid="dock"]')?.textContent ?? ""), undefined, { timeout: 30000 }).catch(() => undefined);
  }
}

/** The canvas point where `from`'s mouse makes `to` show a ring, found by moving over the table; null when none did. */
async function sweep(from: Page, to: Page, ring: string, rows: readonly number[], columns: readonly number[]): Promise<{ x: number; y: number } | null> {
  for (const y of rows) {
    for (const x of columns) {
      await from.mouse.move(x, y);
      await from.waitForTimeout(260);
      if ((await count(to, ring)) > 0) return { x, y };
    }
  }
  return null;
}

export default async function (app: App, log?: { notice: (line: string) => void }): Promise<void> {
  const say = (line: string): void => (log ? log.notice(line) : console.log(line));
  const table = await startTable(app, say, ["Aragorn", "Gimli"], { shots: false, host: "light", guest: "dark", spectators: true, public: true });
  const { hostPage, guestPage } = table;
  await settle(table);

  // The third player watches.
  const [grima] = seedLocalPlayers(["Grima"]) as [Player];
  const third = await app.browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: "light" });
  await signIn(third, app.base, grima);
  const watcher = await third.newPage();
  watcher.on("dialog", (dialog) => void dialog.accept());
  await watcher.goto(new URL("/online/public", app.base).toString());
  await watcher.locator('[data-testid="pictures-ask-play"]').click({ timeout: 1500 }).catch(() => undefined);
  await watcher.waitForSelector('[data-testid^="public-row-watch-"]', WAIT);
  await watcher.locator('[data-testid^="public-row-watch-"]').first().click({ timeout: 4000 });
  await watcher.setViewportSize({ width: 844, height: 390 });
  await watcher.waitForSelector('[data-testid="online-watching-mark"]', WAIT);
  await watcher.waitForTimeout(1500);
  if (await has(watcher, "quest-advance")) await passGate(watcher);
  say(`host dock "${await dockOf(hostPage)}" | guest dock "${await dockOf(guestPage)}"`);

  // 1. A hover mark: the host's mouse over a card of the table puts a ring and the host's name on it for the guest and the spectator.
  const rows = [250, 300, 200, 340, 150, 100];
  const columns = [60, 120, 180, 240, 300, 360, 420, 480, 540];
  const found = await sweep(hostPage, guestPage, "signal-ring", rows, columns);
  say(`hover mark found at ${JSON.stringify(found)}`);
  if (found) {
    await guestPage.waitForTimeout(400);
    say(`guest sees: ring ${await count(guestPage, "signal-ring")} chip "${await textOf(guestPage, "signal-chip")}"`);
    say(`spectator sees: ring ${await count(watcher, "signal-ring")} chip "${await textOf(watcher, "signal-chip")}"`);
    say(`host sees (own): ring ${await count(hostPage, "signal-ring")}`);
    await app.shot(guestPage, "01-signal-ring-guest");
    await app.shot(watcher, "02-signal-ring-spectator");
    await guestPage.setViewportSize({ width: 1280, height: 800 });
    await guestPage.waitForTimeout(1500);
    say(`desktop guest: ring ${await count(guestPage, "signal-ring")}`);
    await app.shot(guestPage, "02b-signal-ring-desktop");
    await guestPage.setViewportSize({ width: 844, height: 390 });
    await guestPage.waitForTimeout(800);
    await hostPage.mouse.move(700, 20);
    await guestPage.waitForTimeout(600);
    say(`after the host's mouse left: guest ring ${await count(guestPage, "signal-ring")}`);

    // 2. The card menu and Point.
    await hostPage.mouse.move(found.x, found.y);
    await hostPage.mouse.down({ button: "right" });
    await hostPage.mouse.up({ button: "right" });
    await hostPage.waitForSelector('[data-testid="card-menu"]', { timeout: 4000 }).catch(() => say("no card menu from a right click"));
    if (!(await has(hostPage, "card-menu"))) {
      await hostPage.mouse.down();
      await hostPage.waitForTimeout(900);
      await hostPage.mouse.up();
      await hostPage.waitForSelector('[data-testid="card-menu"]', { timeout: 4000 }).catch(() => say("no card menu from a long press"));
    }
    say(`menu rows: view ${await has(hostPage, "card-menu-view")} point ${await has(hostPage, "card-menu-point")} defend ${await has(hostPage, "card-menu-defend")}`);
    await app.shot(hostPage, "03-card-menu");
    await app.tap(hostPage, "card-menu-point");
    await guestPage.waitForSelector('[data-testid="signal-point-chip"]', { timeout: 6000 }).catch(() => say("no Point on the guest's page"));
    say(`guest Point: "${await textOf(guestPage, "signal-point-chip")}" | spectator Point: "${await textOf(watcher, "signal-point-chip")}"`);
    await app.shot(guestPage, "04-point-seen");
    await guestPage.waitForFunction(() => !document.querySelector('[data-testid="signal-point-chip"]'), undefined, { timeout: 9000 }).catch(() => say("the Point stayed"));
    say(`after its time: guest Point ${await count(guestPage, "signal-point-chip")}`);
  }

  // 3. A prepared answer: play to the quest commit, where one page decides and the other waits. The waiting page prepares a commit of a hero of its own; the app sends it when the other page has answered.
  const decides = async (page: Page): Promise<boolean> => /^(Player \d|You) ·/.test(await dockOf(page));
  let acting: Page | null = null;
  let waiting: Page | null = null;
  for (let i = 0; i < 40 && acting === null; i += 1) {
    for (const page of [hostPage, guestPage]) {
      const dock = await dockOf(page);
      if (/Commit|commit/.test(dock) && /^(Player \d|You) ·/.test(dock)) {
        acting = page;
        waiting = page === hostPage ? guestPage : hostPage;
        break;
      }
    }
    if (acting === null) for (const page of [hostPage, guestPage]) await step(page, await decides(page));
  }
  if (!acting || !waiting) return say(`no commit question reached: host "${await dockOf(hostPage)}" | guest "${await dockOf(guestPage)}"`);
  say(`acting dock "${await dockOf(acting)}" | waiting dock "${await dockOf(waiting)}"`);
  let prepared = false;
  for (const x of [100, 130, 160, 190, 220, 250, 280]) {
    await waiting.mouse.move(x, 275);
    await waiting.mouse.down({ button: "right" });
    await waiting.mouse.up({ button: "right" });
    await waiting.waitForSelector('[data-testid="card-menu"]', { timeout: 1500 }).catch(() => undefined);
    if (await has(waiting, "card-menu-commit")) {
      await waiting.waitForTimeout(900);
      say(`own character menu at ${x}: defend ${await has(waiting, "card-menu-defend")} commit ${await has(waiting, "card-menu-commit")}`);
      await app.shot(waiting, "06-prepare-menu");
      await app.tap(waiting, "card-menu-commit");
      prepared = true;
      break;
    }
    await waiting.keyboard.press("Escape");
    await waiting.mouse.click(700, 30).catch(() => undefined);
    await waiting.waitForTimeout(300);
  }
  if (!prepared) return say(`no own character found: ${await dockOf(waiting)}`);
  await waiting.waitForTimeout(800);
  say(`prepared: mark ${await count(waiting, "signal-prepared")} | dock "${await dockOf(waiting)}"`);
  await app.shot(waiting, "07-prepared");
  say(`the other player sees no prepared mark: ${await count(acting, "signal-prepared")} | acting dock "${await dockOf(acting)}"`);
  // The acting page answers; the waiting page's prepared commit goes by itself when its question comes.
  for (let i = 0; i < 6 && (await count(waiting, "signal-prepared")) > 0; i += 1) {
    await step(acting, await decides(acting));
    await waiting.waitForTimeout(900);
  }
  say(`after the answer: prepared mark ${await count(waiting, "signal-prepared")} | line "${await textOf(waiting, "signal-line")}" | waiting dock "${await dockOf(waiting)}"`);
  await app.shot(waiting, "08-prepared-sent");
  await app.shot(watcher, "09-spectator-late");
}
