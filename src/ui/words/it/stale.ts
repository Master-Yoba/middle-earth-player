// The words of the stale-table sheet and of the closed table in Italian, typed against en/stale.ts.
import type { stale as english } from "../en/stale.ts";
import type { WordsOf } from "../types.ts";

export const stale: WordsOf<typeof english> = {
  staleStep: "Serve una scelta",
  staleSentence: "Un aggiornamento ha cambiato le regole o le carte con cui è stata distribuita questa partita.",
  staleChanges: "Cosa è cambiato in questo aggiornamento:",
  staleMoreChanges: (count: number) => (count === 1 ? "e un'altra modifica." : `e altre ${count} modifiche.`),
  staleContinueNote: "Continua rigioca le tue mosse con le nuove regole, finché funzionano ancora. Il tavolo potrebbe non essere come l'avevi lasciato.",
  staleCheckpointNote: "Continua riparte da quando hai lasciato il tavolo l'ultima volta o da quando è iniziata la fase, poi rigioca le mosse successive con le nuove regole. Non potrai annullare oltre quel punto.",
  staleCheckpointLoss: "Alcune mosse successive potrebbero essere annullate.",
  staleTakenBack: (count: number) => (count === 1 ? "Con le nuove regole, 1 mossa viene annullata." : `Con le nuove regole, ${count} mosse vengono annullate.`),
  staleKept: (standalone: boolean) => (standalone ? "I tuoi mazzi vengono conservati." : "Il diario e i mazzi vengono conservati."),
  staleRestartNote: (standalone: boolean) => `Ricomincia distribuisce di nuovo lo scenario con gli stessi mazzi e un nuovo mescolamento. ${standalone ? "I tuoi mazzi vengono conservati." : "Il diario e i mazzi vengono conservati."}`,
  staleRestartNone: "Ricomincia distribuisce di nuovo questa partita.",
  staleRestartMoves: (moves: number) => `Ricomincia butta via ${moves === 1 ? "la mossa" : `le ${moves} mosse`} di questa partita e la distribuisce di nuovo.`,
  staleContinue: "Continua",
  staleRestart: "Ricomincia",
  staleNotNow: "Non ora",
  staleClosed: "Questa partita richiede una scelta prima di potersi aprire.",
  staleCannotContinue: "Questa partita non si può rigiocare con le nuove regole. Puoi ricominciarla.",
  staleCannotRestart: "Non è stato possibile distribuire di nuovo questa partita.",
  staleMissingGame: "Questa partita non è più su questo dispositivo.",
  staleDroppedSave: "Lo scenario in corso non si poteva leggere ed è stato scartato. Il diario e i mazzi sono conservati.",
  staleDroppedGame: "La partita in corso non si poteva leggere ed è stata scartata. I tuoi mazzi sono conservati. Distribuiscila di nuovo da Scenari.",
  tableNoScenario: "Nessuno scenario è aperto.",
  tableNoGame: "Questa partita non è aperta.",
};
