// The dock's fixed buttons in English (docs/design-system-table.md, Two taps and Pauses and Always use): the quiet buttons under the answers, the Pass and Cancel the dock adds, and the
// combat spotlight's fixed words. The sentences a moment builds are the game's own (src/play/words). The Italian entry is in it/dock.ts.
import type { Word } from "../types.ts";

export const dock = {
  dockUndo: "Undo",
  dockRead: "Read",
  dockList: "List",
  dockActions: (count: number) => `Actions (${count})`,
  dockChoose: "Choose",
  dockMore: "More",
  dockPass: "Pass",
  dockPassArmed: "Tap again to pass",
  dockSkipTo: (word: string) => `Skip to ${word}`,
  dockSkipNext: "Skip to the next pause",
  dockCancel: "Cancel",
  dockDone: "Done",
  dockConfirm: "Confirm",

  notAppliedEyebrow: "Not applied",
  notAppliedAbility: "Ability not applied",
  notAppliedCannotPlay: "Cannot be played",
  notAppliedText: "Text not applied",
  notAppliedAbilitySaid: "The app plays this card with its printed numbers and keywords. These lines do nothing yet:",
  notAppliedCannotPlaySaid: "The app cannot apply this event yet, so it cannot be played. Its text:",
  notAppliedTextSaid: "The app attaches this card, but its text does nothing yet. Paying for it gains nothing beyond its keywords:",
  advanceBegin: "Begin",
  advanceContinue: "Continue",
  advanceProgress: "Progress",
  advanceTurn: "Turn to side B",
  sideA: "Side A",
  sideB: "Side B",

  spotlightSkip: "Tap to skip",
  spotlightBlocked: "Blocked",
  spotlightDestroyed: "Destroyed",
  notAppliedPayWords: (cost: number) => `Its text is not applied: you pay ${cost} for no effect`,
  notAppliedPayArmed: (cost: number) => `Tap again: pay ${cost} for no effect`,
  notAppliedNoEffectWords: "Its text is not applied: it has no effect",
  notAppliedNoEffectArmed: "Tap again: play it for no effect",
} satisfies Record<string, Word>;
