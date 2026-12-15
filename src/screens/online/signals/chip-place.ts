// Where a mark's name chip stands (docs/design-system-table.md, Live signals): above or below its card or place, centred on it and kept inside the canvas. A chip keeps clear of the words the canvas draws in an empty zone
// ("No enemy engaged"): when its first side would cover one it takes the other, and a chip that fits on neither keeps its first. Pure.
import type { Rect } from "../../../play/layout/layout";

/** The widest a chip is, in points at Medium. */
export const CHIP_W = 220;
/** A chip's height and its gap to the card, in points at Medium. */
export const CHIP_H = 22;
export const CHIP_GAP = 4;

const CHAR_W = 7;
const PAD = 20;

/** The rect a chip with `label` covers, by the width its text takes (about 7 points a letter, a little over). */
export function chipRect(rect: Rect, below: boolean, label: string, frame: { width: number; height: number }, s = 1): Rect {
  const w = Math.min(CHIP_W * s, (label.length * CHAR_W + PAD) * s);
  const h = CHIP_H * s;
  const x = Math.min(Math.max(0, rect.x + rect.w / 2 - w / 2), Math.max(0, frame.width - w));
  const y = below ? Math.min(rect.y + rect.h + CHIP_GAP, Math.max(0, frame.height - h)) : Math.max(0, rect.y - h - CHIP_GAP);
  return { x, y, w, h };
}

const meets = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Whether the chip goes below its rect: `prefer` unless that side covers a word and the other does not. */
export function chipBelow(rect: Rect, prefer: boolean, label: string, frame: { width: number; height: number }, avoid: readonly Rect[], s = 1): boolean {
  const clear = (below: boolean) => !avoid.some((word) => meets(chipRect(rect, below, label, frame, s), word));
  return clear(prefer) || !clear(!prefer) ? prefer : !prefer;
}
