# Handover: review of the online multiplayer plan

A review of `docs/plans/online-multiplayer.md` for the faults that online turn-based games usually have. It is for the user and for the session that revises the plan. Each point gives what the plan says, what the code or the platform does, and a change. Delete this file when the plan holds its points.

The code facts were read on 2026-12-13 on the plan's branch. The platform facts (Cloudflare, Apple, Expo, the law) are from general knowledge and were not read again: each is marked "to confirm".

## Decisions that go back to the user

These points reopen something the plan records as agreed, so an orchestrator cannot settle them.

1. **The version pin** (Blocker 1): a room on a pinned version does not survive the project's release rate.
2. **Repair by copying a state** (Blockers 2 and 3): the check that starts it misses most differences, and the copy breaks the save model.
3. **A move shown before the server answers** (Blocker 4): the engine allows one sender at a time today, so the conflict the plan designs for does not exist unless the engine changes.
4. **Text chat between strangers** (Chat, names and the law, point 1): it brings duties the plan does not name.
5. **Section 15 last** (Install, links and updates, point 2): until it is built a phone and the web app share a version only for hours.

## What holds

- The reducer reads no clock and no random source. The seed and its cursor are in the state and move only inside `reduce` (`src/rules/core/seed.ts`).
- Every window that waits for one player names its seat, a Pass is per seat, and a refused intent returns the same state object. The sender rule of section 3 has what it needs.
- The plan found the `localeCompare` fault itself. It is worse than the plan says (Tests, point 2).
- A save already holds a digest for each intent, a checkpoint of the table and a way to start a game from a state in place of the deal (`docs/architecture.md`, Open game rows). Blockers 1 and 3 reuse them.
- No peer-to-peer, no framework, hidden cards stated as not protected: each is a clear trade for a cooperative game.

## Blockers

### 1. A pinned room dies at the next release

The plan: a room pins `ENGINE_VERSION` and `CATALOG_VERSION`, lasts 30 days, and a client on another version "is told to update".

The facts: `ENGINE_VERSION` moved fifteen times from 2026-12-09 to 2026-12-12. There were 30 releases in the nine days to 2026-12-12, and each one deploys the web app. `CATALOG_VERSION` moves when any card is added. A web player cannot go back to an older build, so a web player is always newer than the room after a release and cannot "update".

The result: a table two web players leave in the evening is closed to both the next day. A phone and a web player share a version for a few hours after each release.

The change:
- Pin the engine version and the game's `world` hash, not the catalog version. `world` exists so that an unrelated card never reaches an open game (`docs/brief.md`, Persistence and shipping).
- Say how a room crosses an update. A local game already does: a checked replay against its digests, then a new stamp, or Continue and Restart when a move does not match. A room needs the same with two people: it takes the new stamp when each seated player has replayed the log on the new version and the digests match, and it needs a rule for a mismatch (both go on from the last matching move, or the table closes).
- Say what a player sees while the other is on an older version: "Waiting for <name> to update", not a closed table.
- Decide this before section 6. The room's storage depends on it.

### 2. The digest misses most differences

The plan: each client sends `tableDigest` after each intent, and the server compares them.

The facts: `tableDigest` is a 32-bit hash of a chosen view: each card's code, zone, face, tokens, host and controller, each threat, the phase, the round, the stage, and the window's kind and seat (`src/campaign/digest.ts`). It leaves out the order of every deck and hand, the seed cursor, the modifiers, the stack and the flags. It was made to tell whether an update changed a game, and leaving fields out is correct for that.

The result: two devices with different deck orders, or with one modifier missing, send equal digests. The difference shows turns later as two different cards drawn, and the repair then copies a state that was wrong for a long time.

The change: an online digest over the whole stored state (`storedState`, `src/rules/engine/state-version.ts`), with a hash wider than 32 bits. Section 4 measures its cost on a phone.

### 3. Repair makes the log untrue

The plan: when the digests differ, "the client the server names sends its state, and the other takes it".

The faults:
- Neither state is known to be right. The server picks one by name.
- The state is 25 to 40 KB from another player's device and goes straight into the session. The plan checks intents with a schema and says nothing of a state.
- The message limit is 4 KB.
- After the copy the log does not give the state. A relaunch replays the log (section 7, Save), a spectator who joins replays it, and the play facts fold over a replay. Each one reaches the difference again.

The change:
- Run the copied state through `checkState` and start the game from it as a rebased game does (`ActiveScenario.from`). The room stores that state with its sequence number, and every later join and resume starts from it.
- Mark the run as History marks a rebased one. Such a run has no play facts, so it earns fewer feats: say so in the plan.
- A difference is an engine fault. Send the log and both digests where the developer reads them (Scope and order, point 3).
- A second difference in one game stops the table with a message. It does not repair again.

### 4. Only one seat may send today

The plan: section 3 names "an action window either seat may use". Section 7 rolls a shown move back "when the server orders another intent first", and its exit tests "a conflict in an action window".

The facts: no intent names a seat, and every intent acts as `activeSeat`. In an action window the engine asks one seat, and the other acts only after that seat's Pass (`src/rules/windows/pass.ts`, `src/rules/engine/legal.ts`). So no two intents can conflict today. To let either seat act, `reduce` must take an intent for a seat that is not active. That is an engine change with its own goldens, and about 65 files read `activeSeat`. The plan gives it one bullet.

Sections 6 and 7 also disagree. The room "accepts it only on the current number", so the later intent is refused. The session "applies both in the server's order".

The change:
- First step: only the active seat sends. A shown move then needs no roll-back, except for the few messages either player may send at any time (Undo, Resign, give the seat). Section 7 loses most of its risk.
- Free action windows become a later section with the engine change stated.
- If roll-back stays, say what happens to the refused intent. It is dropped with a line on the dock. It is never sent again by itself: `Choose { optionId }` can name another thing on the new table.
- A move that shows a hidden card (`showedHidden`) waits for the server's answer, so a player never sees a card that the confirmed game then deals differently.

### 5. The device answers for both seats

The facts: `followAnswers` sends up to 60 Pass and Trigger intents in one loop, from the device's own stops and Always settings, for the seat that is active (`src/play/phases/stops.ts`). The table shows the active seat's hand, on the stated ground that both hands are one player's (`src/play/store/peek.ts`).

The results:
- Each device would answer for the other player's seat. Automatic answers must run for the device's own seat only, and only on a state the server confirmed.
- A run of 60 intents, each with a digest, breaks the limit of 20 messages a second.
- Section 8 hides the other hand. It does not name the other places a hidden card shows: a `look` window, a `choose` window over cards of a deck, the spotlight and the last move's line on a draw.

The change: section 3 gives one function, "is this window mine". The automatic answers, the sheets and the dock all read it. Section 8 lists each window kind and each line of words with what the other seat sees. The rate limit allows a burst, or one message carries several intents.

### 6. One player can end the game for both

The facts: Resign is legal "to the table at any moment" (`src/rules/engine/legal.ts`) and ends the game as a loss. Online, one tap by one player writes a loss in both Histories. On a public table that is the move of a player who wants to spoil a game.

The change: an online Resign needs the other player's OK, or it becomes "leave and give the seat". Decide which.

### 7. An intent that throws stops the table for good

The facts: a refused intent returns the same state, but `src/rules` and `src/effects` hold 33 `throw` sites, among them the step limit in `src/rules/engine/machine.ts`. A local player who meets one uses Undo. In an ordered log every replay on every device throws at the same intent.

The change: the session catches the throw, treats the intent as refused on both devices, and the room marks that number as void so no replay reads it. The event is reported.

### 8. The local save is not the truth

The plan: each accepted intent is written as a standalone game's is, and a relaunch "asks the room only for what is missing".

The faults:
- A move shown at once is written before the server orders it. After a crash the local log holds a move the room never took.
- A send can be lost with its answer. The client cannot tell whether the room has the intent.
- The web app's storage is deleted after a week without a visit in a Safari tab (`docs/brief.md`, Persistence and shipping). A guest who came by an invite link then has no local game.
- A Restore, or the online save, puts an older `user.db` in place.

The change: the room's log is the truth and the local copy is a cache. Each sent message carries an id the client made, so a resend is not applied twice. On resume the client drops what the room does not have. The Online tables list of section 8 comes from the server for the account, so a second device and an emptied browser show it.

## Room server and protocol

1. **The socket cannot carry the token as the app sends it today.** The token travels only in an `Authorization` header (`accounts/auth.ts`), and a browser cannot set a header on a WebSocket. A token in the address is written to logs. Use a ticket for one use from the account server, which already makes grants of that kind, or send the token as the first message. Check `Origin` at the upgrade: CORS does not cover a WebSocket. The web app's content policy names no socket host (`scripts/webapp/site.ts`).
2. **A ban does not reach an open socket.** The seat check runs at join, and a session lasts 90 days. A ban or a sign-out must close the account's open connections.
3. **Memory does not survive sleep (to confirm).** A hibernated object loses what it held in memory, and a deploy of the Worker closes every socket. The plan stores only the log. The seat list, Ready, the table options, an open proposal and the lobby's table list need storage too. Clients connect again after a random wait, so a deploy does not bring all of them back in one second.
4. **The limits disagree with the messages.** 4 KB for one message: a deal with two decks, a repair state and a resume of a long log are all larger (a full log is about 1 MB). Give each message kind its own limit and send a resume in pages.
5. **No limit on rooms.** Add how many open rooms an account may hold and how many it may open in an hour. Say how long the room code is and limit wrong codes from one account.
6. **No protocol version.** The engine version says nothing of the message format. Phone builds are installed by hand and stay old, and the Worker deploys alone. The first message names a protocol version, and the refusal for an old one is a message that never changes shape.
7. **Presence.** A phone's socket dies without a close. Use a ping with a time limit (an automatic answer keeps the object asleep, to confirm) and a short grace before the other player sees "left". Say what one account on two devices does: the newest connection takes the seat. Say whether one account may hold both seats.
8. **A join can be split.** The seat check waits for the account server, and a second join can run during that wait (to confirm). Check that the seat is still free after the wait. Test two joins at once.
9. **Signals carry the sequence number** they were made on, so a late drag for a card that moved is dropped.
10. **A spectator gets the seed.** "A spectator sees the hands only while Open hands is on" is a rule of the display, like the players' own. The plan should say so.

## Tests

1. **The repository has no Durable Object test.** It has no WebSocket code, no workerd test pool and no `wrangler` dependency. The account server's tests use a hand-made double (`accounts/test-kit.ts`). A double of an object hides sleep, alarms and the split of point 8 above, which are the faults that matter. Section 6 names its test runtime as a decision.
2. **The runtime check is too small.** `localeCompare` is called 26 times in `src/rules`, most with no locale, so the order follows the device's language: two phones set to different languages can differ today, on one runtime. Four calls compare card titles, which hold accented letters. The web app also runs on Safari's engine and on Firefox. Compare digests of seeded random games, not "a few goldens", on Hermes, V8, JavaScriptCore and SpiderMonkey.
3. **No test of ordering faults.** Add one: two sessions and a room double play seeded random legal intents while the double drops, repeats and delays messages and closes sockets. Both sessions must end on equal whole-state digests. It is a shard of the encounter smoke.

## Table lifecycle

1. **A player who closes the tab gives no seat.** That is how most players leave. The table then waits 30 days. Add: after an absence the user sets, the other player may take the seat. The lobby lists a table only while its host is connected.
2. **Waiting room.** The host can remove a guest before the deal. Ready is cleared when the host changes a choice. A table whose host leaves before the deal closes, or the guest becomes host: say which.
3. **Undo has no log form.** A local Undo restores the state before and cuts the intent off the log (`dropLastIntent`); it goes back as far as the last reveal. The plan makes Undo "a message in the log". Say whether the room cuts its log or adds a marker, that a sequence number is never used twice, what the saved `intents` and `checks` hold, and how the play facts fold over it. "Their own last intent" must mean the last intent made by hand with the automatic answers after it, or the Undo lands on an automatic Pass and the device sends it again.
4. **Feats.** A feat is judged on a two-handed run, where one person led both decks. Say which seat's heroes and deck count for each player. Feats are judged on the device and the server cannot prove them (`accounts/routes-post.ts`); online play does not change that.
5. **Giving the seat.** The log becomes a local save, so sender stamps and Undo marks must convert. The room stays as a closed record, so the player who gave the seat sees "given" on return and not a live table.
6. **Catch-up time.** A replay costs about 1.7 ms an intent on a development machine. A long game on a phone blocks for seconds on a join or a resume. Replay in slices of a frame, or start from a state the room stored at a phase start.
7. **The cap of 5,000 intents is not measured** against a real two-handed game with its automatic answers in the log.

## Chat, names and the law

1. **Chat between strangers is a duty in law (to confirm, not legal advice).** The plan's legal risk names only Asmodee. A lobby chat makes the project a service where users talk to each other. The UK Online Safety Act and the EU Digital Services Act put duties on such a service whatever its size, and `PRIVACY.md` says the app asks no age. The cheapest first step: no free text in the lobby or at a public table (fixed phrases, and a link to the Discord server), and text chat at private tables only.
2. **A ban ends when the account is deleted.** Deletion removes every row (`accounts/store-accounts.ts`). A banned player deletes the account, signs in again and is clean. Keep a hash of the provider's id for a ban, and say so in `PRIVACY.md`.
3. **A report can be forged.** Lobby chat is not stored, so a report carries the reporter's own copy of the message. The room and the lobby keep the last messages with ids, and a report names an id. A report puts a player's words on Discord: `PRIVACY.md`.
4. **Names.** Set a length, the characters allowed (no direction marks, no look-alike of a moderator's name) and how often a name may change. A name can be reported. It also shows in the Discord announcement.
5. **One moderator.** Reports go to the owner alone. The rules text says how long an answer can take.

## Install, links and updates

1. **An invite link cannot open the iOS app.** The app has no associated domain or intent filter. Each iOS player signs the IPA with their own Apple ID, so no one domain file can name the app (to confirm). The web page can offer a button on the `middleearthplayer://` scheme. Android can have app links, since one key signs every APK. The sign-in returns to one fixed address today (`accounts/env.ts`), so "returns the player to the same place" needs the invite carried through the provider.
2. **Section 15 is too late.** With Blocker 1's numbers, a phone joins a web table only in the hours after each release. Build section 15 before section 8's exit, or say that the first step is web and desktop only.
3. **An update at launch is used at the next launch (to confirm).** `expo-updates` loads a new bundle in the background by default. "Soon after a release" then means two launches, unless the app reloads when the download ends. The catalog and the pictures are assets of the bundle: measure the size of an update.

## Scope and order

1. **Section 5 holds work the first step does not need.** A private table by invite needs a name. Blocks, bans and the rules text belong with sections 9 and 10.
2. **Add a stop after section 8.** Read the count of differences, the intents in a game and the latency, then decide on sections 9 to 14. Those sections hold most of the moderation and legal load.
3. **Nothing says how a fault reaches the developer.** Count rooms, differences, refused and void intents. Give a difference a report with the log and the digests through the Discord issue flow (`docs/discord-issues.md`). Each is a new thing sent: `PRIVACY.md`.
