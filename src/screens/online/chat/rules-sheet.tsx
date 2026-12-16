// The rules sheet (docs/online-chat-duties.md, What the owner must do, terms and chat rules): shown before a player's first message, accepted once per account. Accept sends the message that waited; Not now keeps the text in the field.
import { View } from "react-native";

import { PrimaryButton, TextButton } from "../../kit/chrome";
import { Text } from "../../../ui/text";
import { Sheet, useNight } from "../sheets";
import { RULES_ACCEPT, RULES_LATER, RULES_LINES, RULES_TITLE } from "./words";

export function RulesSheet({ open, onAccept, onLater }: { open: boolean; onAccept: () => void; onLater: () => void }) {
  const night = useNight();
  return (
    <Sheet visible={open} onClose={onLater} closeLabel={RULES_LATER} testID="chat-rules" title={RULES_TITLE}>
      <View className="gap-3">
        {RULES_LINES.map((line) => (
          <Text key={line} className={`text-body ${night ? "text-muted" : "text-inkMuted"}`}>
            {line}
          </Text>
        ))}
      </View>
      <View className="mt-4 gap-2">
        <PrimaryButton testID="chat-rules-accept" label={RULES_ACCEPT} surface={night ? "night" : "paper"} onPress={onAccept} />
        <View className="items-center">
          <TextButton testID="chat-rules-later" label={RULES_LATER} tone={night ? "accent" : "ink"} onPress={onLater} />
        </View>
      </View>
    </Sheet>
  );
}
