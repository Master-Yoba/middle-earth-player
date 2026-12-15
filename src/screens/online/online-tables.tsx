// The Scenarios tab's Online tables section (docs/brief.md, Screens; docs/design-system.md, Online play): its heading and the Join with a link control. The list of the player's own tables comes with the table's screen. Shown only
// where online play is live.
import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { codeOfInvite } from "../../campaign/online";
import { Label, PrimaryButton, SearchField, Section } from "../kit/chrome";
import { ONLINE_TABLES_TITLE, JOIN_BAD, JOIN_BUTTON, JOIN_LABEL, JOIN_PLACEHOLDER, JOIN_TITLE } from "./words";

export function OnlineTables() {
  const router = useRouter();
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
      <Label tone="muted" className="mb-2">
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
