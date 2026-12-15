// The Online play page of Settings (docs/design-system.md, Online play; docs/plans/online-multiplayer.md, 10): the display name with Change, and the players the account blocked, each with Unblock. The page asks the account server for
// the profile and the list when it shows, and draws only while a player is signed in; a signed-out player is told where to sign in. Nothing is sent before the page shows.
import { useEffect, useState } from "react";
import { View } from "react-native";

import type { BlockedPlayer } from "../../account/answers-lobby";
import { listBlocks, readProfile, unblockPlayer } from "../../account/api";
import { BodyText, Label, Section, TextButton } from "../../kit/chrome";
import { useUiScale } from "../../../ui/ui-scale";
import { NameSheet } from "../sheets";
import { useOnlineAccount } from "../use-account";
import { BLOCKED_TITLE, BLOCKS_FAILED, DISPLAY_NAME_ROW, NAME_CHANGE, NO_BLOCKS, NO_NAME_YET, SETTINGS_SIGN_IN, UNBLOCK, blockedOn, unblockHint } from "../words";

type Asked = "asking" | "failed" | "done";

export function OnlineSettingsPage() {
  const s = useUiScale();
  const { io, state } = useOnlineAccount();
  const signedIn = state.kind === "signed-in";
  const [name, setName] = useState<string | null>(null);
  const [blocks, setBlocks] = useState<BlockedPlayer[]>([]);
  const [asked, setAsked] = useState<Asked>("asking");
  const [sheet, setSheet] = useState(false);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (!signedIn) return;
    let current = true;
    void Promise.all([readProfile(io), listBlocks(io)]).then(([profile, list]) => {
      if (!current) return;
      if (profile.ok) setName(profile.value.displayName);
      if (list.ok) setBlocks(list.value);
      setAsked(profile.ok && list.ok ? "done" : "failed");
    });
    return () => {
      current = false;
    };
  }, [io, signedIn, round]);

  async function unblock(player: BlockedPlayer): Promise<void> {
    const done = await unblockPlayer(io, player.publicId);
    if (done.ok) setBlocks((now) => now.filter((each) => each.publicId !== player.publicId));
    else setAsked("failed");
  }

  if (!signedIn) {
    return (
      <View testID="app-settings-page-online" style={{ gap: 4 * s }}>
        <BodyText tone="muted" testID="app-settings-online-signed-out">
          {SETTINGS_SIGN_IN}
        </BodyText>
      </View>
    );
  }
  return (
    <View testID="app-settings-page-online" style={{ gap: 4 * s }}>
      <Section title={DISPLAY_NAME_ROW} />
      <View className="flex-row items-center justify-between gap-3">
        <BodyText testID="app-settings-online-name">{name ?? NO_NAME_YET}</BodyText>
        <TextButton testID="app-settings-online-change" label={NAME_CHANGE} tone="accent" onPress={() => setSheet(true)} />
      </View>
      <Section title={BLOCKED_TITLE} />
      {asked === "failed" ? (
        <Label tone="danger" testID="app-settings-online-failed">
          {BLOCKS_FAILED}
        </Label>
      ) : null}
      {asked === "done" && blocks.length === 0 ? <Label testID="app-settings-online-none">{NO_BLOCKS}</Label> : null}
      {blocks.map((player) => (
        <View key={player.publicId} testID={`app-settings-online-block-${player.publicId}`} className="min-h-touch flex-row items-center justify-between gap-3">
          <View className="min-w-0 flex-1">
            <BodyText>{player.displayName ?? NO_NAME_YET}</BodyText>
            <Label>{blockedOn(new Date(player.blockedAt).toLocaleDateString(undefined, { day: "numeric", month: "long" }))}</Label>
          </View>
          <TextButton testID={`app-settings-online-unblock-${player.publicId}`} label={UNBLOCK} tone="accent" accessibilityHint={unblockHint(player.displayName ?? NO_NAME_YET)} onPress={() => void unblock(player)} />
        </View>
      ))}
      <NameSheet
        visible={sheet}
        onClose={() => setSheet(false)}
        io={io}
        onSaved={() => {
          setSheet(false);
          setRound((now) => now + 1);
        }}
      />
    </View>
  );
}
