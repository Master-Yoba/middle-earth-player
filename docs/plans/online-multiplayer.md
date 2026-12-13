# Plan: online multiplayer

Two players play one standalone scenario from two devices, each on one seat of the two-seat engine. A small server puts their intents in order; each device runs the reducer. Nothing is built. The app today is for one human and has no server in the play loop (`docs/brief.md`, Product and Non-goals; `docs/architecture.md`, Processes), so section 1 changes those lines before any code.

Sections 1 to 15 are run by `orchestrator` in order. Section 8 ends the first playable step: a private table by invite link. Each later section adds one thing to it.

## Decisions

The user agreed these on 2026-12-13.

### Product

- **Online play joins the product.** Two players first, on the engine's two seats. Standalone scenarios first (`docs/brief.md`, Standalone play).
- **A player signs in to open or join a table**, with the account the online save uses (`docs/architecture.md`, Accounts). The sign-in sheet opens where the player needs it: on the briefing's Online choice, on a table in the lobby, on an invite link. It returns the player to the same place.
- **Public and private tables.** The host opens a table as public or private. A lobby lists the public tables. A private table has an invite link. No automatic queue.
- **Text chat** in the lobby and at a table. The community moderates itself, with the tools of section 10.
- **A public table can be announced on the project's Discord server**, when the host allows it.
- **A profile is permitted**, and is a separate task. This plan only prepares for it (section 5). Friends stay a non-goal.
- **The app does not go into an official store.**

### Architecture

- **A relay server, with the engine on each client.** A Durable Object for each room orders the intents and stores the log. The server runs no rules and is not deployed when a rule changes.
- **Hidden cards are not protected.** Each device holds the seed and the whole state. The table hides what the rules hide; a changed client could read it. In a cooperative game that player spoils only their own table.
- **Cloudflare, in a Worker of its own** beside `accounts/`, `webapp/` and `discord/`, written in TypeScript. It imports nothing from `src/`. Section 4 measures it before the choice is final.
- **No framework and no peer-to-peer.** The reducer already does what boardgame.io, Colyseus and Nakama offer. WebRTC needs a native module and a TURN server.
- **A room pins the engine and catalog versions** (`ENGINE_VERSION`, `CATALOG_VERSION`). A client on another version cannot join and is told to update.
- **The server picks the seed.**
- **Each client sends the table digest** (`src/campaign/digest.ts`) after each intent, and the server compares the two.

### Play

- **A player's own move shows at once**, before the server answers.
- **A player sees what the other does as it happens**: the card under the pointer or a resting finger, each pick, a drag, an armed button.
- **A player can prepare an answer** while the other decides.
- **A difference between the two devices repairs itself.**
- **A player comes back to the table with no dialog** after the app was in the background.
- **No move is sent while the device is disconnected.**
- **Undo is a message in the log.**
- **Open hands and Spectators are options of a table**, set when the host opens it and changeable from the table menu during the game.
- **A Discord reminder is sent only by a player**, never by a timer.
- **A player who leaves can give the seat to the other**, who goes on as a two-handed game on one device.
- **An online game is in each player's History and earns feats** as a two-handed game does.
- **Phones get engine updates over the air.**

### Recommended by the agent

Numbers and rules the agent proposed. The user agreed the room limits, the undo rule and the chat storage; the others stand until the user changes them.

- **Limits of a room:** 4 KB for one message, 20 messages a second from one connection, 5,000 intents in a log, and deletion after 30 days with no move.
- **Undo:** a player takes back only their own last intent, only when it showed nothing hidden (`showedHidden`, `src/rules/engine/undo.ts`), and only before the other player has moved.
- **A change of a table option during the game:** either player proposes it. A change that shows more (Open hands on, Spectators on) needs the other player's OK. A change that shows less applies at once.
- **Spectators:** eight at most. The host can remove one. A spectator sees the hands only while Open hands is on.
- **Reminder:** one in ten minutes for each table, and only to a player who turned on Let players remind me on Discord.
- **Lobby chat is not stored:** the lobby keeps the last messages in memory. Table chat is deleted with its room.

## What the plan rests on

Measured on a development machine with a scratch script, on golden games and the `duo` and `sea-duo` fixtures:

- A golden game of 145 intents replays in about 250 ms. One `reduce` call has a median of 0.4 to 5 ms and a 95th percentile of 4 to 14 ms.
- One intent is 30 to 200 bytes of JSON. A table state without its undo history is 25 to 40 KB, 2 to 3 KB compressed.
- An intent names no sender (`PlayerIntent`, `src/rules/core/intents.ts`); the engine reads `activeSeat`.
- The engine sorts ids with `localeCompare` in several places. Its result can differ between Hermes on a phone and V8 in a browser.

Read online, 2026-12-12:

- DragnCards holds a room's state in one server process and sends all of it to every client; it protects no hidden card and enforces no rule (https://github.com/seastan/dragncards).
- The tables that enforce rules for a competitive game (Jinteki.net, XMage, the Throneteki family) run the engine on the server and send each player a view. A cooperative game does not need that.
- A Durable Object can hibernate with its WebSockets open and costs nothing while it sleeps; an incoming message counts as a twentieth of a request (https://developers.cloudflare.com/durable-objects/platform/pricing/). For about 100 players at once the estimate is 0 to 5 dollars a month.
- A Durable Object lives in one place, and a request from far away is forwarded to it (https://developers.cloudflare.com/durable-objects/reference/data-location/).

## Risks the user accepted

- **Legal.** Asmodee's policy forbids online versions of its games and its content in apps (https://www.zmangames.com/ip-policy/). DragnCards and Jinteki.net stay online by tolerance; neither has permission. A hosted service is easier to see than an offline app.
- **Two versions.** The web app updates at once and a phone does not. Until section 15 is built, a phone player cannot join a web player after a release until the phone has the new build.

## Not verified

- The time from a tap on one device to the move on the other, through a Durable Object. Section 4 measures it.
- The most WebSockets one Durable Object holds. It bounds the lobby and the spectators.
- Whether `expo-updates` works in the unsigned iOS build, and whether an invite link opens the app on it.
- When Discord lets a bot send a member a direct message.
- The cost of the live signals of section 11. They keep a room awake; the estimate is 0.006 dollars for each room-hour past about 870 room-hours a month.

## 1. Product lines

Not built. The docs say what the product now is, before any code.

- `docs/brief.md`, Product: online play for two players, each on one seat; the sign-in also opens and joins a table; no store listing.
- `docs/brief.md`, Non-goals: a server orders the intents of an online game and runs no rule; a profile is no longer a non-goal; friends, Patreon, a password and an email sign-in stay.
- `docs/architecture.md`: the opening paragraph, Processes and State say where an online game's intents go and who writes its state.
- `docs/phases/STATUS.md`, Standing decisions: the decisions above that bind later work.

Exit: the docs tests pass, and no doc says the app has no server in the play loop.

## 2. The same result on every runtime

Not built. Two devices that reduce the same log must reach the same state.

- Replace each `localeCompare` in `src/rules` with a plain comparison that gives the order the goldens have today. A change that moves a golden is a rule change and follows `.claude/rules/code-standards.md` (State and caches).
- A lint rule or a test refuses `localeCompare`, `Intl`, the clock and `Math.random` in `src/rules` and `src/effects`.
- A check reduces a few goldens on Hermes and compares each `tableDigest` with the one Node gives.

Exit: every golden is unchanged, and the Hermes digests match.

## 3. Sender rule and checked intents

Not built. The server puts a seat on each intent; each client decides whether that seat may send it.

- One engine function says which seat may send a given intent in the open window. Its cases: a window for one seat, an action window either seat may use, and an intent whose card names its owner.
- `reduce` takes the sender when the game is online and refuses an intent from the wrong seat with a reason. A local game passes none and plays as today.
- A Zod schema checks the shape of an intent that came over the network before `reduce` sees it.
- The random-intent smoke (`pnpm test encounter`) also sends malformed intents and intents from the wrong seat; `reduce` must refuse each and never throw or stall.

Exit: the new tests pass, and every golden and fixture is unchanged.

## 4. Latency prototype

Not built. A throwaway relay on a Durable Object and a scratch page that sends a message and shows it on a second device.

- Measure the time from a tap on one device to the message on the other: phone to browser, both in one region, and across two regions.
- Measure the time to wake a hibernated object.
- If two players in one region wait more than about 200 ms, measure a Node WebSocket server on a small VM with the same messages.

Exit: the numbers are in the commit body (`Measure:`), and the Architecture decision on the host is confirmed or changed here. The prototype is not committed.

## 5. Account server: name, public id, rules, blocks and bans

Not built. A lobby and a chat need a name; a profile will need an id.

- **Display name.** The player picks it at the first online action and can change it. The server stores it and deletes it with the account.
- **Public player id.** A random id for each account, which is neither the account id nor the provider's id. Every message that names a player carries it with the display name.
- **Rules.** The player accepts a short text before the first chat message; the server keeps the time.
- **Blocks.** A player's list of public ids. The room and the lobby read it.
- **Bans.** The owner bans an account; a banned account cannot connect to a room or the lobby.
- **Seat check.** A route the room server calls through a service binding: a session token in, the account's public id, display name and ban state out.

`PRIVACY.md` says what the server now stores. Exit: the account server's tests cover each route, and the test target is deployed.

## 6. Room server

Not built. A new Worker, `rooms/`, with one Durable Object class for a room.

- **Open.** A signed-in player opens a room with the scenario, the difficulty, the engine and catalog versions, public or private, and the table options. The object picks the seed and a room code.
- **Join.** The WebSocket carries the session token. The object checks it with the account server and keeps a seat list: which public id holds which seat. A third connection is a spectator when the option allows it, and is refused otherwise.
- **Deal.** Each seat sends its deck. When both are ready the host deals, and the object sends both decks and the seed to every connection.
- **Intents.** A client sends an intent with the sequence number it was made on. The object accepts it only on the current number, stamps it with the sender's seat and the next number, stores it and sends it to everyone. It refuses an intent from a spectator. It never reads the intent.
- **Digests.** Each client sends its digest for each sequence number. The object compares the two and tells both when they differ (section 7 repairs it).
- **Signals.** Messages that are not stored and not ordered: live signals, chat, option proposals. The object passes them on.
- **Resume.** A client names the last sequence number it has and gets the rest.
- **Limits and lifetime.** The limits of Decisions; an alarm deletes the room after 30 days with no move.
- **Storage.** The log is in the object's SQLite storage, so a hibernated object loses nothing.

Exit: the Worker's tests play a scripted two-client game through a local object, with a drop and a resume, a wrong version, a third connection and each limit.

## 7. Online session in the app

Not built. A session module beside `src/campaign/session.ts` that plays one game against a room.

- **Own move at once.** The session reduces the player's intent and shows it, then sends it. When the server orders another intent first, the session goes back to the last confirmed state and applies both in the server's order. States are never changed after the reducer returns them, so the confirmed state is kept by reference.
- **The other player's move.** Checked by the schema and the sender rule, reduced, and shown with its steps as the table shows any intent.
- **Repair.** When the digests differ, the client the server names sends its state, and the other takes it and goes on. The session records that it happened.
- **Resume.** On return from the background the session connects again, takes the missing intents and shows the table, with no dialog. While it is disconnected it sends nothing and the dock says so.
- **Undo.** The undo rule of Decisions, sent as a message the server orders like an intent.
- **Save.** Each accepted intent is written as a standalone game's is (`docs/architecture.md`, Persistence), so a relaunch replays the local log and asks the room only for what is missing.
- **Another version.** A room on another engine or catalog version is not opened; the app says which side must update.

Exit: a test plays two sessions against a room double through a conflict in an action window, a drop, an undo and a forced difference. The compiler test stays at zero bailouts.

## 8. A private table, from briefing to result

Not built. The first step two people can play.

- **Briefing.** The standalone briefing's seat choice gains Online beside True solo and Two-handed (`docs/brief.md`, Screens). With Online the host picks the difficulty, one deck, public or private and the table options, then Open table.
- **Sign-in sheet.** A signed-out player gets it here, then returns to the briefing with every choice kept. The first time, the display name and the rules of section 5.
- **Waiting room.** Each seat with its name, heroes, starting threat and Ready. The guest picks a deck there. The loadout check runs on both decks together and names the card. The invite link, with Copy and Share; Close table for the host. The host deals when both are ready.
- **Invite link.** An address of the web app, so a guest with no installed app plays in the browser. On a phone with the app it opens the app.
- **Table.** The player's own seat and hand. The other seat's dial opens that play area, as the peek does in two-handed play, and never the hand. While the other player decides, the dock names the player and the decision.
- **Scenarios tab.** An Online tables section at the head: the games in progress, each with Your turn or Waiting for and the other player's name.
- **Result.** The outcome screen for both. Play again opens a new waiting room with the same players. The game is written to each player's History and judged for feats as a two-handed game.
- **A name is one control.** Wherever another player's name shows, a tap opens a sheet with Block and Report. The profile task replaces the sheet.

`docs/brief.md` (Screens), `docs/architecture.md` and `docs/design-system.md` describe the new screens. Exit: two browsers play a scenario to its result through `pnpm browser run`, and `ux` has reviewed the screens.

## 9. Lobby and public tables

Not built.

- One lobby object holds the public tables, who is in the lobby, and the lobby chat.
- A row shows the scenario, the difficulty, the host's name and heroes, the free seat, the table options, and Update to join when the versions differ.
- A room tells the lobby when it opens, fills, starts and closes.
- **Announce on Discord.** When the host allows it, the bot posts the open table in a channel of the project's server, through the account server as a feat post goes today, and removes the post when the table fills or closes.

Exit: tests cover a table through each state in the lobby, and a browser shot shows the list.

## 10. Chat and moderation

Not built.

- **Chat.** Text only: no pictures, and no link that opens. A length limit for a message and a rate limit for an account. Table chat is deleted with its room; lobby chat is kept in memory only.
- **Block.** A blocked player's messages are not shown, and that player's tables are not listed.
- **Report.** A report sends the message, the two public ids and the room to a moderators' channel on Discord.
- **Ban.** The owner's command in Discord bans an account (section 5).

`PRIVACY.md` says what a chat message is, who reads it and how long it lasts. Exit: tests cover the limits, a block, a report and a ban.

## 11. Live signals and Point

Not built.

- A client sends, about ten times a second and only while something changes: the card under the mouse pointer, the card under a resting finger, each card picked or put back, a card in a drag with its place, the card open large, the armed button.
- The other device shows each with the player's mark and moves a dragged card smoothly between samples.
- For a card in the hand, the signal names only its place in the hand, unless Open hands is on.
- **Point.** A long press offers Point; the card flashes on the other device with the player's name.
- **Prepared answer.** While the other player decides, the player picks a commit or a defender; the session sends it when the window opens, if it is still legal.

Signals follow `.claude/rules/code-standards.md` (Rendering the table and screens): they reach the canvas through shared values and re-render no scene. Exit: a two-browser script shows a drag and a pick on the other device, and the table's frame time with signals on is measured and reported.

## 12. Table options: Open hands and Spectators

Not built.

- **Open hands.** Off: a player sees the other's heroes before the deal and never the hand. On: each player reads the other's whole deck in the waiting room and the hand at the table. The engine does not change; the option is what the table shows.
- **Spectators.** A signed-in player joins with Watch in the lobby or with the invite link. A spectator sees the table and the live signals, uses the table chat, and sends no move.
- **A change during the game** follows the rule in Decisions. The lobby row shows both options.

Exit: tests cover each option at opening and a proposed change both ways, and a spectator's intent is refused by the server.

## 13. Remind on Discord

Not built.

- While a player waits for the other, the table has a Remind on Discord button.
- A tap has the bot send the other player one direct message: the scenario, the sender's name and the table's link.
- The button shows only when the other player has linked Discord and turned on Let players remind me on Discord (Settings).
- The limit of Decisions applies. Nothing is sent by a timer.

`PRIVACY.md` gains the message. Exit: tests cover the switch, the limit and a player with no linked Discord.

## 14. Leaving a table and giving the seat

Not built.

- A table stays open for the room's lifetime. The other player sees who left and can wait or leave.
- A player who leaves can give the seat to the other player. That player's device then holds both seats, and the game goes on as a two-handed standalone game with no room.
- A host who closes a table before the deal removes it.

Exit: a test gives a seat mid-game and plays the game on to its result on one device.

## 15. Engine updates over the air for phones

Not built. `expo-updates` brings a phone the new engine, records and catalog at launch, so a phone and the web app are on one version soon after a release.

- Decide who serves the updates: Expo's service or the project's own Cloudflare bucket.
- The update check is a new request: `PRIVACY.md` and the Update check section of `docs/architecture.md` say so, and Settings can turn it off.
- An open local game crosses the update as it crosses an app update today (`docs/architecture.md`, Open games across an update).
- `docs/releasing.md` says how a release publishes the update.

Exit: a phone on the last release takes the update and joins a table the web app opened.

## Not in this plan

- Three and four players. `seatCount` is 1 or 2 and `seats` is a pair; more seats is an engine task of its own.
- Campaign play online. A campaign save lives on one device and needs an owner rule first.
- The profile screen and what it shows; friends.
- An automatic queue.
- Push notifications.
- An engine on the server, and with it protected hidden cards.
