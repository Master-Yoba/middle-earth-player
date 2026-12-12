// A feat's own name and description are the app's words, written in the catalogue (src/campaign/feats/catalogue.ts), which is their English and stays so: a feat's name in English is the key the share card and the bot read. These
// two take the feat's id and its English; the Italian entry looks the id up (it/feats-texts.ts). The names of cards, scenarios, campaigns and traits inside a description stay English.
import type { Word } from "../types.ts";

export const featsTexts = {
  ftName: (_id: string, english: string): string => english,
  ftText: (_id: string, english: string): string => english,
} satisfies Record<string, Word>;
