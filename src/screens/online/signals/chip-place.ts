// Where a mark's name chip stands (docs/design-system-table.md, Live signals): centred above or below its card or place, or beside it, inside the canvas. A chip keeps clear of what it would cover: the words the canvas draws in an empty
// zone ("No enemy engaged"), the other cards and the card it names. It takes the first side that is clear, in the order above, below, right, left (below first for a Point); when none is, it keeps the side it asked for, kept inside the
// canvas. Pure.
import type { Rect } from "../../../play/layout/layout";

/** The widest a chip is, in points at Medium. */
export const CHIP_W = 220;
/** A chip's height and its gap to the card, in points at Medium. */
export const CHIP_H = 22;
export const CHIP_GAP = 4;

const CHAR_W = 7;
const PAD = 20;

/** Where the chip is drawn: the middle of its width and its top edge, in the canvas's points. */
export type ChipAt = { cx: number; top: number };

const meets = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** The width a chip with `label` takes (about 7 points a letter, a little over). */
export const chipWidth = (label: string, s = 1): number => Math.min(CHIP_W * s, (label.length * CHAR_W + PAD) * s);

/** The rect a chip covers at `at`. */
export const chipBox = (at: ChipAt, label: string, s = 1): Rect => {
  const w = chipWidth(label, s);
  return { x: at.cx - w / 2, y: at.top, w, h: CHIP_H * s };
};

type Side = "above" | "below" | "right" | "left";

/** The chip's place on one side of `rect`, or null when that side has no room in the frame. A side beside the rect is level with its middle. */
function onSide(rect: Rect, side: Side, label: string, frame: { width: number; height: number }, s: number): ChipAt | null {
  const w = chipWidth(label, s);
  const h = CHIP_H * s;
  const gap = CHIP_GAP * s;
  const across = Math.min(Math.max(w / 2, rect.x + rect.w / 2), Math.max(w / 2, frame.width - w / 2));
  if (side === "above") return rect.y - h - gap >= 0 ? { cx: across, top: rect.y - h - gap } : null;
  if (side === "below") return rect.y + rect.h + gap + h <= frame.height ? { cx: across, top: rect.y + rect.h + gap } : null;
  const top = Math.min(Math.max(0, rect.y + rect.h / 2 - h / 2), Math.max(0, frame.height - h));
  if (side === "right") return rect.x + rect.w + gap + w <= frame.width ? { cx: rect.x + rect.w + gap + w / 2, top } : null;
  return rect.x - gap - w >= 0 ? { cx: rect.x - gap - w / 2, top } : null;
}

/** Where the chip of `rect` stands: the first side that fits the frame and covers nothing of `avoid` nor `rect` itself; else `prefer`'s side, clamped into the frame. */
export function chipPlace(rect: Rect, prefer: "above" | "below", label: string, frame: { width: number; height: number }, avoid: readonly Rect[], s = 1): ChipAt {
  const other = prefer === "above" ? "below" : "above";
  for (const side of [prefer, other, "right", "left"] as const) {
    const at = onSide(rect, side, label, frame, s);
    if (at !== null && !meets(chipBox(at, label, s), rect) && !avoid.some((one) => meets(chipBox(at, label, s), one))) return at;
  }
  const w = chipWidth(label, s);
  const h = CHIP_H * s;
  const cx = Math.min(Math.max(w / 2, rect.x + rect.w / 2), Math.max(w / 2, frame.width - w / 2));
  const top = prefer === "below" ? Math.min(rect.y + rect.h + CHIP_GAP * s, Math.max(0, frame.height - h)) : Math.max(0, rect.y - h - CHIP_GAP * s);
  return { cx, top };
}
