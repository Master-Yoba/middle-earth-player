// The Online play page of Settings (docs/design-system.md, Online play; docs/plans/online-multiplayer.md, 10): the display name with Change, and the players the account blocked, each with Unblock. The page asks the account server for
// the profile and the list when it shows, and draws only while a player is signed in; a signed-out player is told where to sign in. Nothing is sent before the page shows.
import { useEffect, useState } from "react";
import { View } from "react-native";
import { useStore } from "zustand";

import type { BlockedPlayer } from "../../account/answers-lobby";
import { listBlocks, putRemind, readProfile, readRemind, unblockPlayer, type RemindSetting } from "../../account/api";
import { BodyText, Label, SettingSwitch, Section, TextButton } from "../../kit/chrome";
import { tableSettings } from "../../../ui/table-settings";
import { useUiScale } from "../../../ui/ui-scale";
import { SETTINGS_CHAT, SETTINGS_CHAT_DETAIL } from "../chat/words";
import { NameSheet } from "../sheets";
import { useOnlineAccount } from "../use-account";
import { dayLabel } from "../when";
import { BLOCKED_TITLE, BLOCKS_FAILED, DISPLAY_NAME_ROW, NAME_CHANGE, NO_BLOCKS, NO_NAME_YET, SETTINGS_SIGN_IN, UNBLOCK, blockedOn, unblockHint } from "./words";
import { REMIND_SETTING, REMIND_SETTING_DETAIL, REMIND_SETTING_FAILED, REMIND_SETTING_NO_DISCORD } from "../remind/words";

type Asked = "asking" | "failed" | "done";

export function OnlineSettingsPage() {
  const s = useUiScale();
  const { io, state } = useOnlineAccount();
  const signedIn = state.kind === "signed-in";
  const [name, setName] = useState<string | null>(null);
  const [blocks, setBlocks] = useState<BlockedPlayer[]>([]);
  const [remind, setRemind] = useState<RemindSetting | null>(null);
  const [remindFailed, setRemindFailed] = useState(false);
  const [asked, setAsked] = useState<Asked>("asking");
  const [sheet, setSheet] = useState(false);
  const [round, setRound] = useState(0);
  const [today] = useState(() => Date.now());
  const chatOff = useStore(tableSettings, (state) => state.settings.chatOff);

  useEffect(() => {
    if (!signedIn) return;
    let current = true;
    void Promise.all([readProfile(io), listBlocks(io), readRemind(io)]).then(([profile, list, setting]) => {
      if (!current) return;
      if (profile.ok) setName(profile.value.displayName);
      if (list.ok) setBlocks(list.value);
      if (setting.ok) setRemind(setting.value);
      setAsked(profile.ok && list.ok && setting.ok ? "done" : "failed");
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

  // The switch is kept on the account server: it shows the new value at once and goes back when the server does not take it.
  async function changeRemind(on: boolean): Promise<void> {
    if (remind === null) return;
    setRemind({ ...remind, on });
    setRemindFailed(false);
    const done = await putRemind(io, on);
    if (done.ok) setRemind(done.value);
    else {
      setRemind(remind);
      setRemindFailed(true);
    }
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
      {remind !== null ? (
        <>
          <SettingSwitch
            roomy
            testID="app-settings-online-remind"
            label={REMIND_SETTING}
            detail={remind.discord ? REMIND_SETTING_DETAIL : REMIND_SETTING_NO_DISCORD}
            value={remind.on}
            dim={!remind.discord}
            onChange={(on) => void changeRemind(on)}
          />
          {remindFailed ? (
            <Label tone="danger" testID="app-settings-online-remind-failed">
              {REMIND_SETTING_FAILED}
            </Label>
          ) : null}
        </>
      ) : null}
      <SettingSwitch roomy testID="app-settings-online-chat" label={SETTINGS_CHAT} detail={SETTINGS_CHAT_DETAIL} value={!chatOff} onChange={(on) => tableSettings.getState().update({ chatOff: !on })} />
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
            <Label>{blockedOn(dayLabel(player.blockedAt, today))}</Label>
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
