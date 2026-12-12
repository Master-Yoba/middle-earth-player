// The words of the sheet a table opens with when its game was dealt on other rules or other card data, and of the lines a closed table says (docs/brief.md, Persistence and
// shipping). The Italian entry is in it/stale.ts.
import type { Word } from "../types.ts";

export const stale = {
  staleStep: "Needs a choice",
  staleSentence: "An update changed the rules or cards this game was dealt on.",
  staleChanges: "What changed in this update:",
  staleMoreChanges: (count: number): string => (count === 1 ? "and 1 more change." : `and ${count} more changes.`),
  staleContinueNote: "Continue replays your moves on the new rules, as far as they still work. The table may not look the way you left it.",
  staleCheckpointNote: "Continue picks up from when you last left the table or began a phase, then replays later moves on the new rules. You can't undo past that point.",
  staleCheckpointLoss: "Some moves since then may be taken back.",
  staleTakenBack: (count: number): string => (count === 1 ? "On the new rules, 1 move is taken back." : `On the new rules, ${count} moves are taken back.`),
  staleKept: (standalone: boolean): string => (standalone ? "Your decks are kept." : "Your log and decks are kept."),
  staleRestartNote: (standalone: boolean) => `Restart deals the scenario again with the same decks and a new shuffle. ${standalone ? "Your decks are kept." : "Your log and decks are kept."}`,
  staleRestartNone: "Restart deals this game again.",
  staleRestartMoves: (moves: number) => `Restart throws away ${moves === 1 ? "the 1 move" : `the ${moves} moves`} of this game and deals it again.`,
  staleContinue: "Continue",
  staleRestart: "Restart",
  staleNotNow: "Not now",
  staleClosed: "This game needs a choice before it can open.",
  staleCannotContinue: "This game can't be replayed on the new rules. You can restart it.",
  staleCannotRestart: "This game could not be dealt again.",
  staleMissingGame: "This game is no longer on this phone.",
  staleDroppedSave: "The scenario in progress couldn't be read and was dropped. Your log and decks are kept.",
  staleDroppedGame: "The game in progress couldn't be read and was dropped. Your decks are kept. Deal it again from Scenarios.",
  tableNoScenario: "No scenario is open.",
  tableNoGame: "This game is not open.",
} satisfies Record<string, Word>;
