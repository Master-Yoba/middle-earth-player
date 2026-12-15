// The Scenarios tab's Online tables section (docs/brief.md, Screens; docs/design-system.md, Online play): its heading, the player's own tables (the account server's list joined with the games this device holds: the other player's
// name, Your turn or Waiting for) and the Join with a link control. A tap on a table opens it. Shown only where online play is live; the list asks the server when the section shows and the player is signed in.
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";

import { codeOfInvite } from "../../campaign/online";
import { listRooms } from "../account/api";
import type { TableRow } from "../account/answers";
import { useDatabases } from "../data/databases";
import { scenarioName } from "../data/campaign-data";
import { listOnlineGames, type OnlineGameRow } from "../data/online-games";
import { Label, ListRow, PrimaryButton, SearchField, Section } from "../kit/chrome";
import { PlayerName } from "./player-name";
import { tableRows } from "./table-list";
import { useOnlineAccount } from "./use-account";
import { ONLINE_TABLES_TITLE, JOIN_BAD, openTableHint, JOIN_BUTTON, JOIN_LABEL, JOIN_PLACEHOLDER, JOIN_TITLE } from "./words";

export function OnlineTables() {
  const router = useRouter();
  const { user } = useDatabases();
  const { io, state } = useOnlineAccount();
  const signedIn = state.kind === "signed-in";
  const [listed, setListed] = useState<{ rooms: TableRow[]; games: OnlineGameRow[] }>(() => ({ rooms: [], games: listOnlineGames(user) }));
  // The device's games are read when the section is made and again with each answer of the server; the server's list is asked for when the player is known to be signed in. A failed ask keeps the list as it was.
  useEffect(() => {
    if (!signedIn) return undefined;
    let current = true;
    void listRooms(io).then((answer) => {
      if (current && answer.ok) setListed({ rooms: answer.value, games: listOnlineGames(user) });
    });
    return () => {
      current = false;
    };
  }, [io, signedIn, user]);
  const rows = useMemo(() => tableRows(listed.rooms, listed.games), [listed]);
  const [text, setText] = useState("");
  const [bad, setBad] = useState(false);

  function join(): void {
    const code = codeOfInvite(text);
    if (code === null) return setBad(true);
    setBad(false);
    setText("");
    router.push({ pathname: "/online/[code]", params: { code } });
  }
  return (
    <View testID="online-tables">
      <Section title={ONLINE_TABLES_TITLE} />
      {rows.map((row) => (
        <ListRow
          key={row.code}
          testID={`online-table-${row.code}`}
          label={scenarioName(row.scenarioId)}
          detail={row.line}
          accessibilityHint={openTableHint(scenarioName(row.scenarioId))}
          trailing={row.other ? <PlayerName name={row.other} testID={`online-table-name-${row.code}`} className="font-body text-body text-bone" /> : undefined}
          onPress={() => router.push({ pathname: "/online/[code]", params: { code: row.code } })}
        />
      ))}
      <Label tone="muted" className="mb-2 mt-3">
        {JOIN_TITLE}
      </Label>
      <View className="flex-row items-center gap-3">
        <SearchField
          testID="online-join-field"
          value={text}
          onChangeText={(next) => {
            setText(next);
            setBad(false);
          }}
          onSubmit={join}
          placeholder={JOIN_PLACEHOLDER}
          accessibilityLabel={JOIN_LABEL}
          search={false}
        />
        <PrimaryButton testID="online-join" label={JOIN_BUTTON} disabled={text.trim() === ""} onPress={join} compact />
      </View>
      {bad ? (
        <Label tone="danger" testID="online-join-bad" className="mt-2">
          {JOIN_BAD}
        </Label>
      ) : null}
    </View>
  );
}
