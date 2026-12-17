// The dock's fixed buttons in Italian, typed against en/dock.ts.
import type { dock as english } from "../en/dock.ts";
import type { WordsOf } from "../types.ts";

export const dock: WordsOf<typeof english> = {
  dockUndo: "Annulla mossa",
  dockRead: "Leggi",
  dockList: "Elenco",
  dockActions: (count: number) => `Azioni (${count})`,
  dockChoose: "Scegli",
  dockMore: "Altro",
  dockPass: "Passa",
  dockPassArmed: "Tocca di nuovo per passare",
  dockSkipTo: (word: string) => `Salta a ${word}`,
  dockSkipNext: "Salta alla prossima pausa",
  dockCancel: "Annulla",
  dockDone: "Fatto",
  dockConfirm: "Conferma",

  notAppliedEyebrow: "Non applicato",
  notAppliedAbility: "Abilità non applicata",
  notAppliedCannotPlay: "Non giocabile",
  notAppliedText: "Testo non applicato",
  notAppliedAbilitySaid: "L'app gioca questa carta con i valori e le parole chiave stampati. Queste righe per ora non fanno nulla:",
  notAppliedCannotPlaySaid: "L'app non sa ancora applicare questo evento, quindi non si può giocare. Il suo testo:",
  notAppliedTextSaid: "L'app gioca questa aggiunta, ma il suo testo per ora non fa nulla. Pagarla non dà nulla oltre alle sue parole chiave:",
  advanceBegin: "Inizia",
  advanceContinue: "Continua",
  advanceProgress: "Avanza",
  advanceTurn: "Gira sul lato B",
  sideA: "Lato A",
  sideB: "Lato B",

  spotlightSkip: "Tocca per saltare",
  spotlightBlocked: "Bloccato",
  spotlightDestroyed: "Distrutto",
  notAppliedPayWords: (cost: number) => `Il suo testo non è applicato: paghi ${cost} per nessun effetto`,
  notAppliedPayArmed: (cost: number) => `Tocca di nuovo: paghi ${cost} per nessun effetto`,
  notAppliedNoEffectWords: "Il suo testo non è applicato: non ha effetto",
  notAppliedNoEffectArmed: "Tocca di nuovo: giocala senza effetto",
};
