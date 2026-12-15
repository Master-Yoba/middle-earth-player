// The layer of live signals over the table's canvas (docs/design-system-table.md, Live signals; docs/architecture.md, Online session): the other player's marks, this player's prepared answer, the line that says one went, and the card menu.
// It also runs what this player's hand shows to the other seat (the view source) while it is mounted. It reads the board, the canvas's slots and the table's game itself, so a signal re-renders this layer and not the table.
import { useEffect, useRef, useSyncExternalStore } from "react";
import { View } from "react-native";
import { useStore } from "zustand";

import type { OnlineStore } from "../../../campaign/online";
import { tablePlace } from "../../../campaign/online/protocol";
import { slotsOf, subscribeSlots } from "../../../play/store/slot-reads";
import { slotBounds } from "../../../play/layout/hits";
import { attentionOf } from "../../../play/store/attention";
import { toggledCommit } from "../../../play/store/prepared";
import { menuRowsOf, nameOfCard, typeOfCard, type MenuRow } from "../../../play/store/signal-facts";
import type { ReduceContext, TableStore } from "../../../play/store/store";
import { pointsAtCard } from "../../../play/words/online/signals";
import { Text } from "../../../ui/text";
import { useTableTokens } from "../../../ui/use-table-tokens";
import { CardMenu } from "./card-menu";
import { watchHover } from "./hover";
import { marksOf } from "./marks-of";
import type { PreparedNow } from "./use-prepared";
import { createViewSource, type ViewSource } from "./send";
import { SignalMarks, type OwnMark } from "./signal-marks";
import { useAnnounced } from "./use-announced";

export type LayerFrame = { top: number; width: number; height: number };

export type SignalLayerProps = {
  store: OnlineStore;
  table: TableStore;
  ctx: ReduceContext;
  frame: LayerFrame;
  /** This player's seat; null for a spectator, who sees both seats' marks and sends none. */
  seat: number | null;
  prepared: PreparedNow;
  openHands: boolean;
  /** The card the table shows large now. */
  open: string | null;
  /** The card the menu stands on, or null when it is closed. */
  menu: string | null;
  onMenuClose: () => void;
  /** Opens the card large (the table's preview). */
  view: (id: string) => void;
};

const rectOf = (slot: Parameters<typeof slotBounds>[0]) => {
  const { x, y, w, h } = slotBounds(slot);
  return { x, y, w, h };
};

export function SignalLayer({ store, table, ctx, frame, seat, prepared, openHands, open, menu, onMenuClose, view }: SignalLayerProps) {
  const t = useTableTokens();
  const board = useSyncExternalStore(store.board.subscribe, store.board.getSnapshot);
  const slots = useSyncExternalStore((listener) => subscribeSlots(table, listener), () => slotsOf(table));
  const game = useStore(table, (state) => state.game);
  const names = useStore(table, (state) => state.seatNames);
  const watching = useStore(table, (state) => state.watching);
  const size = { width: frame.width, height: frame.height };
  const marks = marksOf(board, { me: seat, names, slots, openHands, typeOf: (id) => typeOfCard(game, ctx, id), frame: size });

  // A Point, a card the other player reads and a dropped prepared answer are said to a screen reader; a plain look is not.
  const heard = marks.flatMap((mark) => (mark.kind === "ring" && mark.why === "point" ? [{ key: mark.key, text: pointsAtCard(names[mark.seat] ?? "", nameOfCard(game, ctx, mark.card)) }] : mark.kind === "ring" && mark.why === "open" ? [{ key: mark.key, text: mark.label }] : []));
  useAnnounced(prepared.line ? [...heard, { key: `line:${prepared.line}`, text: prepared.line }] : heard);

  // What this player's hand shows goes to the other seat while the layer stands; a spectator sends nothing.
  const source = useRef<ViewSource | null>(null);
  useEffect(() => {
    if (seat === null) return;
    const made = createViewSource(table, attentionOf(table), store);
    source.current = made;
    const stop = made.start();
    return () => {
      source.current = null;
      stop();
    };
  }, [seat, table, store]);
  useEffect(() => source.current?.open(open), [open]);
  useEffect(() => {
    if (seat === null) return;
    return watchHover({ width: frame.width, height: frame.height }, () => slotsOf(table), (id) => source.current?.hover(id));
  }, [seat, table, frame.width, frame.height]);

  const held = prepared.prepared;
  const ownIds = held === null ? [] : held.kind === "defend" ? [held.cardId] : held.cardIds;
  const own: OwnMark[] = slots.filter((slot) => ownIds.includes(slot.id) && slot.zone !== "hand").map((slot) => ({ key: `own:${slot.id}`, rect: rectOf(slot) }));

  const slot = menu === null ? undefined : slots.find((one) => one.id === menu);
  const rows = menu === null ? [] : menuRowsOf(game, ctx, seat, menu, watching, held);
  const moment = () => table.getState().moment?.seq ?? 0;
  const onRow = (row: MenuRow) => {
    onMenuClose();
    if (menu === null) return;
    if (row === "view") return view(menu);
    if (row === "point") return void store.point(tablePlace(menu));
    if (row === "clear") return prepared.holder.set(null, moment());
    if (row === "defend") return prepared.holder.set({ kind: "defend", cardId: menu, round: game.round }, moment());
    return prepared.holder.set(toggledCommit(held, menu, game.round), moment());
  };

  return (
    <View pointerEvents="box-none" style={{ position: "absolute", left: 0, top: frame.top, width: frame.width, height: frame.height }}>
      <SignalMarks marks={marks} own={own} frame={size} onDismiss={(from) => store.board.dismiss(from)} />
      {prepared.line ? (
        <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, bottom: 8, alignItems: "center" }}>
          <View testID="signal-line" accessible style={{ backgroundColor: t.night, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6, maxWidth: "90%" }}>
            <Text className="text-label" style={{ color: t.bone }}>
              {prepared.line}
            </Text>
          </View>
        </View>
      ) : null}
      <CardMenu rect={slot ? rectOf(slot) : null} rows={rows} frame={size} onRow={onRow} onClose={onMenuClose} />
    </View>
  );
}
