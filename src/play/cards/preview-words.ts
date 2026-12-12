// The words the card preview says for the cards shown with a card (card-preview.tsx; docs/design-system-table.md, Cards). Pure, so a test reads them.

import { wordsNow, type Words } from "../../ui/words/index.ts";

type Said = { name: string; title?: string; detail?: string; role?: string };

/** The role of a quest stage defeated before the one shown (table-preview.ts). */
export const EARLIER_STAGE = "Earlier stage";

/** The role of a quest stage a Response removed from the quest deck, which the players never played (table-preview.ts). */
export const REMOVED_STAGE = "Removed stage";

const isStage = (role: string | undefined) => role === EARLIER_STAGE || role === REMOVED_STAGE;

/** What the adjustable card announces as its value after a step: the title or name, its detail, then its place among the cards. */
export function previewValue(card: Said, at: number, count: number, w: Words = wordsNow()): string {
  return [card.title ?? card.name, ...(card.detail ? [card.detail] : []), w.cpPosition(at + 1, count)].join(", ");
}

/** An earlier stage as a row of the wide list reads it: "Stage 1B · Three is Company"; any other card reads its name. */
export function rowName(card: Said): string {
  return isStage(card.role) && card.title ? `${card.title} · ${card.name}` : card.name;
}

/** The heading over the wide list: it names the earlier stages when it holds any, and only them when it opens on one (the quest advance screen's Earlier stages). */
export function listHeading(cards: readonly Said[], at: number, w: Words = wordsNow()): string {
  if (isStage(cards[0]?.role)) return w.cpEarlierStages;
  if (cards.some((card) => isStage(card.role))) return w.cpThisAndBefore;
  return at === 0 ? w.cpWithIt : w.cpCardAndWith;
}

/** A chip of the strip under an upright card: the name and role, an earlier stage with its place ("Stage 1B, Three is Company, Earlier stage"). */
export function chipLabel(card: Said): string {
  if (isStage(card.role) && card.title) return `${card.title}, ${card.name}, ${card.role}`;
  return card.role ? `${card.name}, ${card.role}` : card.name;
}
