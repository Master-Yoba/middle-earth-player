// Where every name chip of the live signals stands (docs/design-system-table.md, Live signals): one placer for a Point at a card, a Point at a place, a look, a pick, a drag, a tag and the armed sign. A chip stands centred above or
// below what it names, or beside it, inside the canvas, and keeps clear of what it would cover: the cards (the piles too), the pile captions, the words the canvas draws in an empty zone, the room the prepared line holds, the rings of
// the other marks and the chips placed before it. The box the placer returns is the box the chip is drawn in, at every UI scale; a label that does not fit one line takes two. A chip a player can tap has a 44 pt target: its test
// box is as tall as its target. Where no side is clear it gives up what it covers least (the rings, then the cards, then the words), and last it keeps the side it asked for, inside the canvas. Pure.
import type { Rect } from "../../../play/layout/layout";

/** The widest a chip is, in points at Medium. */
export const CHIP_W = 260;
/** A chip's height with one line, a line's height and the gap to what it names, in points at Medium. */
export const CHIP_H = 22;
export const CHIP_LINE = 15;
export const CHIP_GAP = 4;
/** The height of a target a player taps (docs/brief.md, Screens). */
export const TAP_H = 44;
/** The most lines a label takes. */
export const MAX_LINES = 2;

const CHAR_W = 7;
const PAD = 20;
/** The longest name a label keeps when the whole label would not fit two lines. */
const NAME_MAX = 12;

type Frame = { width: number; height: number };

const meets = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** The size a chip with `label` is drawn at (about 7 points a letter, a little over): one line, or two when the label is wider than the chip's cap. */
export function chipSize(label: string, s = 1): { w: number; h: number; lines: 1 | 2 } {
  const wanted = (label.length * CHAR_W + PAD) * s;
  if (wanted <= CHIP_W * s) return { w: wanted, h: CHIP_H * s, lines: 1 };
  return { w: CHIP_W * s, h: (CHIP_H + CHIP_LINE) * s, lines: 2 };
}

/** The label `make` gives for `name`, with the name cut to its first letters when the whole label would take more than two lines, so the place it names stays. */
export function fitName(name: string, make: (name: string) => string): string {
  const whole = make(name);
  const room = MAX_LINES * (CHIP_W - PAD) / CHAR_W;
  if (whole.length <= room || name.length <= NAME_MAX) return whole;
  return make(`${name.slice(0, NAME_MAX).trimEnd()}…`);
}

/** What a chip asks the placer: its label and size, whether a player can tap it, the thing it names (a zero-size rect for a point) and the side it prefers. */
export type NearAsk = { label: string; rect: Rect; prefer: "above" | "below"; tappable?: boolean };
/** A sign at the canvas's right edge, as high as it can be kept clear of the cards, from `top` upward. */
export type EdgeAsk = { label: string; top: number };

export type Avoid = {
  /** Every card of the canvas, the piles too (but not the hand's closed cards, which the canvas does not show). */
  slots: readonly Rect[];
  /** The captions under the piles and the words of empty zones. */
  words: readonly Rect[];
  /** Room held for what stands over the canvas (the prepared line at its foot). */
  reserved: readonly Rect[];
};

export interface Placer {
  /** The rings other marks draw (a place's rect); a chip keeps clear of them. Set before the first `near`. */
  rings(rects: readonly Rect[]): void;
  /** The box for a chip beside what it names; remembered, so the next chip keeps clear of it. */
  near(ask: NearAsk): Rect;
  /** The box for a sign at the right edge; remembered. */
  edge(ask: EdgeAsk): Rect;
}

type Side = "above" | "below" | "right" | "left";

/** The box on one side of `rect`, or null when that side has no room in the frame. A side beside the rect is level with its middle. */
function onSide(rect: Rect, side: Side, size: { w: number; h: number }, frame: Frame, gap: number): Rect | null {
  const { w, h } = size;
  const x = Math.min(Math.max(0, rect.x + rect.w / 2 - w / 2), Math.max(0, frame.width - w));
  if (side === "above") return rect.y - h - gap >= 0 ? { x, y: rect.y - h - gap, w, h } : null;
  if (side === "below") return rect.y + rect.h + gap + h <= frame.height ? { x, y: rect.y + rect.h + gap, w, h } : null;
  const y = Math.min(Math.max(0, rect.y + rect.h / 2 - h / 2), Math.max(0, frame.height - h));
  if (side === "right") return rect.x + rect.w + gap + w <= frame.width ? { x: rect.x + rect.w + gap, y, w, h } : null;
  return rect.x - gap - w >= 0 ? { x: rect.x - gap - w, y, w, h } : null;
}

/** The box a tap on a chip reaches: the chip, taller to the 44 pt target. */
export const targetOf = (box: Rect): Rect => {
  const pad = Math.max(0, (TAP_H - box.h) / 2);
  return { x: box.x, y: box.y - pad, w: box.w, h: box.h + pad * 2 };
};

export function createPlacer(frame: Frame, s: number, avoid: Avoid): Placer {
  let rings: readonly Rect[] = [];
  const taken: Rect[] = [];
  // The lists a chip must keep clear of, strictest first; a chip with no clear side in the first tries the next: it gives up the rings, then the cards, then the words.
  const tiers = (): readonly (readonly Rect[])[] => [[...avoid.slots, ...avoid.words, ...avoid.reserved, ...rings, ...taken], [...avoid.slots, ...avoid.words, ...avoid.reserved, ...taken], [...avoid.words, ...avoid.reserved, ...taken], [...taken]];
  const same = (a: Rect, b: Rect): boolean => a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;
  const clear = (test: Rect, list: readonly Rect[]): boolean => !list.some((one) => meets(test, one));
  return {
    rings(rects) {
      rings = rects;
    },
    near({ label, rect, prefer, tappable }) {
      const size = chipSize(label, s);
      const gap = CHIP_GAP * s;
      const other = prefer === "above" ? "below" : "above";
      const boxes = ([prefer, other, "right", "left"] as const).flatMap((side) => {
        const box = onSide(rect, side, size, frame, gap);
        return box === null || meets(box, rect) ? [] : [box];
      });
      // The thing it names is checked on its own, by the box (not by the taller target, which may touch it).
      const kept = tiers().flatMap((list) => boxes.filter((box) => clear(tappable ? targetOf(box) : box, list.filter((one) => !same(one, rect))))).at(0);
      const box = kept ?? fallback(rect, prefer, size, frame, gap);
      taken.push(tappable ? targetOf(box) : box);
      return box;
    },
    edge({ label, top }) {
      const size = chipSize(label, s);
      const x = Math.max(0, frame.width - size.w - 4 * s);
      const steps = Array.from({ length: 8 }, (_, step): Rect => ({ x, y: Math.max(0, Math.min(top, frame.height - size.h) - step * (size.h + CHIP_GAP * s)), w: size.w, h: size.h }));
      const kept = tiers().flatMap((list) => steps.filter((box) => clear(box, list))).at(0);
      const box = kept ?? (steps[0] as Rect);
      taken.push(box);
      return box;
    },
  };
}

/** No side is clear: the side asked for, kept inside the frame. */
function fallback(rect: Rect, prefer: "above" | "below", size: { w: number; h: number }, frame: Frame, gap: number): Rect {
  const x = Math.min(Math.max(0, rect.x + rect.w / 2 - size.w / 2), Math.max(0, frame.width - size.w));
  const y = prefer === "below" ? Math.min(rect.y + rect.h + gap, Math.max(0, frame.height - size.h)) : Math.max(0, rect.y - size.h - gap);
  return { x, y, w: size.w, h: size.h };
}
