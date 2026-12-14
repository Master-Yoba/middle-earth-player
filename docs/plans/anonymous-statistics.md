# Plan: anonymous statistics

Not built. The app sends nothing about a game today, and `PRIVACY.md`, `SECURITY.md` and the README say it has no analytics. This plan adds one anonymous report for each game that ends, from a device whose player turned it on, and a public page of the totals: games played, active devices, heroes used, hero and quest win rates, rounds for each quest. No rule of play, save, golden or `data/` file changes.

Sections 1 to 7 are run by `orchestrator` in order. Section 1 is pure and has no network; nothing a player can see changes before section 4.

## Decisions

The first four are the user's to confirm before section 1 starts. Each has the agent's recommendation of 2026-12-14, and the plan is written for it.

- **Opt-in or opt-out.** Recommended: off by default, with one ask. The project's public promise is "no analytics", and a report that leaves the device without a yes breaks it for every player who installed on that promise. Opt-out gives more data and a less biased sample (the players who say yes are the keener ones), and is the alternative.
- **What "unique users" means.** Recommended: active devices, counted with no identifier. The app has no user without a sign-in, and a random install id that goes with every report is a pseudonym that ties all of a device's games together. In place of one, the device remembers the last month it reported in, and a report carries two flags: first report of this device, first report of this device this month. The server adds them up. A reinstall or a cleared browser counts as a new device, and the page says "devices", not "users".
- **Which games.** Recommended: only games that end after the player turned reports on. The runs already in History stay on the device.
- **Who sees the totals.** Recommended: everyone, on a page of the web site (`/stats`), with no in-app screen in this plan. An in-app view would make a request of its own for players who never turned reports on.
- **Rows, not counters.** The server keeps one row for each game, with no account, device or address. Counters alone cannot answer "these three heroes together" or a question asked later, and a row lets the server refuse a game it already has.
- **A Worker of its own.** `stats/`, a fourth Worker beside `webapp/`, `discord/` and `accounts/`, at `stats.ringsplayer.app`, with its own D1 database. The policy says a signed-out app makes no request to the account server, and that stays true. It imports nothing from `src/`.
- **No sign-in.** A report never carries a session token, and the stats Worker cannot read the accounts database, so a game cannot be tied to an account even for a signed-in player.
- **A small cell is not shown.** The page shows a win rate or an average only for a hero, a quest or a pair with at least a floor of games (one constant in `stats/limits.ts`), so a rare line-up cannot point to one player.
- **A false report cannot be stopped, only bounded.** The endpoint has no sign-in, so anyone can post to it. The Worker checks every field against the app's own lists, Cloudflare's rate rule bounds one address, and the page says the numbers are what devices reported.

## What a report holds

One report for one run (`runs`, `docs/architecture.md`, Run facts). Every field is an id from the app's own lists or a small number; there is no free text.

| Field | From | Note |
| --- | --- | --- |
| `run` | SHA-256 of the run's id | The server's key, so a retry or the same save on two devices counts once. The run id is random and names nothing outside the device. |
| `scenarioId`, `kind` | the run | Campaign or standalone: a campaign's boons and burdens move the win rate. |
| `difficulty`, `modeCard` | `setup` | |
| `heroes` | the run | Card codes for each seat. The seat count is its length. |
| `prebuilt` | `setup` | For each seat, whether the deck is a pre-built one. No deck id, no card list, no pack list. |
| `result`, `lossCause` | the run | |
| `rounds`, `score`, `threats` | the run | |
| `minutes` | `activeMs` | Rounded to five minutes. |
| `day` | `endedAt` | The UTC date only. The server refuses a future date and stores its own month of arrival beside it. |
| `client`, `appVersion`, `engineVersion` | the build | Phone, web or desktop. |
| `firstEver`, `firstThisMonth` | the device's record | The two flags of Decisions. |

Not sent: the deck, notes, names, the save or campaign id, the intents, the seed, `play` facts, a device model, a locale or a time of day. A run that was back-filled or has no `setup` sends nothing. A development build and a game with Bug report tools on send nothing.

## 1. The report and its lists

- `src/campaign/stats/report.ts`: `reportOf(run, device)` builds the body above from a run row or returns null for a run that sends nothing, and a Zod schema the client and the tests share. Pure, with its test.
- `stats/ids.generated.ts`: the scenario ids, hero codes, loss causes, difficulties and mode cards the Worker accepts, written by `pnpm data build` as `accounts/share-ids.generated.ts` is, so `pnpm data check` holds it.
- A table `run_reports` in `user.db` (a migration under `drizzle/`): the run id and the time its report was accepted. It goes with a backup and the online save, so a restored device does not send a game again.
- The device's record (on or off, whether the ask was answered, the last month reported, whether any report was ever sent) lives outside `user.db`, where the account's record lives (`docs/architecture.md`, The app's half of an account), so a backup never carries one device's choice to another.

## 2. The stats Worker

- `stats/worker.ts`, `routes-report.ts`, `routes-totals.ts`, `store.ts`, `limits.ts`, `wrangler.toml`, `migrations/`. Request logs off, as in `accounts/wrangler.toml`.
- `POST /report` takes up to a batch of reports (the cap is in `limits.ts`). It validates each against the generated lists and plausible bounds (rounds, threat, score, hero count for a seat, a day not in the future and not before the first release), inserts with the run's hash as the key and ignores one it has. It answers which hashes it now holds, so the client marks them. It stores no address, user agent or header.
- Tables: `games` (one row a report, the flags left out), `game_heroes` (hash, seat, code, for the hero queries) and `devices` (month, new devices, active devices: two counters the flags add to, never a row for a device).
- `GET /totals` answers one JSON document built by a scheduled job once a day into a `totals` row, so a read costs no query over `games`: games by month, by client and by seat count; active and new devices by month; for each scenario, games, wins, the rounds' median and quartiles for wins and for losses, by difficulty; for each hero, games and wins, in all and by seat count; the most played hero line-ups. A cell under the floor is left out. Cached for a day.
- CORS allows the web app's origin and the desktop app's, as `accounts/cors.ts` does. A Cloudflare rate rule covers `/report`; `PRIVACY.md` says what its events hold, as it does for the sign-in routes.
- Tests on the Worker with the D1 test kit pattern of `accounts/test-kit.ts`: a duplicate, an unknown id, an over-long batch, a future day, the floor, the flags' counters.

## 3. Sending

- `src/screens/stats/`: `host.ts` (the address and `STATS_SERVER_LIVE`, false until section 7), `api.ts`, `queue.ts`, `device-record.ts` and its `.native` variant. A containment test like `scripts/checks/account-contained.test.ts` keeps the address and the module in this folder.
- A run is queued when it is written (`pending-runs.ts` already defers the run writes). The queue is flushed after the first paint of the next screen, when the app leaves the foreground and when it opens, at most once in a set interval, in one batch. A failed request leaves the queue as it is; nothing is shown and no tap waits for it (`.claude/rules/code-standards.md`, Rendering the table and screens).
- An Undo that takes a finished game back removes its queued report. One already sent stays on the server: the hash of a game that ends again is the same, so it is not counted twice, and its first result stands.
- With reports off, with `STATS_SERVER_LIVE` false, or in a development build, no listener, timer or request exists.
- `desktop/policy.ts` allows exactly `POST https://stats.ringsplayer.app/report`, with its test; the web app's CSP (`scripts/webapp/site.ts`) adds the host to `connect-src`.

## 4. The ask and the setting

- Settings gets a row, Share anonymous statistics, with a page that lists what a report holds and what it never holds, in the words of the table above, and a link to the public page. Settings search finds it.
- One ask, after the first game that ends on a build with this feature, on the outcome screen's way out and never over the table: what is sent, that it is off until the player says yes, and Yes and No with the same weight. No answer is asked for twice. The first-launch pictures sheet is the pattern.
- The switch takes effect at once: off drops the queue. Reports already on the server cannot be found again to delete, because nothing ties them to the device, and the page says so.
- `designer` writes the row, the page and the sheet into `docs/design-system.md`; `ux` reviews them; `pnpm browser shot` shows each before the section is reported done.

## 5. The public page

- `/stats` on the web site (`webapp/routes.ts`, `scripts/webapp/site.ts`): a static page that reads `GET /totals` and draws it with the site's own styles and no chart library from another host. It works for a visitor who never opened the app and sets no cookie.
- Tables first (quests by win rate, heroes by games and by win rate, both sortable, each with its sample size), then two charts: games by month, and the rounds of each quest as a box for wins and for losses. Every rate shows its count, and the page states the floor, that the players chose to report, and that the figures are not checked.
- The README links it. The Discord bot gets no command in this plan.

## 6. The promises

Done in the same change as section 3, since that is the change that first sends something (`.claude/rules/code-standards.md`, Making a change).

- `PRIVACY.md`: the opening paragraph, a new section for the statistics (what a report holds, that it is off until turned on, the Worker, Cloudflare, that a sent report cannot be deleted), Network connections (a seventh kind) and Children. `SECURITY.md` (Network) and the README's "No tracking" tile say "no analytics unless you turn the anonymous statistics on" in their own words.
- `scripts/checks/privacy-policy.test.ts` reads the floor, the batch cap and the send interval from `stats/limits.ts` and the client, and fails when the policy lists a field the report schema does not hold or misses one it does.
- `docs/brief.md` (Persistence and shipping) states the rule: what may be sent, only with a yes. `docs/architecture.md` gets a Statistics section beside Accounts; `docs/development.md` and `docs/releasing.md` get the Worker's deploy beside the account server's.
- `docs/phases/STATUS.md`, Standing decisions: one line for the user's answers to the first four decisions, with the date.

## 7. Going live

- The user creates the D1 database and the route; the change that puts their ids in `stats/wrangler.toml` sets `STATS_SERVER_LIVE` to true, and a check like `scripts/checks/account-live.test.ts` holds the two together.
- `release.yml` deploys the Worker before the web app, as it does the account server (`docs/releasing.md`, Account server). A test target on a workers.dev name comes first, with its own database.
- The release that carries it has a `Notes:` line in its commit: the app can now share anonymous statistics, and it is off until the player turns it on.

## Exit

- `pnpm test`, `pnpm lint`, `pnpm typecheck` and `pnpm data check` are green; `pnpm test phone-bundle` and `pnpm desktop smoke` pass.
- With reports off, a traced session (`pnpm browser run`) of a whole game makes no request to the stats host. With them on, one game makes one `POST /report`, and a second flush makes none.
- The Worker's tests cover each refusal of section 2, and the page's figures for a seeded database match a hand count.
- This plan is deleted by the change that completes section 7.
