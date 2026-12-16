// The words of Settings, Online play and of Block (docs/plans/online-multiplayer.md, 12). Plain strings and functions, so a test reads each one.

export const ONLINE_SETTINGS_TITLE = "Online play";
export const ONLINE_SETTINGS_SUMMARY = "Display name, chat, reminders, blocked players";
export const DISPLAY_NAME_ROW = "Display name";
export const NAME_CHANGE = "Change";
export const NO_NAME_YET = "No name yet";
export const BLOCKED_TITLE = "Blocked players";
export const UNBLOCK = "Unblock";
export const unblockHint = (name: string): string => `Unblock ${name}`;
export const NO_BLOCKS = "You blocked no one. Block a player from their name at a table.";
export const NAME_NOT_LOADED = "The name did not load.";
export const BLOCKS_FAILED = "The list of blocked players did not load. Check the connection, then try again.";
export const UNBLOCK_FAILED = "Unblock did not go through. Check the connection, then try again.";
export const REMIND_NOT_LOADED = "The reminder setting did not load. Check the connection, then try again.";
export const SETTINGS_RETRY = "Try again";
export const SETTINGS_SIGN_IN_BUTTON = "Sign in";
export const SETTINGS_SIGN_IN = "Sign in on the Saves page to use online play.";
export const blockedOn = (when: string): string => `Blocked ${when}`;
