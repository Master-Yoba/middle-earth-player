// The words of a seat of a game in play (docs/architecture.md, Online session, Seats in play): leaving, a given seat, an absent seat, a stopped table. Plain strings and functions, so a test reads each one.

export const LEAVE_SHEET_TITLE = "Leave this table?";
export const leaveSheetBody = (name: string): string => `The table stays open, and you can come back. If you do not plan to come back, give your seat to ${name}. ${name} then plays the two seats without you.`;
export const LEAVE_BACK = "Back to Scenarios";
export const giveSeatButton = (name: string): string => `Give my seat to ${name}`;
export const LEAVE_STAY = "Stay at the table";
export const givenTitle = (name: string): string => `${name} gave you their seat`;
export const GIVEN_NOTE = "You play the two seats on this device. The game leaves the online table, and its run is yours alone.";
export const GIVEN_WAIT_NOTE = "This device is still loading the game. You can continue when it has finished.";
export const CONTINUE_TWO_HANDED = "Continue two-handed";
export const END_GAME_HERE = "End the game here";
export const END_GAME_ARMED = "Tap again: the game ends and is deleted";
export const TAKE_SEAT = "Take the seat";
export const takeSeatNote = (name: string, days: number): string => `${name} is away for ${days} days. If you take the seat, you play both seats on this device.`;
export const takeConfirmNote = (name: string): string => `${name} loses the seat at this table. You play both seats on this device.`;
export const TAKE_CANCEL = "Cancel";
export const STOPPED_TITLE = "The table stopped";
export const STOPPED_ALONE_NOTE = "The two games no longer agree. You can go on alone from your game, as a two-handed game.";
export const STOPPED_ALONE_WORLD_NOTE = "The two devices have different card data. You can go on alone from your game, as a two-handed game.";
export const STOPPED_PLAIN = "The two games no longer agree.";
export const STOPPED_PLAIN_WORLD = "The two devices have different card data.";
export const CONTINUE_ALONE = "Continue alone";

/** Under the dimmed Give my seat button: why it does not work now. */
export const GIVE_WAIT_NOTE = "You can give the seat when the table is connected again.";
