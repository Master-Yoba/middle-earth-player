import { describe, expect, it } from "vitest";

import { heroLine, playedWords, questLine, rateWords, totalsLine } from "./words";

describe("profile words", () => {
  it("words the rate", () => {
    expect(rateWords(null)).toBeNull();
    expect(rateWords(0.5937)).toBe("59%");
  });
  it("words the time played", () => {
    expect(playedWords(0)).toBe("0 min");
    expect(playedWords(42 * 60000)).toBe("42 min");
    expect(playedWords(80 * 60000)).toBe("1 h 20 min");
    expect(playedWords(46 * 3_600_000)).toBe("46 h");
  });
  it("words the History row", () => {
    expect(totalsLine({ games: 64, wins: 38, rate: 38 / 64, activeMs: 46 * 3_600_000 })).toBe("64 games · 59% won · 46 h played");
    expect(totalsLine({ games: 1, wins: 0, rate: 0, activeMs: 0 })).toBe("1 game · 0% won");
  });
  it("words a quest and a hero", () => {
    expect(questLine(12, 5.2)).toBe("12 games · 5 rounds on average");
    expect(questLine(1, null)).toBe("1 game");
    expect(heroLine("Spirit", 27)).toBe("Spirit · 27 games");
    expect(heroLine(null, 1)).toBe("1 game");
  });
});
