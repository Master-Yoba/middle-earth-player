import { describe, expect, it } from "vitest";

import { spotAt } from "../../play/layout/spots";
import { dialSpots } from "./dial-boxes";

describe("the seat threat dials as places", () => {
  it("stand above the canvas's top edge, each with its own box and the dial's touch height", () => {
    const spots = dialSpots([{ seat: 0, x: 8, w: 90 }, { seat: 1, x: 110, w: 100 }], 0, 1);
    expect(spots).toEqual([
      { spot: "threat:0", rect: { x: 8, y: -48, w: 90, h: 44 } },
      { spot: "threat:1", rect: { x: 110, y: -48, w: 100, h: 44 } },
    ]);
  });

  it("move up by the room a peek holds and grow with the text size", () => {
    const [first] = dialSpots([{ seat: 0, x: 8, w: 90 }], 30, 1.5);
    expect(first?.rect).toEqual({ x: 8, y: -(30 + 6 + 66), w: 90, h: 66 });
  });

  it("name no seat the protocol has no dial for", () => {
    expect(dialSpots([{ seat: 2, x: 0, w: 10 }], 0, 1)).toEqual([]);
  });

  it("are not under a press on the canvas", () => {
    const spots = dialSpots([{ seat: 0, x: 8, w: 90 }], 0, 1);
    expect(spotAt(spots, 20, 5)).toBeNull();
    expect(spotAt(spots, 20, -10)?.spot).toBe("threat:0");
  });
});
