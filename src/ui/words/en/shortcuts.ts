// The table's keyboard shortcuts in English (docs/design-system-table.md, Pointer and keys): each key's name and what it does, by the id src/ui/web/table-shortcuts.ts gives it, and the
// lines under the list. The Italian entry is in it/shortcuts.ts.
import type { Word } from "../types.ts";

const KEYS: Readonly<Record<string, string>> = {
  space: "Space",
  digits: "1 to 9",
  arrows: "Left / Right",
  enter: "Enter",
  up: "Up arrow",
  down: "Down arrow",
  alt: "Hold Alt (Option on a Mac)",
  z: "Z",
  ctrlZ: "Ctrl+Z or Cmd+Z",
  escape: "Escape",
  pauses: "S",
  help: "?",
};

const DOES: Readonly<Record<string, string>> = {
  space: "Presses the dock's main button: confirm, pass or the next step. Press again if it asks twice.",
  digits: "Presses the dock's other buttons, counting from the left, such as Skip to the next pause or Cancel.",
  arrows: "Raises the hand and moves along its cards.",
  enter: "With the hand raised by the arrows, opens the raised card as a click does. Press Enter again to play it.",
  up: "Shows the raised card large, even if the mouse raised it. Closes a card that is already large.",
  down: "Lowers the hand, as Escape does. Closes a card that is shown large.",
  alt: "Shows the card under the pointer large. Let go to put it back.",
  z: "Undoes the last move.",
  ctrlZ: "Undoes the last move.",
  escape: "Closes the top panel, menu or card.",
  pauses: "Opens the Pauses panel, to pick where the table pauses.",
  help: "Shows this list.",
};

export const shortcuts = {
  shortcutKeys: (id: string) => KEYS[id] ?? id,
  shortcutDoes: (id: string) => DOES[id] ?? id,
  shortcutsNote: "A button you Tab to keeps Enter and Space for itself. Space, the numbers and the arrows do nothing during an attack replay or while a menu, panel or card is open. On the quest advance screen, and while a revealed card waits, Space is Continue.",
  shortcutsOffNote: "Keyboard shortcuts are off. Only Escape and Ctrl+Z or Cmd+Z work.",
  shortcutsOnWhere: "Turn them on in Settings, Gameplay.",
} satisfies Record<string, Word>;
