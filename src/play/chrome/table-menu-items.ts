// The rows of the table menu (docs/design-system-table.md, Table menu): the five things that left the top bar, the scenario's setup card and Resign. Pure, so a test
// reads the order and the words. The testIDs are the ones the controls had in the bar, so a test taps `table-menu`
// and then the same id.
import type { IconName } from "../../ui/icon-map.ts";
import { setAsideLabel, setAsideSaid } from "../words/list.ts";
import { OFFER_LINK_HINT, offerLinkLabel, offerTitle } from "../../ui/update/offer.ts";

/** What the menu needs of the table's navigation: the word the table's back control names the screen it leads to. */
// `online`: an online table, whose Leave row only goes back (the game stays open for both players) and whose Resign is a request the other player must agree to. `hands` (online only): the table's Open hands option as it is now; it adds the row that asks to change it.
// `spectators` (online only, a seat): the label of the row that opens the list of spectators and the switch that asks to change the option. `watching` (online only): this device watches the table, so the menu has no Open hands, Spectators, Pauses, Copy game state or Resign row, and its Leave row says Stop watching.
export type MenuNav = { backLabel: string; backAccessibilityLabel: string; online?: true; hands?: boolean; spectators?: string; watching?: true };

export type MenuItemId = "update" | "leave" | "log" | "setAside" | "rules" | "booklet" | "setup" | "stops" | "settings" | "debug" | "hands" | "spectators" | "resign";

export type MenuItem = {
  id: MenuItemId;
  // Leave the table goes rather than opens something, so its word is danger and it stands apart at the foot. The update offer is in the accent.
  tone?: "danger" | "accent";
  testID: string;
  label: string;
  accessibilityLabel: string;
  accessibilityHint?: string;
  // The printed icon the game has for the row: the One Ring before the update offer, none on the others.
  icon: IconName | null;
  // A mark drawn as views when no printed icon fits: Leave the table's door.
  glyph?: "leave";
};

/**
 * The menu's rows in order: what opens over the table (Log, Set aside with the number of cards its list holds, Rules, Booklet, the scenario's Setup card, Pauses with the name of the preset in use (`pauses`), Table settings), Copy game state, Resign, then, apart at the foot, Leave the table
 * with its door mark and no more words (user request, 2026-10-27); a screen reader still hears where it goes and that the game is saved.
 * `without` leaves out the rows a game has nothing behind: Set aside while its list holds no card (`setAside` 0, src/play/store/set-aside.ts), Booklet for a cycle's scenario, the Setup card where there is none, Copy game state while Bug report tools is off. `update` is the version
 * on offer (src/ui/update/offer.ts): its row heads the menu, since the table shows no update ribbon (docs/design-system-table.md, Table menu).
 */
export function menuItems(nav: MenuNav, without?: readonly MenuItemId[], update?: string | null, setAside = 0, pauses?: string): readonly MenuItem[] {
  const offer: MenuItem[] = update
    ? [
        {
          id: "update",
          testID: "update-open",
          label: offerTitle(update),
          accessibilityLabel: offerLinkLabel(update),
          accessibilityHint: `${OFFER_LINK_HINT}. The game is saved`,
          icon: "oneRing",
          tone: "accent",
        },
      ]
    : [];
  const rows: MenuItem[] = [
    ...offer,
    { id: "log", testID: "log-open", label: "Log", accessibilityLabel: "This round's log", icon: null },
    // The online rows come straight after Log, so a short screen's menu shows them before it scrolls (Open hands, Spectators).
    // An online table's Open hands option: turning it off applies at once, turning it on asks the other player (the room's proposal; docs/architecture.md, Room server).
    ...(nav.hands === undefined
      ? []
      : [
          nav.hands
            ? { id: "hands" as const, testID: "hands-open", label: "Turn off Open hands", accessibilityLabel: "Turn off Open hands", accessibilityHint: "Closes both hands at once", icon: null }
            : { id: "hands" as const, testID: "hands-open", label: "Turn on Open hands", accessibilityLabel: "Turn on Open hands", accessibilityHint: "Asks the other player. Hands open only if they agree", icon: null },
        ]),
    // The spectators of an online table, for a seat: who watches, with Remove, and the option's switch (docs/design-system.md, Online play).
    ...(nav.spectators === undefined ? [] : [{ id: "spectators" as const, testID: "spectators-open", label: nav.spectators, accessibilityLabel: nav.spectators.replace(" \u00B7 ", ": "), accessibilityHint: "Lists who watches the table and asks to turn Spectators on or off", icon: null }]),
    // The set-aside cards the players may read, and how many lie facedown (reading-panels.tsx, SetAsideList). The count is the list's, so a hidden card adds one and no name.
    { id: "setAside", testID: "set-aside-open", label: setAsideLabel(setAside), accessibilityLabel: setAsideSaid(setAside), accessibilityHint: "Lists the cards that are set aside", icon: null },
    { id: "rules", testID: "rules-open", label: "Rules", accessibilityLabel: "Look up a rule", icon: null },
    { id: "booklet", testID: "booklet-open", label: "Booklet", accessibilityLabel: "Open the booklet", icon: null },
    // The scenario's campaign card, its Setup side, shown large (user request, 2026-11-01).
    { id: "setup", testID: "setup-card-open", label: "Setup card", accessibilityLabel: "Show the scenario's setup card", icon: null },
    // The Pauses panel (pauses-panel.tsx): where the table pauses for the player in a round.
    { id: "stops", testID: "stops-open", label: pauses ? `Pauses \u00B7 ${pauses}` : "Pauses", accessibilityLabel: pauses ? `Pauses: ${pauses}` : "Pauses", accessibilityHint: "Opens the panel to pick where the table pauses", icon: null },
    { id: "settings", testID: "settings-open", label: "Table settings", accessibilityLabel: "Table settings", accessibilityHint: "Opens the table settings", icon: null },
    // Bug report tools (docs/design-system.md, Settings): the whole game as JSON on the clipboard, for a bug report. The table leaves the row out while the setting is off.
    { id: "debug", testID: "debug-copy", label: "Copy game state", accessibilityLabel: "Copy the game state", accessibilityHint: "Copies the whole game as text, hidden cards included", icon: null },
    // Gives the scenario up: the game is lost and its outcome opens (the table asks first). Danger, like Leave the table.
    nav.online
      ? { id: "resign", testID: "resign-open", label: "Ask to resign", accessibilityLabel: "Ask the other player to resign", accessibilityHint: "The game ends as lost only if the other player agrees", icon: null, tone: "danger" }
      : { id: "resign", testID: "resign-open", label: "Resign", accessibilityLabel: "Resign the scenario", accessibilityHint: "Ends the scenario as lost, after you confirm", icon: null, tone: "danger" },
    {
      id: "leave",
      testID: "table-back",
      label: nav.watching ? "Stop watching" : "Leave the table",
      accessibilityLabel: nav.watching ? "Stop watching this table" : `Leave the table. ${nav.backAccessibilityLabel}`,
      accessibilityHint: nav.watching ? "Leaves the table" : nav.online ? "The table stays open and you can come back" : "The game is saved",
      icon: null,
      glyph: "leave",
      tone: "danger",
    },
  ];
  const left = setAside > 0 ? rows : rows.filter((row) => row.id !== "setAside");
  // A spectator holds no seat: nothing that asks the other player, ends the game or copies hidden cards is theirs.
  const watcher = nav.watching ? left.filter((row) => row.id !== "resign" && row.id !== "debug" && row.id !== "stops") : left;
  return without ? watcher.filter((row) => !without.includes(row.id)) : watcher;
}
