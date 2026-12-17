// The booklet reader's words in English (docs/design-system.md, Booklet): the page controls, the empty and failing states and the lines a stored file's import says. The booklet's own pages stay as printed.
// The Italian entry is in it/reader.ts.
import type { Word } from "../types.ts";

export const reader = {
  rdPrevious: "Previous",
  rdNext: "Next",
  rdPreviousPage: "Previous page",
  rdNextPage: "Next page",
  rdZoomOut: "Zoom out",
  rdZoomIn: "Zoom in",
  rdZoomOutLabel: "Zoom out",
  rdZoomInLabel: "Zoom in",
  rdPage: (shown: number, count: number) => `Page ${shown} of ${count}`,
  rdOpening: "Opening the booklet",
  rdOpeningName: (name: string) => `Opening ${name}`,
  rdCouldNot: (problem: string) => `Couldn't open this booklet. ${problem}`,
  rdNotDrawn: "The page could not be drawn.",
  rdCloseLabel: "Close the booklet",
  rdUnknown: "That booklet is not one this app knows.",
  rdNoPdfs: (reason: string) => `This version can't show PDFs. ${reason}`,
  rdMissing: (notCarried: boolean) => `This booklet isn't on this phone.${notCarried ? " This version doesn't include it. Add it from your files." : ""} Scenarios play fine without it.`,
  rdAdd: "Add booklet",
  rdAdding: "Adding",
  rdAddLabel: "Add the booklet from your files",
  rdAddingLabel: "Adding the booklet",
  rdRulesHere: "Rules on this page",
  rdRulesHereLabel: (page: number, count: number) => (count === 0 ? `Rules on this page, page ${page}: none` : `Rules on this page, page ${page}: ${count} ${count === 1 ? "rule" : "rules"}`),

  // What an import or an install of a booklet file says when it stops.
  rdNotIncluded: "This version doesn't include that booklet.",
  rdNotPdf: "That file is not a PDF.",
  rdReaderCannot: (detail: string) => `That file is not a PDF this reader can open. ${detail}`,
  rdPhoneCannot: (detail: string) => `That file is not a PDF this phone can open.${detail}`,
  rdNoBrowserSave: "This browser can't save files for the app.",
  rdNoFile: "No file was picked.",
  rdNotStored: "The booklet could not be stored.",
  rdBundledUnread: "The bundled booklet could not be read.",
  rdBundledNotStored: "The bundled booklet could not be stored.",
} satisfies Record<string, Word>;
