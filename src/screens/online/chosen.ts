// The deck each table of this app run was last picked with (docs/architecture.md, Online session, The screens): the host's choice in the briefing reaches the waiting room that opens next, which shows it picked. Held in
// memory only; a waiting room opened again after the app restarted asks for the deck again, and the room keeps the one it has.
const held = new Map<string, { deckId: string | null; ringBearer: string | null }>();

export const rememberDeck = (code: string, deckId: string | null, ringBearer: string | null): void => void held.set(code, { deckId, ringBearer });

export const chosenDeck = (code: string): { deckId: string | null; ringBearer: string | null } | null => held.get(code) ?? null;

export const forgetDeck = (code: string): void => void held.delete(code);
