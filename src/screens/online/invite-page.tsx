// The invite page of a phone's browser (docs/design-system.md, Online play; docs/plans/online-multiplayer.md, 9, Invite link): the invite's eyebrow, a title, what the link says, one row for the table, and in the bar Open in the app (the app's
// own scheme, which opens the same table on Android and iOS) and Play in the browser (the waiting room, as an invite link opens it elsewhere). The room gives no scenario or host without a sign-in, so the page shows only what the link holds.
// The choice is held by the caller for this visit only.
import { useState } from "react";
import { View } from "react-native";

import { inviteAppLink } from "../../campaign/online";
import { ActionBar, BodyText, Eyebrow, Label, Panel, PrimaryButton, Screen, ScreenTitle, SecondaryButton } from "../kit/chrome";
import { Text } from "../../ui/text";
import { APP_NOT_OPENED, INVITE_PAGE_EYEBROW, INVITE_PAGE_LINE, INVITE_PAGE_NOTE, INVITE_PAGE_ROW, INVITE_PAGE_ROW_NOTE, INVITE_PAGE_TITLE, OPEN_IN_APP, PLAY_IN_BROWSER } from "./words";

/** Opens the app's scheme from the browser. A page with no `location` does nothing. */
function openScheme(link: string): void {
  (globalThis as { location?: { assign(url: string): void } }).location?.assign(link);
}

export function InvitePage({ code, onBrowser }: { code: string; onBrowser: () => void }) {
  const [tried, setTried] = useState(false);
  return (
    <Screen testID="online-invite-page">
      <View className="mt-6 flex-1">
        <Eyebrow>{INVITE_PAGE_EYEBROW}</Eyebrow>
        <View className="mt-3">
          <ScreenTitle>{INVITE_PAGE_TITLE}</ScreenTitle>
        </View>
        <BodyText tone="muted" className="mt-3" testID="online-invite-page-line">
          {INVITE_PAGE_LINE}
        </BodyText>
        <Panel className="mt-4" testID="online-invite-page-row">
          <Text className="font-display text-title text-bone">{INVITE_PAGE_ROW}</Text>
          <Label className="mt-1">{INVITE_PAGE_ROW_NOTE}</Label>
        </Panel>
        <View className="flex-1" />
        <BodyText tone="muted" className="mb-6" testID="online-invite-page-note">
          {tried ? APP_NOT_OPENED : INVITE_PAGE_NOTE}
        </BodyText>
      </View>
      <ActionBar testID="online-invite-page-bar">
        <PrimaryButton
          testID="online-invite-open-app"
          label={OPEN_IN_APP}
          onPress={() => {
            setTried(true);
            openScheme(inviteAppLink(code));
          }}
        />
        <View className="mt-3">
          <SecondaryButton testID="online-invite-browser" label={PLAY_IN_BROWSER} onPress={onBrowser} />
        </View>
      </ActionBar>
    </Screen>
  );
}
