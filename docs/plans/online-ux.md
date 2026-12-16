# Plan: online play, the player's experience

Online play is built and ships as a beta (`docs/plans/online-multiplayer.md`). This plan holds nine changes to what the player sees and does. No rule of play changes. Each change has three proposals, drawn as mock-ups on one canvas: https://claude.ai/artifact/AGEv28LLM4K5jGkLmZ9mo7. The user picks one proposal for each change; until then nothing here is built. The agent's recommendation is named in each section.

## What the plan rests on

Read in the code:

- Online play has no screen of its own. The Online tables list is a fold of the Scenarios tab (`src/screens/online/online-tables.tsx`), Public tables is a row in that fold, and a table opens only from a scenario's briefing.
- A room's code is 22 characters (`accounts/room-code.ts`). The invite is the link with Copy and Share (`src/screens/online/invite-panel.tsx`). No player can say or type the code.
- The waiting room is one page: seats, lines, the invite, the deck picker and the controls (`src/screens/online/lobby-view.tsx`). The host taps Deal after both players are ready. The decks are compared only for a card they cannot share.
- No file under `src/screens/online` or `src/campaign/online` starts a sound or a haptic, sets the browser tab's title or asks for a notification. The dock's line is the only sign that the decision came to the player.
- One quiet line under the top bar says every state of the connection (`statusLine`, `src/screens/online/words.ts`). It does not say what the player can still do.
- A table opens at its newest state. Nothing says what the other player did while the player was away.
- The result offers Done and Play again, which opens the same scenario.

Read online, 2026-12-16:

- Board Game Arena measured that about 40% of its tables do not start, so a list with no table is the usual state (https://en.boardgamearena.com/news?id=420). Its players ask for a recap of the moves since their last one (https://da.boardgamearena.com/bug?id=1425).
- hanab.live, a cooperative card table with a small community, lights the active player's name, plays a sound and a desktop notification on the player's turn, has no timer unless the table sets one, and copies its lobby to Discord (https://github.com/Hanabi-Live/hanabi-live/blob/main/docs/features.md).
- Jackbox joins by a 4-letter code and added a QR code that opens the page with the code filled in (https://www.jackboxgames.com/how-to-play-party-pack-nine-remotely/).
- A person's attention leaves after 10 seconds of waiting, so a longer wait must let them do other work (https://www.nngroup.com/articles/response-times-3-important-limits/).
- A notice about a lost connection must say at once what still works, and must not rest on colour or on the word "offline" alone (https://web.dev/articles/offline-ux-design-guidelines).
- Apex Legends was tuned with microphones off, so pings on things replace speech (https://gamedeveloper.com/design/respawn-played-with-muted-mics-to-get-i-apex-legends-i-smart-comms-system-just-right). The official digital game of this card game has emotes and a ping in co-op, and no free text (https://steamcommunity.com/app/509580/discussions/0/1738883070319834984). Among Us gives fixed phrases by default and free text only to an account that asks (https://www.innersloth.com/info-on-accounts).
- Overwatch's thanks between players cut matches with abusive chat by 16 to 26% (https://gamedeveloper.com/design/social-features-have-cut-down-on-toxic-behavior-in-i-overwatch-i-). Board Game Arena says most bad marks are given for a personal reason, so a bad mark is not shown (https://en.doc.boardgamearena.com/Reputation).

Not verified: no source was found for a ready check, for a rematch flow or for planned tables in a small game. Those proposals are the agent's own.

## The order

The changes are built in this order: 4, 7, 2, 3, 6, 1, 8, 5, 9. The first two cost least and mend what a player meets in every game. Each change is one pull request with its screenshots.

## 1. A front door

- **1A, an Online tab.** A sixth tab holds the player's tables, Open a table, Join with a code and Public tables. The tab carries the count of tables that wait for the player.
- **1B, a card on Scenarios.** One card at the top of the Scenarios tab says where the player's decision is wanted and holds the same four actions. The tab carries the count.
- **1C, the fold with a mark.** The fold stays, opens by itself while a table waits for the player, and the tab carries the count.

Recommended: 1B. The app has five tabs, and a sixth is tight on a phone. Each proposal adds Open a table outside a briefing: the player picks the scenario in the sheet.

## 2. The invite

- **2A, a short code.** Six characters that a player says on a call or types. It needs a second, short code on the room server beside the long one, with the wrong-code limit the account server has.
- **2B, a QR code.** For two players in one room. The other player's camera opens the table.
- **2C, a message ready to send.** The link shows a card (the host, the scenario, the difficulty) where it is pasted, and Share is the primary button. A switch tells the host when a player sits down.

Recommended: 2C first, since it changes no server rule, then 2A.

## 3. The waiting room

- **3A, two seats and no Deal.** The seats sit side by side. When both players are ready the table deals after a short count that either player can stop.
- **3B, three steps.** Invite, deck, ready: the page shows only the step the player is at.
- **3C, the two decks as one fellowship.** A panel adds up the spheres, the starting threats and the unique cards both decks hold.

Recommended: 3A with the panel of 3C under the seats.

## 4. Whose decision it is

- **4A, a turn mark in the top bar.** Both names, the active one lit, and what that player decides.
- **4B, a cue.** When the decision comes to the player: one sound, one haptic tick, a short line on the table that names the other player's last move, and the browser tab's title. Settings can turn each off.
- **4C, the moves while you wait.** The dock lists the other player's last moves under the waiting line.

Recommended: 4B and 4A together. No turn timer is added.

## 5. Talk without typing

- **5A, phrases on a card.** The card menu that holds Point gets four fixed phrases. The other player reads the phrase on the card.
- **5B, phrases first in chat.** The chat panel offers fixed phrases; free text at a public table is off until both players turn it on.
- **5C, a shared plan.** In the quest phase a bar adds the player's picks to what the other player plans.

Recommended: 5A, then 5B. A fixed phrase is not free text, so the duties in `docs/online-chat-duties.md` do not grow.

## 6. Coming back to a game

- **6A, since your last move.** A sheet over the table lists the moves the player missed and what the table asks now.
- **6B, the moves played fast.** The table plays the missed moves at speed, with Skip.
- **6C, the recap in the list.** Each row of the Online tables list, and the Discord reminder, says what happened and what is asked.

Recommended: 6A, with the line of 6C in the list.

## 7. Connection and presence

- **7A, presence on the name.** The other player's name in the top bar says here, away for N minutes, or closed, and the dock says that the seat is kept.
- **7B, a banner for the player's own connection.** It says that the game is saved, when the app tries again and what still works. A button that cannot send says why.
- **7C, the state in the dock.** The dock holds the state, the last move that reached the table and Try now.

Recommended: 7B for the player's own connection and 7A for the other player's.

## 8. When no table waits

- **8A, tell me on Discord.** A switch on the empty list: the bot sends one message when a table opens, with a daily limit.
- **8B, open a table and play meanwhile.** The host leaves the waiting room, plays a solo game, and a notice in the app says when a player sat down.
- **8C, planned tables.** A table with a start time that players answer.

Recommended: 8B, then 8A. 8C needs a decision from the user: it adds a kind of table that `docs/plans/online-multiplayer.md` does not have.

## 9. After the game

- **9A, play again with choices.** The next scenario, the same one or a harder one, with the same decks or new ones. A line says that the other player wants to play again.
- **9B, what each player did, and thanks.** A table of both players' parts in the game and one-tap thanks. No bad mark exists.
- **9C, players from the last tables.** Open a table offers the players of the last tables, kept on the device.

Recommended: 9A, then the thanks of 9B. 9C needs a decision from the user: friends are a non-goal of `docs/plans/online-multiplayer.md`, and a list of past players is near to it.
