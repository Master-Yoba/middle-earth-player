// The waiting room's controls (docs/design-system.md, Online play): the bar with Ready and the host's Deal, and under the content the table's own: the host's Remove and Close table, a guest's Leave table. Each sends one intent to
// the store; the room answers with the new picture, or a refusal the store keeps (`notice`).
import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import type { Lobby, OnlineStore } from "../../campaign/online";
import { useDatabases } from "../data/databases";
import { Label, NoticeSheet, PrimaryButton, SecondaryButton, TextButton } from "../kit/chrome";
import { finishTable } from "./table";
import { roomOf, useStoreValue } from "./use-store-value";
import { CLOSE_BODY, CLOSE_BUTTON, CLOSE_CONFIRM, CLOSE_KEEP, CLOSE_TITLE, DEAL_BUTTON, LEAVE_BUTTON, READY_BUTTON, UNREADY_BUTTON, removeLabel } from "./words";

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

/** The foot of the screen: the line that says why Deal is held, Ready or Not ready, and for the host Deal. */
export function LobbyBar({ store, lobby, ready }: { store: OnlineStore; lobby: Lobby; ready: boolean }) {
  const notice = useStoreValue(store, noticeOf);
  const seated = lobby.mine !== null;
  const host = lobby.mine === 0;
  return (
    <View className="gap-2">
      {notice ? (
        <Label tone="danger" testID="online-notice">
          {notice}
        </Label>
      ) : null}
      {host && lobby.waiting ? (
        <Label tone="muted" testID="online-waiting" className="text-center">
          {lobby.waiting}
        </Label>
      ) : null}
      {seated ? (
        <>
          {ready ? (
            <SecondaryButton testID="online-unready" label={UNREADY_BUTTON} tone="bone" onPress={() => store.dispatch({ type: "ready", ready: false })} />
          ) : (
            <PrimaryButton testID="online-ready" label={READY_BUTTON} disabled={!lobby.canReady} onPress={() => store.dispatch({ type: "ready", ready: true })} />
          )}
        </>
      ) : null}
      {host ? <PrimaryButton testID="online-deal" label={DEAL_BUTTON} disabled={!lobby.canDeal} onPress={() => store.dispatch({ type: "deal" })} /> : null}
    </View>
  );
}

/** Remove (the host, with a guest seated), Close table (the host) and Leave table (a guest). Close asks first. */
export function TableControls({ store, host, hasGuest, guestName, seated }: { store: OnlineStore; host: boolean; hasGuest: boolean; guestName: string | null; seated: boolean }) {
  const router = useRouter();
  const { user } = useDatabases();
  const code = useStoreValue(store, roomOf)?.code ?? null;
  const [asking, setAsking] = useState(false);

  function close(): void {
    setAsking(false);
    endPlace(store, user, code, "closeTable");
    router.replace("/scenarios");
  }
  if (!seated) return null;
  return (
    <View className="mt-6 items-center gap-1" testID="online-table-controls">
      {host && hasGuest && guestName ? <TextButton testID="online-remove" label={removeLabel(guestName)} tone="danger" onPress={() => store.dispatch({ type: "remove" })} /> : null}
      {host ? (
        <TextButton testID="online-close" label={CLOSE_BUTTON} tone="danger" onPress={() => setAsking(true)} />
      ) : (
        <TextButton
          testID="online-leave"
          label={LEAVE_BUTTON}
          tone="danger"
          onPress={() => {
            endPlace(store, user, code, "leave");
            router.replace("/scenarios");
          }}
        />
      )}
      <NoticeSheet
        open={asking}
        onClose={() => setAsking(false)}
        closeLabel={CLOSE_KEEP}
        testID="online-close-sheet"
        parts={[{ title: CLOSE_TITLE, sentences: [CLOSE_BODY] }]}
        answers={[
          { label: CLOSE_KEEP, testID: "online-close-keep", onPress: () => setAsking(false) },
          { label: CLOSE_CONFIRM, testID: "online-close-confirm", onPress: close },
        ]}
      />
    </View>
  );
}
