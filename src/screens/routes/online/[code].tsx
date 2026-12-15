// The place an invite link and the sign-in's return open: an online table by its room code (docs/architecture.md, Online session, The screens). While online play is not live the route is no place: it goes to the Scenarios tab.
import { Redirect, useLocalSearchParams } from "expo-router";

import { onlinePlayLive } from "../../online/gate";
import { routeCode } from "../../nav/route-code";
import { WaitingRoom } from "../../online/waiting-room";

export default function OnlineTable() {
  const params = useLocalSearchParams<{ code: string }>();
  const code = routeCode(params.code);
  if (!onlinePlayLive() || !code) return <Redirect href="/scenarios" />;
  return <WaitingRoom code={code} />;
}
