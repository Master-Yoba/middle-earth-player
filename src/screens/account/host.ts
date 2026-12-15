// The account server's origin (docs/architecture.md, Accounts): the one place in src/ that names it. scripts/checks/account-contained.test.ts holds that.
export const ACCOUNT_HOST = "https://account.ringsplayer.app";

/**
 * Whether the account server exists. While it is false the app shows no trace of accounts: no Online save group on the Saves pages, no automatic upload, no Settings search word, no request.
 * The change that fills `accounts/wrangler.toml` with the real ids sets it to true, and scripts/checks/account-live.test.ts fails while it is true and the file still holds a placeholder.
 */
export const ACCOUNT_SERVER_LIVE = true;

/** Whether the account server counts as live: `seam` (a test's) when given, the constant otherwise. The one gate the group, the automatic upload and the Settings search read. */
export const accountLive = (seam?: boolean): boolean => seam ?? ACCOUNT_SERVER_LIVE;

/**
 * The room server's WebSocket origin (docs/architecture.md, Online session, The live switch; `rooms/wrangler.toml` names the Worker). A socket opens on `${ROOM_HOST}/open` or `${ROOM_HOST}/room/<code>` with a ticket in the query.
 * A local run against `wrangler dev` changes this constant (and ACCOUNT_HOST) to `ws://localhost:<port>` and `http://localhost:<port>` and sets the switch below: the app has no second way to name a server.
 */
export const ROOM_HOST = "wss://rooms.ringsplayer.app";

/**
 * Whether the room server exists. While it is false nothing of online play shows or runs: no Online choice, no waiting room, no Online tables section, no socket, no ticket request and no write of a stored copy.
 * The change that deploys the room server to production sets it to true, after `ACCOUNT_SERVER_LIVE` (a table needs an account).
 */
export const ONLINE_PLAY_LIVE = false;

/** Whether online play counts as live: `seam` (a test's) when given, else the constant while accounts are live too. The one gate every online entry point reads. */
export const onlinePlayLive = (seam?: boolean): boolean => seam ?? (ONLINE_PLAY_LIVE && ACCOUNT_SERVER_LIVE);
