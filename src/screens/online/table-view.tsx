// The online table's screen (docs/architecture.md, Online session, The screens; docs/brief.md, Screens): the table of `src/screens/table/view.tsx` driven by the online store. The world and the rules context come from the configuration's
// last deal, the table's store is `onlineTableStore`, and the dock says whose decision it is while the other player decides (`otherLine`). Nothing is written to a save: the online store keeps the copy. When the game ends
// the table's own outcome sheet leads to the result.
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useStore } from "zustand";

import type { TableStore } from "../../play/store/store";

import type { OnlineStore } from "../../campaign/online";
import { TableMusic } from "../../play/chrome/table-music";
import { bookletOf, campaignOfScenario } from "../data/campaign-data";
import { useDatabases } from "../data/databases";
import { goBack } from "../nav/go-back";
import { createPlayClock } from "../session/play-clock";
import { TableLoading } from "../table/loading";
import { TableView, type OnlineBits, type OpenedTable, type TableNav } from "../table/view";
import { dockLine } from "./table-line";
import { LeaveSheet } from "./leave-sheet";
import { SpectatorsSheet } from "./watch/spectators-sheet";
import { finishTable } from "./table";
import { watchRequest } from "./watch/request";
import { useRemind } from "./remind/state";
import { useSeatFlow } from "./use-seat-flow";
import { useOnlineAccount } from "./use-account";
import { OnlineOverlay } from "./table-overlay";
import { onlineTableStore, openedOf } from "./table-store";
import { canActOf, openHandsOf, roomOf, seatOfSnapshot, shownOf, spectatorCountOf, spectatorsOnOf, useStoreValue, watchersOf, watchingOf, whyNotOf } from "./use-store-value";
import { requestOf } from "./table-request";
import { TABLE_BACK, resignWords, spectatorsRow } from "./words";
import { peekTo } from "../../play/store/use-peek";

// Where a move cannot go for a reason the dock says, the words of the session that are not "waiting for the table" (a move is on its way) or "catching up".
const PASSING = new Set(["Waiting for the table"]);

export function OnlineTable({ store, code }: { store: OnlineStore; code: string }) {
  const router = useRouter();
  const { catalog } = useDatabases();
  const shown = useStoreValue(store, shownOf);
  const opened = openedOf(store, catalog, shown);
  const table = opened ? onlineTableStore(store, opened.ctx) : null;
  if (!opened || !table) return <TableLoading onBack={() => goBack(router, "/scenarios")} backLabel={TABLE_BACK} />;
  return <DealtTable store={store} table={table} opened={opened} code={code} />;
}

function DealtTable({ store, table, opened, code }: { store: OnlineStore; table: TableStore; opened: OpenedTable; code: string }) {
  const clock = useMemo(() => createPlayClock(), []);
  const canAct = useStoreValue(store, canActOf);
  const whyNot = useStoreValue(store, whyNotOf);
  const seatNames = useStore(table, (state) => state.seatNames);
  const watching = useStore(table, (state) => state.watching);
  const game = useStore(table, (state) => state.game);
  const scenarioId = opened.world.scenario.id;
  const campaign = campaignOfScenario(scenarioId);
  const seat = useStoreValue(store, seatOfSnapshot);
  const other = seatNames.find((name, at) => at !== seat && name != null) ?? "the other player";
  // The dock's one line: the other player's decision, or why no move can go now (not while a move of the player's own is on its way).
  const stuck = !canAct && whyNot !== null && !PASSING.has(whyNot) ? whyNot : null;
  const line = dockLine({ game, watching, seatNames, stuck });
  const openHands = useStoreValue(store, openHandsOf);
  const peeking = useStore(table, (state) => state.viewedSeat != null);
  const viewed = useStore(table, (state) => state.viewedSeat);
  const spectating = useStoreValue(store, watchingOf);
  // Remind on Discord stands where the player waits for the other player's decision, never for a spectator; only a tap on it sends (remind/state.ts).
  const { io } = useOnlineAccount();
  const remind = useRemind(code, io);
  const flow = useSeatFlow(store, line, other, watching && !spectating ? remind : null);
  const watchers = useStoreValue(store, watchersOf);
  const spectatorCount = useStoreValue(store, spectatorCountOf);
  const spectatorsOn = useStoreValue(store, spectatorsOnOf);
  const [listOpen, setListOpen] = useState(false);
  const { user } = useDatabases();
  const router = useRouter();
  // A spectator stops watching: the store stops and the table is forgotten as one to watch, then the list of scenarios shows.
  const stopWatching = () => {
    finishTable(user, code);
    router.replace("/scenarios");
  };
  const nav: TableNav = {
    backLabel: TABLE_BACK,
    backAccessibilityLabel: "Back to the scenarios",
    back: "/scenarios",
    outcome: { pathname: "/online/result/[code]", params: { code } },
    booklet: campaign ? bookletOf(campaign.id, scenarioId) : null,
    online: true,
    ...(spectating ? { watching: true as const, leave: stopWatching } : { hands: openHands, spectators: spectatorsRow(spectatorCount, spectatorsOn), leave: flow.leave }),
  };
  const room = useStoreValue(store, roomOf);
  const asked = requestOf(room?.proposal ?? null, seat, other, (reply) => store.dispatch({ type: "reply", ok: reply }));
  // A spectator's dock: the note, the look at the other seat's area and Stop watching. The other seat is the one not shown now.
  const away = viewed === 1 ? 0 : 1;
  const request = spectating ? watchRequest({ title: line, over: game.lost || game.stageCleared, viewName: seatNames[away] ?? null, view: () => peekTo(table, viewed === 1 ? null : 1), stop: stopWatching }) : (asked ?? flow.request);
  const online: OnlineBits = {
    line,
    resign: resignWords(other),
    request,
    hands: (row) => (row === "spectators" ? setListOpen(true) : store.dispatch({ type: "option", option: "openHands", value: !openHands })),
  };
  return (
    <>
      <TableMusic store={table} />
      <TableView session={opened} store={table} clock={clock} nav={nav} intents={() => store.session.active?.intents ?? null} online={online} />
      <OnlineOverlay store={store} handsOpen={openHands && !peeking} peeking={peeking} />
      {spectating ? null : (
        <SpectatorsSheet
          open={listOpen}
          watchers={watchers}
          on={spectatorsOn}
          onRemove={(publicId) => store.dispatch({ type: "removeSpectator", publicId })}
          onToggle={(value) => (setListOpen(false), store.dispatch({ type: "option", option: "spectators", value }))}
          onClose={() => setListOpen(false)}
        />
      )}
      <LeaveSheet open={flow.sheet.open} name={flow.sheet.name} canGive={flow.sheet.canGive} onBack={flow.sheet.back} onGive={flow.sheet.give} onStay={flow.sheet.stay} />
    </>
  );
}
