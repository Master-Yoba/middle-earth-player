// The Pauses words in Italian, typed against en/pauses.ts. A step's label is one short word: it sits under a 44 pt mark.
import type { pauses as english } from "../en/pauses.ts";
import type { WordsOf } from "../types.ts";

const PHASES: Readonly<Record<string, string>> = {
  Resource: "Risorse",
  Planning: "Pianificazione",
  Quest: "Missione",
  Travel: "Viaggio",
  Encounter: "Incontri",
  Combat: "Combattimento",
  Refresh: "Ripristino",
};

const SHORTS: Readonly<Record<string, string>> = {
  resourceActions: "Inizio",
  plan: "Gioca",
  commit: "Impegna",
  "3.3": "Risolvi",
  "3.4": "Fine",
  "4.2": "Fine",
  "5.2": "Ingaggi",
  "5.3": "Fine",
  "6.2": "Inizio",
  defense: "Difesa",
  shadow: "Ombra",
  damage: "Danni",
  end: "Dopo",
  strike: "Colpo",
  "7.4": "Fine",
};

const PAUSES: Readonly<Record<string, string>> = {
  resourceActions: "Inizio risorse",
  plan: "Gioca",
  commit: "Impegna",
  "3.3": "Risolvi",
  "3.4": "Fine missione",
  "4.2": "Fine viaggio",
  "5.2": "Ingaggi",
  "5.3": "Fine incontri",
  "6.2": "Inizio combattimento",
  defense: "Difesa",
  shadow: "Ombra",
  damage: "Danni",
  end: "Fine attacco",
  strike: "Colpo",
  "7.4": "Fine ripristino",
};

export const pauses: WordsOf<typeof english> = {
  pausesTitle: "Pause",
  pausesRound: (round: number) => `Round ${round}`,
  pausesLegendPauses: "Si ferma",
  pausesLegendPasses: "Passa",
  pausesLegendAsks: "Chiede sempre",
  phaseName: (phase: string) => PHASES[phase] ?? phase,
  pauseShort: (id: string) => SHORTS[id] ?? id,
  pauseWord: (id: string | null) => (id == null ? "Pianificazione" : (PAUSES[id] ?? id)),
  pausesNameColumn: (base: number) => `${base + 30}`,
  pauseNext: (word: string) => `${word}, di nuovo`,

  presetEvery: "Ogni passo",
  presetKey: "Momenti chiave",
  presetCombat: "Combattimento",
  presetFewest: "Il minimo",
  presetCustom: "Personale",
  presetNoteEvery: "Si ferma a ogni passo in cui puoi giocare una carta.",
  presetNoteKey: "Si ferma solo ai passi che usa la maggior parte dei mazzi.",
  presetNoteCombat: "Si ferma solo durante gli attacchi dei nemici e i tuoi.",
  presetNoteFewest: "Si ferma solo per la pianificazione, l'impegno nella missione, le Risposte e le scelte.",

  pausesAskTitle: "Ogni quanto deve fermarsi il tavolo?",
  pausesAskWhere: "Premi S o clicca il nome della fase in alto per cambiarlo.",
  pausesAskEvery: "A ogni passo",
  pausesAskKey: "Solo nei momenti chiave",

  reasonYours: "Una tua pausa",
  reasonOff: "Pausa disattivata",
  reasonTurnOff: "Disattiva",
  reasonPutBack: "Rimetti",
  trailOff: (word: string) => `Pausa disattivata: ${word}`,
  trailPassed: (count: number) => (count === 1 ? "Superata 1 finestra" : `Superate ${count} finestre`),
  trailNext: (word: string) => `Prossima: ${word}`,
};
