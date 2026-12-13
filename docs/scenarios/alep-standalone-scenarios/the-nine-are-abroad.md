# The Nine are Abroad

Product `TNaA` (RingsDB pack TNaA, codes `501xxx`), scenario `the-nine-are-abroad` of the cycle `alep-standalone-scenarios`. Load list: DragnCards Q99.17. Shared rulings: `docs/scenarios/alep-standalone-scenarios.md`. The scenario is data only.

- **Rules sheet.** `data/rules/alep-the-nine-are-abroad.md`: `alep.middle-earth-map`, `alep.exploring-middle-earth`, `alep.investigate-rumors`, `alep.investigate-rumors-example`, `alep.modes-the-nine-are-abroad`, `alep.faq-the-nine-are-abroad-revealing`, `alep.faq-the-nine-are-abroad-staging`, `alep.faq-the-nine-are-abroad-burglars-turn`.
- **Errata.** `alep.errata.501040` (The Anduin River: "investigates rumors"). FAQ: `alep.faq-the-nine-are-abroad-region-tie`, `alep.faq-the-nine-are-abroad-investigate-rumors`, `alep.faq-the-nine-are-abroad-guarded`, `alep.faq-501014` (Shadows of Terror).
- **Cards.** 53 cards: two quest cards, the ten Region cards (`501001` to `501010`, no text lines), the objectives (Shadows of Terror, Dúnedain Tracker, each with two sides) and the encounter cards. The contract At the End of All Things (`501053`) is a player card (`docs/scenarios/alep-player-cards.md`).

## Readings

- **Region card type** (`recommended`). The ten Region cards are typed encounter side quests until the engine has the type. They are dealt at Setup by "Assemble the Middle-earth Map" (`assembleMap`, set aside), not by the encounter deck. Hall of Beorn lists no Regions set, so the def names the sets (`encounterSets`, `scripts/data/cycle-defs.ts`). Read: https://hallofbeorn.com/LotR/Scenarios/The-Nine-are-Abroad and https://alongextendedparty.com/alep-errata-faq/; no source settles how the app types them. Agent recommendation.
- **Staging area at Setup** (settled by the printed card). DragnCards stages Shadows of Terror and Dúnedain Tracker; stage 1A prints "Put Shadows of Terror into play, Abroad side faceup." and "Choose a player to take control of Dúnedain Tracker, Standard side faceup.", so both are set aside (`scenarioPiles` rows in `data/overrides.json`).
- **Investigate rumors is mandatory** (researched, https://alongextendedparty.com/alep-errata-faq/). `alep.faq-the-nine-are-abroad-investigate-rumors` and `alep.errata.501040`; the group may stop after one exhausted character.
- **The tie for the current region** (researched, https://alongextendedparty.com/alep-errata-faq/). `alep.faq-the-nine-are-abroad-region-tie`: the first player chooses.
- **The Anduin River** (settled by the picture). The card prints "must investigate rumors"; the errata wording is "investigates rumors". The record follows the errata.
- **Easy, Hard and Epic modes** (researched, the rules sheet; https://alongextendedparty.com/alep-errata-faq/ names no other mode rule; `alep.modes-the-nine-are-abroad`). The Easy and Hard rules are cards' text for the engine half; Epic Multiplayer Mode (up to 9 groups, each its own game) is not built. Agent recommendation.
