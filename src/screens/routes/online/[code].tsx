// The place an invite link and the sign-in's return open: an online table by its room code (docs/architecture.md, Online session). The waiting room replaces this stub. While online play is not live the route
// is no place: it goes to the Scenarios tab.
import { Redirect, useRouter } from "expo-router";

import { onlinePlayLive } from "../../online/gate";
import { BodyText, NavBar, Screen } from "../../kit/chrome";
import { goBack } from "../../nav/go-back";

export default function OnlineTable() {
  const router = useRouter();
  if (!onlinePlayLive()) return <Redirect href="/scenarios" />;
  return (
    <Screen testID="online-table">
      <NavBar backLabel="Scenarios" backTestID="online-table-back" onBack={() => goBack(router, "/scenarios")} />
      <BodyText className="mt-4">Loading the table.</BodyText>
    </Screen>
  );
}
