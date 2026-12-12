// What the Spend XP view says (campaign/xp-view.ts, XpWords), filled from the words table; the campaign layer imports no UI.
import type { XpWords } from "../../campaign/xp-view";
import type { Words } from "../../ui/words";

export function xpSay(w: Words): XpWords {
  return {
    level: w.xpLevel,
    upgraded: w.xpUpgraded,
    ofBoxes: w.xpOfBoxes,
    after: w.xpAfter,
    noUpgraded: w.xpNoUpgraded,
    pending: w.xpPending,
    boxesOf: w.xpBoxesOf,
    noneLeft: w.xpNoneLeft,
    toSpend: w.xpToSpend,
    picked: w.xpPicked,
    markedLabel: w.xpMarkedLabel,
    gained: w.xpGainedLine,
  };
}
