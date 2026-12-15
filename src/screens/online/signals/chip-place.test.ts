import { describe, expect, it } from "vitest";

import { chipBelow, chipRect } from "./chip-place";

const frame = { width: 800, height: 400 };
const card = { x: 100, y: 100, w: 50, h: 70 };

describe("where a chip stands", () => {
  it("is centred on the card, above it or below it, inside the canvas", () => {
    const above = chipRect(card, false, "Gimli", frame);
    expect(above.y).toBe(100 - 22 - 4);
    expect(above.x + above.w / 2).toBe(125);
    expect(chipRect(card, true, "Gimli", frame).y).toBe(100 + 70 + 4);
    expect(chipRect({ ...card, x: 0 }, false, "Gimli points at the encounter discard pile", frame).x).toBe(0);
  });

  it("keeps its first side when no word is near", () => {
    expect(chipBelow(card, false, "Gimli", frame, [])).toBe(false);
    expect(chipBelow(card, true, "Gimli", frame, [])).toBe(true);
  });

  it("takes the other side when its first covers a word of the canvas, the No enemy engaged label for one", () => {
    const word = { x: 90, y: 180, w: 120, h: 22 };
    expect(chipBelow(card, true, "Gimli points here", frame, [word])).toBe(false);
    expect(chipBelow(card, false, "Gimli points here", frame, [{ x: 90, y: 70, w: 120, h: 22 }])).toBe(true);
  });

  it("keeps its first side when both would cover a word", () => {
    const words = [{ x: 90, y: 180, w: 120, h: 22 }, { x: 90, y: 70, w: 120, h: 22 }];
    expect(chipBelow(card, true, "Gimli points here", frame, words)).toBe(true);
  });
});
