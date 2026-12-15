// What an online table adds over the table's screen (docs/brief.md, Screens; docs/design-system-table.md, Online table): one quiet line for the connection (or a refused move's words), the other player's request to resign with its
// answer, the Update line with its Reload on the web, Continue after a replay that did not match, and Send report when the table has a fault. It draws over the table and holds no game state: it reads the online store's snapshot.
import { useState } from "react";
import { Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { OnlineSnapshot, OnlineStore } from "../../campaign/online";
import { TextButton } from "../kit/chrome";
import { Text } from "../../ui/text";
import { useStoreValue } from "./use-store-value";
import { PlayerName } from "./player-name";
import { REPORT_BUTTON, REPORT_SENT, REPORT_TOO_LARGE, RELOAD_BUTTON, RESIGN_AGREE, RESIGN_KEEP, STATUS_CONTINUE, resignAsked, resignWaiting, statusLine } from "./words";

const WEB = Platform.OS === "web";

// The snapshot's fields this overlay reads, each a primitive or a value the store keeps by reference.
const statusOf = (snapshot: OnlineSnapshot) => snapshot.status;
const roomOf = (snapshot: OnlineSnapshot) => snapshot.room;
const seatOf = (snapshot: OnlineSnapshot) => snapshot.seat;
const presenceOf = (snapshot: OnlineSnapshot) => snapshot.presence;
const reportableOf = (snapshot: OnlineSnapshot) => snapshot.reportable;
const noticeOf = (snapshot: OnlineSnapshot) => snapshot.notice;

function Line({ children, testID }: { children: string; testID: string }) {
  return (
    <Text testID={testID} accessibilityLiveRegion="polite" className="rounded-full bg-night/80 px-3 py-1 text-center text-label text-muted">
      {children}
    </Text>
  );
}

export function OnlineOverlay({ store }: { store: OnlineStore }) {
  const insets = useSafeAreaInsets();
  const status = useStoreValue(store, statusOf);
  const room = useStoreValue(store, roomOf);
  const seat = useStoreValue(store, seatOf);
  const presence = useStoreValue(store, presenceOf);
  const reportable = useStoreValue(store, reportableOf);
  const notice = useStoreValue(store, noticeOf);
  const [report, setReport] = useState<"idle" | "sent" | "large">("idle");
  const other = presence.find((one) => one.seat !== seat) ?? null;
  const line = statusLine(status, other ? { name: other.displayName, connected: other.connected } : null, WEB);
  const proposal = room?.proposal && room.proposal.what.kind === "resign" ? room.proposal : null;
  const mine = proposal !== null && proposal.seat === seat;
  const name = other?.displayName ?? "";
  const sendReport = () => {
    if (store.reportTooLarge()) return setReport("large");
    store.dispatch({ type: "report" });
    setReport("sent");
  };
  return (
    <View pointerEvents="box-none" testID="online-overlay" style={{ position: "absolute", top: insets.top + 64, left: insets.left + 12, right: insets.right + 12, alignItems: "center", gap: 6 }}>
      {line ? <Line testID="online-status">{line}</Line> : notice ? <Line testID="online-notice">{notice}</Line> : null}
      {status.kind === "update" && WEB ? <TextButton testID="online-reload" label={RELOAD_BUTTON} tone="accent" onPress={() => globalThis.location?.reload()} /> : null}
      {status.kind === "mismatch" ? <TextButton testID="online-continue" label={STATUS_CONTINUE} tone="accent" onPress={() => store.dispatch({ type: "continue" })} /> : null}
      {proposal && other ? (
        <View testID="online-resign" className="items-center gap-1 rounded-2xl bg-night/90 px-4 py-2">
          {mine ? (
            <Text testID="online-resign-line" className="text-center text-label text-bone">
              {resignWaiting(name)}
            </Text>
          ) : (
            <>
              <View className="flex-row items-center gap-1">
                <PlayerName name={name} testID="online-resign-name" className="text-label text-bone" />
                <Text testID="online-resign-line" className="text-label text-bone">
                  {resignAsked(name).slice(name.length)}
                </Text>
              </View>
              <View className="flex-row items-center gap-4">
                <TextButton testID="online-resign-agree" label={RESIGN_AGREE} tone="accent" onPress={() => store.dispatch({ type: "reply", ok: true })} />
                <TextButton testID="online-resign-keep" label={RESIGN_KEEP} tone="bone" onPress={() => store.dispatch({ type: "reply", ok: false })} />
              </View>
            </>
          )}
        </View>
      ) : null}
      {reportable ? (
        <View testID="online-report" className="items-center gap-1">
          {report === "idle" ? <TextButton testID="online-report-send" label={REPORT_BUTTON} tone="accent" onPress={sendReport} /> : <Line testID="online-report-line">{report === "sent" ? REPORT_SENT : REPORT_TOO_LARGE}</Line>}
        </View>
      ) : null}
    </View>
  );
}
