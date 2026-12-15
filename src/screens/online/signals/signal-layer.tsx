// The layer of live signals over the table's canvas (docs/design-system-table.md, Live signals; docs/architecture.md, Online session): the other player's marks, this player's prepared answer, the line that says one went, and the card menu.
// It also runs what this player's hand shows to the other seat (the view source) while it is mounted. It reads the board, the canvas's slots and the table's game itself, so a signal re-renders this layer and not the table.
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";
import { View } from "react-native";
import { useStore } from "zustand";

import type { OnlineStore } from "../../../campaign/online";
import { tablePlace } from "../../../campaign/online/protocol";
import { slotsOf, subscribeSlots } from "../../../play/store/slot-reads";
import { placesOf, subscribePlaces } from "../../../play/store/spot-reads";
import { publishReaderActions } from "../../../play/store/reader-actions";
import { spotAt, type SpotRect } from "../../../play/layout/spots";
import { slotBounds } from "../../../play/layout/hits";
import { attentionOf } from "../../../play/store/attention";
import { toggledCommit } from "../../../play/store/prepared";
import { menuRowsOf, nameOfCard, typeOfCard, type MenuRow } from "../../../play/store/signal-facts";
import type { ReduceContext, TableStore } from "../../../play/store/store";
import { pointsAtCard, ROW_WORDS } from "../../../play/words/online/signals";
import { Text } from "../../../ui/text";
import { useTableTokens } from "../../../ui/use-table-tokens";
import { useUiScale } from "../../../ui/ui-scale";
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
  /** What a tap on a pile does (opens its list): the place menu offers it for a pile, as the long press did before it. */
  tap: (id: string) => void;
};

const rectOf = (slot: Parameters<typeof slotBounds>[0]) => {
  const { x, y, w, h } = slotBounds(slot);
  return { x, y, w, h };
};

/** The menu of a long press on empty ground or a pile: the place it is on, the pile there (if any) and the press point. */
type PlaceMenu = { place: SpotRect; pile: string | null; at: { x: number; y: number } };

export function SignalLayer({ store, table, ctx, frame, seat, prepared, openHands, open, menu, onMenuClose, view, tap }: SignalLayerProps) {
  const t = useTableTokens();
  const s = useUiScale();
  const board = useSyncExternalStore(store.board.subscribe, store.board.getSnapshot);
  const slots = useSyncExternalStore((listener) => subscribeSlots(table, listener), () => slotsOf(table));
  const places = useSyncExternalStore((listener) => subscribePlaces(table, listener), () => placesOf(table));
  const [spotMenu, setSpotMenu] = useState<PlaceMenu | null>(null);
  const game = useStore(table, (state) => state.game);
  const names = useStore(table, (state) => state.seatNames);
  const watching = useStore(table, (state) => state.watching);
  const size = { width: frame.width, height: frame.height };
  const marks = marksOf(board, { me: seat, names, slots, spots: places.spots, words: places.words, scale: s, openHands, typeOf: (id) => typeOfCard(game, ctx, id), frame: size });

  // A Point, a card the other player reads and a dropped prepared answer are said to a screen reader; a plain look is not.
  const heard = marks.flatMap((mark) => (mark.kind === "ring" && mark.why === "point" ? [{ key: mark.key, text: pointsAtCard(names[mark.seat] ?? "", nameOfCard(game, ctx, mark.card)) }] : mark.kind === "ring" && mark.why === "open" ? [{ key: mark.key, text: mark.label }] : mark.kind === "spot" || mark.kind === "armed" ? [{ key: mark.key, text: mark.label }] : []));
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

  // A long press on empty ground or a pile (the canvas's gesture, through the attention) names the place under it; the menu offers Point at this place, and Open the pile for a pile.
  useEffect(() => {
    if (seat === null) return;
    return attentionOf(table).onHold((x, y) => {
      const place = spotAt(placesOf(table).spots, x, y);
      if (place === null) return;
      const pile = slotsOf(table).find((one) => one.kind === "pile" && x >= one.x && x <= one.x + one.w && y >= one.y && y <= one.y + one.h);
      setSpotMenu({ place, pile: pile?.id ?? null, at: { x, y } });
    });
  }, [seat, table]);

  const held = prepared.prepared;
  const ownIds = held === null ? [] : held.kind === "defend" ? [held.cardId] : held.cardIds;
  const own: OwnMark[] = slots.filter((slot) => ownIds.includes(slot.id) && slot.zone !== "hand").map((slot) => ({ key: `own:${slot.id}`, rect: rectOf(slot) }));

  const slot = menu === null ? undefined : slots.find((one) => one.id === menu);
  const rows = menu === null ? [] : menuRowsOf(game, ctx, seat, menu, watching, held);
  const moment = () => table.getState().moment?.seq ?? 0;
  // What a row does on a card; the card menu and a screen reader's actions (store/reader-actions.ts) run the same.
  const runRow = (id: string, row: MenuRow) => {
    if (row === "point") return void store.point(tablePlace(id));
    if (row === "clear") return prepared.holder.set(null, moment());
    if (row === "defend") return prepared.holder.set({ kind: "defend", cardId: id, round: game.round }, moment());
    if (row === "commit" || row === "uncommit") return prepared.holder.set(toggledCommit(held, id, game.round), moment());
  };
  const onRow = (row: MenuRow) => {
    onMenuClose();
    if (menu === null) return;
    if (row === "view") return view(menu);
    runRow(menu, row);
  };
  // A screen reader's custom actions on a card of the table: the menu's rows but View the card (which the reader's Show card is).
  const run = useEffectEvent((id: string, name: string) => runRow(id, name as MenuRow));
  useEffect(() => {
    if (seat === null) return;
    publishReaderActions(table, {
      of: (id) => (game.cards[id] === undefined || game.cards[id]?.zone === "hand" ? [] : menuRowsOf(game, ctx, seat, id, watching, held).filter((row) => row !== "view").map((row) => ({ name: row, label: ROW_WORDS[row] }))),
      run,
    });
    return () => publishReaderActions(table, null);
  }, [table, seat, game, ctx, watching, held]);

  const onPlaceRow = (row: MenuRow) => {
    const now = spotMenu;
    setSpotMenu(null);
    if (now === null) return;
    if (row === "pointPlace") store.pointSpot(now.place.spot);
    else if (row === "openPile" && now.pile !== null) tap(now.pile);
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
      <CardMenu rect={spotMenu ? { x: spotMenu.at.x, y: spotMenu.at.y, w: 0, h: 0 } : null} rows={spotMenu?.pile != null ? ["openPile", "pointPlace"] : ["pointPlace"]} frame={size} onRow={onPlaceRow} onClose={() => setSpotMenu(null)} />
    </View>
  );
}
