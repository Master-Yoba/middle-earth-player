// What the dock says while the other player decides at an online table (docs/architecture.md, Online session, The screens; docs/brief.md, Screens): one line for each kind of window, with the player's name. The table
// holds no hand and no choice of the other player's, so the dock offers nothing and says whose decision it is. The record is keyed by the window's kind, so a new kind of window fails to compile until it has its line.
import type { Window } from "../../../rules/core/window-types.ts";
import type { ScenarioState } from "../../../rules/core/state.ts";

/** The kinds of window the engine opens. */
export type WindowKind = Window["kind"];

/** The line for each kind of window, given the other player's name. */
export const OTHER_LINES: Readonly<Record<WindowKind, (name: string) => string>> = {
  mulligan: (name) => `${name} chooses an opening hand`,
  pass: (name) => `${name} is playing their turn`,
  travel: (name) => `${name} chooses whether to travel`,
  optionalEngage: (name) => `${name} chooses whether to engage an enemy`,
  chooseEnemy: (name) => `${name} chooses an enemy`,
  defense: (name) => `${name} chooses a defender`,
  archery: (name) => `${name} assigns the archery damage`,
  playerAttack: (name) => `${name} chooses attackers`,
  hideCommit: (name) => `${name} chooses characters to hide`,
  fortitudeCommit: (name) => `${name} chooses characters for the fortitude test`,
  escapeCommit: (name) => `${name} chooses characters for the escape test`,
  frameAction: (name) => `${name} may take an action`,
  choose: (name) => `${name} makes a choice`,
  cancelOffer: (name) => `${name} chooses whether to cancel`,
  response: (name) => `${name} chooses whether to respond`,
  look: (name) => `${name} looks at a card`,
  resolution: (name) => `${name} chooses how the scenario ends`,
};

/** The line for the other player's decision at a state, or a plain waiting line when no window is open. */
export function otherLine(game: ScenarioState, names: readonly string[]): string {
  const name = names[game.activeSeat] ?? `Player ${game.activeSeat + 1}`;
  const kind = game.window?.kind;
  return kind ? OTHER_LINES[kind](name) : `Waiting for ${name}`;
}
