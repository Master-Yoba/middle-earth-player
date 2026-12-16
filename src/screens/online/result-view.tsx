// The result of an online game, for both players (docs/architecture.md, Online session, The screens; docs/brief.md, Screens): Victory with the score or Defeat with the reason, the game's details, the feats the game earned, and
// Done and Play again. The result asks for nothing and is final when the player leaves it: the run, with the seat that was this device's, is written then (`recordOnlineRun`) and the table's copy is deleted. Play again opens a
// new waiting room with the same scenario, difficulty and deck and tells the room its code; the other player's result then offers Join. Undo is not offered: the room holds the log.
import { useRouter } from "expo-router";
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { View } from "react-native";

import { faceOf, onlineConfig, openSpecOf, parseOnlineDeck, type OnlineStore } from "../../campaign/online";
import { gameReport } from "../../campaign/report";
import { factsJobOf } from "../../campaign/run-facts/play-facts-job";
import { contextOf } from "../../campaign/session";
import { standaloneResultOf, standaloneStart } from "../../campaign/standalone";
import { ActionBar, BodyText, Label, NavBar, OutcomeTitle, PrimaryButton, Screen, ScreenScroll, StatTile, TextButton } from "../kit/chrome";
import { GameReportView } from "../campaign/game-report";
import { FeatsEarned } from "../feats/earned-group";
import { GameShare } from "../feats/share/game-share";
import { scenarioName } from "../data/campaign-data";
import { useDatabases } from "../data/databases";
import { heroOfWorld } from "../data/feat-store";
import { onlineRunId, onlineRunOf, recordOnlineRun, type OnlineRunInput } from "../data/online-run";
import { goBack } from "../nav/go-back";
import { outcomeLines } from "../history/standalone-words";
import { usePlayFacts } from "../session/use-play-facts";
import { startHosting } from "./host-run";
import { PlayerName } from "./player-name";
import { nonceOf } from "./open-table";
import { dealtOf, onlineTableStore, openedOf } from "./table-store";
import { finishTable } from "./table";
import { useOnlineAccount } from "./use-account";
import { roomOf, seatOfSnapshot, shownOf, useStoreValue } from "./use-store-value";
import { AGAIN_FAILED, AGAIN_OPENING, JOIN_AGAIN, PLAY_AGAIN, RESULT_BACK, RESULT_CLOSED, RESULT_DONE, RESULT_NOT_OVER, againOffered } from "./words";
import { worldForCatalog } from "./world-for";

export function OnlineResult({ store, code }: { store: OnlineStore; code: string }) {
  const router = useRouter();
  const { user, catalog } = useDatabases();
  const { io } = useOnlineAccount();
  const shown = useStoreValue(store, shownOf);
  const room = useStoreValue(store, roomOf);
  const seat = useStoreValue(store, seatOfSnapshot);
  const [said, setSaid] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);
  const dealt = shown ? dealtOf(store) : null;
  const result = useMemo(() => (shown && dealt ? standaloneResultOf(dealt.world, shown) : null), [shown, dealt]);
  const opened = openedOf(store, catalog, shown);
  const table = opened ? onlineTableStore(store, opened.ctx) : null;
  const report = useMemo(() => (shown && dealt && result ? gameReport(shown, dealt.world.cards, table?.getState().destroyedHeroes) : null), [shown, dealt, result, table]);
  const over = shown !== null && dealt !== null && result !== null;
  const other = room?.seats.find((one) => one.seat !== seat);
  const offered = room?.next ?? null;
  const settled = useRef(false);

  // The run of this game as this device writes it, built when asked (never in a render).
  const runInput = (): OnlineRunInput | null => {
    const active = store.session.active;
    if (!shown || !dealt || seat === null) return null;
    return { code, seat, world: dealt.world, loadout: dealt.loadout, state: shown, active, endedAt: Date.now() };
  };
  const pendingRun = () => {
    const input = runInput();
    const run = input ? onlineRunOf(input) : null;
    return run ? { run, log: null } : null;
  };
  usePlayFacts(user, over, () => {
    const input = runInput();
    if (!input || !input.active || !dealt) return null;
    const { loadout, world } = dealt;
    return { runId: onlineRunId(code), job: () => factsJobOf(input.active!, (seed) => standaloneStart(world, 2, loadout, seed), contextOf(world)), hero: heroOfWorld(world), preview: pendingRun };
  });
  // Leaving makes the result final: the run is written and the table's copy goes. A second call writes nothing more.
  const settle = (): void => {
    if (settled.current || !over) return;
    const input = runInput();
    if (!input) return;
    settled.current = true;
    recordOnlineRun(user, input);
    finishTable(user, code);
  };
  const settleOnUnmount = useEffectEvent(settle);
  useEffect(() => () => settleOnUnmount(), []);

  const leave = (): void => {
    settle();
    router.replace("/scenarios");
  };
  const join = (): void => {
    if (offered === null) return;
    settle();
    router.replace({ pathname: "/online/[code]", params: { code: offered } });
  };
  async function again(): Promise<void> {
    if (opening || !dealt || seat === null || !room) return;
    const deck = parseOnlineDeck(store.session.deal?.decks[seat]);
    if (!deck) return setSaid(AGAIN_FAILED);
    setSaid(null);
    setOpening(true);
    const config = onlineConfig({ worldFor: worldForCatalog(catalog), nonce: nonceOf(io.random(9)), difficulty: dealt.difficulty, openSpec: openSpecOf(room.scenarioId, dealt.difficulty, room.options) });
    const hosting = startHosting({ user, io, config, deck, face: faceOf(dealt.world, 0, deck, room.options.openHands), deckId: null });
    const done = hosting ? await hosting.done : null;
    setOpening(false);
    if (done?.kind !== "opened") return setSaid(AGAIN_FAILED);
    store.dispatch({ type: "again", code: done.code });
    settle();
    router.replace({ pathname: "/online/[code]", params: { code: done.code } });
  }

  const back = <NavBar onBack={() => { settle(); goBack(router, "/scenarios"); }} backTestID="online-result-back" backLabel={RESULT_BACK} />;
  if (!shown || !dealt) {
    return (
      <Screen testID="online-result" scene="calm">
        {back}
        <BodyText tone="muted" testID="online-result-closed">
          {RESULT_CLOSED}
        </BodyText>
      </Screen>
    );
  }
  if (!result) {
    return (
      <Screen testID="online-result" scene="calm">
        <NavBar onBack={() => goBack(router, { pathname: "/online/table/[code]", params: { code } })} backTestID="online-result-table" backLabel="Table" />
        <BodyText tone="muted" testID="online-result-not-over">
          {RESULT_NOT_OVER}
        </BodyText>
      </Screen>
    );
  }
  const won = result.outcome === "won";
  const runId = onlineRunId(code);
  const lines =
    result.outcome === "won" ? (
      <View className="mt-4" testID="online-result-lines">
        <View className="flex-row gap-2">
          <StatTile label="Score" value={String(result.score.score)} />
          <StatTile label="Rounds" value={String(result.score.rounds)} />
          <StatTile label="Victory points" value={String(result.score.victoryPoints)} />
        </View>
        <Label className="mt-2 text-center">Lower score is better.</Label>
      </View>
    ) : (
      <View className="mt-6 gap-1" testID="online-result-lines">
        {outcomeLines(result, report?.lossReason).map((line) => (
          <BodyText key={line} tone="muted" className="text-center">
            {line}
          </BodyText>
        ))}
      </View>
    );
  return (
    <Screen testID="online-result" scene={won ? "victory" : "ember"}>
      {back}
      <ScreenScroll top={16} bottom={24} max="readable" keepPosition>
        <OutcomeTitle won={won} scenario={scenarioName(room?.scenarioId ?? dealt.world.scenario.id)} testID="online-result-title" />
        {lines}
        <GameShare runId={runId} pending={pendingRun} />
        <FeatsEarned runId={runId} pending={pendingRun} onOpenHistory={() => router.push("/history")} />
        {report ? (
          <View className="mt-8">
            <GameReportView report={report} tiles={won} />
          </View>
        ) : null}
      </ScreenScroll>
      <ActionBar>
        {offered !== null && other ? (
          <View className="gap-1" testID="online-again-offer">
            <View className="flex-row flex-wrap items-center justify-center">
              <PlayerName name={other.displayName} publicId={other.publicId} testID="online-again-name" className="text-label text-muted" />
              <Label>{againOffered(other.displayName).slice(other.displayName.length)}</Label>
            </View>
            <PrimaryButton label={JOIN_AGAIN} testID="online-again-join" onPress={join} />
            <View className="items-center">
              <TextButton label={RESULT_DONE} testID="online-result-done" tone="bone" onPress={leave} />
            </View>
          </View>
        ) : (
          <>
            <PrimaryButton label={RESULT_DONE} testID="online-result-done" onPress={leave} />
            <View className="mt-1 items-center">
              <TextButton label={PLAY_AGAIN} testID="online-result-again" tone="accent" disabled={opening} onPress={() => void again()} />
            </View>
          </>
        )}
        {opening ? <Label className="mt-1 text-center">{AGAIN_OPENING}</Label> : null}
        {said ? (
          <Label tone="danger" className="mt-1 text-center" testID="online-result-said">
            {said}
          </Label>
        ) : null}
      </ActionBar>
    </Screen>
  );
}
