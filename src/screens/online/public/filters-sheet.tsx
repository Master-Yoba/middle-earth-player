// The filter sheet of the public tables list (docs/design-system.md, Online play): a paper sheet with the scenario (a row that opens a short list), the difficulties (several), Open hands (Any, On, Off), Fits my deck,
// Hide tables that need an update and the order, then Show N tables and Clear all filters. A change applies at once, so the count on the button is the list's. The scenarios offered are the ones the list holds.
import { useState } from "react";
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native";

import { Chevron, PaperSheet, PrimaryButton, Segmented, SettingSwitch, TextButton, ToggleChip } from "../../kit/chrome";
import { SheetModal } from "../../kit/sheet-modal";
import { rowSurface } from "../../../ui/surfaces";
import { Text } from "../../../ui/text";
import { useTableTokens } from "../../../ui/use-table-tokens";
import { DIFFICULTIES, type Filters, type OpenHandsFilter, type Order } from "./list";
import { useNight } from "../sheets";
import { ANY_SCENARIO, ANY_WORD, CLEAR_ALL, DIFFICULTY_FILTER, FILTERS_TITLE, FITS_LABEL, FITS_NO_DECK, HIDE_UPDATE_HELP, HIDE_UPDATE_LABEL, OFF_WORD, ON_WORD, ORDER_LABEL, ORDER_LONGEST, ORDER_NEWEST, PICK_SCENARIO, SCENARIO_FILTER, fitsHelp, showTables } from "./words";
import { OPEN_HANDS_LABEL } from "../words";

const SHEET_SHARE = 0.9;
const HANDS: readonly OpenHandsFilter[] = ["any", "on", "off"];
const ORDERS: readonly Order[] = ["longest", "newest"];

type Props = {
  filters: Filters;
  onChange: (next: Filters) => void;
  onClear: () => void;
  onClose: () => void;
  count: number;
  /** The scenarios the list holds, as id and name. */
  scenarios: readonly { id: string; name: string }[];
  /** The name of the deck Fits my deck means, or null when the player has no saved deck. */
  deckName: string | null;
  scenarioName: (id: string) => string;
};

function Head({ children, night }: { children: string; night: boolean }) {
  return <Text className={`mb-2 mt-5 text-label ${night ? "text-muted" : "text-inkMuted"}`}>{children}</Text>;
}

export function FiltersSheet({ filters, onChange, onClear, onClose, count, scenarios, deckName, scenarioName }: Props) {
  const night = useNight();
  const t = useTableTokens();
  const { height } = useWindowDimensions();
  const [picking, setPicking] = useState(false);
  const set = (change: Partial<Filters>): void => onChange({ ...filters, ...change });
  const toggle = (level: string): void => set({ difficulties: filters.difficulties.includes(level) ? filters.difficulties.filter((each) => each !== level) : [...filters.difficulties, level] });
  const ink = night ? "text-bone" : "text-ink";

  return (
    <SheetModal visible onRequestClose={picking ? () => setPicking(false) : onClose} scrimLabel={FILTERS_TITLE}>
      <View testID="public-filters" collapsable={false}>
        <PaperSheet title={picking ? PICK_SCENARIO : FILTERS_TITLE} night={night} maxHeight={height * SHEET_SHARE}>
          {picking ? (
            <ScrollView className="max-h-[60%]" showsVerticalScrollIndicator={false}>
              {[{ id: null, name: ANY_SCENARIO }, ...scenarios].map((each) => (
                <Pressable
                  key={each.id ?? "any"}
                  testID={`public-filter-scenario-${each.id ?? "any"}`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: filters.scenario === each.id }}
                  onPress={() => {
                    set({ scenario: each.id });
                    setPicking(false);
                  }}
                  className="min-h-[44px] justify-center py-2"
                >
                  <Text className={`font-display text-heading ${filters.scenario === each.id ? "text-accent" : ink}`}>{each.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
          ) : (
            <View>
              <Text className={`text-label ${night ? "text-muted" : "text-inkMuted"}`}>{SCENARIO_FILTER}</Text>
              <Pressable testID="public-filter-scenario" accessibilityRole="button" accessibilityLabel={`${SCENARIO_FILTER}: ${filters.scenario === null ? ANY_SCENARIO : scenarioName(filters.scenario)}`} onPress={() => setPicking(true)} className="mt-2 min-h-[48px] flex-row items-center justify-between rounded-item px-3" style={rowSurface(false, t)}>
                <Text numberOfLines={1} className={`font-display text-heading ${ink}`}>
                  {filters.scenario === null ? ANY_SCENARIO : scenarioName(filters.scenario)}
                </Text>
                <Chevron direction="right" />
              </Pressable>
              <Head night={night}>{DIFFICULTY_FILTER}</Head>
              <View className="flex-row flex-wrap gap-2">
                {DIFFICULTIES.map((level) => (
                  <ToggleChip key={level} testID={`public-filter-difficulty-${level}`} label={level} selected={filters.difficulties.includes(level)} onPress={() => toggle(level)} />
                ))}
              </View>
              <Head night={night}>{OPEN_HANDS_LABEL}</Head>
              <Segmented options={HANDS} value={filters.openHands} onChange={(openHands) => set({ openHands })} testIDPrefix="public-filter-hands" accessibilityLabel={OPEN_HANDS_LABEL} stretch words={{ any: ANY_WORD, on: ON_WORD, off: OFF_WORD }} />
              <View className="mt-4">
                <SettingSwitch testID="public-filter-fits" label={FITS_LABEL} detail={deckName === null ? FITS_NO_DECK : fitsHelp(deckName)} value={filters.fitsMyDeck && deckName !== null} onChange={(fitsMyDeck) => set({ fitsMyDeck })} surface={night ? "night" : "paper"} dim={deckName === null} />
                <SettingSwitch testID="public-filter-update" label={HIDE_UPDATE_LABEL} detail={HIDE_UPDATE_HELP} value={filters.hideNeedsUpdate} onChange={(hideNeedsUpdate) => set({ hideNeedsUpdate })} surface={night ? "night" : "paper"} />
              </View>
              <Head night={night}>{ORDER_LABEL}</Head>
              <Segmented options={ORDERS} value={filters.order} onChange={(order) => set({ order })} testIDPrefix="public-filter-order" accessibilityLabel={ORDER_LABEL} stretch words={{ longest: ORDER_LONGEST, newest: ORDER_NEWEST }} />
              <View className="mt-6 gap-2">
                <PrimaryButton testID="public-filter-show" label={showTables(count)} surface={night ? "night" : "paper"} onPress={onClose} />
                <View className="items-center">
                  <TextButton testID="public-filter-clear" label={CLEAR_ALL} tone={night ? "accent" : "ink"} onPress={onClear} />
                </View>
              </View>
            </View>
          )}
        </PaperSheet>
      </View>
    </SheetModal>
  );
}
