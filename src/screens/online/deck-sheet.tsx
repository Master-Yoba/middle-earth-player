// The other player's deck in the waiting room (docs/design-system.md, Online play): a paper sheet titled with their name, the Open hands line, the heroes and the deck's cards with their copies, and Close. It sits on the same frame
// as the player's name sheet. Shown only while the table has Open hands on and the other seat has sent its deck.
import { useWindowDimensions, View } from "react-native";

import { Chip, PaperSheet, TextButton } from "../kit/chrome";
import { SheetModal } from "../kit/sheet-modal";
import { rowSurface } from "../../ui/surfaces";
import { Text } from "../../ui/text";
import { useTableTokens } from "../../ui/use-table-tokens";
import type { DeckRow } from "./deck-view";
import { useNight } from "./sheets";
import { OPEN_HANDS_SHEET_LINE, READ_DECK_CLOSE, deckSheetTitle, deckTitle, heroesTitle } from "./words";

// The sheet's share of the window's height: the header and the lists scroll and Close stays in view.
const SHEET_SHARE = 0.86;

function Row({ row, night, testID }: { row: DeckRow; night: boolean; testID: string }) {
  const t = useTableTokens();
  return (
    <View testID={testID} className="min-h-[56px] flex-row items-center gap-3 rounded-item px-3 py-2" style={rowSurface(false, t)}>
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className={`font-display text-heading ${night ? "text-bone" : "text-ink"}`}>
          {row.name}
        </Text>
        {row.line ? (
          <Text numberOfLines={1} className={`text-label ${night ? "text-muted" : "text-inkMuted"}`}>
            {row.line}
          </Text>
        ) : null}
      </View>
      {row.copies > 1 ? <Chip label={`×${row.copies}`} testID={`${testID}-copies`} /> : null}
    </View>
  );
}

export function DeckSheet({ name, heroes, deck, count, onClose }: { name: string; heroes: readonly DeckRow[]; deck: readonly DeckRow[]; count: number; onClose: () => void }) {
  const night = useNight();
  const { height } = useWindowDimensions();
  return (
    <SheetModal visible onRequestClose={onClose} scrimLabel={READ_DECK_CLOSE}>
      <View testID="online-deck-sheet" collapsable={false}>
        <PaperSheet
          title={deckSheetTitle(name)}
          night={night}
          maxHeight={height * SHEET_SHARE}
          footer={
            <View className="mt-3 items-center">
              <TextButton testID="online-deck-sheet-close" label={READ_DECK_CLOSE} tone={night ? "accent" : "ink"} onPress={onClose} />
            </View>
          }
        >
          <Text className={`text-body ${night ? "text-muted" : "text-inkMuted"}`}>{OPEN_HANDS_SHEET_LINE}</Text>
          <Text accessibilityRole="header" className={`mt-4 mb-2 font-display text-heading ${night ? "text-accent" : "text-inkLabel"}`}>
            {heroesTitle(heroes.length)}
          </Text>
          <View className="gap-2">
            {heroes.map((row) => (
              <Row key={row.code} row={row} night={night} testID={`online-deck-hero-${row.code}`} />
            ))}
          </View>
          <Text accessibilityRole="header" className={`mt-4 mb-2 font-display text-heading ${night ? "text-accent" : "text-inkLabel"}`}>
            {deckTitle(count)}
          </Text>
          <View className="gap-2">
            {deck.map((row) => (
              <Row key={row.code} row={row} night={night} testID={`online-deck-card-${row.code}`} />
            ))}
          </View>
        </PaperSheet>
      </View>
    </SheetModal>
  );
}
