// The other player's marks and this player's prepared answer, drawn over the table's canvas (docs/design-system-table.md, Live signals). They are views over the canvas, not Skia drawing: the canvas records its whole
// scene on every commit, and a signal arrives up to ten times a second, so a mark moves a few views and the canvas stays as it is. Blue (`spirit`) is the other player's; this player's own pick keeps its silver ring.
// The ring and the chip take no touch except a Point's chip, which a tap sends away. Reduced motion: a Point holds a steady glow, a ghost jumps to its point.
import { useEffect } from "react";
import { Pressable, View } from "react-native";
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from "react-native-reanimated";

import type { Rect } from "../../../play/layout/layout";
import { PREPARED_MARK } from "../../../play/words/online/signals";
import { useMotionScale } from "../../../ui/motion-run";
import { Text } from "../../../ui/text";
import { useTableTokens } from "../../../ui/use-table-tokens";
import { useUiScale } from "../../../ui/ui-scale";
import { CHIP_GAP, CHIP_H, CHIP_W, type ChipAt } from "./chip-place";
import type { Mark } from "./marks-of";
/** How long one beat of a Point's glow lasts, in ms, at the normal speed; it beats three times. */
const BEAT_MS = 420;
/** How long a ghost takes to reach the next point, in ms: about one sample of the other player's drag. */
const FOLLOW_MS = 100;

export type OwnMark = { key: string; rect: Rect };

/** A label chip centred on a card, above it or below it, kept inside the frame. */
function Chip({ id, label, rect, below, at, frame, onPress, fill, ink }: { id: string; label: string; rect: Rect; below: boolean; at?: ChipAt; frame: { width: number; height: number }; onPress?: () => void; fill: string; ink: string }) {
  const s = useUiScale();
  const middle = at?.cx ?? rect.x + rect.w / 2;
  const left = Math.min(Math.max(0, middle - CHIP_W / 2), Math.max(0, frame.width - CHIP_W));
  const height = CHIP_H * s;
  const top = at ? at.top : below ? Math.min(rect.y + rect.h + CHIP_GAP, Math.max(0, frame.height - height)) : Math.max(0, rect.y - height - CHIP_GAP);
  const body = (
    <View style={{ backgroundColor: fill, borderRadius: 11 * s, paddingHorizontal: 10 * s, height, justifyContent: "center", maxWidth: CHIP_W }}>
      <Text className="text-label font-semibold" style={{ color: ink }} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
  return (
    <View pointerEvents="box-none" style={{ position: "absolute", left, top, width: CHIP_W, alignItems: "center" }}>
      {onPress ? (
        <Pressable testID={id} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={8}>
          {body}
        </Pressable>
      ) : (
        <View testID={id} accessible accessibilityLabel={label}>
          {body}
        </View>
      )}
    </View>
  );
}

/** The ring of a mark. A Point glows three beats and stays lit; reduced motion holds it lit. */
function Ring({ id, rect, color, dashed, beat }: { id: string; rect: Rect; color: string; dashed?: boolean; beat: boolean }) {
  const s = useUiScale();
  const scale = useMotionScale();
  const glow = useSharedValue(1);
  useEffect(() => {
    if (!beat || scale === 0) return;
    glow.set(withRepeat(withSequence(withTiming(0.35, { duration: BEAT_MS * scale }), withTiming(1, { duration: BEAT_MS * scale })), 3, false));
    return () => cancelAnimation(glow);
  }, [beat, scale, glow]);
  const style = useAnimatedStyle(() => ({ opacity: glow.get() }));
  return (
    <Animated.View
      testID={id}
      pointerEvents="none"
      style={[{ position: "absolute", left: rect.x - 3, top: rect.y - 3, width: rect.w + 6, height: rect.h + 6, borderRadius: 9 * s, borderWidth: 2.5 * s, borderColor: color, borderStyle: dashed ? "dashed" : "solid", boxShadow: beat ? `0 0 14px ${color}` : undefined }, style]}
    />
  );
}

/** The card a drag carries, as a faint card-sized ghost that follows the point and leans a little. */
function Ghost({ mark, frame, color, fill, ink }: { mark: Extract<Mark, { kind: "ghost" }>; frame: { width: number; height: number }; color: string; fill: string; ink: string }) {
  const s = useUiScale();
  const scale = useMotionScale();
  const x = useSharedValue(mark.x);
  const y = useSharedValue(mark.y);
  useEffect(() => {
    x.set(scale === 0 ? mark.x : withTiming(mark.x, { duration: FOLLOW_MS }));
    y.set(scale === 0 ? mark.y : withTiming(mark.y, { duration: FOLLOW_MS }));
    return () => {
      cancelAnimation(x);
      cancelAnimation(y);
    };
  }, [mark.x, mark.y, scale, x, y]);
  const style = useAnimatedStyle(() => ({ left: x.get() - mark.w / 2, top: y.get() - mark.h / 2, transform: [{ rotate: scale === 0 ? "0deg" : "-4deg" }] }));
  const rect = { x: mark.x - mark.w / 2, y: mark.y - mark.h / 2, w: mark.w, h: mark.h };
  return (
    <>
      <Animated.View pointerEvents="none" style={[{ position: "absolute", width: mark.w, height: mark.h, borderRadius: 7 * s, borderWidth: 2 * s, borderColor: color, backgroundColor: `${color}33` }, style]} />
      <Chip id="signal-ghost" label={mark.label} rect={rect} below={false} frame={frame} fill={fill} ink={ink} />
    </>
  );
}

export function SignalMarks({ marks, own, frame, onDismiss }: { marks: readonly Mark[]; own: readonly OwnMark[]; frame: { width: number; height: number }; onDismiss: (seat: 0 | 1) => void }) {
  const t = useTableTokens();
  return (
    <View pointerEvents="box-none" style={{ position: "absolute", left: 0, top: 0, width: frame.width, height: frame.height }}>
      {own.map((mark) => (
        <View key={mark.key} pointerEvents="none" style={{ position: "absolute", left: 0, top: 0 }}>
          <Ring id="signal-own-ring" rect={mark.rect} color={t.bone} dashed beat={false} />
          <Chip id="signal-prepared" label={PREPARED_MARK} rect={mark.rect} below={false} frame={frame} fill={t.night} ink={t.bone} />
        </View>
      ))}
      {marks.map((mark) => {
        if (mark.kind === "ring") return (
          <View key={mark.key} pointerEvents="box-none" style={{ position: "absolute", left: 0, top: 0 }}>
            <Ring id={mark.point !== null ? "signal-point-ring" : "signal-ring"} rect={mark.rect} color={t.spirit} beat={mark.point !== null} />
            <Chip id={mark.point !== null ? "signal-point-chip" : "signal-chip"} label={mark.label} rect={mark.rect} below={false} at={mark.at} frame={frame} fill={t.spiritInk} ink={t.night} onPress={mark.point !== null ? () => onDismiss(mark.seat) : undefined} />
          </View>
        );
        if (mark.kind === "spot") return (
          <View key={mark.key} pointerEvents="box-none" style={{ position: "absolute", left: 0, top: 0 }}>
            <Ring id="signal-spot-ring" rect={mark.rect} color={t.spirit} beat />
            <Chip id="signal-spot-chip" label={mark.label} rect={mark.rect} below={false} at={mark.at} frame={frame} fill={t.spiritInk} ink={t.night} onPress={() => onDismiss(mark.seat)} />
          </View>
        );
        // The armed button: a small sign at the canvas's right edge, beside the dock where the button is, above the foot.
        if (mark.kind === "armed") return <Chip key={mark.key} id="signal-armed" label={mark.label} rect={{ x: frame.width, y: frame.height - 56, w: 0, h: 0 }} below={false} frame={frame} fill={t.spiritInk} ink={t.night} />;
        if (mark.kind === "ghost") return <Ghost key={mark.key} mark={mark} frame={frame} color={t.spirit} fill={t.spiritInk} ink={t.night} />;
        return <Chip key={mark.key} id="signal-tag" label={mark.label} rect={{ x: frame.width / 2, y: frame.height - 6, w: 0, h: 0 }} below={false} frame={frame} fill={t.spiritInk} ink={t.night} />;
      })}
    </View>
  );
}
