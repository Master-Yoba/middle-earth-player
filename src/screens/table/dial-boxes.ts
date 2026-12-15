// The places of the top bar's seat threat dials, for what draws over the table (docs/design-system-table.md, Live signals: Point at a threat dial). The bar measures each dial's box in its row; this hook turns them into
// the box's left edge and width from the table's left edge (the row's scroll taken off) and hands them over whenever one differs. An online table gives `publish`; local play gives none and nothing is measured for it.
import { useEffect, useEffectEvent } from "react";

import { seatDialId, TOP_BAR } from "../../play/chrome/top-bar-layout";
import type { SpotRect } from "../../play/layout/spots";

export type DialBox = { seat: number; x: number; w: number };

/** `origin`: the row's left edge from the table's left edge (the bar's own, its side padding, less the row's scroll offset). */
export function useDialBoxes(publish: ((boxes: readonly DialBox[]) => void) | undefined, seats: number, boxes: ReadonlyMap<string, { x: number; w: number }>, origin: number): void {
  const live = publish !== undefined;
  const tell = useEffectEvent((made: readonly DialBox[]) => publish?.(made));
  useEffect(() => {
    if (!live || seats < 2) return;
    const made: DialBox[] = [];
    for (let seat = 0; seat < seats; seat += 1) {
      const box = boxes.get(seatDialId(seat));
      if (box && box.w > 0) made.push({ seat, x: origin + box.x, w: box.w });
    }
    tell(made);
  }, [live, seats, boxes, origin]);
  useEffect(() => {
    if (!live) return;
    return () => tell([]);
  }, [live]);
}

/** A dial's touch height at Medium (threat-dial.tsx). */
const DIAL_H = 44;

/**
 * The dials as places of the layer over the canvas: each dial's rect in the layer's points, above the layer's top edge (a negative y), its foot `peekRoom` and the bar's room under the dial above it. The layer's top is
 * the canvas's top, so a chip placed below a dial stands at the canvas's top edge under it, and the place menu opens there.
 */
export function dialSpots(boxes: readonly DialBox[], peekRoom: number, s: number): SpotRect[] {
  const foot = peekRoom + ((TOP_BAR - DIAL_H) / 2) * s;
  return boxes.flatMap((box) => (box.seat === 0 || box.seat === 1 ? [{ spot: box.seat === 0 ? ("threat:0" as const) : ("threat:1" as const), rect: { x: box.x, y: -(foot + DIAL_H * s), w: box.w, h: DIAL_H * s } }] : []));
}
