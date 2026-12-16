// The Chat button of the waiting room (docs/design-system.md, Online play, Table chat): the two players may write before the deal. It opens the panel (chat/panel.tsx), which the waiting room lays over the screen. Nothing for a
// spectator, while the second seat is empty or while chat is off on this device.
import { View } from "react-native";

import { SecondaryButton } from "../../kit/chrome";
import { Text } from "../../../ui/text";
import { useChatKit } from "./host";
import { unreadOf, useChat } from "./use-chat";
import { CHAT_PILL, chatPillHint } from "./words";

export function LobbyChatRow({ ready }: { ready: boolean }) {
  const kit = useChatKit();
  if (!kit || !kit.visible || !ready) return null;
  return <Row chat={kit.chat} />;
}

function Row({ chat }: { chat: NonNullable<ReturnType<typeof useChatKit>>["chat"] }) {
  const unread = useChat(chat, unreadOf);
  return (
    <View className="mt-3 flex-row items-center gap-3" testID="online-chat-row">
      <SecondaryButton testID="online-chat-open" label={CHAT_PILL} accessibilityLabel={chatPillHint(unread)} onPress={() => chat.open()} />
      {unread > 0 ? (
        <Text testID="online-chat-unread" className="text-label text-muted">
          {`${unread} new`}
        </Text>
      ) : null}
    </View>
  );
}
