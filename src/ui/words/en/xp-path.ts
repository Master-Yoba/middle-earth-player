// The words of the Spend XP screen, the campaign path and the campaign's cards in English (docs/design-system.md, Spend XP, Campaign path): the headings, the buttons, the rows and the lines the
// screens say about a won scenario. Scenario, campaign and card names, the sheet's own headings (Pool, XP, Treasures, Beldis) and the campaign layer's refusal reasons stay as the data gives them.
// The Italian entry is in it/xp-path.ts.
import type { Word } from "../types.ts";

export const xpPath = {
  // Spend XP.
  xpTitle: "Spend XP",
  xpNone: "This playthrough has no XP to spend.",
  xpGained: "Gained",
  xpSpent: "Spent",
  xpUnspent: "Unspent",
  xpIntro: "One XP marks one box beside a card. A scalable card is as strong as its marked boxes; an upgradable card upgrades when every box is marked. XP is spent only before or after a scenario.",
  xpScenarioOpen: "A scenario is open. Finish it, or leave it, before spending XP.",
  xpScalable: "Scalable cards",
  xpUpgradable: "Upgradable cards",
  xpClear: "Clear picks",
  xpMarkNone: "Mark boxes",
  xpMark: (picked: number) => `Mark ${picked} ${picked === 1 ? "box" : "boxes"}`,
  xpUndo: "Undo",
  xpOnlyBetween: "XP is spent only before or after a scenario",
  xpCannotPick: "That card cannot take another box",
  xpRowFull: (label: string) => `${label}, every box marked`,
  xpRowMark: (label: string) => `Mark a box beside ${label}`,
  xpTakeBack: (name: string) => `Take back the box picked beside ${name}`,
  xpInspect: (name: string) => `Inspect ${name}`,
  // What the rows and the line over the button say, read by xp-view.ts through a small words type of its own.
  xpLevel: (level: number) => `Level ${level}`,
  xpUpgraded: "Upgraded",
  xpOfBoxes: (marked: number, boxes: number) => `${marked} of ${boxes}`,
  xpAfter: (scenario: string) => `After ${scenario}`,
  xpNoUpgraded: "Upgraded side not in the sources",
  xpPending: (picked: number) => `, ${picked} to mark`,
  xpBoxesOf: (boxes: number) => `${boxes} boxes`,
  xpNoneLeft: "No XP is left to spend.",
  xpToSpend: (left: number) => `${left} XP to spend. Pick a card to mark a box beside it.`,
  xpPicked: (picked: number, left: number) => `${picked === 1 ? "1 box" : `${picked} boxes`} picked, ${left} XP left. Marked boxes can't be taken back.`,
  xpMarkedLabel: (name: string, marked: number, boxes: number) => `${name}, ${marked} of ${boxes} boxes marked`,
  xpGainedLine: (gained: number, unspent: number) => `${gained} gained, ${unspent} unspent`,

  // The campaign path.
  pathSubtitle: (seats: string, done: number, total: number) => `${seats} · ${done} of ${total} completed`,
  pathStages: (names: string) => `Stages: ${names}`,
  pathRounds: (rounds: number) => `${rounds} rounds`,
  pathScore: (score: number) => `score ${score}`,
  pathReplay: "Replay",
  pathReplayLabel: (name: string) => `Replay ${name}`,
  pathNothingEarned: "Nothing earned yet.",
  pathNone: "None.",
  pathNoneDiscovered: "None discovered.",
  pathSpendAfter: "Spend after this scenario.",
  pathSpendXp: "Spend XP",
  pathCards: "Campaign cards",
  pathNewCampaign: "Start a new campaign",
  pathCompleted: "Completed",
  pathScenarioEyebrow: (number: number, word: string) => `Scenario ${number} · ${word}`,
  pathResumes: "Resumes the game on the table",
  pathOpensBriefing: "Opens the briefing to begin",
  pathWon: (name: string) => `${name} won.`,

  // A campaign's cards.
  ccEvery: "Every card of the campaign",
  ccScenarioFrom: (from: number, to: number) => `Scenarios ${from} to ${to}`,
  ccMissing: "That campaign is not in the app.",
} satisfies Record<string, Word>;
