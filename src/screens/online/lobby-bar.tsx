// The waiting room's controls (docs/design-system.md, Online play): the bar with Ready and the host's Deal, and under the content the table's own: the host's Remove and Close table, a guest's Leave table. Each sends one intent to
// the store; the room answers with the new picture, or a refusal the store keeps (`notice`).
import { useRouter } from "expo-router";
import { useState } from "react";
import { useWindowDimensions, View } from "react-native";

import type { Lobby, OnlineStore } from "../../campaign/online";
import { useDatabases } from "../data/databases";
import { Label, NoticeSheet, PrimaryButton, SecondaryButton, TextButton } from "../kit/chrome";
import { finishTable } from "./table";
import { roomOf, useStoreValue } from "./use-store-value";
import { CLOSE_BODY, CLOSE_BUTTON, CLOSE_CONFIRM, CLOSE_KEEP, CLOSE_TITLE, DEAL_BUTTON, LEAVE_ASK, LEAVE_BUTTON, READY_BUTTON, UNREADY_BUTTON, lobbyLine, removeAsk, removeLabel } from "./words";
import { STOP_WATCHING } from "./watch/words";

/** Sends the intent that ends this player's place and, once the room's answer closes the socket, deletes the copy and stops the store. The screen leaves at once. */
function endPlace(store: OnlineStore, user: Parameters<typeof finishTable>[0], code: string | null, intent: "leave" | "closeTable"): void {
  store.dispatch({ type: intent });
  if (code === null) return;
  const off = store.subscribe(() => {
    if (store.getSnapshot().status.kind !== "ended") return;
    off();
    finishTable(user, code);
  });
}

const noticeOf = (snapshot: { notice: string | null }) => snapshot.notice;

/** The foot of the screen: the line that says what holds the table back, I'm ready or Cancel ready, and for the host Deal (secondary until both seats are ready). The buttons wait while the connection is down. */
export function LobbyBar({ store, lobby, ready, dropped }: { store: OnlineStore; lobby: Lobby; ready: boolean; dropped: boolean }) {
  const notice = useStoreValue(store, noticeOf);
  const { width, height } = useWindowDimensions();
  const seated = lobby.mine !== null;
  const host = lobby.mine === 0;
  const line = lobbyLine(lobby);
  const readyButton = ready ? (
    <SecondaryButton testID="online-unready" label={UNREADY_BUTTON} tone="bone" disabled={dropped} onPress={() => store.dispatch({ type: "ready", ready: false })} />
  ) : (
    <PrimaryButton testID="online-ready" label={READY_BUTTON} disabled={dropped || !lobby.canReady} onPress={() => store.dispatch({ type: "ready", ready: true })} />
  );
  const dealButton = lobby.canDeal ? (
    <PrimaryButton testID="online-deal" label={DEAL_BUTTON} disabled={dropped} onPress={() => store.dispatch({ type: "deal" })} />
  ) : (
    <SecondaryButton testID="online-deal" label={DEAL_BUTTON} tone="bone" disabled onPress={() => undefined} />
  );
  // On a wide screen the two buttons share a row.
  const row = width > height && seated && host;
  return (
    <View className="gap-2">
      {notice ? (
        <Label tone="danger" testID="online-notice">
          {notice}
        </Label>
      ) : null}
      {line ? (
        <Label tone="muted" testID="online-waiting" className="text-center">
          {line}
        </Label>
      ) : null}
      <View className={row ? "flex-row gap-3" : "gap-2"}>
        {seated ? <View className={row ? "flex-1" : undefined}>{readyButton}</View> : null}
        {host ? <View className={row ? "flex-1" : undefined}>{dealButton}</View> : null}
      </View>
    </View>
  );
}

type Asking = "close" | "remove" | "leave" | null;

/** Remove (the host, with a guest seated), Close table (the host) and Leave table (a guest). Each asks first, and the question says what the player and the other player get. */
export function TableControls({ store, host, hasGuest, guestName, seated }: { store: OnlineStore; host: boolean; hasGuest: boolean; guestName: string | null; seated: boolean }) {
  const router = useRouter();
  const { user } = useDatabases();
  const code = useStoreValue(store, roomOf)?.code ?? null;
  const [asking, setAsking] = useState<Asking>(null);

  function answer(): void {
    const was = asking;
    setAsking(null);
    if (was === "remove") return store.dispatch({ type: "remove" });
    endPlace(store, user, code, was === "leave" ? "leave" : "closeTable");
    router.replace("/scenarios");
  }
  // A spectator has no place to give up: Stop watching stops the store and goes back to the list.
  if (!seated) {
    const stop = () => {
      if (code) finishTable(user, code);
      router.replace("/scenarios");
    };
    return (
      <View className="mt-6 items-center gap-1" testID="online-table-controls">
        <TextButton testID="online-stop-watching" label={STOP_WATCHING} tone="danger" onPress={stop} />
      </View>
    );
  }
  const remove = guestName ? removeAsk(guestName) : null;
  const ask =
    asking === "close"
      ? { title: CLOSE_TITLE, body: CLOSE_BODY, keep: CLOSE_KEEP, confirm: CLOSE_CONFIRM }
      : asking === "leave"
        ? { ...LEAVE_ASK, confirm: LEAVE_BUTTON }
        : asking === "remove" && remove && guestName
          ? { ...remove, confirm: removeLabel(guestName) }
          : null;
  return (
    <View className="mt-6 items-center gap-1" testID="online-table-controls">
      {host && hasGuest && guestName ? <TextButton testID="online-remove" label={removeLabel(guestName)} tone="danger" onPress={() => setAsking("remove")} /> : null}
      {host ? <TextButton testID="online-close" label={CLOSE_BUTTON} tone="danger" onPress={() => setAsking("close")} /> : <TextButton testID="online-leave" label={LEAVE_BUTTON} tone="danger" onPress={() => setAsking("leave")} />}
      <NoticeSheet
        open={ask !== null}
        onClose={() => setAsking(null)}
        closeLabel={ask?.keep ?? CLOSE_KEEP}
        testID="online-close-sheet"
        parts={[{ title: ask?.title ?? CLOSE_TITLE, sentences: [ask?.body ?? CLOSE_BODY] }]}
        answers={[
          { label: ask?.keep ?? CLOSE_KEEP, testID: "online-close-keep", onPress: () => setAsking(null) },
          { label: ask?.confirm ?? CLOSE_CONFIRM, testID: "online-close-confirm", onPress: answer },
        ]}
      />
    </View>
  );
}
