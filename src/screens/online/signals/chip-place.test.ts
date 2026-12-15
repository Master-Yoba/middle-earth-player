import { describe, expect, it } from "vitest";

import { chipBox, chipPlace } from "./chip-place";

const frame = { width: 800, height: 400 };
const card = { x: 100, y: 100, w: 50, h: 70 };
const meets = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe("where a chip stands", () => {
  it("is centred above the card, or below it for a Point, inside the canvas", () => {
    expect(chipPlace(card, "above", "Gimli", frame, [])).toEqual({ cx: 125, top: 100 - 22 - 4 });
    expect(chipPlace(card, "below", "Gimli", frame, [])).toEqual({ cx: 125, top: 100 + 70 + 4 });
    expect(chipPlace({ ...card, x: 0 }, "above", "Gimli points at the encounter discard pile", frame, []).cx).toBeGreaterThan(0);
  });

  it("takes the other side when its first covers a word of the canvas, the No enemy engaged label for one", () => {
    const below = { x: 90, y: 180, w: 120, h: 22 };
    expect(chipPlace(card, "below", "Gimli points here", frame, [below]).top).toBe(100 - 22 - 4);
    const above = { x: 90, y: 70, w: 120, h: 22 };
    expect(chipPlace(card, "above", "Gimli points here", frame, [above]).top).toBe(100 + 70 + 4);
  });

  it("does not stand over the card it names when there is no room above it: it goes below, then beside", () => {
    const top = { x: 100, y: 10, w: 50, h: 70 };
    expect(chipPlace(top, "above", "Gimli", frame, []).top).toBe(10 + 70 + 4);
    const word = { x: 90, y: 84, w: 120, h: 22 };
    const at = chipPlace(top, "above", "Gimli points here", frame, [word]);
    expect(meets(chipBox(at, "Gimli points here"), top)).toBe(false);
    expect(meets(chipBox(at, "Gimli points here"), word)).toBe(false);
    expect(at.cx).toBeGreaterThan(150);
  });

  it("does not stand over another card", () => {
    const under = { x: 90, y: 176, w: 70, h: 90 };
    expect(chipPlace(card, "below", "Gimli", frame, [under]).top).toBe(100 - 22 - 4);
  });

  it("keeps the side it asked for, inside the canvas, when none is clear", () => {
    const cover = [{ x: 0, y: 0, w: 800, h: 400 }];
    expect(chipPlace(card, "below", "Gimli", frame, cover)).toEqual({ cx: 125, top: 174 });
    expect(chipPlace({ ...card, y: 0 }, "above", "Gimli", frame, cover).top).toBe(0);
  });
});
