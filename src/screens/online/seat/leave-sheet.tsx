// The Leave sheet of an online table in play (docs/design-system.md, Online play; docs/brief.md, Screens, Online table): Back to Scenarios (the table stays open and the player can come back), Give my seat to <name> and
// Stay at the table. It is the paper sheet of the online sheets, in the theme in force. Giving the seat is final, so the sheet is its question: the room hears it, and the table then ends this player's place.
import { View } from "react-native";

import { PrimaryButton, SecondaryButton, TextButton } from "../../kit/chrome";
import { Text } from "../../../ui/text";
import { Sheet, useNight } from "../sheets";
import { GIVE_WAIT_NOTE, LEAVE_BACK, LEAVE_SHEET_TITLE, LEAVE_STAY, giveSeatButton, leaveSheetBody } from "./words";

export function LeaveSheet({ open, name, canGive, onBack, onGive, onStay }: { open: boolean; name: string; canGive: boolean; onBack: () => void; onGive: () => void; onStay: () => void }) {
  const night = useNight();
  return (
    <Sheet visible={open} onClose={onStay} closeLabel={LEAVE_STAY} testID="online-leave-sheet" title={LEAVE_SHEET_TITLE}>
      <Text className={`text-body ${night ? "text-bone" : "text-ink"}`}>{leaveSheetBody(name)}</Text>
      <View className="mt-4 gap-2">
        <PrimaryButton testID="online-leave-back" label={LEAVE_BACK} surface={night ? "night" : "paper"} onPress={onBack} />
        <SecondaryButton testID="online-leave-give" label={giveSeatButton(name)} paper={!night} disabled={!canGive} onPress={onGive} />
        {canGive ? null : (
          <Text testID="online-leave-give-note" className={`text-center text-label ${night ? "text-muted" : "text-inkMuted"}`}>
            {GIVE_WAIT_NOTE}
          </Text>
        )}
        <View className="items-center">
          <TextButton testID="online-leave-stay" label={LEAVE_STAY} tone={night ? "accent" : "ink"} onPress={onStay} />
        </View>
      </View>
    </Sheet>
  );
}
