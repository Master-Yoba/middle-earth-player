# The Siege of Erebor

Product `TSoEr` (RingsDB pack TSoEr, codes `502xxx`), scenario `the-siege-of-erebor` of the cycle `alep-standalone-scenarios`. Load list: DragnCards Q99.18. Shared rulings: `docs/scenarios/alep-standalone-scenarios.md`. The scenario is data only.

- **Rules sheet.** `data/rules/alep-the-siege-of-erebor.md`: `alep.multiple-stages`, `alep.west-and-east`, `alep.moves-west-or-east`, `alep.revealing-the-siege-of-erebor`, `alep.abandoning-a-main-quest`, `alep.faq-the-siege-of-erebor`, `alep.reminders-the-siege-of-erebor`.
- **Errata.** `alep.errata.502007` (Eastern Assault, normal side). FAQ: `alep.faq-the-siege-of-erebor-revealing`, `-first-player`, `-doomed`, `-guarded`, `-wait-no-longer`.
- **Cards.** 34 cards: five quest cards (stages 1A to 5A with the extra copy of The Desolation of Smaug), the objectives, the encounter cards and Brand son of Bain (`502993`, a player card).

## Readings

- **Stage list** (settled by the printed cards). Hall of Beorn lists the stages 502001 to 502005. DragnCards also loads a copy of The Desolation of Smaug (`502023`) in its extra group; quest card 3A prints "Make 1 copy of The Desolation of Smaug this stage's active location", so the copy is set aside (`scenarioPiles`).
- **Hold the North and Eastern Assault** (settled by the printed cards). DragnCards stages them; quest card 2A puts them into play in their own area, outside the 4 stages, so they are set aside and the Setup of stage 1A resolves the main quests (`resolveMainQuests`).
- **Eastern Assault** (settled by the picture). The card prints "After a card effect is canceled by a player"; the errata wording is "After a player card effect cancels an encounter card effect" (`alep.errata.502007`). The record follows the errata.
- **Two copies of Brand son of Bain** (`recommended`). Only RingsDB's copy is built; the FTCL copy is a rules variant (`docs/scenarios/alep-standalone-scenarios.md`). Read: https://alongextendedparty.com/alep-errata-faq/ and the rules sheet's FAQ; no source settles whether the app deals it, so only RingsDB's copy is built. Agent recommendation.
