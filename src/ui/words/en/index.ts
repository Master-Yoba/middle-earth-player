// Every area's English words, one object. A new area is a file here and in it/, added to AREAS and spread into `en` (docs/design-system.md, Settings).
import { settings } from "./settings.ts";
import { settingsPages } from "./settings-pages.ts";
import { settingsStorage } from "./settings-storage.ts";
import { sheets } from "./sheets.ts";
import { browser } from "./browser.ts";
import { update } from "./update.ts";
import { account } from "./account.ts";
import { home } from "./home.ts";
import { campaign } from "./campaign.ts";
import { briefing } from "./briefing.ts";
import { log } from "./log.ts";
import { resolution } from "./resolution.ts";
import { history } from "./history.ts";
import { deck } from "./deck.ts";
import { deckList } from "./deck-list.ts";
import { collection } from "./collection.ts";
import { cards } from "./cards.ts";
import { rules } from "./rules.ts";
import { table } from "./table.ts";
import { stale } from "./stale.ts";
import { shortcuts } from "./shortcuts.ts";
import { pauses } from "./pauses.ts";
import { dock } from "./dock.ts";

export const AREAS = { settings, settingsPages, settingsStorage, sheets, browser, update, account, home, campaign, briefing, log, resolution, history, deck, deckList, collection, cards, rules, table, stale, shortcuts, pauses, dock } as const;
export const en = { ...settings, ...settingsPages, ...settingsStorage, ...sheets, ...browser, ...update, ...account, ...home, ...campaign, ...briefing, ...log, ...resolution, ...history, ...deck, ...deckList, ...collection, ...cards, ...rules, ...table, ...stale, ...shortcuts, ...pauses, ...dock };
