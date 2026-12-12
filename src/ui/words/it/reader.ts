// The booklet reader's words in Italian, typed against en/reader.ts. The booklet's pages stay in English as printed.
import type { reader as english } from "../en/reader.ts";
import { plural, type WordsOf } from "../types.ts";

export const reader: WordsOf<typeof english> = {
  rdPrevious: "Indietro",
  rdNext: "Avanti",
  rdPreviousPage: "Pagina precedente",
  rdNextPage: "Pagina successiva",
  rdZoomOut: "Zoom −",
  rdZoomIn: "Zoom +",
  rdZoomOutLabel: "Riduci lo zoom",
  rdZoomInLabel: "Aumenta lo zoom",
  rdPage: (shown: number, count: number) => `Pagina ${shown} di ${count}`,
  rdOpening: "Apertura del libretto",
  rdOpeningName: (name: string) => `Apertura di ${name}`,
  rdCouldNot: (problem: string) => `Non è stato possibile aprire questo libretto. ${problem}`,
  rdNotDrawn: "Non è stato possibile disegnare la pagina.",
  rdCloseLabel: "Chiudi il libretto",
  rdUnknown: "Questo libretto non è tra quelli che l'app conosce.",
  rdNoPdfs: (reason: string) => `Questa versione non può mostrare i PDF. ${reason}`,
  rdMissing: (notCarried: boolean) => `Questo libretto non è su questo dispositivo.${notCarried ? " Questa versione non lo include. Aggiungilo dai tuoi file." : ""} Gli scenari si giocano bene anche senza.`,
  rdAdd: "Aggiungi il libretto",
  rdAdding: "Aggiunta",
  rdAddLabel: "Aggiungi il libretto dai tuoi file",
  rdAddingLabel: "Aggiunta del libretto",
  rdRulesHere: "Regole in questa pagina",
  rdRulesHereLabel: (page: number, count: number) => (count === 0 ? `Regole in questa pagina, pagina ${page}: nessuna` : `Regole in questa pagina, pagina ${page}: ${count} ${plural(count, "regola", "regole")}`),

  rdNotIncluded: "Questa versione non include quel libretto.",
  rdNotPdf: "Quel file non è un PDF.",
  rdReaderCannot: (detail: string) => `Quel file non è un PDF che questo lettore può aprire. ${detail}`,
  rdPhoneCannot: (detail: string) => `Quel file non è un PDF che questo dispositivo può aprire.${detail}`,
  rdNoBrowserSave: "Questo browser non può salvare file per l'app.",
  rdNoFile: "Nessun file scelto.",
  rdNotStored: "Non è stato possibile salvare il libretto.",
  rdBundledUnread: "Non è stato possibile leggere il libretto incluso.",
  rdBundledNotStored: "Non è stato possibile salvare il libretto incluso.",
};
