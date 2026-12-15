// The prepared answer's holder and runner at an online table (docs/design-system-table.md, Live signals; docs/plans/online-multiplayer.md, 12). The holder keeps what the player prepared, in memory, for one online store, so a
// table shown again finds it; a reconnect changes nothing in it. The runner watches the table store and the online store: when the engine asks this seat the question the answer is for, it sends the answer as the
// table's own intent (`dispatch`, so the same reduce, the same sender check and the same room as a tap), or drops it and says why in a line that goes after a few seconds. Never sent early; Undo clears it.
import type { OnlineStore } from "../../../campaign/online";
import { preparedStep, type DropWhy, type Prepared } from "../../../play/store/prepared";
import type { ReduceContext, TableStore } from "../../../play/store/store";
import { PREPARED_DROPPED, type PreparedDropped } from "../../../play/words/online/signals";

/** How long the line that says a prepared answer went stays, in ms. */
export const DROPPED_LINE_MS = 6_000;

export interface PreparedHolder {
  subscribe(listener: () => void): () => void;
  get(): Prepared | null;
  /** The line that says the last prepared answer went without being sent, or null. */
  line(): string | null;
  /** Holds `prepared` (null clears it). `seq` is the table's last moment number now: an Undo after it clears the answer. */
  set(prepared: Prepared | null, seq: number): void;
  /** The moment number the answer was made at. */
  madeAt(): number;
  /** The answer went without being sent. */
  dropped(why: PreparedDropped): void;
  stop(): void;
}

const held = new WeakMap<OnlineStore, PreparedHolder>();

export function holderOf(online: OnlineStore): PreparedHolder {
  const known = held.get(online);
  if (known) return known;
  let prepared: Prepared | null = null;
  let line: string | null = null;
  let seq = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const listeners = new Set<() => void>();
  const tell = () => {
    for (const listener of [...listeners]) listener();
  };
  const made: PreparedHolder = {
    subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    get: () => prepared,
    line: () => line,
    madeAt: () => seq,
    set(next, at) {
      if (next === prepared) return;
      prepared = next;
      seq = at;
      if (next !== null) line = null;
      tell();
    },
    dropped(why) {
      prepared = null;
      line = PREPARED_DROPPED[why];
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        line = null;
        tell();
      }, DROPPED_LINE_MS);
      tell();
    },
    stop() {
      if (timer) clearTimeout(timer);
      timer = null;
      // A table hidden right after a drop shows no dropped line when it is shown again.
      if (line !== null) {
        line = null;
        tell();
      }
    },
  };
  held.set(online, made);
  return made;
}

const WHY: Record<DropWhy, PreparedDropped> = { illegal: "illegal", round: "round", over: "over" };

/** Starts the runner for a table; returns its stop. It looks at once, then at each change of either store. */
export function bindPrepared(holder: PreparedHolder, table: TableStore, online: Pick<OnlineStore, "getSnapshot" | "subscribe">, ctx: ReduceContext, seat: number): () => void {
  const run = () => {
    const prepared = holder.get();
    if (prepared === null) return;
    const now = table.getState();
    // An Undo after the answer was made takes it back: what the player undid may have been the question it was for.
    if (now.moment?.kind === "undone" && now.moment.seq > holder.madeAt()) return holder.dropped("undo");
    const mine = online.getSnapshot().canAct && !now.watching && !now.spectating;
    const step = preparedStep(prepared, now.game, ctx, seat, mine);
    if (step.step === "wait") return;
    if (step.step === "drop") return holder.dropped(WHY[step.why]);
    // Cleared first: the intent changes the table, which runs this again.
    holder.set(null, now.moment?.seq ?? 0);
    if (!now.dispatch(step.intent)) holder.dropped("illegal");
  };
  const offs = [table.subscribe(run), online.subscribe(run)];
  run();
  return () => {
    for (const off of offs) off();
  };
}
