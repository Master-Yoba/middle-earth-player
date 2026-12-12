// The Pauses words in English (docs/design-system-table.md, Pauses and Always use): the panel's title and legend, the phases and the one-word names of their steps, the four answers
// to how often the table pauses, the line the dock draws at a pause and the top bar's Pauses button. The Italian entry is in it/pauses.ts.
import type { Word } from "../types.ts";

const PHASES: Readonly<Record<string, string>> = { Resource: "Resource", Planning: "Planning", Quest: "Quest", Travel: "Travel", Encounter: "Encounter", Combat: "Combat", Refresh: "Refresh" };

// A step's one-word label under its mark, by the step's id (play/phases/pause-rows.ts).
const SHORTS: Readonly<Record<string, string>> = {
  resourceActions: "Start",
  plan: "Play",
  commit: "Commit",
  "3.3": "Resolve",
  "3.4": "End",
  "4.2": "End",
  "5.2": "Engage",
  "5.3": "End",
  "6.2": "Start",
  defense: "Defend",
  shadow: "Shadow",
  damage: "Damage",
  end: "After",
  strike: "Strike",
  "7.4": "End",
};

// A pause in a few words for the top bar and the dock: the label, with its phase where the label alone is not clear.
const PAUSES: Readonly<Record<string, string>> = {
  resourceActions: "Resource start",
  plan: "Play",
  commit: "Commit",
  "3.3": "Resolve",
  "3.4": "Quest end",
  "4.2": "Travel end",
  "5.2": "Engage",
  "5.3": "Encounter end",
  "6.2": "Combat start",
  defense: "Defend",
  shadow: "Shadow",
  damage: "Damage",
  end: "Attack end",
  strike: "Strike",
  "7.4": "Refresh end",
};

export const pauses = {
  pausesTitle: "Pauses",
  pausesRound: (round: number) => `Round ${round}`,
  pausesLegendPauses: "Pauses",
  pausesLegendPasses: "Passes",
  pausesLegendAsks: "Always asks",
  phaseName: (phase: string) => PHASES[phase] ?? phase,
  pauseShort: (id: string) => SHORTS[id] ?? id,
  pauseWord: (id: string | null) => (id == null ? "Planning" : (PAUSES[id] ?? id)),
  pausesNameColumn: (base: number) => `${base}`,
  pauseNext: (word: string) => `next ${word}`,

  presetEvery: "Every step",
  presetKey: "Key moments",
  presetCombat: "Combat",
  presetFewest: "Fewest",
  presetCustom: "Custom",
  presetNoteEvery: "Pauses at every step where you can play a card.",
  presetNoteKey: "Pauses only at the steps most decks use.",
  presetNoteCombat: "Pauses only during enemy attacks and your own.",
  presetNoteFewest: "Pauses only for planning, the quest commit, Responses and choices.",

  pausesAskTitle: "How often should the table pause?",
  pausesAskWhere: "Press S or click the phase name at the top to change this.",
  pausesAskEvery: "At every step",
  pausesAskKey: "Only at key moments",

  reasonYours: "Your pause",
  reasonOff: "Pause off",
  reasonTurnOff: "Turn off",
  reasonPutBack: "Put back",
  trailOff: (word: string) => `Pause off: ${word}`,
  trailPassed: (count: number) => `Passed ${count} ${count === 1 ? "window" : "windows"}`,
  trailNext: (word: string) => `Next: ${word}`,
} satisfies Record<string, Word>;
