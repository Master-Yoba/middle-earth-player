// The words the Profile and History's Profile row use (docs/design-system.md, Profile). Pure. A figure the runs could not know is
// left out of its line, never shown as 0.
import { plural } from "../history/words";
import type { Tally } from "../../campaign/profile/profile";

/** "59%", or null with no game. */
export function rateWords(rate: number | null): string | null {
  return rate == null ? null : `${Math.round(rate * 100)}%`;
}

/** "46 h" from two hours up, "1 h 20 min" up to two, "42 min" under an hour, "0 min" for none. */
export function playedWords(ms: number): string {
  const minutes = Math.floor(Math.max(0, ms) / 60000);
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 120) return `1 h ${String(minutes % 60).padStart(2, "0")} min`;
  return `${Math.round(minutes / 60)} h`;
}

/** "64 games · 59% won · 46 h played": under the History row's name. The time is left out when no run counted any. */
export function totalsLine(total: Tally & { activeMs: number }): string {
  return [plural(total.games, "game"), rateWords(total.rate) ? `${rateWords(total.rate)} won` : null, total.activeMs > 0 ? `${playedWords(total.activeMs)} played` : null].filter((part) => part != null).join(" · ");
}

/** "12 games · 5 rounds on average" (the average only when a run knew its rounds). */
export function questLine(games: number, averageRounds: number | null): string {
  const rounds = averageRounds == null ? null : `${Math.round(averageRounds)} ${Math.round(averageRounds) === 1 ? "round" : "rounds"} on average`;
  return [plural(games, "game"), rounds].filter((part) => part != null).join(" · ");
}

/** "Spirit · 27 games". */
export function heroLine(sphereName: string | null, games: number): string {
  return [sphereName, plural(games, "game")].filter((part) => part != null).join(" · ");
}

export const PROFILE_EMPTY = "No game yet. Finish a scenario and your figures start here.";
