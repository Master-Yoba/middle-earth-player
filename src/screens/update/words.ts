// Every word of the app's own update (docs/design-system.md, Updates for installed apps): the sheet a table opens when it needs a newer version, the lines of the table and of the
// public list, and Settings' Updates page. Plain strings and pure functions, so a test reads each one.
import type { InstallState } from "../../ui/update/install";

// The sheet that says a table needs a newer version and offers the update.
export const NEEDED_TITLE = "This table needs a newer version";
export const NEEDED_BODY = "The table plays with rules that are newer than this app's. The update takes the new rules and cards. Your saves and decks stay.";
export const NEEDED_BODY_WEB = "The table plays with rules that are newer than this page's. The update takes the new rules and cards. Your saves and decks stay.";
export const NEEDED_ACTION = "Update and join";
export const NEEDED_RETRY = "Try again";
export const NEEDED_LATER = "Not now";
export const NEEDED_ASKING = "Looking for the update.";
export const NEEDED_DOWNLOADING = "Downloading the update. The app then opens again at this table.";
export const NEEDED_DOWNLOADING_WEB = "Downloading the update. The page then loads again at this table.";
export const NEEDED_READY = "The update is ready. The app then opens again at this table.";
export const NEEDED_READY_WEB = "The update is ready. The page then loads again at this table.";
export const NEEDED_FAILED = "The update did not download. Check your connection and try again.";
export const NEEDED_NONE = "No update was found yet. Try again in a minute.";
export const NEEDED_PROGRESS_LABEL = "Downloading the update";

// The sheet for a build that cannot update in the app.
export const INSTALL_TITLE = "This table needs a new install";
export const INSTALL_BODY = "This version of the app cannot update itself to the table's version. Install the newest release, then open the link again.";
export const INSTALL_NOTE = "Your saves and decks stay when you install over this app.";
export const INSTALL_ACTION = "Open the release page";
export const INSTALL_COPY = "Copy the table's link";
export const INSTALL_COPIED = "Link copied";

/** The sheet's body for the platform the app runs on: a web page is loaded again, an installed app opens again. */
export const neededBody = (web: boolean): string => (web ? NEEDED_BODY_WEB : NEEDED_BODY);

/** The line under the sheet's body: what the update is doing now. */
export function neededNote(phase: InstallState["phase"], web: boolean): string | null {
  switch (phase) {
    case "checking":
      return NEEDED_ASKING;
    case "downloading":
      return web ? NEEDED_DOWNLOADING_WEB : NEEDED_DOWNLOADING;
    case "ready":
      return web ? NEEDED_READY_WEB : NEEDED_READY;
    case "failed":
      return NEEDED_FAILED;
    case "none":
      return NEEDED_NONE;
    default:
      return null;
  }
}

/** The sheet's primary button: Update and join, or Try again after a failure. */
export const neededAction = (phase: InstallState["phase"]): string => (phase === "failed" ? NEEDED_RETRY : NEEDED_ACTION);

// A row of the public list whose table the app is too old for, and the table's own line.
export const ROW_NEEDS_UPDATE = "Needs a newer version";
export const ROW_NEEDS_INSTALL = "Needs a new install";

// Settings, Updates.
export const UPDATES_TITLE = "Updates";
export const UPDATES_CHECK_LINE = "The app asks the project's server for a newer version at launch.";
export const UPDATES_VERSION = (version: string): string => `Version ${version}`;
export const UPDATES_CHECK_NOW = "Check now";
export const UPDATES_CHECK_NOW_HINT = "Asks the project's server for a newer version now";
export const UPDATES_INSTALL = "Install and restart";
export const UPDATES_INSTALL_HINT = "Saves your games, installs the update and opens the app again";
export const UPDATES_READY_TITLE = "An update is ready";
export const UPDATES_READY_LINE = "The app saves your games, then opens again.";
export const UPDATES_READY_LINE_WEB = "The page saves your games, then loads again.";
export const UPDATES_NO_INSTALL = "Updates come with a new install of the app.";
export const UPDATES_DEV = "This build is not a release, so it does not check.";

/** "today", "yesterday" or "N days ago": how long since the source answered. */
export function checkedWhen(at: number, now: number): string {
  const days = Math.floor(Math.max(0, now - at) / 86_400_000);
  if (days === 0) return "today";
  return days === 1 ? "yesterday" : `${days} days ago`;
}

/** The line under the version in Settings. */
export function installLine(state: Pick<InstallState, "phase" | "inApp" | "answeredAt">, now: number): string {
  if (!state.inApp) return UPDATES_NO_INSTALL;
  switch (state.phase) {
    case "checking":
      return "Looking for an update…";
    case "downloading":
      return "Downloading the update…";
    case "ready":
      return "An update is ready to install.";
    case "failed":
      return "The update server did not answer. Try again later.";
    case "none":
    case "idle":
      return state.answeredAt === null ? "Not checked yet." : `Up to date · checked ${checkedWhen(state.answeredAt, now)}`;
  }
}
