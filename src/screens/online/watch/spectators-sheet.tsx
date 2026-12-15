// The spectators of an online table, for a seat (docs/design-system.md, Online play; docs/plans/online-multiplayer.md, 13): a paper sheet that lists who watches, each with Remove, and the Spectators switch that asks the other
// player to change the option. The list is the room's (`watchers`), names only. Remove is the room's decision: the removed spectator is closed out and cannot watch this table again. The switch shows the option as it is:
// a tap asks the other player (a dock request), and the sheet closes so the dock's question is in view.
import { View } from "react-native";

import type { Watcher } from "../../../campaign/online/protocol";
import { SecondaryButton, SettingSwitch, TextButton } from "../../kit/chrome";
import { rowSurface } from "../../../ui/surfaces";
import { Text } from "../../../ui/text";
import { useTableTokens } from "../../../ui/use-table-tokens";
import { Sheet, useNight } from "../sheets";
import { NO_SPECTATORS_YET, REMOVE_SPECTATOR, SPECTATORS_CLOSE, SPECTATORS_SHEET_BODY, SPECTATORS_SHEET_TITLE, removeSpectatorHint, spectatorsHelp } from "./words";
import { SPECTATORS_LABEL } from "../words";

export function SpectatorsSheet({ open, watchers, on, onRemove, onToggle, onClose }: { open: boolean; watchers: readonly Watcher[]; on: boolean; onRemove: (publicId: string) => void; onToggle: (value: boolean) => void; onClose: () => void }) {
  const night = useNight();
  const t = useTableTokens();
  const muted = night ? "text-muted" : "text-inkMuted";
  return (
    <Sheet
      visible={open}
      onClose={onClose}
      closeLabel={SPECTATORS_CLOSE}
      testID="online-spectators-sheet"
      title={SPECTATORS_SHEET_TITLE}
      footer={
        <View className="mt-3 items-center">
          <TextButton testID="online-spectators-close" label={SPECTATORS_CLOSE} tone={night ? "accent" : "ink"} onPress={onClose} />
        </View>
      }
    >
      <Text className={`text-body ${muted}`}>{SPECTATORS_SHEET_BODY}</Text>
      <View className="mt-3 gap-2" testID="online-spectators-list">
        {watchers.length === 0 ? (
          <Text testID="online-spectators-none" className={`text-body ${muted}`}>
            {NO_SPECTATORS_YET}
          </Text>
        ) : (
          watchers.map((watcher) => (
            <View key={watcher.publicId} testID={`online-spectator-${watcher.publicId}`} className="min-h-[56px] flex-row items-center justify-between gap-3 rounded-item px-3 py-2" style={rowSurface(false, t)}>
              <Text numberOfLines={1} className={`min-w-0 flex-1 font-display text-heading ${night ? "text-bone" : "text-ink"}`}>
                {watcher.displayName}
              </Text>
              <SecondaryButton testID={`online-spectator-remove-${watcher.publicId}`} label={REMOVE_SPECTATOR} tone={night ? "accent" : "danger"} paper={!night} accessibilityHint={removeSpectatorHint(watcher.displayName)} onPress={() => onRemove(watcher.publicId)} />
            </View>
          ))
        )}
      </View>
      <View className="mt-4">
        <SettingSwitch testID="online-spectators-switch" surface={night ? "night" : "paper"} label={SPECTATORS_LABEL} detail={spectatorsHelp(on)} value={on} onChange={(value) => onToggle(value)} />
      </View>
    </Sheet>
  );
}
