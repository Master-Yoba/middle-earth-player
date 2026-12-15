// The Chat pill beside the table's menu button and the one-line preview of a new message (docs/design-system.md, Online play, Table chat). The pill carries a dot while lines wait unread; the preview stands at the top of the
// command column for a few seconds and opens the panel when tapped. Neither reads the table: a line wakes these two and nothing else, and they are views over the canvas, so a line records no Skia scene.
import { Pressable, View } from "react-native";

import type { ChatStore } from "../../../campaign/online";
import { CHAT_PILL as PILL_WIDTH } from "../../../play/chrome/top-bar-layout";
import { CONTROL_RADIUS } from "../../../ui/radius";
import { glassSurface } from "../../../ui/surfaces";
import { Text } from "../../../ui/text";
import { touch, useUiScale } from "../../../ui/ui-scale";
import { useTableTokens } from "../../../ui/use-table-tokens";
import { previewOf, unreadOf, useChat } from "./use-chat";
import { CHAT_PILL, chatPillHint } from "./words";

export function ChatPill({ chat }: { chat: ChatStore }) {
  const t = useTableTokens();
  const s = useUiScale();
  const unread = useChat(chat, unreadOf);
  return (
    <Pressable testID="chat-pill" collapsable={false} accessibilityRole="button" accessibilityLabel={chatPillHint(unread)} onPress={() => chat.open()}>
      {({ pressed }) => (
        <View style={{ width: PILL_WIDTH * s, height: touch(s, 44), borderRadius: CONTROL_RADIUS, alignItems: "center", justifyContent: "center", ...glassSurface(pressed, t) }}>
          <Text className="text-label" style={{ color: t.bone }}>
            {CHAT_PILL}
          </Text>
          {unread > 0 ? <View testID="chat-pill-dot" style={{ position: "absolute", top: 6 * s, right: 8 * s, width: 10 * s, height: 10 * s, borderRadius: 5 * s, backgroundColor: t.spirit }} /> : null}
        </View>
      )}
    </Pressable>
  );
}

/** The newest unread line of the other player, one line, for `CHAT_PREVIEW_MS`. `name` is the sender's name; `top` and `right` place it in the screen's frame. */
export function ChatPreview({ chat, name, top, right, width }: { chat: ChatStore; name: string; top: number; right: number; width: number }) {
  const t = useTableTokens();
  const s = useUiScale();
  const line = useChat(chat, previewOf);
  if (!line) return null;
  return (
    <View pointerEvents="box-none" style={{ position: "absolute", top, right, width }}>
      <Pressable testID="chat-preview" accessibilityRole="button" accessibilityLabel={`${name}: ${line.text}`} accessibilityLiveRegion="polite" onPress={() => chat.open()} style={{ borderRadius: 12 * s, paddingHorizontal: 12 * s, paddingVertical: 8 * s, backgroundColor: t.dusk }}>
        <Text numberOfLines={1} className="text-label" style={{ color: t.muted }}>
          <Text className="text-label font-semibold" style={{ color: t.spirit }}>
            {`${name} `}
          </Text>
          {line.text}
        </Text>
      </Pressable>
    </View>
  );
}
