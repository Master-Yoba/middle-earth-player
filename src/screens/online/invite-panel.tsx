// The waiting room's invite link (docs/design-system.md, Online play): the link in a field-like row, Copy and Share. Copy writes the clipboard; Share opens the system share sheet, and where there is none it copies. A toast says
// what happened. The link holds only the room's code (`<origin>/online/<code>`).
import { Share, View } from "react-native";

import { inviteLink } from "../../campaign/online";
import { BodyText, SecondaryButton, Section } from "../kit/chrome";
import { showToast } from "../kit/toast";
import { copyText } from "../table/clipboard";
import { Text } from "../../ui/text";
import { inviteOrigin } from "./invite-origin";
import { COPY_LINK, INVITE_NOTE, INVITE_TITLE, LINK_COPIED, LINK_NOT_COPIED, SHARE_LINK } from "./words";

async function copy(link: string): Promise<void> {
  showToast((await copyText(link)) ? LINK_COPIED : LINK_NOT_COPIED);
}

async function share(link: string): Promise<void> {
  const outcome = await Share.share({ message: link }).then(
    () => "shared",
    (error: unknown) => ((error as { name?: unknown } | null)?.name === "AbortError" ? "closed" : "failed"),
  );
  if (outcome === "failed") await copy(link);
}

export function InvitePanel({ code }: { code: string }) {
  const link = inviteLink(inviteOrigin(), code);
  return (
    <View testID="online-invite" className="mt-5">
      <Section title={INVITE_TITLE} />
      <BodyText tone="muted">{INVITE_NOTE}</BodyText>
      <Text selectable testID="online-invite-link" className="mt-2 text-body text-bone">
        {link}
      </Text>
      <View className="mt-3 flex-row gap-3">
        <View className="flex-1">
          <SecondaryButton testID="online-invite-copy" label={COPY_LINK} onPress={() => void copy(link)} />
        </View>
        <View className="flex-1">
          <SecondaryButton testID="online-invite-share" label={SHARE_LINK} onPress={() => void share(link)} />
        </View>
      </View>
    </View>
  );
}
