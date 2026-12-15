// The words of Remind on Discord (docs/plans/online-multiplayer.md, 14). Plain strings and functions, so a test reads each one.

export const REMIND_BUTTON = "Remind on Discord";
export const REMIND_SENDING = "Sending";
export const REMIND_SENT = "Reminder sent";
export const remindNote = (name: string): string => `The bot sends ${name} one message with the table's link.`;
export const remindNext = (when: string): string => `You can send the next one ${when}.`;
/** The short label of the button where a longer line does not fit (the take-seat panel): why a reminder cannot go. */
export const REMIND_SHORT = { cannot_remind: "Cannot get reminders", no_discord: "No Discord sign-in", dms_closed: "Messages closed", remind_too_soon: "Sent not long ago", forbidden: "No second player" } as const;
export const REMIND_FAILED = "The reminder did not go. Check the connection, then try again.";
export const REMIND_BUSY = "You tapped Remind on Discord too often. Try again later.";
export const REMIND_NO_TABLE = "This table has no second player to remind.";
export const remindCannot = (name: string): string => `${name} cannot get reminders.`;
export const remindNoDiscord = (name: string): string => `${name} did not sign in with Discord.`;
export const remindClosed = (name: string): string => `${name}'s Discord does not take a message from the bot.`;
export const remindTooSoon = (name: string, when: string): string => `You reminded ${name} not long ago. You can send the next one ${when}.`;
export const REMIND_SETTING = "Let players remind me on Discord";
export const REMIND_SETTING_DETAIL = "A player at your table can make the bot send you one message.";
export const REMIND_SETTING_NO_DISCORD = "Only an account signed in with Discord can get a reminder.";
export const REMIND_SETTING_FAILED = "The setting did not save. Check the connection, then try again.";
