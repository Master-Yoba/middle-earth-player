// The card menu of an online table (docs/design-system-table.md, Live signals): a long press on a card of the table opens the table's popover beside it with View the card and Point at this card, and, on a character of this
// player's own while the other player decides, the rows that prepare an answer. It stands to the right of the card, or to its left near the right edge, and inside the canvas.
import { useRef } from "react";

import type { MenuRow } from "../../../play/store/signal-facts";
import { OPEN_PILE, POINT_AT_CARD, POINT_AT_PLACE, PREPARE_CLEAR, PREPARE_COMMIT, PREPARE_COMMIT_OFF, PREPARE_DEFEND, VIEW_CARD } from "../../../play/words/online/signals";
import { PopoverFrame, PopoverRow, type PopoverRowItem, type PressableRef } from "../../../ui/popover-frame";
import type { Rect } from "../../../play/layout/layout";
import { menuPlace } from "./menu-place";
import { useUiScale } from "../../../ui/ui-scale";

const WIDTH = 236;
const ROW_HEIGHT = 52;

const ITEMS: Readonly<Record<MenuRow, PopoverRowItem>> = {
  view: { testID: "card-menu-view", label: VIEW_CARD },
  point: { testID: "card-menu-point", label: POINT_AT_CARD },
  defend: { testID: "card-menu-defend", label: PREPARE_DEFEND },
  commit: { testID: "card-menu-commit", label: PREPARE_COMMIT },
  uncommit: { testID: "card-menu-uncommit", label: PREPARE_COMMIT_OFF },
  pointPlace: { testID: "card-menu-point-place", label: POINT_AT_PLACE },
  openPile: { testID: "card-menu-open-pile", label: OPEN_PILE },
  clear: { testID: "card-menu-clear", label: PREPARE_CLEAR, tone: "accent" },
};

export function CardMenu({ rect, rows, frame, onRow, onClose }: { rect: Rect | null; rows: readonly MenuRow[]; frame: { width: number; height: number }; onRow: (row: MenuRow) => void; onClose: () => void }) {
  const s = useUiScale();
  const first = useRef<PressableRef>(null);
  const width = WIDTH * s;
  const height = rows.length * ROW_HEIGHT * s + 24 * s;
  const place = rect ? menuPlace(rect, frame, width, height) : { left: 0, top: 0, origin: "left top" };
  return (
    <PopoverFrame
      open={rect !== null}
      place={{ left: place.left, top: place.top }}
      width={width}
      origin={place.origin}
      ids={{ layer: "card-menu-layer", scrim: "card-menu-scrim", popover: "card-menu" }}
      closeLabel="Close the card menu"
      focusRef={first}
      onClose={onClose}
    >
      {rows.map((row, at) => (
        <PopoverRow key={row} item={ITEMS[row]} rowRef={at === 0 ? first : undefined} onPress={() => onRow(row)} />
      ))}
    </PopoverFrame>
  );
}
