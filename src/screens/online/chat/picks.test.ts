// The Report sheet's picks (docs/online-chat-duties.md): the other player's newest lines, five picks at most.
import { describe, expect, it } from "vitest";

import { reportable, toggled } from "./picks";

const lines = Array.from({ length: 30 }, (_, index) => ({ id: index + 1, seat: (index % 3 === 0 ? 0 : 1) as 0 | 1, at: 1000 + index, text: `line ${index + 1}` }));

describe("reportable", () => {
  it("holds only the other seat's lines, the newest twenty, oldest first", () => {
    const shown = reportable(lines, 0);
    expect(shown.every((line) => line.seat === 1)).toBe(true);
    expect(shown).toHaveLength(20);
    expect(shown.at(-1)?.id).toBe(30);
    expect(shown[0]?.id).toBeLessThan(shown[1]?.id ?? 0);
  });
});

describe("toggled", () => {
  it("picks and unpicks a line and refuses a sixth", () => {
    let picked: readonly number[] = [];
    for (const id of [1, 2, 3, 4, 5, 6]) picked = toggled(picked, id);
    expect(picked).toEqual([1, 2, 3, 4, 5]);
    expect(toggled(picked, 3)).toEqual([1, 2, 4, 5]);
  });
});
